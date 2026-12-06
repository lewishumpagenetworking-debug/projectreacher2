import { $, esc } from "./dom.js";
import { getData, saveData, uid } from "./data.js";
import { resizeImage } from "./render-body.js";

const refreshAll = () => window.dispatchEvent(new CustomEvent("reacher:refresh"));
const todayISO = () => new Date().toLocaleDateString("en-CA");

export function saveSkinLog() {
  const data = getData();
  const now = new Date().toISOString();
  data.skinLogs.push({
    id: uid(),
    date: todayISO(),
    skinCondition: $("skinCondition").value === "" ? null : Number($("skinCondition").value),
    oiliness: $("skinOiliness").value === "" ? null : Number($("skinOiliness").value),
    hydration: $("skinHydration").value === "" ? null : Number($("skinHydration").value),
    breakouts: $("skinBreakouts").value === "" ? null : Number($("skinBreakouts").value),
    triggers: $("skinTriggers").value,
    notes: $("skinNotes").value,
    createdAt: now, updatedAt: now
  });
  saveData(data);
  ["skinCondition", "skinOiliness", "skinHydration", "skinBreakouts", "skinTriggers", "skinNotes"].forEach(id => $(id).value = "");
  refreshAll();
  alert("Skin log saved.");
}

export function renderSkinLogHistory(data) {
  const el = $("skinLogHistory");
  if (!el) return;
  el.innerHTML = data.skinLogs.slice().reverse().slice(0, 20).map(s => `
    <div class="history-item">
      <strong>${esc(s.date)}</strong> · Condition ${s.skinCondition ?? "-"}/5 · Oiliness ${s.oiliness ?? "-"}/5 · Hydration ${s.hydration ?? "-"}/5 · Breakouts ${s.breakouts ?? "-"}
      ${s.triggers ? `<br>Possible triggers: ${esc(s.triggers)}` : ""}
      ${s.notes ? `<br>${esc(s.notes)}` : ""}
      <div class="actions"><button class="danger" data-delete="skinLogs" data-id="${s.id}">Delete</button></div>
    </div>`).join("") || "<p class='small'>No skin logs yet.</p>";
}

export function saveHairLog() {
  const data = getData();
  const now = new Date().toISOString();
  data.hairLogs.push({
    id: uid(),
    date: todayISO(),
    hairCondition: $("hairCondition").value === "" ? null : Number($("hairCondition").value),
    scalpCondition: $("hairScalpCondition").value === "" ? null : Number($("hairScalpCondition").value),
    sheddingLevel: $("hairShedding").value === "" ? null : Number($("hairShedding").value),
    stylingNotes: $("hairStylingNotes").value,
    notes: $("hairNotes").value,
    createdAt: now, updatedAt: now
  });
  saveData(data);
  ["hairCondition", "hairScalpCondition", "hairShedding", "hairStylingNotes", "hairNotes"].forEach(id => $(id).value = "");
  refreshAll();
  alert("Hair log saved.");
}

export function renderHairLogHistory(data) {
  const el = $("hairLogHistory");
  if (!el) return;
  el.innerHTML = data.hairLogs.slice().reverse().slice(0, 20).map(h => `
    <div class="history-item">
      <strong>${esc(h.date)}</strong> · Condition ${h.hairCondition ?? "-"}/5 · Scalp ${h.scalpCondition ?? "-"}/5 · Shedding ${h.sheddingLevel ?? "-"}/5
      ${h.stylingNotes ? `<br>Styling: ${esc(h.stylingNotes)}` : ""}
      ${h.notes ? `<br>${esc(h.notes)}` : ""}
      <div class="actions"><button class="danger" data-delete="hairLogs" data-id="${h.id}">Delete</button></div>
    </div>`).join("") || "<p class='small'>No hair logs yet.</p>";
}

export function saveProductExperiment() {
  const data = getData();
  const name = $("productName").value.trim();
  if (!name) { alert("Enter a product name."); return; }
  const now = new Date().toISOString();
  data.productExperiments.push({
    id: uid(),
    name,
    category: $("productCategory").value,
    startDate: $("productStartDate").value || todayISO(),
    endDate: null,
    statedPurpose: $("productPurpose").value,
    result: "",
    active: true,
    createdAt: now, updatedAt: now
  });
  saveData(data);
  ["productName", "productStartDate", "productPurpose"].forEach(id => $(id).value = "");
  refreshAll();
  alert("Product experiment started.");
}

export function renderProductExperimentHistory(data) {
  const el = $("productExperimentHistory");
  if (!el) return;
  el.innerHTML = data.productExperiments.slice().reverse().map(p => `
    <div class="history-item">
      <strong>${esc(p.name)}</strong> · ${esc(p.category)} · Started ${esc(p.startDate)} ${p.endDate ? `· Ended ${esc(p.endDate)}` : ""}
      <span class="badge ${p.active ? "status-on-target" : ""}">${p.active ? "Active" : "Ended"}</span>
      ${p.statedPurpose ? `<br>Purpose: ${esc(p.statedPurpose)}` : ""}
      ${p.result ? `<br>Result: ${esc(p.result)}` : ""}
      <div class="actions">
        ${p.active ? `<button class="secondary" data-end-experiment="${p.id}">End Experiment</button>` : ""}
        <button class="danger" data-delete="productExperiments" data-id="${p.id}">Delete</button>
      </div>
    </div>`).join("") || "<p class='small'>No product experiments logged yet.</p>";
}

function endProductExperiment(id) {
  const result = prompt("Any result/notes for this experiment? (optional)") || "";
  const data = getData();
  const exp = data.productExperiments.find(p => p.id === id);
  if (!exp) return;
  exp.active = false;
  exp.endDate = todayISO();
  exp.result = result;
  exp.updatedAt = new Date().toISOString();
  saveData(data);
  refreshAll();
}

export async function saveAppearanceCheckin() {
  const skinFile = $("appearanceSkinPhoto").files[0];
  const hairFile = $("appearanceHairPhoto").files[0];
  const notes = $("appearanceCheckinNotes").value;
  if (!skinFile && !hairFile && !notes.trim()) { alert("Add a photo or a note."); return; }

  const [skinPhoto, hairPhoto] = await Promise.all([
    skinFile ? resizeImage(skinFile, 600, 0.6) : null,
    hairFile ? resizeImage(hairFile, 600, 0.6) : null
  ]);

  const data = getData();
  const now = new Date().toISOString();
  data.appearanceCheckins.push({
    id: uid(), date: todayISO(), skinPhoto, hairPhoto, notes,
    createdAt: now, updatedAt: now
  });
  saveData(data);
  ["appearanceSkinPhoto", "appearanceHairPhoto", "appearanceCheckinNotes"].forEach(id => $(id).value = "");
  refreshAll();
  alert("Appearance check-in saved.");
}

export function renderAppearanceCheckinHistory(data) {
  const el = $("appearanceCheckinHistory");
  if (!el) return;
  el.innerHTML = data.appearanceCheckins.slice().reverse().map(c => `
    <div class="history-item">
      <strong>${esc(c.date)}</strong>
      <div class="badge-row">
        ${c.skinPhoto ? `<img src="${c.skinPhoto}" alt="skin" style="width:70px;border-radius:8px">` : ""}
        ${c.hairPhoto ? `<img src="${c.hairPhoto}" alt="hair" style="width:70px;border-radius:8px">` : ""}
      </div>
      ${c.notes ? `<p class="small">${esc(c.notes)}</p>` : ""}
      <div class="actions"><button class="danger" data-delete="appearanceCheckins" data-id="${c.id}">Delete</button></div>
    </div>`).join("") || "<p class='small'>No appearance check-ins yet.</p>";
}

export function renderMT2Card() {
  const el = document.getElementById("mt2Card");
  if (!el) return;
  el.innerHTML = `
    <div class="section-title">
      <h2>🌞 Melanotan II (MT-2) Protocol</h2>
      <span class="badge badge-muted">Appearance</span>
    </div>
    <p class="small" style="margin-bottom:16px;color:var(--muted)">MT-2 is an unregulated research compound — not an approved medicine. The information below is a reference only. Consult a GP before use and monitor skin/moles throughout.</p>

    <div class="proto-selector-label" style="margin-bottom:8px">RECONSTITUTION</div>
    <div class="proto-info-box" style="margin-bottom:12px">
      <strong>🧪 10mg vial + 2mL BAC water</strong> → concentration <strong>5mg/mL (5,000mcg/mL)</strong>
      <span style="display:block;margin-top:4px;color:var(--muted)">Inject BAC water slowly down the vial wall — never directly onto the powder. Swirl gently; do not shake. Refrigerate once mixed; use within 28 days.</span>
    </div>

    <div class="proto-selector-label" style="margin-bottom:8px">DOSE REFERENCE (at 2mL reconstitution)</div>
    <div class="table-wrap" style="margin-bottom:16px">
      <table class="dose-table">
        <thead><tr><th>Units (U-100 syringe)</th><th>Volume</th><th>Dose</th><th>Use</th></tr></thead>
        <tbody>
          <tr><td>2 units</td><td>0.02mL</td><td>100mcg</td><td>Starting / test dose</td></tr>
          <tr><td>5 units</td><td>0.05mL</td><td>250mcg</td><td>Loading week 1</td></tr>
          <tr><td>10 units</td><td>0.1mL</td><td>500mcg</td><td>Loading week 2+ / maintenance</td></tr>
          <tr><td>20 units</td><td>0.2mL</td><td>1,000mcg</td><td>Upper maintenance range</td></tr>
        </tbody>
      </table>
    </div>

    <div class="proto-selector-label" style="margin-bottom:8px">WEEKLY SCHEDULE — LOADING PHASE (weeks 1–8)</div>
    <div class="table-wrap" style="margin-bottom:8px">
      <table class="dose-table">
        <thead><tr><th>Week</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th><th>Weekly total</th></tr></thead>
        <tbody>
          <tr><td><strong>Week 1</strong></td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td style="color:var(--accent)">250mcg</td><td>1,750mcg</td></tr>
          <tr><td><strong>Week 2</strong></td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td>3,500mcg</td></tr>
          <tr><td><strong>Weeks 3–8</strong></td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--accent)">500mcg</td><td>3,500mcg</td></tr>
        </tbody>
      </table>
    </div>
    <p class="small" style="color:var(--muted);margin-bottom:16px">Inject every evening. If nausea is bad in week 1, stay at 250mcg until it settles before increasing. 10mg vial lasts ~20 days at 500mcg/day.</p>

    <div class="proto-selector-label" style="margin-bottom:8px">WEEKLY SCHEDULE — MAINTENANCE PHASE (after week 8)</div>
    <div class="table-wrap" style="margin-bottom:8px">
      <table class="dose-table">
        <thead><tr><th>Schedule</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th><th>Weekly total</th></tr></thead>
        <tbody>
          <tr><td><strong>Standard</strong> <span style="color:var(--muted);font-size:11px">(recommended)</span></td><td style="color:var(--accent)">500mcg</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--accent)">500mcg</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td>1,000mcg</td></tr>
          <tr><td><strong>Light</strong> <span style="color:var(--muted);font-size:11px">(pigment established)</span></td><td style="color:var(--accent)">500mcg</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td style="color:var(--muted)">—</td><td>500mcg</td></tr>
        </tbody>
      </table>
    </div>
    <p class="small" style="color:var(--muted);margin-bottom:16px">Mon + Thu is the most common maintenance split. 10mg vial lasts ~10 weeks on standard maintenance (2× 500mcg/week).</p>

    <div class="proto-selector-label" style="margin-bottom:8px">INJECTION</div>
    <div class="proto-info-box" style="margin-bottom:12px">
      Subcutaneous (SubQ) — lower abdomen, pinch 1–2 inches of skin, 29–31G insulin syringe at 45°. Rotate sites each injection.
      <span style="display:block;margin-top:4px;color:var(--muted)">Evening injection reduces nausea — most people sleep through the flush/yawn. Take on an empty stomach or 2h+ after eating.</span>
    </div>

    <div class="proto-info-box proto-info-box--warn" style="margin-bottom:4px">
      <strong>⚠️ Safety flags — pause and seek review if:</strong>
      <ul style="margin:6px 0 0 16px;line-height:1.9" class="small">
        <li>Any mole or skin lesion changes in size, shape, border, or colour</li>
        <li>New moles appear during use</li>
        <li><strong>Erection lasting 3–4+ hours (priapism) → emergency, seek urgent care immediately</strong></li>
        <li>Nausea/flushing is severe or persistent beyond the first week</li>
      </ul>
    </div>
    <p class="small" style="color:var(--muted);margin-top:10px">Increased pigmentation does not mean increased UV protection. Standard sun-safe practice still applies. WADA S0 — prohibited for tested athletes.</p>
  `;
}

export function renderAppearance(data) {
  renderSkinLogHistory(data);
  renderHairLogHistory(data);
  renderProductExperimentHistory(data);
  renderAppearanceCheckinHistory(data);
  renderMT2Card();
}

export function setupAppearanceEventDelegation() {
  document.addEventListener("click", (e) => {
    const endBtn = e.target.closest("[data-end-experiment]");
    if (endBtn) { endProductExperiment(endBtn.dataset.endExperiment); }
  });
}
