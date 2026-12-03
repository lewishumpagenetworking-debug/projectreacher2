// Sign-in gate. The page loads with <body class="locked">, so nothing in the app is
// visible until this module unlocks it:
//   - cloud not configured        -> unlock (local-only mode, as before)
//   - signed in                   -> show "Loading your data…" until the first cloud pull
//                                    has been merged, then unlock
//   - signed in but offline       -> unlock on this device's copy (it syncs when back online)
//   - signed out                  -> show the 6-digit code pad (email sign-in is a fallback);
//                                    signing out later locks again
import { onSyncStatusChange, cloudSignIn, cloudSignUp, STATUS } from "./sync.js";
import { sendPasswordReset, updatePassword, onAuthStateChange, signInWithCode, isValidCode } from "./cloud.js";

const $ = id => document.getElementById(id);
const FIRST_PULL_TIMEOUT_MS = 12000;

let unlocked = false;
let recovering = false; // arrived from a password-reset link: stay locked until a new password is saved
let lastState = null;
let linkError = ""; // shown once on the sign-in form when an emailed link failed
let slowTimer = null;
let mode = "code"; // "code" (default 6-digit pad) or "email" (fallback form)

function setLocked(locked) {
  unlocked = !locked;
  document.body.classList.toggle("locked", locked);
  $("authGate").hidden = !locked;
  if (!locked) window.dispatchEvent(new CustomEvent("reacher:refresh"));
}

function showLoading(text) {
  $("authGateLoading").hidden = false;
  $("authGateForm").hidden = true;
  $("authGateCode").hidden = true;
  $("authGateReset").hidden = true;
  $("authGateLoadingText").textContent = text;
}

function showForm(error = "") {
  $("authGateLoading").hidden = true;
  $("authGateReset").hidden = true;
  if (mode === "code") { showCodeForm(error); return; }
  $("authGateCode").hidden = true;
  $("authGateForm").hidden = false;
  const err = $("authGateError");
  err.textContent = error;
  err.hidden = !error;
  $("authGateSubmit").disabled = false;
  $("authGateSubmit").textContent = "Sign In";
}

function showCodeForm(error = "") {
  $("authGateLoading").hidden = true;
  $("authGateReset").hidden = true;
  $("authGateForm").hidden = true;
  $("authGateCode").hidden = false;
  const err = $("authGateCodeError");
  err.textContent = error;
  err.hidden = !error;
  const input = $("authGateCodeInput");
  input.disabled = false;
  if (error) input.value = "";
  $("authGateCodeSubmit").disabled = false;
  $("authGateCodeSubmit").textContent = "Unlock";
  setTimeout(() => input.focus(), 50);
}


async function submitCode(e) {
  e?.preventDefault();
  const input = $("authGateCodeInput");
  input.value = input.value.replace(/\D/g, "").slice(0, 6);
  if (!isValidCode(input.value)) { showCodeForm("Enter all 6 digits."); return; }
  input.disabled = true;
  $("authGateCodeSubmit").disabled = true;
  $("authGateCodeSubmit").textContent = "Unlocking…";
  try {
    await signInWithCode(input.value);
    input.value = "";
    showLoading("Loading your data from the cloud…");
  } catch (err) {
    const msg = err?.message || String(err);
    if (/invalid/i.test(msg)) showCodeForm("Wrong code. Try again.");
    else if (/rate|too many/i.test(msg)) showCodeForm("Too many tries. Wait a few minutes, then try again.");
    else if (/failed to fetch|network/i.test(msg)) showCodeForm("Couldn't reach the server. Check your connection and try again.");
    else showCodeForm(`Couldn't unlock: ${msg}`);
  }
}

function showResetForm(error = "") {
  $("authGateLoading").hidden = true;
  $("authGateCode").hidden = true;
  $("authGateForm").hidden = true;
  $("authGateReset").hidden = false;
  const err = $("authGateResetError");
  err.textContent = error;
  err.hidden = !error;
  $("authGateResetSubmit").disabled = false;
}

function onStatus(state) {
  lastState = state;
  if (state.status === STATUS.NOT_CONFIGURED) { setLocked(false); return; }
  if (recovering) { setLocked(true); showResetForm(); return; }
  if (!state.authChecked) { showLoading("Checking your account…"); return; }

  if (!state.userId && !state.offlineSession) {
    clearTimeout(slowTimer); slowTimer = null;
    if (!unlocked && (!$("authGateForm").hidden || !$("authGateCode").hidden)) return; // keep what the user typed
    setLocked(true);
    showForm(linkError);
    linkError = "";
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
    const msg = err?.message || String(err);
    if (/invalid/i.test(msg)) showForm("Wrong email or password. If you haven't made an account yet, tap \"Create an account\" below with the email and password you want.");
    else if (/not confirmed/i.test(msg)) showForm("Your email isn't confirmed yet. Open the confirmation link we emailed you, then sign in.");
    else showForm(`Couldn't sign in: ${msg}`);
  }
}

async function createAccount() {
  const email = $("authGateEmail").value.trim();
  const password = $("authGatePassword").value;
  if (!email || password.length < 6) { showForm("Enter an email and a password of at least 6 characters, then tap Create again."); return; }
  $("authGateCreate").disabled = true;
  try {
    const result = await cloudSignUp(email, password);
    if (result?.session) {
      $("authGatePassword").value = "";
      showLoading("Account created. Loading your data…");
    } else {
      showForm(`Account created. We've emailed a confirmation link to ${email}. Open it, then sign in here with the same password.`);
    }
  } catch (err) {
    const msg = err?.message || String(err);
    showForm(/already registered|already exists/i.test(msg)
      ? "That email already has an account. Sign in, or tap \"Forgot password?\"."
      : `Couldn't create the account: ${msg}`);
  } finally {
    $("authGateCreate").disabled = false;
  }
}

async function forgotPassword() {
  const email = $("authGateEmail").value.trim();
  if (!email) { showForm("Enter your email first, then tap \"Forgot password?\"."); return; }
  try {
    await sendPasswordReset(email);
    showForm(`If ${email} has an account, a reset link is on its way. Open it on this device to choose a new password.`);
  } catch (err) {
    showForm(`Couldn't send the reset email: ${err?.message || err}`);
  }
}

async function saveNewPassword(e) {
  e.preventDefault();
  const password = $("authGateNewPassword").value;
  if (password.length < 6) { showResetForm("Use at least 6 characters."); return; }
  $("authGateResetSubmit").disabled = true;
  try {
    await updatePassword(password);
    $("authGateNewPassword").value = "";
    recovering = false;
    if (lastState) onStatus(lastState);
  } catch (err) {
    showResetForm(`Couldn't save the password: ${err?.message || err}`);
  }
}

export function setupAuthGate() {
  // A password-reset link lands here with type=recovery in the URL hash. Read it now,
  // before the Supabase client consumes and clears the hash.
  if (/type=recovery/.test(location.hash)) recovering = true;
  // An expired or already-used email link comes back with an error instead.
  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
  if (hashParams.get("error_code") || hashParams.get("error")) {
    linkError = /expired/i.test(hashParams.get("error_code") || hashParams.get("error_description") || "")
      ? "That email link has expired or was already used. Sign in, or tap \"Forgot password?\" for a new one."
      : `That email link didn't work (${hashParams.get("error_description") || hashParams.get("error_code") || hashParams.get("error")}). Sign in, or tap "Forgot password?" for a new one.`;
    mode = "email";
    history.replaceState(null, "", location.pathname + location.search);
  }
  $("authGateForm").addEventListener("submit", submit);
  $("authGateCreate").addEventListener("click", createAccount);
  $("authGateForgot").addEventListener("click", forgotPassword);
  $("authGateCode").addEventListener("submit", submitCode);
  $("authGateCodeInput").addEventListener("input", () => {
    const input = $("authGateCodeInput");
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
      $("authGateCodeError").hidden = true;
    if (input.value.length === 6) submitCode();
  });
  $("authGateUseEmail").addEventListener("click", () => { mode = "email"; showForm(); });
  $("authGateUseCode").addEventListener("click", () => { mode = "code"; showForm(); });
  $("authGateReset").addEventListener("submit", saveNewPassword);
  onSyncStatusChange(onStatus);
  onAuthStateChange((_session, event) => {
    if (event === "PASSWORD_RECOVERY") { recovering = true; setLocked(true); showResetForm(); }
  }).catch(() => {});
}
