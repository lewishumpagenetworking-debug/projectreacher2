// render-skin.js — Skin Optimization tab renderer

import {
  CORE_ROUTINE,
  ACNE_FRAMEWORK,
  RETINOID_LADDER,
  RETINOID_APPLICATION,
  PIGMENTATION,
  GHK_CU,
  ISOTRETINOIN,
  HORMONAL_ACNE,
  ACNE_SCARS,
  SKINCARE_PURCHASES
} from "./skin-data.js";

// ─── helpers ───────────────────────────────────────────────────────────────

function badge(text, variant = "default") {
  return `<span class="skin-badge skin-badge--${variant}">${text}</span>`;
}

function rxBadge(isRx) {
  return isRx
    ? badge("Rx", "warn")
    : badge("OTC", "good");
}

// ─── Core Routine Card ──────────────────────────────────────────────────────

function renderCoreRoutineCard() {
  const morningSteps = CORE_ROUTINE.morning.map(s => `
    <div class="skin-step">
      <span class="skin-step-num">${s.step}</span>
      <div>
        <strong>${s.name}</strong>
        <p class="small">${s.detail}</p>
      </div>
    </div>`).join("");

  const eveningSteps = CORE_ROUTINE.evening.map(s => `
    <div class="skin-step">
      <span class="skin-step-num">${s.step}</span>
      <div>
        <strong>${s.name}</strong>
        <p class="small">${s.detail}</p>
      </div>
    </div>`).join("");

  const fundamentals = CORE_ROUTINE.fundamentals.map(f => `
    <div class="skin-fundamental">
      <strong>${f.title}</strong>
      <span>${f.desc}</span>
    </div>`).join("");

  const rules = CORE_ROUTINE.rules.map(r => `<li>${r}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Core Routine</h2></div>

    <div class="skin-fundamentals-row">
      ${fundamentals}
    </div>

    <div class="skin-routine-cols">
      <div class="skin-routine-block">
        <div class="skin-routine-label skin-routine-label--am">☀️ Morning</div>
        ${morningSteps}
      </div>
      <div class="skin-routine-block">
        <div class="skin-routine-label skin-routine-label--pm">🌙 Evening</div>
        ${eveningSteps}
      </div>
    </div>

    <div class="skin-rules-block">
      <p class="skin-rules-heading">Introduction Rules</p>
      <ul class="skin-rules-list">${rules}</ul>
    </div>
  </section>`;
}

// ─── Acne Framework Card ────────────────────────────────────────────────────

function renderAcneFrameworkCard() {
  const processes = ACNE_FRAMEWORK.processes.map(p => `
    <div class="skin-process-chip">${p.icon} ${p.name}</div>`).join("");

  const patterns = ACNE_FRAMEWORK.patterns.map(p => `
    <div class="skin-pattern-row">
      <strong>${p.type}</strong>
      <span>${p.desc}</span>
    </div>`).join("");

  const treatments = ACNE_FRAMEWORK.treatments.map(t => `
    <div class="skin-acne-tx">
      <div class="skin-acne-tx-type">${t.type}</div>
      <div class="skin-acne-tx-rx">${t.rx}</div>
    </div>`).join("");

  const ladder = ACNE_FRAMEWORK.escalationLadder.map((s, i) => `
    <div class="skin-ladder-row">
      <div class="skin-ladder-week">Wks ${s.weeks}</div>
      <div class="skin-ladder-action">${s.action}</div>
    </div>`).join("");

  const failures = ACNE_FRAMEWORK.failureModes.map(f => `<li>${f}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Acne Treatment Framework</h2></div>

    <p class="small muted">Four interacting processes drive acne:</p>
    <div class="skin-processes-row">${processes}</div>

    <h3 class="skin-subheading">Pattern Identification</h3>
    <div class="skin-patterns">${patterns}</div>

    <h3 class="skin-subheading">First-Line Treatments</h3>
    <div class="skin-acne-treatments">${treatments}</div>

    <h3 class="skin-subheading">Escalation Timeline</h3>
    <div class="skin-ladder">${ladder}</div>

    <h3 class="skin-subheading">Common Failure Modes</h3>
    <ul class="skin-failure-list">${failures}</ul>
  </section>`;
}

// ─── Retinoid Card ──────────────────────────────────────────────────────────

function renderRetinoidCard() {
  const ladder = RETINOID_LADDER.map(r => `
    <div class="skin-retinoid-row">
      <div class="skin-retinoid-tier">T${r.tier}</div>
      <div class="skin-retinoid-info">
        <div class="skin-retinoid-name">${r.name} ${rxBadge(r.rx)}</div>
        <div class="small">${r.notes}</div>
        <div class="small muted">${r.evidence}</div>
      </div>
    </div>`).join("");

  const combos = RETINOID_APPLICATION.combos.map(c => `<li>${c}</li>`).join("");
  const avoid = RETINOID_APPLICATION.avoid.map(a => `<li>${a}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Retinoids &amp; Photoaging</h2></div>

    <div class="skin-retinoid-ladder">${ladder}</div>

    <div class="skin-application-block">
      <p class="skin-rules-heading">Application Protocol</p>
      <div class="skin-application-row"><span class="skin-app-label">Timing</span><span>${RETINOID_APPLICATION.timing}</span></div>
      <div class="skin-application-row"><span class="skin-app-label">Amount</span><span>${RETINOID_APPLICATION.amount}</span></div>
      <div class="skin-application-row"><span class="skin-app-label">Start</span><span>${RETINOID_APPLICATION.startSchedule}</span></div>
    </div>

    <div class="skin-combo-block">
      <p class="skin-rules-heading">Effective Combinations</p>
      <ul class="skin-rules-list">${combos}</ul>
    </div>

    <div class="skin-avoid-block">
      <p class="skin-rules-heading">Avoid</p>
      <ul class="skin-rules-list skin-rules-list--warn">${avoid}</ul>
    </div>
  </section>`;
}

// ─── Pigmentation Card ──────────────────────────────────────────────────────

function renderPigmentationCard() {
  const types = PIGMENTATION.types.map(t => `
    <div class="skin-pigment-type">
      <div class="skin-pigment-name">${t.name}</div>
      <div class="small"><strong>${t.full}</strong> — ${t.color}</div>
      <div class="small muted">${t.cause}</div>
    </div>`).join("");

  const treatments = PIGMENTATION.treatments.map(t => `
    <div class="skin-pigment-tx">
      <div class="skin-pigment-agent">${t.agent}</div>
      <div class="small muted">${t.evidence}</div>
    </div>`).join("");

  const amSteps = PIGMENTATION.routine.am.map((s, i) => `<span class="skin-step-pill">${i + 1}. ${s}</span>`).join("");
  const pmSteps = PIGMENTATION.routine.pm.map((s, i) => `<span class="skin-step-pill">${i + 1}. ${s}</span>`).join("");

  const redFlags = PIGMENTATION.redFlags.map(f => `<li>${f}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Pigmentation, Redness &amp; Texture</h2></div>

    <div class="skin-pigment-types">${types}</div>

    <h3 class="skin-subheading">Treatment Arsenal</h3>
    <div class="skin-pigment-treatments">${treatments}</div>

    <h3 class="skin-subheading">Simple Pigment Routine</h3>
    <div class="skin-pigment-routine">
      <div class="skin-routine-mini">
        <span class="skin-routine-label skin-routine-label--am">☀️ AM</span>
        <div class="skin-step-pills">${amSteps}</div>
      </div>
      <div class="skin-routine-mini">
        <span class="skin-routine-label skin-routine-label--pm">🌙 PM</span>
        <div class="skin-step-pills">${pmSteps}</div>
      </div>
    </div>

    <div class="skin-avoid-block">
      <p class="skin-rules-heading">🚨 Red Flags — Seek Medical Assessment</p>
      <ul class="skin-failure-list">${redFlags}</ul>
    </div>
  </section>`;
}

// ─── GHK-Cu Card ────────────────────────────────────────────────────────────

function renderGhkCuCard() {
  const priorityOrder = GHK_CU.priorityOrder.map(p => `<li>${p}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>GHK-Cu &amp; Regenerative Peptides</h2></div>

    <p class="small">${GHK_CU.mechanism}</p>

    <div class="skin-evidence-grid">
      <div class="skin-evidence-block skin-evidence-block--good">
        <div class="skin-evidence-label">Preclinical</div>
        <div class="small">${GHK_CU.evidence.preclinical}</div>
      </div>
      <div class="skin-evidence-block skin-evidence-block--warn">
        <div class="skin-evidence-label">Human Topical</div>
        <div class="small">${GHK_CU.evidence.humanTopical}</div>
      </div>
      <div class="skin-evidence-block skin-evidence-block--muted">
        <div class="skin-evidence-label">Human Injectable</div>
        <div class="small">${GHK_CU.evidence.humanInjectable}</div>
      </div>
    </div>

    <div class="skin-protocol-cols">
      <div class="skin-proto-block">
        <p class="skin-rules-heading">Topical Protocol (community)</p>
        <p class="small"><strong>Frequency:</strong> ${GHK_CU.topicalProtocol.frequency}</p>
        <p class="small muted">${GHK_CU.topicalProtocol.note}</p>
      </div>
      <div class="skin-proto-block">
        <p class="skin-rules-heading">Injectable Protocol (community)</p>
        <p class="small"><strong>Dose:</strong> ${GHK_CU.injectableProtocol.dose}</p>
        <p class="small"><strong>Max:</strong> ${GHK_CU.injectableProtocol.maxDose}</p>
        <p class="small"><strong>Cycle:</strong> ${GHK_CU.injectableProtocol.cycle}</p>
        <p class="small muted">${GHK_CU.injectableProtocol.note}</p>
      </div>
    </div>

    <div class="skin-rules-block">
      <p class="skin-rules-heading">Priority Order — Build the Foundation First</p>
      <ul class="skin-rules-list">${priorityOrder}</ul>
    </div>
  </section>`;
}

// ─── Isotretinoin Card ──────────────────────────────────────────────────────

function renderIsotretinoinCard() {
  const safety = ISOTRETINOIN.safety.map(s => `<li>${s}</li>`).join("");
  const supportCare = ISOTRETINOIN.supportiveCare.map(s => `<li>${s}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Isotretinoin &amp; Low-Dose Protocols</h2></div>

    <p class="small">${ISOTRETINOIN.mechanism}</p>
    <p class="small muted"><strong>Indication:</strong> ${ISOTRETINOIN.indication}</p>

    <div class="skin-protocol-cols">
      <div class="skin-proto-block skin-proto-block--warn">
        <p class="skin-rules-heading">Community Protocol</p>
        <p class="small">${ISOTRETINOIN.communityProtocol}</p>
      </div>
      <div class="skin-proto-block">
        <p class="skin-rules-heading">Clinical Dosing</p>
        <p class="small">${ISOTRETINOIN.clinicalDosing}</p>
      </div>
    </div>

    <div class="skin-avoid-block">
      <p class="skin-rules-heading">⚠️ Non-Negotiable Safety</p>
      <ul class="skin-failure-list">${safety}</ul>
    </div>

    <div class="skin-rules-block">
      <p class="skin-rules-heading">Supportive Care</p>
      <ul class="skin-rules-list">${supportCare}</ul>
    </div>

    <div class="skin-decision-rule">
      <p class="skin-rules-heading">Decision Rule</p>
      <p class="small">${ISOTRETINOIN.decisionRule}</p>
    </div>
  </section>`;
}

// ─── Hormonal Acne Card ──────────────────────────────────────────────────────

function renderHormonalAcneCard() {
  const treatments = HORMONAL_ACNE.treatments.map(t => `
    <div class="skin-hormonal-tx">
      <div class="skin-hormonal-name">${t.name} ${badge(t.type, "default")}</div>
      <div class="small"><strong>Protocol:</strong> ${t.protocol}</div>
      <div class="small muted"><strong>Evidence:</strong> ${t.evidence}</div>
      <div class="small muted">${t.note}</div>
    </div>`).join("");

  const tree = HORMONAL_ACNE.decisionTree.map(d => `<li>${d}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Hormonal Acne &amp; Antiandrogens</h2></div>

    <p class="small muted"><strong>Pattern:</strong> ${HORMONAL_ACNE.pattern}</p>

    <div class="skin-hormonal-treatments">${treatments}</div>

    <div class="skin-rules-block">
      <p class="skin-rules-heading">Decision Tree</p>
      <ul class="skin-rules-list">${tree}</ul>
    </div>

    <div class="skin-avoid-block">
      <p class="skin-rules-heading">Avoid</p>
      <p class="small">${HORMONAL_ACNE.avoid}</p>
    </div>
  </section>`;
}

// ─── Acne Scars Card ────────────────────────────────────────────────────────

function renderAcneScarsCard() {
  const types = ACNE_SCARS.types.map(t => `
    <div class="skin-scar-type">
      <div class="skin-scar-name">${t.name}</div>
      <div class="small muted">${t.desc}</div>
    </div>`).join("");

  const procedures = ACNE_SCARS.procedureMatching.map(p => `
    <div class="skin-procedure-row">
      <div class="skin-procedure-scar">${p.scar}</div>
      <div class="skin-procedure-action small">${p.procedure}</div>
    </div>`).join("");

  const limits = ACNE_SCARS.homeMicroneedlingLimits.map(l => `<li>${l}</li>`).join("");
  const hiRoi = ACNE_SCARS.hiRoiOrder.map(r => `<li>${r}</li>`).join("");

  return `
  <section class="card">
    <div class="section-title"><h2>Acne Scars &amp; Procedures</h2></div>

    <div class="skin-scar-types">${types}</div>

    <h3 class="skin-subheading">Procedure Matching</h3>
    <div class="skin-procedures">${procedures}</div>

    <div class="skin-rules-block">
      <p class="skin-rules-heading">✅ High-ROI Order</p>
      <ul class="skin-rules-list">${hiRoi}</ul>
    </div>

    <div class="skin-avoid-block">
      <p class="skin-rules-heading">🏠 Home Microneedling — Do NOT</p>
      <ul class="skin-failure-list">${limits}</ul>
    </div>

    <p class="small muted">${ACNE_SCARS.trackingNote}</p>
  </section>`;
}

// ─── Skincare Shopping Card ───────────────────────────────────────────────────

function renderSkincareShoppingCard() {
  const P = SKINCARE_PURCHASES;

  const priorityList = P.priority.map(p =>
    `<li>${p}</li>`
  ).join("");

  function productRow(prod, slot) {
    const tierClass = prod.tier === "foundation" ? "good" : "muted";
    const tierLabel = prod.tier === "foundation" ? "Foundation" : "Upgrade";
    const linkHtml = prod.link
      ? `<a href="${prod.link}" target="_blank" rel="noopener" class="skin-product-link">Buy →</a>`
      : "";
    return `
      <div class="skin-product-row">
        <div class="skin-product-top">
          <span class="skin-product-step">Step ${prod.step}</span>
          <span class="skin-product-name">${prod.name}</span>
          ${badge(tierLabel, tierClass)}
          ${prod.price ? `<span class="skin-product-price">${prod.price}</span>` : ""}
          ${linkHtml}
        </div>
        <div class="skin-product-brand">${prod.product}</div>
        <div class="skin-product-why">${prod.why}</div>
      </div>`;
  }

  const amRows = P.amRoutine.map(p => productRow(p, "am")).join("");
  const pmRows = P.pmRoutine.map(p => productRow(p, "pm")).join("");

  const weeklyRows = P.weekly.map(w => `
    <div class="skin-product-row">
      <div class="skin-product-top">
        <span class="skin-product-name">${w.name}</span>
        ${w.product ? badge("Optional", "muted") : badge("Protocol", "default")}
        ${w.price ? `<span class="skin-product-price">${w.price}</span>` : ""}
        ${w.link ? `<a href="${w.link}" target="_blank" rel="noopener" class="skin-product-link">Buy →</a>` : ""}
      </div>
      ${w.product ? `<div class="skin-product-brand">${w.product}</div>` : ""}
      <div class="skin-product-why">${w.detail}</div>
      <div class="skin-product-freq">📅 ${w.frequency}</div>
    </div>`).join("");

  const dietRows = P.dietSkinLinks.map(d => `
    <tr>
      <td class="skin-diet-factor">${d.factor}</td>
      <td class="skin-diet-effect">${d.effect}</td>
      <td class="skin-diet-action">${d.action}</td>
    </tr>`).join("");

  const startItems = P.startingStack.items.map(i => `<li>${i}</li>`).join("");

  return `
    <section class="card">
      <div class="section-title"><h2>🛒 What to Buy — Model-Smooth Skin</h2></div>
      <p class="skin-context">${P.context}</p>

      <div class="skin-priority-box">
        <div class="skin-subhead">Priority Order</div>
        <ol class="skin-priority-list">${priorityList}</ol>
      </div>

      <div class="skin-starter-box">
        <div class="skin-subhead">🚀 ${P.startingStack.label}</div>
        <ul class="skin-starter-list">${startItems}</ul>
        <div class="skin-starter-cost">Estimated initial cost: <strong>${P.startingStack.estCost}</strong></div>
      </div>

      <div class="skin-slot-section">
        <div class="skin-slot-label skin-slot-label--am">☀️ AM Routine</div>
        ${amRows}
      </div>

      <div class="skin-slot-section">
        <div class="skin-slot-label skin-slot-label--pm">🌙 PM Routine</div>
        ${pmRows}
      </div>

      <div class="skin-slot-section">
        <div class="skin-slot-label">📅 Weekly Additions</div>
        ${weeklyRows}
      </div>

      <div class="skin-diet-section">
        <div class="skin-subhead">🥗 Diet–Skin Alignment</div>
        <table class="skin-diet-table">
          <thead>
            <tr>
              <th>Factor</th>
              <th>Effect on skin</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${dietRows}</tbody>
        </table>
      </div>
    </section>`;
}

// ─── Main Render ─────────────────────────────────────────────────────────────

export function renderSkinTab() {
  const root = document.querySelector('[data-tab="skin"]');
  if (!root) return;

  root.innerHTML = `
    <div id="skinTabRoot">
      ${renderSkincareShoppingCard()}
      ${renderCoreRoutineCard()}
      ${renderAcneFrameworkCard()}
      ${renderRetinoidCard()}
      ${renderPigmentationCard()}
      ${renderGhkCuCard()}
      ${renderIsotretinoinCard()}
      ${renderHormonalAcneCard()}
      ${renderAcneScarsCard()}
    </div>`;
}
