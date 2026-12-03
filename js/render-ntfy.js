// Settings card for ntfy push notifications (More tab). Logic lives in js/ntfy.js.
import { $, esc } from "./dom.js";
import { getData, saveData } from "./data.js";
import { ntfySettings, isValidTopic, generateTopic, sendNtfyTest, syncNtfySchedule, ntfyStatus } from "./ntfy.js";

let flash = null; // { cls, text } shown once after Save / Send test
let lastFilled = null;

export function renderNtfySettings(data) {
  if (!$("ntfyCard")) return;
  const s = ntfySettings(data);
  // Only (re)fill the form when the saved settings actually changed (first render, Save, or
  // another device's sync), so unsaved edits survive the app's frequent refreshes.
  const fp = JSON.stringify(s);
  if (fp === lastFilled) { renderStatus(s); return; }
  lastFilled = fp;
  const active = document.activeElement;
  const setVal = (id, v) => { const el = $(id); if (el && el !== active) el.value = v; };
  const setChk = (id, v) => { const el = $(id); if (el) el.checked = !!v; };
  setChk("ntfyEnabled", s.enabled);
  setVal("ntfyTopic", s.topic);
  setChk("ntfyReminders", s.reminders);
  setChk("ntfyTrainingNudge", s.trainingNudge);
  setVal("ntfyNudgeTime", s.nudgeTime);
  setChk("ntfyProgression", s.progressionAlerts);
  setChk("ntfyDermaPen", s.dermaPenNudge);
  setChk("ntfyModelProtocol", s.modelProtocolNudges);
  setChk("ntfyFoodLog", s.foodLogNudge);
  setVal("ntfyServer", s.server);
  document.querySelectorAll(".ntfy-day-check").forEach(cb => { cb.checked = s.nudgeDays.includes(Number(cb.value)); });
  renderStatus(s);
}

function renderStatus(s) {
  const el = $("ntfyStatus");
  if (!el) return;
  let cls = "status-info", icon = "🔵", text = "Off. Pick a topic, subscribe to it in the ntfy app, then switch this on.";
  const st = ntfyStatus();
  if (flash) { ({ cls, text } = flash); icon = cls === "status-success" ? "✅" : cls === "status-error" ? "🔴" : "🔵"; flash = null; }
  else if (s.enabled && !isValidTopic(s.topic)) { cls = "status-error"; icon = "🔴"; text = "Topic missing or invalid (letters, numbers, - and _ only)."; }
  else if (s.enabled && st.error) { cls = "status-error"; icon = "🔴"; text = `Couldn't reach ntfy: ${st.error}. It will retry while the app is open.`; }
  else if (s.enabled) { cls = "status-success"; icon = "✅"; text = st.at ? `On. ${st.scheduled} notification(s) queued for the next 3 days.` : "On."; }
  el.innerHTML = `<div class="status-banner ${cls}"><span class="status-icon">${icon}</span><span>${esc(text)}</span></div>`;
}

function readForm() {
  const days = [...document.querySelectorAll(".ntfy-day-check")].filter(cb => cb.checked).map(cb => Number(cb.value));
  return {
    enabled: $("ntfyEnabled").checked,
    topic: $("ntfyTopic").value.trim(),
    reminders: $("ntfyReminders").checked,
    trainingNudge: $("ntfyTrainingNudge").checked,
    nudgeTime: $("ntfyNudgeTime").value || "07:30",
    nudgeDays: days,
    progressionAlerts: $("ntfyProgression").checked,
    dermaPenNudge: $("ntfyDermaPen")?.checked ?? true,
    modelProtocolNudges: $("ntfyModelProtocol")?.checked ?? true,
    foodLogNudge: $("ntfyFoodLog")?.checked ?? true,
    foodLogTime: getData()?.ntfySettings?.foodLogTime || "20:30",
    server: ($("ntfyServer").value || "https://ntfy.sh").trim()
  };
}

async function save() {
  const data = getData();
  const next = readForm();
  if (next.enabled && !isValidTopic(next.topic)) {
    flash = { cls: "status-error", text: "Add a topic first (letters, numbers, - and _ only), or tap Generate topic." };
    renderNtfySettings(data);
    return;
  }
  data.ntfySettings = next;
  saveData(data);
  const result = await syncNtfySchedule(data);
  flash = result.error
    ? { cls: "status-error", text: `Saved, but ntfy couldn't be reached: ${result.error}.` }
    : { cls: "status-success", text: next.enabled ? `Saved. ${result.scheduled} notification(s) queued for the next 3 days.` : "Saved. ntfy notifications are off." };
  renderNtfySettings(getData());
}

export function setupNtfyEventDelegation() {
  document.addEventListener("click", async e => {
    if (e.target.closest("#ntfyGenerateTopicBtn")) { $("ntfyTopic").value = generateTopic(); return; }
    if (e.target.closest("#ntfySaveBtn")) { await save(); return; }
    if (e.target.closest("#ntfyTestBtn")) {
      const data = getData();
      const form = readForm();
      try {
        await sendNtfyTest({ ...data, ntfySettings: { ...form, enabled: true } });
        flash = { cls: "status-success", text: `Test sent to "${form.topic}". If nothing arrives, check you're subscribed to exactly that topic in the ntfy app.` };
      } catch (err) {
        flash = { cls: "status-error", text: `Test failed: ${err.message || err}` };
      }
      renderNtfySettings(data);
    }
  });
}
