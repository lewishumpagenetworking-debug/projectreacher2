// Thin wrapper around the Supabase client. Every function here degrades
// gracefully: if cloud isn't configured (js/cloud-config.js left blank),
// nothing in this file ever touches the network, and the app runs exactly
// as it did before cloud sync existed.
import { SUPABASE_URL, SUPABASE_ANON_KEY, OWNER_LOGIN } from "./cloud-config.js";

const TABLE = "reacher_cloud_data";
let clientPromise = null;

export function isCloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// The Supabase client ships with the app (vendor/), so sign-in never depends on a
// third-party CDN being reachable. Loaded on first use as a classic script (UMD build),
// which sets window.supabase.
function loadSupabaseLibrary() {
  if (window.supabase?.createClient) return Promise.resolve(window.supabase);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL("../vendor/supabase-js-2.49.4.js", import.meta.url).href;
    script.onload = () => window.supabase?.createClient ? resolve(window.supabase) : reject(new Error("Supabase library failed to initialise."));
    script.onerror = () => { script.remove(); reject(new Error("Couldn't load the sign-in library. Check your connection and try again.")); };
    document.head.appendChild(script);
  });
}

// Loaded only on first real use, and only when configured — so an
// unconfigured or fully-offline app never attempts this fetch.
async function getClient() {
  if (!isCloudConfigured()) return null;
  if (!clientPromise) {
    clientPromise = loadSupabaseLibrary().then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
      })
    ).catch(err => {
      clientPromise = null; // allow retry once network/CDN issue clears
      throw err;
    });
  }
  return clientPromise;
}

export async function signUp(email, password) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: appRedirectUrl() } });
  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// Where confirmation and password-reset links send the user back to: this app's own page.
function appRedirectUrl() {
  return location.origin + location.pathname;
}

export async function sendPasswordReset(email) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: appRedirectUrl() });
  if (error) throw error;
}

export async function updatePassword(password) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}

// The 6-digit code is never sent as-is: it's stretched into the account password, so the
// stored password is never a bare common number like 123456.
export async function codeToPassword(code) {
  const bytes = new TextEncoder().encode(`aesthetic-protocol:${code}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return "ap1-" + [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export function isValidCode(code) {
  return /^\d{6}$/.test(code);
}

export async function signInWithCode(code) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { data, error } = await client.auth.signInWithPassword({ email: OWNER_LOGIN, password: await codeToPassword(code) });
  if (error) throw error;
  return data;
}

/** Signed-in only: makes `code` the app code for this account (replaces the password). */
export async function setAppCode(code) {
  if (!isValidCode(code)) throw new Error("The code must be exactly 6 digits.");
  await updatePassword(await codeToPassword(code));
}

export async function signOut() {
  const client = await getClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function getSession() {
  const client = await getClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session;
}

/** callback(session|null, event) fires on sign-in, sign-out, token refresh and password recovery. */
export async function onAuthStateChange(callback) {
  const client = await getClient();
  if (!client) return () => {};
  const { data } = client.auth.onAuthStateChange((event, session) => callback(session, event));
  return () => data.subscription.unsubscribe();
}

/**
 * Writes the caller's data row only if the cloud row is still at `expectedUpdatedAt`
 * (the version this device pulled; null when there was no row yet). Returns false
 * when another device wrote first, so the caller can pull and merge again.
 * Throws on network/RLS failure.
 */
export async function pushToCloud(userId, data, schemaVersion, expectedUpdatedAt) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  if (expectedUpdatedAt == null) {
    const { error } = await client.from(TABLE).insert({ user_id: userId, data, schema_version: schemaVersion });
    if (error?.code === "23505") return false; // row appeared since the pull
    if (error) throw error;
    return true;
  }
  const { data: rows, error } = await client
    .from(TABLE)
    .update({ data, schema_version: schemaVersion })
    .eq("user_id", userId)
    .eq("updated_at", expectedUpdatedAt)
    .select("user_id");
  if (error) throw error;
  return rows.length > 0;
}

/** Returns { data, schemaVersion, updatedAt } or null if the user has no cloud row yet. */
export async function pullFromCloud(userId) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { data, error } = await client
    .from(TABLE)
    .select("data, schema_version, updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { data: data.data, schemaVersion: data.schema_version, updatedAt: data.updated_at };
}

// ---- File storage (progress photos, vision images, bloodwork PDFs) ----
// Private bucket; every object lives under "<userId>/<kind>/<id>", and storage
// RLS (supabase/schema.sql) only lets a user touch their own folder.
const BUCKET = "reacher-files";

export async function listCloudFiles(userId, kind) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const names = [];
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client.storage.from(BUCKET).list(`${userId}/${kind}`, { limit: pageSize, offset });
    if (error) throw error;
    data.forEach(obj => { if (obj.id) names.push(obj.name); });
    if (data.length < pageSize) break;
  }
  return names;
}

export async function uploadCloudFile(userId, kind, id, blob) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { error } = await client.storage.from(BUCKET)
    .upload(`${userId}/${kind}/${id}`, blob, { upsert: true, contentType: blob.type || "application/octet-stream" });
  if (error) throw error;
}

export async function downloadCloudFile(userId, kind, id) {
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { data, error } = await client.storage.from(BUCKET).download(`${userId}/${kind}/${id}`);
  if (error) throw error;
  return data;
}

export async function removeCloudFiles(userId, kind, ids) {
  if (!ids.length) return;
  const client = await getClient();
  if (!client) throw new Error("Cloud sync is not configured.");
  const { error } = await client.storage.from(BUCKET).remove(ids.map(id => `${userId}/${kind}/${id}`));
  if (error) throw error;
}
