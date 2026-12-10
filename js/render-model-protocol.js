// Model protocol card (Appearance tab). Logic lives in model-protocol.js. Ticks share the
// day's skincare record, so the morning/night routine and derma pen are ticked once (in the
// Skincare card) and count here too.
import { $, esc } from "./dom.js";
import { getData, saveData } from "./data.js";
import { lineChart } from "./charts.js";
import { ensureSkincareLog, stampChangedFields } from "./skincare.js";
import {
  protocolSettings, BANNED_GROUPS, foodSlips, supplementConflicts, dailyProtocolScore,
  weeklyProgress, protocolScoreHistory
} from "./model-protocol.js";

const todayISO = () => new Date().toLocaleDateString("en-CA");

export function renderModelProtocol(data) {
  const el = $("modelProtocolCard");
  if (!el) return;
  const open = [...el.querySelectorAll("details")].map(d => d.open);
  const draftWatch = $("protocolWatchInput")?.value || "";
  const s = protocolSettings(data);
  const date = todayISO();
  const score = dailyProtocolScore(data, date);
  const slips = foodSlips(data, date);
  const conflicts = supplementConflicts(data);
  const weekly = weeklyProgress(data, date);

  const itemRow = (i) => {
    if (i.computed) {
      return `<div class="protocol-item ${i.done ? "is-on" : "is-off"}"><span>${esc(i.label)}</span><span class="skin-toggle-state">${i.done ? "Clean ✓" : `${slips.length} slip${slips.length === 1 ? "" : "s"}`}</span></div>`;
    }
    if (i.fromSkincare) {
      return `<div class="protocol-item ${i.done ? "is-on" : ""}"><span>${esc(i.label)}</span><span class="skin-toggle-state">${i.done ? "Done ✓" : "Tick in Skincare"}</span></div>`;
    }
    const label = i.key === "water" ? `Water ${s.waterTargetL} L` : i.key === "lightsOut" ? `Lights out by ${s.lightsOut}` : i.label;
    return `<button type="button" class="skin-toggle protocol-toggle${i.done ? " is-on" : ""}" data-protocol-tick="${i.key}" aria-pressed="${i.done}"><span>${esc(label)}</span><span class="skin-toggle-state">${i.done ? "Done ✓" : "Tap when done"}</span></button>`;
  };

  el.innerHTML = `
    <div class="section-title"><h2>Model Protocol</h2><span class="protocol-score">${score.pct}%</span></div>
    <p class="small">Today: ${score.done} of ${score.total} done. Clear skin comes from the same few things done every day.</p>
    ${conflicts.length ? `<div class="status-banner status-error"><span class="status-icon">⚠️</span><span>${esc(conflicts.join(", "))} is still an active supplement, but whey and casein are off the protocol (only A2 dairy is allowed). Swap to a non-dairy protein (egg, beef or pea isolate).</span></div><button type="button" class="secondary" data-protocol-pause-dairy>Pause ${esc(conflicts.join(", "))}</button>` : ""}
    <div class="protocol-list">${score.items.map(itemRow).join("")}</div>

    <h3>This week</h3>
    <div class="protocol-weekly">${weekly.map(w => `
      <button type="button" class="skin-toggle protocol-toggle${(findToday(data)?.[w.key]) ? " is-on" : ""}" data-protocol-tick="${w.key}">
        <span title="${esc(w.hint || "")}">${esc(w.label)}</span><span class="skin-toggle-state">${w.count}/${w.target} this week</span>
      </button>`).join("")}</div>

    ${slips.length ? `<h3>Food slips today</h3>${slips.map(x => `<div class="history-item"><strong class="skin-insight-name">${esc(x.groups.join(", "))}</strong><br><span class="small">${esc(x.time)} ${esc(x.text)}</span></div>`).join("")}` : ""}

    <details class="more-detail">
      <summary>Protocol score over time</summary>
      <div>${historyChart(data)}</div>
    </details>
    <details class="more-detail">
      <summary>Food rules</summary>
      <div>
        <p class="small">Logged meals are checked against these. Untick a rule to stop checking it.</p>
        ${BANNED_GROUPS.map(g => `<label class="checklist-row"><input type="checkbox" data-protocol-rule="${g.key}" ${s.bannedGroups[g.key] ? "checked" : ""}><span>No ${esc(g.label.charAt(0).toLowerCase() + g.label.slice(1))}</span></label>`).join("")}
        <h3>Watch list</h3>
        <p class="small">Suspected triggers. Bring back one at a time for 5 to 7 days and watch your skin rating.</p>
        ${s.watchFoods.map((f, i) => `<div class="history-item skin-product-row"><span>${esc(f)}</span><button type="button" class="secondary" data-protocol-unwatch="${i}">Remove</button></div>`).join("") || "<p class='small'>Nothing on the watch list.</p>"}
        <div class="form-grid"><label>Add a food <input id="protocolWatchInput" placeholder="e.g. eggs"></label></div>
        <button type="button" class="secondary" id="protocolWatchAdd">Add to watch list</button>
      </div>
    </details>
    <details class="more-detail">
      <summary>Times and targets</summary>
      <div class="form-grid">
        <label>Morning nudge <input type="time" data-protocol-setting="amTime" value="${esc(s.amTime)}"></label>
        <label>Night nudge <input type="time" data-protocol-setting="pmTime" value="${esc(s.pmTime)}"></label>
        <label>Lights out <input type="time" data-protocol-setting="lightsOut" value="${esc(s.lightsOut)}"></label>
        <label>Water target (L) <input type="number" min="1" max="8" step="0.5" data-protocol-setting="waterTargetL" value="${esc(s.waterTargetL)}"></label>
      </div>
      <p class="small">ntfy sends the morning and night nudges, a Wednesday night "no actives before the pen" reminder and the Thursday derma pen reminder. Each is skipped once you've ticked it. Switch them off in More, Notifications.</p>
    </details>
    <details class="more-detail">
      <summary>Why these rules</summary>
      <div class="small">
        <p>Gut health comes first. Your clearest skin (summer 2025) came on the same whole-food meals every day at target macros, raw A2 milk, kefir, homemade sauerkraut and berries, with beef tallow and sunscreen as the only things on your face. So A2 dairy (raw A2 milk, kefir) is allowed; A1 dairy, whey and casein stay out.</p>
        <p>Daily sunscreen has the strongest evidence of any habit for skin quality and slower skin ageing. Ordinary A1 dairy (milk and whey especially) and high-sugar, high-glycaemic food have the most consistent links to acne. Your own July logs showed breakouts with pre-made food and clear skin on whole food. Oily fish gives omega-3. A clean pillowcase cuts the oil and bacteria your face sits on every night.</p>
        <p>Retinol and acids make skin more sensitive, so skip them the night before and after the derma pen and use SPF after it.</p>
        <p>This is a habit tracker, not medical advice. If breakouts turn deep, painful or cystic, or don't settle in a few weeks, see a GP or dermatologist. Hormonal changes, including your current cycle, can raise oil and acne, and that's worth telling them about.</p>
      </div>
    </details>`;
  el.querySelectorAll("details").forEach((d, i) => { if (open[i]) d.open = true; });
  if ($("protocolWatchInput")) $("protocolWatchInput").value = draftWatch;
}

function findToday(data) {
  return (data.skincareLogs || []).find(l => l.date === todayISO());
}

function historyChart(data) {
  const pts = protocolScoreHistory(data).map(h => ({ label: h.date.slice(5), value: h.pct }));
  if (pts.length < 2) return "<p class='small'>Your score shows here after a couple of days.</p>";
  return lineChart(pts, { labelEvery: Math.max(1, Math.ceil(pts.length / 6)), formatValue: v => `${v}%` });
}

function saveSettings(mutator) {
  const data = getData();
  const s = protocolSettings(data);
  mutator(s);
  data.modelProtocol = s;
  saveData(data);
  renderModelProtocol(data);
}

export function setupModelProtocolEventDelegation() {
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#modelProtocolCard")) return;
    const tick = e.target.closest("[data-protocol-tick]");
    if (tick) {
      const data = getData();
      const log = ensureSkincareLog(data, todayISO());
      const before = structuredClone(log);
      const key = tick.dataset.protocolTick;
      log[key] = !log[key];
      stampChangedFields(before, log);
      log.updatedAt = new Date().toISOString();
      saveData(data);
      window.dispatchEvent(new CustomEvent("reacher:refresh"));
      return;
    }
    if (e.target.closest("[data-protocol-pause-dairy]")) {
      const data = getData();
      const now = new Date().toISOString();
      (data.supplements || []).forEach(x => {
        if (x.active && /\b(whey|casein)\b/i.test(x.supplementName || x.name || "")) { x.active = false; x.updatedAt = now; }
      });
      saveData(data);
      window.dispatchEvent(new CustomEvent("reacher:refresh"));
      return;
    }
    const unwatch = e.target.closest("[data-protocol-unwatch]");
    if (unwatch) return saveSettings(s => { s.watchFoods.splice(Number(unwatch.dataset.protocolUnwatch), 1); });
    if (e.target.closest("#protocolWatchAdd")) {
      const v = $("protocolWatchInput").value.trim();
      if (!v) return;
      $("protocolWatchInput").value = "";
      saveSettings(s => { if (!s.watchFoods.includes(v)) s.watchFoods.push(v); });
    }
  });
  document.addEventListener("change", (e) => {
    if (!e.target.closest?.("#modelProtocolCard")) return;
    const rule = e.target.dataset.protocolRule;
    if (rule) return saveSettings(s => { s.bannedGroups[rule] = e.target.checked; });
    const key = e.target.dataset.protocolSetting;
    if (key && e.target.value !== "") saveSettings(s => { s[key] = key === "waterTargetL" ? Number(e.target.value) : e.target.value; });
  });
}
