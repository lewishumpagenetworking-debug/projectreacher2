// Offline-first sync orchestration. localStorage stays the fast, always-available
// read/write layer (nothing about existing screens changes); this module's only
// job is keeping a Supabase row in sync with it whenever a connection + login exist.
import { getData, saveData, SCHEMA_VERSION, applyProgrammeRevision } from "./data.js";
import { mergeBlobs, buildBase } from "./sync-merge.js";
import { isCloudConfigured, getSession, onAuthStateChange, pushToCloud, pullFromCloud, signIn, signUp, signOut,
  listCloudFiles, uploadCloudFile, downloadCloudFile, removeCloudFiles } from "./cloud.js";
import { listImageIds, getImageBlob, putImageBlob, deleteImageBlob } from "./image-store.js";
import { listBloodworkFileIds, getBloodworkFileBlob, putBloodworkFileBlob, deleteBloodworkFileBlob } from "./bloodwork-files.js";

const PUSH_DEBOUNCE_MS = 2000;

const STATUS = {
  NOT_CONFIGURED: "not_configured",
  SIGNED_OUT: "signed_out",
  OFFLINE: "offline",
  SYNCING: "syncing",
  SYNCED: "synced",
  ERROR: "error"
};
export { STATUS };

let state = {
  status: isCloudConfigured() ? STATUS.SIGNED_OUT : STATUS.NOT_CONFIGURED,
  userId: null,
  userEmail: null,
  lastSyncedAt: null,
  lastError: null,
  // Sign-in gate (js/auth-gate.js): authChecked flips once the stored session has been
  // looked up; dataLoaded once this session's first cloud pull has been merged in, so the
  // app is only shown with the cloud copy already applied. offlineSession is set when the
  // Supabase client can't load (no network) but this browser still holds a signed-in session.
  authChecked: !isCloudConfigured(),
  dataLoaded: false,
  offlineSession: false
};
const listeners = new Set();
let pushTimer = null;
let applyingRemoteChange = false; // guards against a pull's local save re-triggering a push
let pendingPushWhileOffline = false;

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach(fn => fn(state));
}

export function onSyncStatusChange(fn) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function getSyncState() {
  return state;
}

// localStorage key holding the ids present after this device's last successful
// sync. Comparing against it is how deletions made by any screen are detected.
const SYNC_BASE_KEY = "projectReacher_syncBase";

// Which account this device's last sync was with. This is a single-owner app, so when the
// account changes (e.g. the old account was replaced) the device simply adopts the new one.
// The sync bases are cleared first: they describe what the OLD account's cloud copy held,
// and keeping them would make records missing from the new cloud copy look deleted.
// With empty bases, the merge only ever adds, so nothing on this device is lost.
const DEVICE_OWNER_KEY = "projectReacher_syncOwner";

function claimDevice(userId) {
  const owner = localStorage.getItem(DEVICE_OWNER_KEY);
  if (owner === userId) return;
  if (owner) {
    localStorage.removeItem(SYNC_BASE_KEY);
    localStorage.removeItem(FILE_BASE_KEY);
  }
  localStorage.setItem(DEVICE_OWNER_KEY, userId);
}

function readSyncBase() {
  try { return JSON.parse(localStorage.getItem(SYNC_BASE_KEY) || "null"); } catch { return null; }
}

function writeSyncBase(blob) {
  try { localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(buildBase(blob))); } catch (err) {
    console.warn("[Project Reacher] Could not record sync base", err);
  }
}

function schedulePush() {
  if (state.status === STATUS.NOT_CONFIGURED || !state.userId) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(flushPush, PUSH_DEBOUNCE_MS);
}

// The image and bloodwork-file bytes live in IndexedDB, outside the JSON blob,
// so they sync separately to Supabase Storage. Same idea as records: anything
// on only one side is copied across, unless it was there at the last file sync
// and has since been removed on one side, in which case it's removed on both.
const FILE_STORES = {
  images: { list: listImageIds, get: getImageBlob, put: putImageBlob, remove: deleteImageBlob },
  bloodwork: { list: listBloodworkFileIds, get: getBloodworkFileBlob, put: putBloodworkFileBlob, remove: deleteBloodworkFileBlob }
};
const FILE_BASE_KEY = "projectReacher_fileSyncBase";

async function syncFiles(userId) {
  let base = {};
  try { base = JSON.parse(localStorage.getItem(FILE_BASE_KEY) || "{}"); } catch { base = {}; }
  let downloaded = false;
  for (const [kind, store] of Object.entries(FILE_STORES)) {
    const local = new Set((await store.list()).map(String));
    const remote = new Set(await listCloudFiles(userId, kind));
    const known = new Set(base[kind] || []);
    const removeRemote = [];
    for (const id of local) {
      if (remote.has(id)) continue;
      if (known.has(id)) { await store.remove(id); local.delete(id); continue; } // deleted on another device
      const blob = await store.get(id);
      if (blob) await uploadCloudFile(userId, kind, id, blob);
    }
    for (const id of remote) {
      if (local.has(id)) continue;
      if (known.has(id)) { removeRemote.push(id); continue; } // deleted on this device
      await store.put(id, await downloadCloudFile(userId, kind, id));
      local.add(id);
      downloaded = true;
    }
    await removeCloudFiles(userId, kind, removeRemote);
    base[kind] = Array.from(local);
  }
  localStorage.setItem(FILE_BASE_KEY, JSON.stringify(base));
  if (downloaded) window.dispatchEvent(new CustomEvent("reacher:remote-applied"));
}

let syncInFlight = null;
let rerunRequested = false;
const MAX_CONFLICT_RETRIES = 5;

/**
 * One full sync round: pull the cloud copy, merge it with this device's copy,
 * save the result locally, then push it back. The push only succeeds if the
 * cloud row is still the version that was pulled (optimistic concurrency), so
 * if another device synced in between, the round pulls again and re-merges
 * instead of overwriting that device's changes.
 */
async function runRound() {
  claimDevice(state.userId);
  for (let attempt = 0; attempt < MAX_CONFLICT_RETRIES; attempt++) {
    const remote = await pullFromCloud(state.userId);
    const local = getData();
    const merged = mergeBlobs(local, remote?.data || null, readSyncBase());
    merged.schemaVersion = SCHEMA_VERSION;
    // An older cloud copy of the programme can win the merge on a new device; bring it up to date.
    applyProgrammeRevision(merged);
    const needsPush = !remote || JSON.stringify(merged) !== JSON.stringify(remote.data);
    if (needsPush) {
      const ok = await pushToCloud(state.userId, merged, SCHEMA_VERSION, remote?.updatedAt ?? null);
      if (!ok) continue; // someone else synced first: pull their version and merge again
    }
    // Only now is `merged` known to be the cloud copy. A local edit made while
    // this round was in flight is kept: it'll be in the next round.
    if (JSON.stringify(getData()) === JSON.stringify(local)) {
      if (JSON.stringify(merged) !== JSON.stringify(local)) {
        applyingRemoteChange = true;
        saveData(merged, { fromSync: true });
        applyingRemoteChange = false;
        window.dispatchEvent(new CustomEvent("reacher:remote-applied"));
      }
      writeSyncBase(merged);
      if (!state.dataLoaded) setState({ dataLoaded: true });
    } else {
      rerunRequested = true;
    }
    await syncFiles(state.userId);
    return;
  }
  throw new Error("Another device kept syncing at the same time. Try again in a moment.");
}

async function syncRound() {
  if (!state.userId) return;
  if (!navigator.onLine) {
    pendingPushWhileOffline = true;
    setState({ status: STATUS.OFFLINE });
    return;
  }
  if (syncInFlight) { rerunRequested = true; return syncInFlight; }
  syncInFlight = (async () => {
    setState({ status: STATUS.SYNCING, lastError: null });
    try {
      do {
        rerunRequested = false;
        await runRound();
      } while (rerunRequested && state.userId);
      pendingPushWhileOffline = false;
      setState({ status: STATUS.SYNCED, lastSyncedAt: new Date().toISOString() });
    } catch (err) {
      applyingRemoteChange = false;
      console.warn("[Project Reacher] Cloud sync failed", err);
      setState({ status: STATUS.ERROR, lastError: err.message || String(err) });
    } finally {
      syncInFlight = null;
    }
  })();
  return syncInFlight;
}

const flushPush = syncRound;
const pullAndMerge = syncRound;

export async function syncNow() {
  if (!state.userId) return;
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
  await flushPush();
}

export async function cloudSignUp(email, password) {
  return signUp(email, password);
}

export async function cloudSignIn(email, password) {
  await signIn(email, password);
}

export async function cloudSignOut() {
  await signOut();
  setState({ status: STATUS.SIGNED_OUT, userId: null, userEmail: null, dataLoaded: false, offlineSession: false });
}

// Supabase keeps the signed-in session in localStorage under "sb-<project>-auth-token".
function hasStoredSession() {
  try {
    return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k) && localStorage.getItem(k));
  } catch { return false; }
}

export async function initSync() {
  if (!isCloudConfigured()) {
    setState({ status: STATUS.NOT_CONFIGURED });
    return;
  }

  window.addEventListener("reacher:data-changed", () => {
    if (applyingRemoteChange) return;
    schedulePush();
  });
  window.addEventListener("online", () => {
    if (pendingPushWhileOffline && state.userId) flushPush();
  });
  // Pick up changes made on other devices whenever the app comes back to the foreground.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.userId) syncRound();
  });
  window.addEventListener("offline", () => {
    if (state.userId) setState({ status: STATUS.OFFLINE });
  });

  let session = null;
  let clientFailed = false;
  try { session = await getSession(); } catch { clientFailed = true; }
  if (session?.user) {
    setState({ status: STATUS.SYNCING, userId: session.user.id, userEmail: session.user.email, authChecked: true });
    await pullAndMerge();
  } else if (clientFailed && hasStoredSession()) {
    // No network to load Supabase, but this device is signed in: open on the local copy.
    setState({ status: STATUS.OFFLINE, offlineSession: true, authChecked: true });
    pendingPushWhileOffline = true;
    window.addEventListener("online", () => location.reload(), { once: true });
    return;
  } else {
    setState({ status: STATUS.SIGNED_OUT, authChecked: true });
  }

  onAuthStateChange(async (session) => {
    if (session?.user) {
      if (state.userId === session.user.id && state.dataLoaded) return; // token refresh
      setState({ userId: session.user.id, userEmail: session.user.email });
      await pullAndMerge();
    } else {
      setState({ status: STATUS.SIGNED_OUT, userId: null, userEmail: null, dataLoaded: false, offlineSession: false });
    }
  });
}
