// Aesthetic Protocol — Cardio / Leanness Integration Update: Day 7 dedicated cardio session
// UI and the Day 5 post-lifting cardio finisher. Deliberately mirrors the app's existing
// "hardcore/scientific" card/badge/status-banner styling rather than introducing a new
// design language (directive requirement).
import { $, esc } from "./dom.js";
import { getData, saveData, uid } from "./data.js";
import {
  CARDIO_NODES, cardioSessionsForSlot, evaluateCardioProgression,
  cardioInterferenceCheck, adaptiveCardioRecommendation
} from "./cardio.js";

const refreshAll = () => window.dispatchEvent(new CustomEvent("reacher:refresh"));

const RECOMMENDATION_LABELS = {
  maintain: "Maintain Cardio", reduce: "Reduce Cardio", increase: "Increase Slightly",
  "insufficient-data": "Not Enough Data Yet"
};

function fieldId(slot, name) { return `cardio-${slot}-${name}`; }

function targetBlockHtml(slot, progression) {
  const node = CARDIO_NODES[slot];
  return `
    <div class="badge-row">
      <span class="badge">Current: ${progression.currentDurationTarget} MIN</span>
      <span class="badge">Target range: ${node.durationRangeMin}–${node.durationRangeMax} MIN</span>
      <span class="badge">Intensity: ${esc(node.intensity)}</span>
      <span class="badge">Previous session: ${progression.previousSessionMinutes != null ? `${progression.previousSessionMinutes} MIN` : "--"}</span>
    </div>`;
}

function feedbackSelect(id, label) {
  return `<label class="small">${esc(label)} (1-5)
    <select id="${id}"><option value="">Not set</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select>
  </label>`;
}

function logFormHtml(slot) {
  const node = CARDIO_NODES[slot];
  return `
    <div class="form-grid">
      <label class="small">Duration (min)<input type="number" id="${fieldId(slot, "duration")}" min="0" placeholder="${node.defaultDurationTarget}"></label>
      <label class="small">Machine level (optional)<input type="number" id="${fieldId(slot, "level")}" min="0"></label>
      <label class="small">Avg heart rate (optional)<input type="number" id="${fieldId(slot, "avgHr")}" min="0"></label>
      <label class="small">Calories displayed (optional)<input type="number" id="${fieldId(slot, "calories")}" min="0"></label>
      <label class="small">Distance/floors/steps (optional)<input type="number" id="${fieldId(slot, "distance")}" min="0"></label>
    </div>
    <div class="form-grid">
      ${feedbackSelect(fieldId(slot, "cardioEffort"), "Cardiovascular Effort")}
      ${feedbackSelect(fieldId(slot, "quadFatigue"), "Quad Fatigue")}
      ${feedbackSelect(fieldId(slot, "gluteFatigue"), "Glute Fatigue")}
      ${feedbackSelect(fieldId(slot, "calfFatigue"), "Calf Fatigue")}
      ${feedbackSelect(fieldId(slot, "overallFatigue"), "Overall Fatigue")}
    </div>
    <div class="checklist-row"><input type="checkbox" id="${fieldId(slot, "couldContinue")}"><span>Could you have continued?</span></div>
    <div class="checklist-row"><input type="checkbox" id="${fieldId(slot, "pain")}"><span>Any pain or discomfort?</span></div>
    <input type="text" id="${fieldId(slot, "notes")}" placeholder="Note (optional)">
    <div class="actions">
      <button type="button" data-save-cardio="${slot}">Save ${esc(node.exerciseName)} Session</button>
    </div>`;
}

function historyEntryHtml(entry) {
  const parts = [`${esc(entry.date)}`, `${entry.durationMinutes ?? "--"} min`];
  if (entry.machineLevel != null) parts.push(`Level ${entry.machineLevel}`);
  if (entry.cardioEffort != null) parts.push(`Cardio effort ${entry.cardioEffort}/5`);
  const legFatigueParts = [entry.quadFatigue, entry.gluteFatigue, entry.calfFatigue].filter(v => v != null);
  if (legFatigueParts.length) parts.push(`Leg fatigue ${Math.round((legFatigueParts.reduce((a, b) => a + b, 0) / legFatigueParts.length) * 10) / 10}/5`);
  if (entry.pain) parts.push("Pain reported");
  return `<p class="small">${parts.map(esc).join(" · ")}</p>`;
}

function historyHtml(cardioLogs, slot, limit = 8) {
  const sessions = cardioSessionsForSlot(cardioLogs, slot).slice(0, limit);
  if (!sessions.length) return `<p class="small">No sessions logged yet.</p>`;
  return sessions.map(historyEntryHtml).join("");
}

function interferenceBannerHtml(check) {
  if (!check.fired) return "";
  return `<div class="status-banner status-warning"><span class="status-icon">🟠</span><span>
    ${esc(check.message)} ${esc(check.suggestion)}
  </span></div>`;
}

function adaptiveRecommendationHtml(rec) {
  const cls = rec.recommendation === "reduce" ? "status-warning" : rec.recommendation === "increase" ? "status-info" : rec.recommendation === "maintain" ? "status-success" : "status-neutral";
  const icon = rec.recommendation === "reduce" ? "🟠" : rec.recommendation === "increase" ? "🔵" : rec.recommendation === "maintain" ? "🟢" : "⚪";
  return `<div class="status-banner ${cls}"><span class="status-icon">${icon}</span><span>
    <strong>${esc(RECOMMENDATION_LABELS[rec.recommendation])}</strong> — ${esc(rec.message)}
  </span></div>`;
}

/** Day 7 - Cardio / Step Machine: the dedicated seventh weekly session. */
export function renderCardioDay(data) {
  const el = $("cardioDaySection");
  if (!el) return;
  const node = CARDIO_NODES.day7;
  const progression = evaluateCardioProgression(data.cardioLogs, "day7");
  const interference = cardioInterferenceCheck(data);
  const adaptive = adaptiveCardioRecommendation(data);

  el.innerHTML = `
    <section class="card">
      <p class="eyebrow">DAY 7</p>
      <h2>CARDIO / LEANNESS</h2>
      <h3>${esc(node.exerciseName)}</h3>
      ${targetBlockHtml("day7", progression)}
      <p class="small">Cardiovascular stimulus, not leg muscular fatigue. You should generally finish feeling additional work would have been possible.</p>
      ${interferenceBannerHtml(interference)}
      ${adaptiveRecommendationHtml(adaptive)}
      ${logFormHtml("day7")}
    </section>
    <section class="card">
      <h2>STEP MACHINE HISTORY</h2>
      <div id="cardioDay7History">${historyHtml(data.cardioLogs, "day7")}</div>
    </section>`;
}

/** Day 5 - Upper C's optional cardio finisher, shown only after that day's resistance exercises. */
export function renderCardioFinisher(data) {
  const el = $("cardioFinisherSlot");
  if (!el) return;
  const node = CARDIO_NODES.day5Finisher;
  const progression = evaluateCardioProgression(data.cardioLogs, "day5Finisher");

  el.innerHTML = `
    <section class="card cardio-finisher-card">
      <p class="eyebrow">AFTER LIFTING</p>
      <h2>CARDIO FINISHER</h2>
      <h3>${esc(node.exerciseName)}</h3>
      ${targetBlockHtml("day5Finisher", progression)}
      <p class="small">Complete the full Upper C resistance workout above first — this is a small additional stimulus, not another hypertrophy exercise.</p>
      ${logFormHtml("day5Finisher")}
      <details class="category-section">
        <summary><strong>Recent Sessions</strong></summary>
        <div>${historyHtml(data.cardioLogs, "day5Finisher", 5)}</div>
      </details>
    </section>`;
}

function numOrNull(id) {
  const el = $(id);
  if (!el || el.value === "") return null;
  return Number(el.value);
}

export function saveCardioSession(slot) {
  const data = getData();
  const now = new Date();
  const entry = {
    id: uid(),
    date: now.toLocaleDateString("en-CA"),
    slot,
    exerciseName: CARDIO_NODES[slot].exerciseName,
    durationMinutes: numOrNull(fieldId(slot, "duration")),
    machineLevel: numOrNull(fieldId(slot, "level")),
    avgHeartRate: numOrNull(fieldId(slot, "avgHr")),
    caloriesDisplayed: numOrNull(fieldId(slot, "calories")),
    distanceOrFloors: numOrNull(fieldId(slot, "distance")),
    cardioEffort: numOrNull(fieldId(slot, "cardioEffort")),
    quadFatigue: numOrNull(fieldId(slot, "quadFatigue")),
    gluteFatigue: numOrNull(fieldId(slot, "gluteFatigue")),
    calfFatigue: numOrNull(fieldId(slot, "calfFatigue")),
    overallFatigue: numOrNull(fieldId(slot, "overallFatigue")),
    couldContinue: !!$(fieldId(slot, "couldContinue"))?.checked,
    pain: !!$(fieldId(slot, "pain"))?.checked,
    notes: $(fieldId(slot, "notes"))?.value || "",
    completed: true,
    createdAt: now.toISOString()
  };
  data.cardioLogs.push(entry);
  saveData(data);
  refreshAll();
}

export function setupCardioEventDelegation() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-save-cardio]");
    if (btn) { saveCardioSession(btn.dataset.saveCardio); }
  });
}
