// Offline-first sync orchestration. localStorage stays the fast, always-available
// read/write layer (nothing about existing screens changes); this module's only
// job is keeping a Supabase row in sync with it whenever a connection + login exist.
import { getData, saveData, SCHEMA_VERSION } from "./data.js";
import { mergeBlobs, collectIds } from "./sync-merge.js";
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
  lastError: null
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

function readSyncBase() {
  try { return JSON.parse(localStorage.getItem(SYNC_BASE_KEY) || "null"); } catch { return null; }
}

function writeSyncBase(blob) {
  try { localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(collectIds(blob))); } catch (err) {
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

/**
 * One full sync round: pull the cloud copy, merge it with this device's copy,
 * save the result locally, then push it back. Doing pull-merge-push on every
 * round (not just at sign-in) means two devices can never overwrite each
 * other's records, whichever pushes last.
 */
async function syncRound() {
  if (!state.userId) return;
  if (!navigator.onLine) {
    pendingPushWhileOffline = true;
    setState({ status: STATUS.OFFLINE });
    return;
  }
  if (syncInFlight) return syncInFlight;
  syncInFlight = (async () => {
    setState({ status: STATUS.SYNCING, lastError: null });
    try {
      const remote = await pullFromCloud(state.userId);
      const local = getData();
      const merged = mergeBlobs(local, remote?.data || null, readSyncBase());
      merged.schemaVersion = SCHEMA_VERSION;
      const changedLocally = JSON.stringify(merged) !== JSON.stringify(local);
      if (changedLocally) {
        applyingRemoteChange = true;
        saveData(merged, { fromSync: true });
        applyingRemoteChange = false;
        window.dispatchEvent(new CustomEvent("reacher:remote-applied"));
      }
      if (!remote || JSON.stringify(merged) !== JSON.stringify(remote.data)) {
        await pushToCloud(state.userId, merged, SCHEMA_VERSION);
      }
      writeSyncBase(merged);
      await syncFiles(state.userId);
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
  await signUp(email, password);
}

export async function cloudSignIn(email, password) {
  await signIn(email, password);
}

export async function cloudSignOut() {
  await signOut();
  setState({ status: STATUS.SIGNED_OUT, userId: null, userEmail: null });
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

  const session = await getSession().catch(() => null);
  if (session?.user) {
    setState({ status: STATUS.SYNCING, userId: session.user.id, userEmail: session.user.email });
    await pullAndMerge();
  } else {
    setState({ status: STATUS.SIGNED_OUT });
  }

  onAuthStateChange(async (session) => {
    if (session?.user) {
      setState({ userId: session.user.id, userEmail: session.user.email });
      await pullAndMerge();
    } else {
      setState({ status: STATUS.SIGNED_OUT, userId: null, userEmail: null });
    }
  });
}
