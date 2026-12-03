// Sign-in gate. The page loads with <body class="locked">, so nothing in the app is
// visible until this module unlocks it:
//   - cloud not configured        -> unlock (local-only mode, as before)
//   - signed in                   -> show "Loading your data…" until the first cloud pull
//                                    has been merged, then unlock
//   - signed in but offline       -> unlock on this device's copy (it syncs when back online)
//   - signed out                  -> show the sign-in form; signing out later locks again
import { onSyncStatusChange, cloudSignIn, cloudSignUp, STATUS } from "./sync.js";

const $ = id => document.getElementById(id);
const FIRST_PULL_TIMEOUT_MS = 12000;

let unlocked = false;
let slowTimer = null;

function setLocked(locked) {
  unlocked = !locked;
  document.body.classList.toggle("locked", locked);
  $("authGate").hidden = !locked;
  if (!locked) window.dispatchEvent(new CustomEvent("reacher:refresh"));
}

function showLoading(text) {
  $("authGateLoading").hidden = false;
  $("authGateForm").hidden = true;
  $("authGateLoadingText").textContent = text;
}

function showForm(error = "") {
  $("authGateLoading").hidden = true;
  $("authGateForm").hidden = false;
  const err = $("authGateError");
  err.textContent = error;
  err.hidden = !error;
  $("authGateSubmit").disabled = false;
  $("authGateSubmit").textContent = "Sign In";
}

function onStatus(state) {
  if (state.status === STATUS.NOT_CONFIGURED) { setLocked(false); return; }
  if (!state.authChecked) { showLoading("Checking your account…"); return; }

  if (!state.userId && !state.offlineSession) {
    clearTimeout(slowTimer); slowTimer = null;
    if (!unlocked && !$("authGateForm").hidden) return; // keep what the user typed
    setLocked(true);
    showForm();
    return;
  }

  if (unlocked) return;
  if (state.offlineSession || state.status === STATUS.OFFLINE) { setLocked(false); return; }
  if (state.dataLoaded) { clearTimeout(slowTimer); slowTimer = null; setLocked(false); return; }
  if (state.status === STATUS.ERROR) {
    // Signed in but the pull failed (e.g. flaky signal): open on this device's copy rather
    // than strand the user; the sync badge shows the error and it retries on next change.
    clearTimeout(slowTimer); slowTimer = null;
    setLocked(false);
    return;
  }
  showLoading("Loading your data from the cloud…");
  if (!slowTimer) {
    slowTimer = setTimeout(() => { if (!unlocked) setLocked(false); }, FIRST_PULL_TIMEOUT_MS);
  }
}

async function submit(e) {
  e.preventDefault();
  const email = $("authGateEmail").value.trim();
  const password = $("authGatePassword").value;
  if (!email || !password) { showForm("Enter your email and password."); return; }
  $("authGateSubmit").disabled = true;
  $("authGateSubmit").textContent = "Signing in…";
  try {
    await cloudSignIn(email, password);
    $("authGatePassword").value = "";
    showLoading("Loading your data from the cloud…");
  } catch (err) {
    showForm(/invalid/i.test(err?.message || "") ? "Wrong email or password." : `Couldn't sign in: ${err?.message || err}`);
  }
}

async function createAccount() {
  const email = $("authGateEmail").value.trim();
  const password = $("authGatePassword").value;
  if (!email || password.length < 6) { showForm("Enter an email and a password of at least 6 characters, then tap Create again."); return; }
  try {
    await cloudSignUp(email, password);
    showForm("Account created. If a confirmation email arrives, confirm it, then sign in.");
  } catch (err) {
    showForm(`Couldn't create the account: ${err?.message || err}`);
  }
}

export function setupAuthGate() {
  $("authGateForm").addEventListener("submit", submit);
  $("authGateCreate").addEventListener("click", createAccount);
  onSyncStatusChange(onStatus);
}
