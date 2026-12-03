// Skincare card (Appearance tab). Every tap saves straight away, so a day's log is a few
// taps: Morning done, Night done, a skin rating, and the derma pen on Thursdays.
import { $, esc } from "./dom.js";
import { getData, saveData, uid } from "./data.js";
import { lineChart } from "./charts.js";
import {
  ensureSkincareLog, findSkincareLog, isDermaPenDay, activeProducts, lastUsedProducts,
  skinRatingInsights, describeCorrelation, stampChangedFields, MIN_DAYS_PER_GROUP, MIN_DIET_DAYS
} from "./skincare.js";

const todayISO = () => new Date().toLocaleDateString("en-CA");
let selectedDate = null;
const currentDate = () => selectedDate || todayISO();

const dayLabel = (date) => {
  const d = new Date(`${date}T12:00:00`);
  const name = d.toLocaleDateString("en-GB", { weekday: "long" });
  return date === todayISO() ? `Today, ${name}` : `${name} ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
};

function slotHtml(data, log, slot) {
  const done = slot === "am" ? log?.amDone : log?.pmDone;
  const chosen = new Set((slot === "am" ? log?.amProducts : log?.pmProducts) || []);
  const names = new Set([...activeProducts(data, slot).map(p => p.name), ...chosen]);
  const chips = [...names].map(n => `<button type="button" class="skin-chip${chosen.has(n) ? " is-on" : ""}" data-skin-product="${esc(n)}" data-skin-slot="${slot}" aria-pressed="${chosen.has(n)}">${esc(n)}</button>`).join("");
  return `
    <div class="skin-slot">
      <button type="button" class="skin-toggle${done ? " is-on" : ""}" data-skin-done="${slot}" aria-pressed="${!!done}">
        <span>${slot === "am" ? "Morning" : "Night"}</span><span class="skin-toggle-state">${done ? "Done ✓" : "Not done"}</span>
      </button>
      ${names.size ? `<div class="skin-chips">${chips}</div>` : `<p class="small">Add your products below to tick them off here.</p>`}
    </div>`;
}

export function renderSkincare(data) {
  const el = $("skincareCard");
  if (!el) return;
  const date = currentDate();
  const log = findSkincareLog(data, date);
  const penDay = isDermaPenDay(date);
  const rating = log?.rating;
  // Keep open sections and a half-typed product across re-renders (the app refreshes often).
  const open = [...el.querySelectorAll("details")].map(d => d.open);
  const draft = { name: $("skincareProductName")?.value || "", slot: $("skincareProductSlot")?.value || "both" };
  const rateButtons = Array.from({ length: 10 }, (_, i) => i + 1)
    .map(n => `<button type="button" class="${rating === n ? "is-on" : ""}" data-skin-rate="${n}" aria-pressed="${rating === n}">${n}</button>`).join("");

  el.innerHTML = `
    <div class="section-title"><h2>Skincare</h2>
      <label class="skin-date small">${esc(dayLabel(date))} <input type="date" id="skincareDate" value="${esc(date)}" max="${todayISO()}"></label>
    </div>
    ${penDay ? `<div class="status-banner ${log?.dermaPen ? "status-success" : "status-info"}"><span class="status-icon">${log?.dermaPen ? "✅" : "🪡"}</span><span>${log?.dermaPen ? "Derma pen done for this week." : "Thursday: derma pen day."}</span></div>` : ""}
    <div class="skin-slots">${slotHtml(data, log, "am")}${slotHtml(data, log, "pm")}</div>
    <button type="button" class="skin-toggle skin-pen${log?.dermaPen ? " is-on" : ""}" data-skin-pen aria-pressed="${!!log?.dermaPen}">
      <span>Derma pen</span><span class="skin-toggle-state">${log?.dermaPen ? "Done ✓" : penDay ? "Due today" : "Thursdays"}</span>
    </button>
    <div class="form-rate-row">
      <span class="form-rate-label">Skin</span>
      <div class="form-rate skin-rate" role="radiogroup" aria-label="Skin quality 1 to 10">${rateButtons}</div>
    </div>
    <p class="form-rate-hint small">Skin quality out of 10. Rate it once a day, at the same time if you can.</p>

    <details class="more-detail">
      <summary>Skin quality over time</summary>
      <div id="skincareChart">${chartHtml(data)}</div>
    </details>
    <details class="more-detail">
      <summary>What lines up with better skin</summary>
      <div>${insightsHtml(data)}</div>
    </details>
    <details class="more-detail">
      <summary>My products</summary>
      <div>${productsHtml(data)}</div>
    </details>`;
  el.querySelectorAll("details").forEach((d, i) => { if (open[i]) d.open = true; });
  if ($("skincareProductName")) { $("skincareProductName").value = draft.name; $("skincareProductSlot").value = draft.slot; }
}

function chartHtml(data) {
  const pts = [...(data.skincareLogs || [])].sort((a, b) => a.date.localeCompare(b.date)).filter(l => Number.isFinite(l.rating)).slice(-60)
    .map(l => ({ label: l.date.slice(5), value: l.rating }));
  if (pts.length < 2) return "<p class='small'>Rate your skin on two or more days to see the graph.</p>";
  return lineChart(pts, { labelEvery: Math.max(1, Math.ceil(pts.length / 6)), formatValue: v => `${v}/10` });
}

const signed = (n) => `${n > 0 ? "+" : ""}${n.toFixed(1)}`;

function insightsHtml(data) {
  const ins = skinRatingInsights(data);
  const parts = [];
  const rows = [...ins.productRows, ...ins.dermaRows];
  if (rows.length) {
    parts.push("<h3>Products</h3>", ...rows.map(r =>
      `<div class="history-item"><strong class="skin-insight-name">${esc(r.name)}</strong><br><span class="small">${r.withAvg.toFixed(1)}/10 with it (${r.nWith} days) vs ${r.withoutAvg.toFixed(1)}/10 without (${r.nWithout} days)${r.diff != null ? `, ${signed(r.diff)}` : ""}</span></div>`));
  } else {
    parts.push(`<p class="small">Product comparisons appear once a product has ${MIN_DAYS_PER_GROUP}+ rated days with it and ${MIN_DAYS_PER_GROUP}+ without.</p>`);
  }
  if (ins.dietRows.length) {
    parts.push("<h3>Previous day's diet</h3>", ...ins.dietRows.map(r =>
      `<div class="history-item"><strong class="skin-insight-name">${esc(r.label)}</strong><br><span class="small">${describeCorrelation(r.r)} (r = ${r.r.toFixed(2)}, ${r.n} days)</span></div>`));
  } else {
    parts.push(`<p class="small">Diet links appear after ${MIN_DIET_DAYS} rated days with meals logged the day before (${ins.dietDays} so far).</p>`);
  }
  parts.push("<p class='small'>These are patterns in your own logs, not proof of cause. Export for AI includes the day-by-day table for a deeper look.</p>");
  return parts.join("");
}

function productsHtml(data) {
  const list = activeProducts(data).map(p => `
    <div class="history-item skin-product-row">
      <span>${esc(p.name)} <span class="small">· ${p.slot === "both" ? "AM + PM" : p.slot.toUpperCase()}</span></span>
      <button type="button" class="secondary" data-skin-remove-product="${esc(p.id)}">Remove</button>
    </div>`).join("");
  return `
    ${list || "<p class='small'>No products yet.</p>"}
    <div class="form-grid">
      <label>Product <input id="skincareProductName" placeholder="e.g. Vitamin C serum"></label>
      <label>When <select id="skincareProductSlot"><option value="both">Morning and night</option><option value="am">Morning</option><option value="pm">Night</option></select></label>
    </div>
    <button type="button" class="secondary" id="skincareAddProduct">Add product</button>
    <p class="small">Removing a product only hides it here. Past logs keep its name.</p>`;
}

function update(mutator) {
  const data = getData();
  const log = ensureSkincareLog(data, currentDate());
  const before = structuredClone(log);
  mutator(log, data);
  stampChangedFields(before, log);
  log.updatedAt = new Date().toISOString();
  saveData(data);
  window.dispatchEvent(new CustomEvent("reacher:refresh")); // the Model protocol card reads the same day
}

export function setupSkincareEventDelegation() {
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#skincareCard")) return;
    const done = e.target.closest("[data-skin-done]");
    if (done) {
      const slot = done.dataset.skinDone;
      return update((log, data) => {
        const doneKey = slot === "am" ? "amDone" : "pmDone";
        const prodKey = slot === "am" ? "amProducts" : "pmProducts";
        log[doneKey] = !log[doneKey];
        // First tick of the day pre-selects the products used last time, so the usual routine is one tap.
        if (log[doneKey] && !(log[prodKey] || []).length) log[prodKey] = lastUsedProducts(data, slot, log.date);
      });
    }
    const chip = e.target.closest("[data-skin-product]");
    if (chip) {
      const { skinProduct: name, skinSlot: slot } = chip.dataset;
      return update(log => {
        const key = slot === "am" ? "amProducts" : "pmProducts";
        const set = new Set(log[key] || []);
        set.has(name) ? set.delete(name) : set.add(name);
        log[key] = [...set];
        if (set.size) log[slot === "am" ? "amDone" : "pmDone"] = true;
      });
    }
    if (e.target.closest("[data-skin-pen]")) return update(log => { log.dermaPen = !log.dermaPen; });
    const rate = e.target.closest("[data-skin-rate]");
    if (rate) {
      const n = Number(rate.dataset.skinRate);
      return update(log => { log.rating = log.rating === n ? null : n; });
    }
    if (e.target.closest("#skincareAddProduct")) {
      const name = $("skincareProductName").value.trim();
      if (!name) { $("skincareProductName").focus(); return; }
      const data = getData();
      if (!Array.isArray(data.skincareProducts)) data.skincareProducts = [];
      const now = new Date().toISOString();
      const existing = data.skincareProducts.find(p => p.name.toLowerCase() === name.toLowerCase());
      if (existing) Object.assign(existing, { active: true, slot: $("skincareProductSlot").value, updatedAt: now });
      else data.skincareProducts.push({ id: uid(), name, slot: $("skincareProductSlot").value, active: true, createdAt: now, updatedAt: now });
      $("skincareProductName").value = "";
      saveData(data);
      renderSkincare(data);
      return;
    }
    const rm = e.target.closest("[data-skin-remove-product]");
    if (rm) {
      const data = getData();
      const p = (data.skincareProducts || []).find(x => x.id === rm.dataset.skinRemoveProduct);
      if (p) { p.active = false; p.updatedAt = new Date().toISOString(); saveData(data); renderSkincare(data); }
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "skincareDate") return;
    const v = e.target.value;
    selectedDate = v && v !== todayISO() ? v : null;
    renderSkincare(getData());
  });
}
