// ntfy push notifications (https://ntfy.sh).
//
// The app is a static page, so it can't push anything while it's closed. ntfy can: it
// accepts a message now with a delivery time up to 3 days ahead and sends it to the
// phone's ntfy app at that time. Each time the app is open it (re)schedules the next
// ~3 days of notifications.
//
// Every scheduled notification has a deterministic ntfy sequence ID (e.g. one reminder
// slot on one date). Publishing the same sequence ID again REPLACES the scheduled message
// instead of adding another, and a DELETE on it cancels it. That is what keeps two
// devices (phone + laptop, both synced) from sending duplicates: they schedule the same
// IDs, so the last one simply wins.
//
// What gets sent (Lewis's choice, Dec 2026): his existing reminders, a training-day nudge
// naming the session and any lift ready to add load, and a heads-up after a saved workout
// when a lift has earned a load increase. Added later: a Thursday derma pen reminder, and
// an evening nudge to send Claude the day's food list (skipped once the day is logged).
//
// Settings live in the synced blob (data.ntfySettings) so every device uses the same
// topic. What THIS device last scheduled lives in localStorage only.

import { exercisesReadyToIncrease } from "./calculations.js";
import { DERMA_PEN_WEEKDAY, findSkincareLog } from "./skincare.js";
import { protocolSettings } from "./model-protocol.js";

export const NTFY_DEFAULTS = {
  enabled: false,
  server: "https://ntfy.sh",
  topic: "",
  reminders: true,
  trainingNudge: true,
  nudgeTime: "07:30",
  nudgeDays: [1, 2, 3, 4, 5, 6],
  progressionAlerts: true,
  dermaPenNudge: true,
  dermaPenTime: "19:00",
  modelProtocolNudges: true,
  foodLogNudge: true,
  foodLogTime: "20:30"
};

const STATE_KEY = "projectReacher.ntfyScheduled";
const HORIZON_MS = 71 * 60 * 60 * 1000;   // ntfy.sh allows up to 3 days; stay inside it
const MIN_LEAD_MS = 60 * 1000;            // ntfy needs at least 10s; keep a margin
const MAX_PUBLISHES_PER_RUN = 40;         // ntfy.sh: 60-request burst, 250 messages/day

export function ntfySettings(data) {
  const s = { ...NTFY_DEFAULTS, ...(data?.ntfySettings || {}) };
  s.server = String(s.server || NTFY_DEFAULTS.server).trim().replace(/\/+$/, "") || NTFY_DEFAULTS.server;
  s.topic = String(s.topic || "").trim();
  if (!Array.isArray(s.nudgeDays)) s.nudgeDays = [...NTFY_DEFAULTS.nudgeDays];
  return s;
}

export function ntfyReady(data) {
  const s = ntfySettings(data);
  return s.enabled && isValidTopic(s.topic);
}

/** True when reminders go out through ntfy, so the in-tab browser notification should stay quiet. */
export function ntfyHandlesReminders(data) {
  return ntfyReady(data) && ntfySettings(data).reminders;
}

export function isValidTopic(topic) {
  return /^[-_A-Za-z0-9]{1,64}$/.test(topic || "");
}

export function generateTopic() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return "reacher-" + Array.from(bytes, b => b.toString(36).padStart(2, "0")).join("").slice(0, 18);
}

const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const safeId = s => String(s).replace(/[^A-Za-z0-9]/g, "").slice(-20) || "x";

function atLocal(day, hhmm) {
  const [h, m] = String(hhmm || "").split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m, 0, 0);
  return d;
}

function reminderOnDay(r, day) {
  const dow = day.getDay();
  const rule = r.repeatRule || "daily";
  if (rule === "weekdays" && !(dow >= 1 && dow <= 5)) return false;
  if (rule === "weekends" && !(dow === 0 || dow === 6)) return false;
  if (rule === "custom" && !(r.daysOfWeek || []).includes(dow)) return false;
  const iso = isoDay(day);
  if (r.startDate && iso < r.startDate) return false;
  if (r.endDate && iso > r.endDate) return false;
  return true;
}

/** Programme days in order, and the day after the last logged session (same rule as the Dashboard's Next Workout). */
function nextProgramDayIndex(data) {
  const days = Object.keys(data.trainingProgram || {});
  if (!days.length) return { days, start: -1 };
  const last = (data.workouts || []).filter(w => !w.isCardio).at(-1);
  let start = 0;
  if (last) {
    const idx = days.indexOf(last.programDay || last.day);
    start = idx >= 0 ? (idx + 1) % days.length : 0;
  }
  return { days, start };
}

function readyLiftsFor(data, exerciseNames) {
  const names = new Set(exerciseNames);
  return exercisesReadyToIncrease(data.workouts || [], data.exercises || [])
    .filter(r => names.has(r.name))
    .map(r => r.name);
}

/**
 * Everything that should currently be scheduled on ntfy, as plain objects. Pure apart
 * from reading `data`, so it can be unit-tested. `now` is a Date.
 */
export function buildNtfyPlan(data, now = new Date(), { clickUrl = null } = {}) {
  const s = ntfySettings(data);
  if (!s.enabled || !isValidTopic(s.topic)) return [];
  const plan = [];
  const from = now.getTime() + MIN_LEAD_MS;
  const to = now.getTime() + HORIZON_MS;
  const days = [0, 1, 2, 3].map(i => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
  const inWindow = d => d && d.getTime() >= from && d.getTime() <= to;

  if (s.reminders) {
    (data.reminders || []).forEach(r => {
      if (!r || !r.enabled || r.suggested) return;
      const times = [r.scheduledTime, ...(r.additionalTimes || [])].filter(Boolean);
      days.forEach(day => {
        if (!reminderOnDay(r, day)) return;
        times.forEach(t => {
          const at = atLocal(day, t);
          if (!inWindow(at)) return;
          plan.push({
            seq: `pr-r-${safeId(r.id)}-${ymd(day)}${String(t).replace(":", "")}`,
            at: at.toISOString(),
            title: r.title || "Reminder",
            message: r.description || "Time for your scheduled reminder.",
            tags: ["alarm_clock"], priority: 3, click: clickUrl
          });
        });
      });
    });
  }

  if (s.trainingNudge) {
    const { days: programDays, start } = nextProgramDayIndex(data);
    if (start >= 0) {
      // The next nudge gets the next session in rotation; each later nudge assumes the one
      // before it was trained. Logging a workout (or skipping one) re-plans everything, and
      // republishing the same sequence ID replaces the queued message.
      let offset = 0;
      days.forEach(day => {
        if (!(s.nudgeDays || []).includes(day.getDay())) return;
        const at = atLocal(day, s.nudgeTime);
        if (!inWindow(at)) return;
        const sessionName = programDays[(start + offset) % programDays.length];
        offset++;
        const rows = data.trainingProgram[sessionName] || [];
        const ready = readyLiftsFor(data, rows.map(r => r.name));
        const lines = [`${rows.length} exercises, aim for 6-10 reps per set.`];
        if (ready.length) lines.push(`Ready to add load: ${ready.join(", ")}.`);
        plan.push({
          seq: `pr-t-${ymd(day)}`,
          at: at.toISOString(),
          title: `Training today: ${sessionName}`,
          message: lines.join("\n"),
          tags: ["muscle"], priority: 3, click: clickUrl
        });
      });
    }
  }

  if (s.dermaPenNudge) {
    days.forEach(day => {
      if (day.getDay() !== DERMA_PEN_WEEKDAY) return;
      if (findSkincareLog(data, isoDay(day))?.dermaPen) return; // already done: nothing to nag about
      const at = atLocal(day, s.dermaPenTime);
      if (!inWindow(at)) return;
      plan.push({
        seq: `pr-dp-${ymd(day)}`,
        at: at.toISOString(),
        title: "Derma pen tonight",
        message: "It's Thursday. Tick it off in Appearance > Skincare once it's done.",
        tags: ["sparkles"], priority: 3, click: clickUrl
      });
    });
  }

  const mp = protocolSettings(data);
  if (s.modelProtocolNudges && mp.enabled) {
    days.forEach(day => {
      const log = findSkincareLog(data, isoDay(day)) || {};
      const push = (seq, hhmm, title, message, tags) => {
        const at = atLocal(day, hhmm);
        if (inWindow(at)) plan.push({ seq: `${seq}-${ymd(day)}`, at: at.toISOString(), title, message, tags, priority: 3, click: clickUrl });
      };
      if (!(log.spf && log.amDone)) push("pr-mam", mp.amTime, "Morning: SPF and skincare", "SPF 30+ and your morning routine. Tick them in Appearance.", ["sunny"]);
      if (!log.pmDone) {
        const penTomorrow = day.getDay() === (DERMA_PEN_WEEKDAY + 6) % 7;
        push("pr-mpm", mp.pmTime, "Night skincare",
          penTomorrow ? "Night routine, but no retinol or acids tonight: derma pen tomorrow." : `Night routine, then lights out by ${mp.lightsOut}.`, ["crescent_moon"]);
      }
    });
  }

  if (s.foodLogNudge) {
    days.forEach(day => {
      const iso = isoDay(day);
      if ((data.mealLogs || []).some(m => m && m.date === iso && !m.isDraft)) return; // day already logged
      const at = atLocal(day, s.foodLogTime);
      if (!inWindow(at)) return;
      plan.push({
        seq: `pr-food-${ymd(day)}`,
        at: at.toISOString(),
        title: "Log today's food",
        message: "Send Claude what you ate today. Rough amounts are fine; it works out the macros and logs the day.",
        tags: ["fork_and_knife"], priority: 3, click: clickUrl
      });
    });
  }

  return plan.sort((a, b) => a.at.localeCompare(b.at));
}

/** Immediate heads-up after a saved workout, or null when nothing earned a load increase. */
export function buildProgressionAlert(data, workout, { clickUrl = null } = {}) {
  const s = ntfySettings(data);
  if (!s.enabled || !isValidTopic(s.topic) || !s.progressionAlerts || !workout) return null;
  const ready = readyLiftsFor(data, (workout.exercises || []).map(e => e.name));
  if (!ready.length) return null;
  return {
    seq: `pr-p-${safeId(workout.id)}`,
    at: null,
    title: ready.length === 1 ? `Add load next time: ${ready[0]}` : `Add load next time on ${ready.length} lifts`,
    message: `Both sets hit the top of the 6-10 range with good form: ${ready.join(", ")}. Go up one increment next session.`,
    tags: ["chart_with_upwards_trend"], priority: 3, click: clickUrl
  };
}

// ---------- network ----------

function body(settings, item) {
  const msg = { topic: settings.topic, sequence_id: item.seq, title: item.title, message: item.message, tags: item.tags, priority: item.priority };
  if (item.click) msg.click = item.click;
  if (item.at) msg.delay = String(Math.floor(Date.parse(item.at) / 1000));
  return JSON.stringify(msg);
}

// JSON publish goes to the server root. No custom headers and a text/plain body keep it a
// "simple" cross-origin request, so the browser sends it without a CORS preflight.
async function publish(settings, item) {
  const res = await fetch(settings.server + "/", { method: "POST", body: body(settings, item) });
  if (!res.ok) throw new Error(`ntfy answered ${res.status}`);
}

async function cancel(settings, seq) {
  const url = `${settings.server}/${encodeURIComponent(settings.topic)}/${encodeURIComponent(seq)}/delete`;
  try { await fetch(url); } catch { /* best-effort: a missed cancel just means one stray notification */ }
}

function readState() {
  try { return JSON.parse(localStorage.getItem(STATE_KEY) || "null") || { key: null, items: {} }; }
  catch { return { key: null, items: {} }; }
}
function writeState(state) {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
}

const itemFingerprint = item => JSON.stringify([item.at, item.title, item.message, item.click]);

export function appUrl() {
  try { return location.origin + location.pathname; } catch { return null; }
}

let lastResult = { at: null, scheduled: 0, error: null };
export const ntfyStatus = () => lastResult;

let running = null;
/** Brings ntfy in line with buildNtfyPlan(): publishes new/changed items, cancels dropped ones. */
export function syncNtfySchedule(data) {
  if (running) return running;
  running = (async () => {
    const s = ntfySettings(data);
    const state = readState();
    const key = `${s.server}/${s.topic}`;
    const nowMs = Date.now();

    // Topic changed or ntfy switched off: cancel what this device scheduled on the old topic.
    if (state.key && (state.key !== key || !ntfyReady(data))) {
      const [oldServer, oldTopic] = [state.key.slice(0, state.key.lastIndexOf("/")), state.key.slice(state.key.lastIndexOf("/") + 1)];
      await Promise.all(Object.entries(state.items)
        .filter(([, v]) => Date.parse(v.at) > nowMs)
        .map(([seq]) => cancel({ server: oldServer, topic: oldTopic }, seq)));
      state.key = null; state.items = {};
    }
    if (!ntfyReady(data)) { writeState(state); lastResult = { at: new Date().toISOString(), scheduled: 0, error: null }; return lastResult; }
    state.key = key;

    const plan = buildNtfyPlan(data, new Date(nowMs), { clickUrl: appUrl() });
    const wanted = new Set(plan.map(p => p.seq));
    let published = 0, error = null;
    for (const item of plan) {
      const fp = itemFingerprint(item);
      if (state.items[item.seq]?.fp === fp) continue;
      if (published >= MAX_PUBLISHES_PER_RUN) break;
      try {
        await publish(s, item);
        state.items[item.seq] = { fp, at: item.at };
        published++;
      } catch (err) { error = err.message || String(err); break; }
    }
    for (const [seq, v] of Object.entries(state.items)) {
      if (wanted.has(seq)) continue;
      if (Date.parse(v.at) > nowMs) await cancel(s, seq);
      delete state.items[seq];
    }
    writeState(state);
    lastResult = { at: new Date().toISOString(), scheduled: plan.length, error };
    return lastResult;
  })().finally(() => { running = null; });
  return running;
}

export async function sendNtfyNow(data, item) {
  const s = ntfySettings(data);
  if (!s.enabled || !isValidTopic(s.topic) || !item) return false;
  try { await publish(s, item); return true; } catch (err) { console.warn("[Project Reacher] ntfy send failed", err); return false; }
}

export async function sendNtfyTest(data) {
  const s = ntfySettings(data);
  if (!isValidTopic(s.topic)) throw new Error("Set a topic first (letters, numbers, - and _ only).");
  await publish(s, {
    seq: `pr-test-${Date.now()}`, at: null,
    title: "Project Reacher is connected",
    message: "Reminders and training nudges will arrive here, even with the app closed.",
    tags: ["white_check_mark"], priority: 3, click: appUrl()
  });
}

let debounce = null;
/** Re-plan shortly after data changes, on load, and every 30 minutes while the app is open. */
export function startNtfyScheduler(getData) {
  const run = () => syncNtfySchedule(getData()).catch(err => console.warn("[Project Reacher] ntfy schedule failed", err));
  const soon = () => { clearTimeout(debounce); debounce = setTimeout(run, 4000); };
  window.addEventListener("reacher:data-changed", soon);
  window.addEventListener("reacher:remote-applied", soon);
  setInterval(run, 30 * 60 * 1000);
  setTimeout(run, 2000);
}
