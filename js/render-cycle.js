// render-cycle.js — Cycle tab renderer
// Nutrition cards + full cycle-protocol selector system

import {
  CURRENT_CYCLE_CONTEXT,
  CYCLE_MACRO_TARGETS,
  APPROVED_PROTEINS,
  APPROVED_CARBS,
  APPROVED_FATS,
  ELIMINATED_FOODS,
  CYCLE_MICRONUTRIENT_MANDATORIES,
  TRAINING_DAY_MEALS,
  REST_DAY_MEALS,
  MEAL_ROTATION_BANK,
  SUNDAY_PREP_PROTOCOL,
  CARB_TIMING
} from "./cycle-nutrition.js";

import {
  CYCLE_TEMPLATES,
  CYCLE_GOALS,
  PEPTIDE_STACKS,
  ESTROGEN_MANAGEMENT
} from "./cycle-protocols.js";

import { $ } from "./dom.js";

// ─── State ───────────────────────────────────────────────────────────────────
let selectedCycleId   = CYCLE_TEMPLATES[0].id;
let selectedGoalId    = CYCLE_GOALS[0].id;
let selectedDuration  = null; // set to default on render
let selectedPeptideIds = []; // multi-select — empty = no peptides added

// ─── Nutrition helpers (unchanged from original) ──────────────────────────────

function macroBar(label, value, max, cssClass) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return `
    <div class="macro-bar-row">
      <span class="macro-bar-label">${label}</span>
      <div class="macro-bar-track">
        <div class="macro-bar-fill ${cssClass}" style="width:${pct}%"></div>
      </div>
      <span class="macro-bar-val">${value}g</span>
    </div>`;
}

function mealCard(meal) {
  const itemList = meal.items.map(i => {
    const note = i.notes ? ` <span style="color:var(--muted);font-size:11px">(${i.notes})</span>` : "";
    return `<li>${i.qty} ${i.food}${note}</li>`;
  }).join("");
  const rationale = meal.rationale ? `<p class="small">${meal.rationale}</p>` : "";
  return `
    <details class="cycle-meal-card">
      <summary>
        <span class="meal-slot-time">${meal.time}</span>
        <span class="meal-slot-label">${meal.label}</span>
        <span class="meal-slot-macros">${meal.protein}P · ${meal.carbs}C · ${meal.fat}F · ${meal.calories} kcal</span>
      </summary>
      <ul class="meal-items-list">${itemList}</ul>
      ${rationale}
    </details>`;
}

function rotationSection(title, meals) {
  if (!meals || meals.length === 0) return "";
  const cards = meals.map(m => {
    const macros = m.macros ? ` <span style="color:var(--muted);font-size:11px">[${m.macros}]</span>` : "";
    const items  = m.items  ? `<br><span style="color:var(--muted);font-size:12px">${m.items}</span>` : "";
    return `<li><strong>${m.name || m}</strong>${macros}${items}</li>`;
  }).join("");
  return `
    <div class="rotation-group">
      <h4>${title}</h4>
      <ul>${cards}</ul>
    </div>`;
}

// ─── Protocol card helpers ────────────────────────────────────────────────────

function levelBadge(cycle) {
  const cls = cycle.levelColor === "good" ? "badge-good" : cycle.levelColor === "warn" ? "badge-warn" : "badge-muted";
  return `<span class="badge ${cls}">${cycle.level}</span>`;
}

function pill(label, active, dataKey, dataVal) {
  const activeClass = active ? " proto-pill--active" : "";
  return `<button class="proto-pill${activeClass}" data-${dataKey}="${dataVal}">${label}</button>`;
}

// ─── CARD: Cycle Selector ─────────────────────────────────────────────────────

function renderCycleSelectorCard() {
  const cycleButtons = CYCLE_TEMPLATES.map(c =>
    pill(c.name, c.id === selectedCycleId, "cycle", c.id)
  ).join("");

  const goalButtons = CYCLE_GOALS.map(g =>
    pill(`${g.icon} ${g.label}`, g.id === selectedGoalId, "goal", g.id)
  ).join("");

  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  const dur   = selectedDuration || cycle.durations[cycle.durations.findIndex(d => d.recommended) > -1 ? cycle.durations.findIndex(d => d.recommended) : 0];

  const durationButtons = cycle.durations.map(d =>
    pill(d.label, d.weeks === dur.weeks, "duration", d.weeks)
  ).join("");

  const goal = CYCLE_GOALS.find(g => g.id === selectedGoalId);

  // Peptide multi-select pills (None + each stack)
  const noneActive = selectedPeptideIds.length === 0;
  const peptideNoneBtn = `<button class="proto-pill${noneActive ? " proto-pill--active" : ""}" data-peptide="none">None</button>`;
  const peptideButtons = PEPTIDE_STACKS.map(s =>
    `<button class="proto-pill${selectedPeptideIds.includes(s.id) ? " proto-pill--active" : ""}" data-peptide="${s.id}">${s.icon} ${s.name}</button>`
  ).join("");

  return `
    <section class="card" id="cycleSelectorCard">
      <div class="section-title"><h2>⚗️ Cycle Builder</h2></div>

      <div class="proto-selector-block">
        <p class="proto-selector-label">SELECT CYCLE</p>
        <div class="proto-pill-group">${cycleButtons}</div>
      </div>

      <div class="proto-selector-block">
        <p class="proto-selector-label">YOUR GOAL</p>
        <div class="proto-pill-group">${goalButtons}</div>
        ${goal ? `<p class="small" style="margin-top:6px;color:var(--muted)">${goal.desc}</p>` : ""}
      </div>

      <div class="proto-selector-block">
        <p class="proto-selector-label">CYCLE DURATION</p>
        <div class="proto-pill-group">${durationButtons}</div>
        ${dur.notes ? `<p class="small" style="margin-top:6px;color:var(--muted)">${dur.notes}</p>` : ""}
      </div>

      <div class="proto-selector-block">
        <p class="proto-selector-label">PEPTIDE PAIRINGS <span style="font-weight:400;font-size:11px;color:var(--muted);text-transform:none">— select all that apply</span></p>
        <div class="proto-pill-group">${peptideNoneBtn}${peptideButtons}</div>
        ${selectedPeptideIds.length > 0 ? `<p class="small" style="margin-top:6px;color:var(--accent)">↓ Pairing analysis shown below</p>` : `<p class="small" style="margin-top:6px;color:var(--muted)">Select any peptides you're running alongside this cycle for tailored guidance.</p>`}
      </div>

      ${renderCycleSnapshot(cycle)}
    </section>`;
}

function renderCycleSnapshot(cycle) {
  const injectBadge = cycle.injectable
    ? `<span class="badge badge-warn">💉 Injectable</span>`
    : `<span class="badge badge-good">💊 Oral Only</span>`;
  const aiBadge = cycle.requiresAI
    ? `<span class="badge badge-warn">AI Required</span>`
    : `<span class="badge badge-good">No AI Needed</span>`;
  const pctBadge = `<span class="badge badge-muted">PCT: ${cycle.pctType === "light" ? "Light" : "Full SERM"}</span>`;

  const benefits = cycle.keyBenefits.map(b => `<li>✓ ${b}</li>`).join("");
  const risks    = cycle.keyRisks.map(r => `<li>⚠ ${r}</li>`).join("");

  return `
    <div class="cycle-snapshot">
      <div class="cycle-snapshot-header">
        ${levelBadge(cycle)} ${injectBadge} ${aiBadge} ${pctBadge}
      </div>
      <p class="small" style="margin-top:10px">${cycle.description}</p>
      <div class="cycle-snapshot-cols">
        <div>
          <p class="proto-selector-label">BENEFITS</p>
          <ul class="snapshot-list snapshot-list--good">${benefits}</ul>
        </div>
        <div>
          <p class="proto-selector-label">RISKS / CONS</p>
          <ul class="snapshot-list snapshot-list--warn">${risks}</ul>
        </div>
      </div>
    </div>`;
}

// ─── CARD: Dosage Schedule ────────────────────────────────────────────────────

function renderDosageScheduleCard() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  const dur   = getActiveDuration(cycle);
  const doses = dur.dailyDoses[selectedGoalId] || dur.dailyDoses.lean_bulk;

  const compoundRows = dur.compounds.map(c => `
    <div class="dose-compound-row">
      <div class="dose-compound-name">${c.name}</div>
      <div class="dose-compound-route">${c.route}</div>
      <div class="dose-compound-freq">${c.frequency}</div>
    </div>`).join("");

  const doseDetails = Object.entries(doses).map(([key, val]) => {
    const labels = {
      testE: "Testosterone E", anavar: "Anavar", ai: "Aromatase Inhibitor",
      calories: "Calories", protein: "Protein", carbs: "Carbs", dose: "Daily Dose",
      split: "Dose Split"
    };
    const label = labels[key] || key;
    return `
      <tr>
        <td class="small" style="color:var(--muted)">${label}</td>
        <td>${val}</td>
      </tr>`;
  }).join("");

  const weekRows = dur.weeklySchedule.map((w, i) => {
    const phaseClass = w.phase === "Foundation" ? "phase-foundation"
      : w.phase === "Building" ? "phase-building"
      : w.phase.includes("Peak") ? "phase-peak"
      : w.phase === "Clearance" || w.phase === "Transition" ? "phase-transition"
      : "phase-finish";
    return `
      <div class="week-row ${phaseClass}">
        <div class="week-row-header">
          <span class="week-label">${w.label}</span>
          <span class="week-phase-badge">${w.phase}</span>
        </div>
        <p class="small week-row-notes">${w.notes}</p>
      </div>`;
  }).join("");

  const clearance = dur.clearanceWeeks ? `
    <div class="week-row phase-clearance">
      <div class="week-row-header">
        <span class="week-label">${dur.clearanceWeeks.label}</span>
        <span class="week-phase-badge">Ester Clearance</span>
      </div>
      <p class="small week-row-notes">${dur.clearanceWeeks.notes}</p>
    </div>` : "";

  const pctNote = dur.pctStartNote ? `
    <div class="proto-info-box" style="margin-top:12px">
      <strong>⏱ PCT Start:</strong> ${dur.pctStartNote}
    </div>` : "";

  return `
    <section class="card" id="cycleDosageCard">
      <div class="section-title">
        <h2>💊 Dosage Schedule</h2>
        <span class="badge">${dur.weeks} Weeks</span>
      </div>

      <div class="proto-selector-label" style="margin-bottom:8px">COMPOUNDS ON THIS CYCLE</div>
      <div class="dose-compounds-list">${compoundRows}</div>

      <div class="proto-selector-label" style="margin:16px 0 8px">GOAL-SPECIFIC DOSES <span style="font-weight:400;text-transform:none">(${CYCLE_GOALS.find(g => g.id === selectedGoalId)?.label})</span></div>
      <div class="table-wrap">
        <table class="dose-table">
          <tbody>${doseDetails}</tbody>
        </table>
      </div>

      <div class="section-title" style="margin-top:20px"><h3>Week-by-Week Timeline</h3></div>
      <div class="week-timeline">${weekRows}${clearance}</div>
      ${pctNote}
    </section>`;
}

function getActiveDuration(cycle) {
  if (selectedDuration) {
    return cycle.durations.find(d => d.weeks === selectedDuration) || cycle.durations[0];
  }
  const rec = cycle.durations.findIndex(d => d.recommended);
  return cycle.durations[rec > -1 ? rec : 0];
}

// ─── CARD: Support Protocol ───────────────────────────────────────────────────

function renderSupportProtocolCard() {
  const cycle   = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  const support = cycle.supportProtocol;

  function suppGroup(icon, label, items) {
    if (!items || items.length === 0) return "";
    return `
      <div class="supp-group">
        <div class="supp-group-label">${icon} ${label}</div>
        <ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>
      </div>`;
  }

  return `
    <section class="card" id="cycleSupportCard">
      <div class="section-title"><h2>🛡️ Support Protocol</h2></div>
      <p class="small">All organ-protection and cardiovascular support — start day 1 and run continuously.</p>

      ${suppGroup("🫁", "Liver & Organ Support", support.liver)}
      ${suppGroup("❤️", "Cardiovascular", support.cardio)}
      ${support.estrogen && support.estrogen.length ? suppGroup("⚗️", "Estrogen Management", support.estrogen) : ""}
      ${support.prolactin && support.prolactin.length ? suppGroup("🧪", "Prolactin Control", support.prolactin) : ""}
      ${support.hcg ? suppGroup("💉", "hCG (Optional)", [support.hcg]) : ""}
      ${suppGroup("💊", "General Health", support.general)}

      <div class="section-title" style="margin-top:16px"><h3>⚠️ Monitoring</h3></div>
      <ul class="monitor-list">
        ${support.monitoring.map(m => `<li>${m}</li>`).join("")}
      </ul>

      <div class="section-title" style="margin-top:16px"><h3>🩸 Blood Pressure Action Table</h3></div>
      <div class="table-wrap">
        <table class="dose-table">
          <thead><tr><th>Reading</th><th>Action</th></tr></thead>
          <tbody>
            <tr><td style="color:var(--good)">&lt;130/80</td><td>No intervention needed</td></tr>
            <tr><td style="color:var(--warn)">130–139/80–89</td><td>Increase cardio, reduce sodium, hawthorn berry</td></tr>
            <tr><td style="color:var(--warn)">140–149/90–99</td><td>Above + consider reducing dose</td></tr>
            <tr><td style="color:var(--danger)">≥150/100</td><td>Stop cycle immediately — seek medical evaluation</td></tr>
          </tbody>
        </table>
      </div>
    </section>`;
}

// ─── CARD: Estrogen Management ────────────────────────────────────────────────

function renderEstrogenManagementCard() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);

  if (!cycle.requiresAI) {
    return `
      <section class="card" id="cycleEstrogenCard">
        <div class="section-title"><h2>🧬 Estrogen Management</h2></div>
        <div class="proto-info-box proto-info-box--good">
          ✓ <strong>${cycle.compound}</strong> is DHT-derived and does not aromatise into oestrogen. No AI is required on this cycle. E2 monitoring via bloodwork still recommended at baseline and mid-cycle.
        </div>
      </section>`;
  }

  const em = cycle.estrogenManagement;
  const aiRows = ESTROGEN_MANAGEMENT.aiOptions.map(a => `
    <tr>
      <td><strong>${a.name}</strong></td>
      <td>${a.dose}</td>
      <td class="small">${a.note}</td>
    </tr>`).join("");

  const natRows = ESTROGEN_MANAGEMENT.naturalSupport.map(n => `
    <tr>
      <td>${n.name}</td>
      <td>${n.dose}</td>
      <td class="small">${n.note}</td>
    </tr>`).join("");

  const scenarioRows = ESTROGEN_MANAGEMENT.scenarios.map(s => `
    <tr>
      <td class="small">${s.scenario}</td>
      <td class="small">${s.action}</td>
    </tr>`).join("");

  return `
    <section class="card" id="cycleEstrogenCard">
      <div class="section-title"><h2>🧬 Estrogen Management</h2></div>

      <div class="e2-target-box">
        <span class="e2-target-label">E2 Target Range</span>
        <span class="e2-target-value">${em.targetE2}</span>
      </div>

      <div class="e2-symptom-cols">
        <div class="e2-symptom-col">
          <div class="proto-selector-label">HIGH E2 SIGNS</div>
          <ul>${em.highE2Signs.map(s => `<li>↑ ${s}</li>`).join("")}</ul>
        </div>
        <div class="e2-symptom-col">
          <div class="proto-selector-label">LOW E2 SIGNS</div>
          <ul>${em.lowE2Signs.map(s => `<li>↓ ${s}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="proto-info-box" style="margin:12px 0">
        <strong>🔁 PCT Transition:</strong> ${em.pctTransition}
      </div>
      <div class="proto-info-box proto-info-box--warn">
        <strong>Gyno Protocol:</strong> ${em.gynoProtocol}
      </div>

      <div class="section-title" style="margin-top:16px"><h3>AI Options</h3></div>
      <div class="table-wrap">
        <table class="dose-table">
          <thead><tr><th>AI</th><th>Dose</th><th>Notes</th></tr></thead>
          <tbody>${aiRows}</tbody>
        </table>
      </div>

      <div class="section-title" style="margin-top:16px"><h3>Natural Support</h3></div>
      <div class="table-wrap">
        <table class="dose-table">
          <thead><tr><th>Compound</th><th>Dose</th><th>Notes</th></tr></thead>
          <tbody>${natRows}</tbody>
        </table>
      </div>

      <div class="section-title" style="margin-top:16px"><h3>Scenario Decision Guide</h3></div>
      <div class="table-wrap">
        <table class="dose-table">
          <thead><tr><th>Situation</th><th>Action</th></tr></thead>
          <tbody>${scenarioRows}</tbody>
        </table>
      </div>

      <div class="proto-info-box proto-info-box--good" style="margin-top:12px">
        <strong>Key principle:</strong> ${ESTROGEN_MANAGEMENT.keyPrinciple}
      </div>
    </section>`;
}

// ─── CARD: Injection Protocol ─────────────────────────────────────────────────

function renderInjectionProtocolCard() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  if (!cycle.injectable) return "";

  const inj = cycle.injectionProtocol;
  return `
    <section class="card" id="cycleInjectionCard">
      <div class="section-title"><h2>💉 Injection Protocol</h2></div>

      <div class="inj-freq-box">
        <div class="inj-freq-row">
          <span class="proto-selector-label">STANDARD</span>
          <span>${inj.frequency.split("OR")[0].trim()}</span>
        </div>
        <div class="inj-freq-row inj-freq-preferred">
          <span class="proto-selector-label">PREFERRED ★</span>
          <span>${inj.preferredFrequency} — ${inj.preferredFrequencyNote}</span>
        </div>
      </div>

      <div class="section-title" style="margin-top:14px"><h3>Sites</h3></div>
      <ul class="monitor-list">${inj.sites.map(s => `<li>${s}</li>`).join("")}</ul>

      <div class="section-title" style="margin-top:14px"><h3>Needle Size</h3></div>
      <p class="small">${inj.needleSize}</p>

      <div class="section-title" style="margin-top:14px"><h3>Technique</h3></div>
      <p class="small">${inj.technique}</p>
    </section>`;
}

// ─── CARD: PCT Protocol ───────────────────────────────────────────────────────

function renderPCTCard() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  const pct   = cycle.pct;

  const drugRows = pct.drugs.map(d => {
    const cols = [d.wk1_2, d.wk3_4, d.wk5_6].filter(Boolean);
    const headers = ["Wks 1–2", "Wks 3–4", "Wks 5–6"].slice(0, cols.length);
    const headerRow = `<tr><th style="text-align:left">Drug</th>${headers.map(h => `<th>${h}</th>`).join("")}</tr>`;
    const dataRow = `<tr><td><strong>${d.name}</strong></td>${cols.map(c => `<td class="small">${c}</td>`).join("")}</tr>`;
    return headerRow + dataRow;
  }).join("");

  const suppList = pct.supplements.map(s => `<li>${s}</li>`).join("");

  const hcgBlock = pct.hcgOption ? `
    <div class="proto-info-box" style="margin:12px 0">
      <strong>💉 hCG Option:</strong> ${pct.hcgOption}
    </div>` : "";

  return `
    <section class="card" id="cyclePCTCard">
      <div class="section-title">
        <h2>🔄 Post-Cycle Therapy (PCT)</h2>
        <span class="badge">${pct.duration}</span>
      </div>

      <div class="proto-info-box">
        <strong>Start PCT:</strong> ${pct.startDaysAfterLastDose} days after last dose/injection
      </div>

      <div class="section-title" style="margin-top:14px"><h3>SERM Protocol</h3></div>
      <div class="table-wrap">
        <table class="dose-table">
          <tbody>${drugRows}</tbody>
        </table>
      </div>

      ${hcgBlock}

      <div class="section-title" style="margin-top:14px"><h3>PCT Supplements</h3></div>
      <ul class="monitor-list">${suppList}</ul>

      <div class="proto-info-box proto-info-box--good" style="margin-top:12px">
        ${pct.notes}
      </div>
    </section>`;
}

// ─── CARD: Bloodwork Schedule ─────────────────────────────────────────────────

function renderBloodworkCard() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);

  const checkpoints = cycle.bloodworkSchedule.map(b => `
    <div class="bloodwork-checkpoint">
      <div class="bloodwork-checkpoint-header">
        <span class="bloodwork-label">🩸 ${b.label}</span>
        <span class="badge badge-muted">${b.timing}</span>
      </div>
      <ul class="bloodwork-markers">
        ${b.markers.map(m => `<li>${m}</li>`).join("")}
      </ul>
    </div>`).join("");

  return `
    <section class="card" id="cycleBloodworkCard">
      <div class="section-title"><h2>🩸 Bloodwork Schedule</h2></div>
      <p class="small">Never skip baseline bloodwork. No baseline = no reference = flying blind.</p>
      ${checkpoints}
    </section>`;
}

// ─── CARD: Peptide Stacks ─────────────────────────────────────────────────────

function renderPeptideCard() {
  const stacks = PEPTIDE_STACKS.map(stack => {
    const compounds = stack.compounds.map(c => `
      <details class="peptide-compound-card">
        <summary>
          <span class="peptide-name">${c.name}</span>
          <span class="badge">${c.dose}</span>
        </summary>
        <table class="dose-table" style="margin-top:8px">
          <tr><td class="small" style="color:var(--muted)">Route</td><td class="small">${c.route}</td></tr>
          <tr><td class="small" style="color:var(--muted)">Timing</td><td class="small">${c.timing}</td></tr>
          <tr><td class="small" style="color:var(--muted)">Duration</td><td class="small">${c.cycleLength}</td></tr>
          ${c.ukCostPerMonth ? `<tr><td class="small" style="color:var(--muted)">UK Cost/Month</td><td class="small">${c.ukCostPerMonth}</td></tr>` : ""}
        </table>
        <p class="small" style="margin-top:8px">${c.effects}</p>
      </details>`).join("");

    return `
      <div class="peptide-stack-card">
        <div class="peptide-stack-header">
          <span class="peptide-stack-icon">${stack.icon}</span>
          <div>
            <div class="peptide-stack-name">${stack.name}</div>
            <div class="small" style="color:var(--muted)">${stack.subtitle}</div>
          </div>
          ${stack.totalUKCost ? `<span class="badge" style="margin-left:auto">${stack.totalUKCost}</span>` : ""}
        </div>
        <p class="small" style="margin:8px 0">${stack.whyRun}</p>
        ${stack.importantNote ? `<div class="proto-info-box proto-info-box--warn" style="margin-bottom:10px"><strong>⚠️ Important:</strong> ${stack.importantNote}</div>` : ""}
        ${compounds}
      </div>`;
  }).join("");

  return `
    <section class="card" id="cyclePeptideCard">
      <div class="section-title"><h2>🔬 Peptide Stacks</h2></div>
      <p class="small">Recovery-enhancing peptide protocols that layer onto any cycle. Optional but significant upside for tissue repair and sleep-driven GH release.</p>
      ${stacks}
    </section>`;
}

// ─── Existing nutrition card renderers (unchanged) ────────────────────────────

function renderCycleOverviewCard() {
  const ctx     = CURRENT_CYCLE_CONTEXT;
  const start   = new Date(ctx.cycleStartDate);
  const endDate = new Date(start);
  endDate.setDate(start.getDate() + ctx.cycleLengthWeeks * 7);
  const today   = new Date();
  const dayNum  = Math.max(1, Math.ceil((today - start) / (1000 * 60 * 60 * 24)) + 1);
  const weekNum = Math.min(ctx.cycleLengthWeeks, Math.ceil(dayNum / 7));
  const daysLeft = Math.max(0, Math.ceil((endDate - today) / (1000 * 60 * 60 * 24)));
  const pct     = Math.min(100, Math.round(((dayNum - 1) / (ctx.cycleLengthWeeks * 7)) * 100));
  const fmt     = d => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return `
    <section class="card" id="cycleOverviewCard">
      <div class="section-title"><h2>📋 Current Cycle Status</h2></div>
      <div class="cycle-overview-grid">
        <div class="cycle-stat">
          <span class="cycle-stat-label">Compound</span>
          <span class="cycle-stat-value">${ctx.compound}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Daily Dose</span>
          <span class="cycle-stat-value">${ctx.dose}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Week</span>
          <span class="cycle-stat-value">${weekNum} / ${ctx.cycleLengthWeeks}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Day</span>
          <span class="cycle-stat-value">${dayNum}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Start</span>
          <span class="cycle-stat-value">${fmt(start)}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">End</span>
          <span class="cycle-stat-value">${fmt(endDate)}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Days Remaining</span>
          <span class="cycle-stat-value">${daysLeft}</span>
        </div>
        <div class="cycle-stat">
          <span class="cycle-stat-label">Goal</span>
          <span class="cycle-stat-value">${ctx.goal}</span>
        </div>
      </div>
      <div class="cycle-progress-bar-wrap">
        <div class="cycle-progress-bar" style="width:${pct}%"></div>
      </div>
      <p class="small" style="text-align:center;margin-top:4px">${pct}% complete</p>
      ${ctx.pctRequired ? `
      <div class="section-title" style="margin-top:16px"><h3>PCT / Support</h3></div>
      <p class="small">${ctx.pctNote || "Post-cycle therapy required."}</p>` : ""}
      ${ctx.keyDietaryConcern ? `<p class="small status-under" style="margin-top:8px">⚠️ ${ctx.keyDietaryConcern}</p>` : ""}
    </section>`;
}

function renderFoodRulesCard() {
  const approved = [
    { label: "✅ Proteins", items: APPROVED_PROTEINS },
    { label: "✅ Carbs",    items: APPROVED_CARBS    },
    { label: "✅ Fats",     items: APPROVED_FATS     }
  ];
  const approvedHtml   = approved.map(group => `
    <div class="food-rules-group">
      <h4>${group.label}</h4>
      <ul>${group.items.map(i => `<li>${i}</li>`).join("")}</ul>
    </div>`).join("");
  const eliminatedHtml = ELIMINATED_FOODS.map(f => `<li>❌ ${f}</li>`).join("");

  return `
    <section class="card" id="cycleFoodRulesCard">
      <div class="section-title"><h2>🥗 Food Rules</h2></div>
      <p class="small">Clean-bulk protocol: no A1 dairy (raw A2 milk and kefir are fine), no processed sugar, no seed/vegetable oils, no nuts.</p>
      <div class="food-rules-grid">${approvedHtml}</div>
      <div class="section-title" style="margin-top:16px"><h3>Eliminated Foods</h3></div>
      <ul class="eliminated-list">${eliminatedHtml}</ul>
    </section>`;
}

function renderMacroTargetsCard() {
  const train = CYCLE_MACRO_TARGETS.trainingDay;
  const rest  = CYCLE_MACRO_TARGETS.restDay;
  const microRows = CYCLE_MICRONUTRIENT_MANDATORIES.map(m => `
    <tr>
      <td>${m.name}</td>
      <td>${m.target}</td>
      <td class="small">${m.source}</td>
    </tr>`).join("");

  return `
    <section class="card" id="cycleMacrosCard">
      <div class="section-title"><h2>🎯 Macro Targets</h2></div>
      <div class="macro-day-cols">
        <div class="macro-day-col">
          <div class="section-title"><h3>🏋️ ${train.label}</h3><span class="badge">${train.calories} kcal</span></div>
          <p class="small">${train.rationale}</p>
          ${macroBar("Protein", train.protein, 400, "macro-protein")}
          ${macroBar("Carbs",   train.carbs,   500, "macro-carbs")}
          ${macroBar("Fat",     train.fat,     100, "macro-fat")}
        </div>
        <div class="macro-day-col">
          <div class="section-title"><h3>😴 ${rest.label}</h3><span class="badge">${rest.calories} kcal</span></div>
          <p class="small">${rest.rationale}</p>
          ${macroBar("Protein", rest.protein, 400, "macro-protein")}
          ${macroBar("Carbs",   rest.carbs,   500, "macro-carbs")}
          ${macroBar("Fat",     rest.fat,     100, "macro-fat")}
        </div>
      </div>
      <div class="section-title" style="margin-top:20px"><h3>Key Micronutrients</h3></div>
      <div class="table-wrap">
        <table class="cycle-micro-table">
          <thead><tr><th>Nutrient</th><th>Target</th><th>Source</th></tr></thead>
          <tbody>${microRows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderMealPlanCard(meals, dayType) {
  const icon  = dayType === "training" ? "🏋️" : "😴";
  const title = dayType === "training" ? "Training Day Meal Plan" : "Rest Day Meal Plan";
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const totalCarbs   = meals.reduce((s, m) => s + m.carbs,   0);
  const totalFat     = meals.reduce((s, m) => s + m.fat,     0);
  const totalCal     = meals.reduce((s, m) => s + m.calories, 0);
  const id = dayType === "training" ? "cycleTrainingMealsCard" : "cycleRestMealsCard";

  return `
    <section class="card" id="${id}">
      <div class="section-title">
        <h2>${icon} ${title}</h2>
        <span class="badge">${totalCal} kcal</span>
      </div>
      <p class="small">${totalProtein}P · ${totalCarbs}C · ${totalFat}F</p>
      <div class="cycle-meals-list">
        ${meals.map(m => mealCard(m)).join("")}
      </div>
    </section>`;
}

function renderCarbTimingCard() {
  const rows = CARB_TIMING.map(w => `
    <tr>
      <td><strong>${w.window}</strong></td>
      <td>${w.timing}</td>
      <td class="small">${w.notes}</td>
    </tr>`).join("");
  return `
    <section class="card" id="cycleCarbTimingCard">
      <div class="section-title"><h2>⏱️ Carb Timing</h2></div>
      <div class="table-wrap">
        <table class="cycle-carb-table">
          <thead><tr><th>Window</th><th>When</th><th>Notes</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderMealRotationCard() {
  const bank = MEAL_ROTATION_BANK;
  return `
    <section class="card" id="cycleMealRotationCard">
      <div class="section-title"><h2>🔄 Meal Rotation Bank</h2></div>
      <p class="small">Swap meals within the same slot to avoid boredom while keeping macros on target.</p>
      ${rotationSection("Breakfast options", bank.breakfast)}
      ${rotationSection("Lunch options", bank.lunch)}
      ${rotationSection("Dinner options", bank.dinner)}
      ${rotationSection("Snack / inter-meal options", bank.snacks)}
    </section>`;
}

function renderSundayPrepCard() {
  const p = SUNDAY_PREP_PROTOCOL;
  const batchList = (p.batchCook || []).map(i => {
    if (typeof i === "string") return `<li>${i}</li>`;
    const detail = [i.qty, i.method].filter(Boolean).join(" — ");
    const days   = i.daysLasts ? ` <span style="color:var(--muted);font-size:11px">(lasts ${i.daysLasts} days)</span>` : "";
    return `<li><strong>${i.item}</strong>${days}<br><span style="color:var(--muted);font-size:12px">${detail}</span></li>`;
  }).join("");
  const fridgeList = (p.fridgeStock    || []).map(i => `<li>${i}</li>`).join("");
  const dryList    = (p.dryPantryStock || []).map(i => `<li>${i}</li>`).join("");

  return `
    <section class="card" id="cycleSundayPrepCard">
      <div class="section-title"><h2>🥘 Sunday Prep Protocol</h2></div>
      <div class="badge-row">
        ${p.prepTime               ? `<span class="badge">⏰ ${p.prepTime}</span>` : ""}
        ${p.weeklyShoppingEstimate ? `<span class="badge">🛒 ${p.weeklyShoppingEstimate}</span>` : ""}
      </div>
      <details open>
        <summary><strong>Batch Cook</strong></summary>
        <ul>${batchList}</ul>
      </details>
      <details>
        <summary><strong>Fridge Stock</strong></summary>
        <ul>${fridgeList}</ul>
      </details>
      <details>
        <summary><strong>Dry Pantry / Freezer</strong></summary>
        <ul>${dryList}</ul>
      </details>
    </section>`;
}

// ─── CARD: Peptide Pairing Analysis ──────────────────────────────────────────

function getPeptideCycleInteraction(peptideId, cycle) {
  // Returns tailored interaction data for a peptide + cycle combination
  const isOral       = !cycle.injectable;
  const isDHT        = !cycle.aromatises;
  const isTest       = cycle.id === "test_e_solo" || cycle.id === "test_e_anavar";
  const hasAnavar    = cycle.id === "anavar_only" || cycle.id === "test_e_anavar";

  if (peptideId === "wolverine") {
    if (isDHT && hasAnavar && cycle.id === "anavar_only") {
      return {
        synergy: "high",
        synergyLabel: "High Synergy",
        headline: "BPC-157 + TB-500 are the ideal complement to Anavar",
        why: "Anavar (DHT-derived) suppresses natural testosterone while significantly stressing connective tissue, tendons, and joints — especially at higher doses or extended runs. The Wolverine stack specifically counteracts this: BPC-157 drives local tissue repair and angiogenesis, while TB-500 delivers a systemic recovery signal throughout the body. The pairing doesn't just protect — it actively accelerates recovery between sessions.",
        protocolChanges: [
          "No changes to Anavar dose or schedule required",
          "Start Wolverine stack on the same day as Anavar — do not delay",
          "BPC-157 can be injected near any point of joint stress or systemically in the lower abdomen",
        ],
        weeklySchedule: [
          { day: "Mon", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
          { day: "Tue", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Wed", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Thu", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
          { day: "Fri", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Sat", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Sun", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
        ],
        injectionSchedule: [
          { compound: "Anavar", route: "Oral", timing: "Split AM/PM with food", note: "Unchanged" },
          { compound: "BPC-157 (SubQ)", route: "Insulin syringe 29–31G", timing: "Morning fasted — near injury site or lower abdomen", note: "250–500 mcg/day" },
          { compound: "TB-500 (SubQ)", route: "SubQ injection", timing: "Any time — Mon + Thu", note: "2.0–2.5 mg twice weekly" },
        ],
        supplementChanges: "No additional organ support needed specifically for the Wolverine stack. Continue standard TUDCA + NAC for liver protection from Anavar.",
        additionalNotes: "Pairing BPC-157 and TB-500 together (versus either alone) produces meaningfully better outcomes — BPC addresses local repair, TB-500 addresses systemic signalling. Run both for the full Anavar cycle duration. Can extend into the PCT period without issue.",
        warnings: [],
      };
    }

    if (cycle.id === "test_e_anavar") {
      return {
        synergy: "high",
        synergyLabel: "High Synergy",
        headline: "Wolverine stack amplifies recovery at peak training loads",
        why: "Test E + Anavar creates the most anabolic environment of any beginner–intermediate cycle, but it also pushes training loads significantly higher. The Wolverine stack protects connective tissue from the increased mechanical stress, while accelerating between-session recovery so you can sustain higher training frequency and intensity across the full 12–16 weeks.",
        protocolChanges: [
          "No changes to Test E or Anavar dosing",
          "No conflict with Anastrozole or Exemestane — peptides do not affect estrogen pathways",
          "BPC-157 and TB-500 can be run for the full cycle duration including the Anavar kickstart weeks",
        ],
        weeklySchedule: [
          { day: "Mon", items: ["Test E 250mg (IM)", "Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
          { day: "Tue", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Wed", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Thu", items: ["Test E 250mg (IM)", "Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
          { day: "Fri", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Sat", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
          { day: "Sun", items: ["Anavar AM+PM", "BPC-157 250–500mcg (SubQ, fasted)"] },
        ],
        injectionSchedule: [
          { compound: "Test E (IM)", route: "23–25g × 1–1.5 inch", timing: "Mon + Thu (or EOD)", note: "250mg per injection" },
          { compound: "BPC-157 (SubQ)", route: "Insulin syringe 29–31G", timing: "Morning fasted — lower abdomen", note: "250–500 mcg/day" },
          { compound: "TB-500 (SubQ)", route: "SubQ insulin syringe", timing: "Any time — Mon + Thu", note: "2.0–2.5 mg twice weekly" },
          { compound: "Anavar (oral)", route: "Oral", timing: "AM/PM with food", note: "Unchanged" },
        ],
        supplementChanges: "If running TB-500 on the same days as Test E injections (Mon/Thu), inject them in separate sites at different times of day — no interaction, but keeping them distinct avoids confusion in your protocol log.",
        additionalNotes: "With TB-500 on Mon/Thu and BPC-157 daily, you are adding 2 SubQ injections per day (BPC) + 2 extra injections per week (TB-500). Budget for insulin syringes. Rotate BPC-157 injection sites around the abdomen to avoid scar tissue at a single spot.",
        warnings: [],
      };
    }

    // Test E Solo
    return {
      synergy: "medium",
      synergyLabel: "Good Pairing",
      headline: "Wolverine stack accelerates joint recovery under heavy Test E loads",
      why: "Testosterone significantly increases muscle mass and training capacity, which places greater mechanical stress on tendons and joints. BPC-157 and TB-500 proactively protect these structures and dramatically reduce recovery time between heavy sessions. Particularly valuable if running higher dose ranges (500–750mg/week) or if any existing joint issues are present.",
      protocolChanges: [
        "No changes to Test E dose or AI protocol",
        "No estrogen pathway interaction — safe to run alongside Anastrozole/Exemestane",
        "Start from Week 1 — the earlier you begin, the more protective benefit you get",
      ],
      weeklySchedule: [
        { day: "Mon", items: ["Test E 250mg (IM)", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
        { day: "Tue", items: ["BPC-157 250–500mcg (SubQ, fasted)"] },
        { day: "Wed", items: ["BPC-157 250–500mcg (SubQ, fasted)"] },
        { day: "Thu", items: ["Test E 250mg (IM)", "BPC-157 250–500mcg (SubQ, fasted)", "TB-500 2–2.5mg (SubQ)"] },
        { day: "Fri", items: ["BPC-157 250–500mcg (SubQ, fasted)"] },
        { day: "Sat", items: ["BPC-157 250–500mcg (SubQ, fasted)"] },
        { day: "Sun", items: ["BPC-157 250–500mcg (SubQ, fasted)"] },
      ],
      injectionSchedule: [
        { compound: "Test E (IM)", route: "IM — ventrogluteal/quad", timing: "Mon + Thu (or EOD)", note: "Per cycle protocol" },
        { compound: "BPC-157 (SubQ)", route: "Insulin syringe 29–31G", timing: "Morning fasted — abdomen", note: "250–500 mcg/day" },
        { compound: "TB-500 (SubQ)", route: "SubQ insulin syringe", timing: "Any time — Mon + Thu", note: "2.0–2.5 mg twice weekly" },
      ],
      supplementChanges: "No changes to existing support protocol. BPC-157 and TB-500 are well tolerated and do not affect lipids, liver enzymes, or E2 — they won't appear on bloodwork panels and require no additional monitoring.",
      additionalNotes: "On days you are injecting Test E, inject TB-500 in a different site (e.g., abdominal SubQ vs. glute IM). Keeps your protocol organised and avoids injection site confusion.",
      warnings: [],
    };
  }

  if (peptideId === "gh_secretagogue") {
    if (cycle.id === "anavar_only") {
      return {
        synergy: "high",
        synergyLabel: "High Synergy",
        headline: "GH secretagogue stack dramatically amplifies Anavar gains via overnight MPS",
        why: "Anavar's primary mechanism is anabolic — it drives nitrogen retention and lean tissue accrual. CJC-1295 + Ipamorelin amplifies the nocturnal GH pulse, increasing slow-wave sleep quality and overnight muscle protein synthesis. This directly compounds Anavar's effects: the compound builds the anabolic environment during the day; the GH stack maximises overnight repair and growth. The result is meaningfully better lean tissue retention and recovery across the cycle.",
        protocolChanges: [
          "No changes to Anavar dosing",
          "CJC-1295 + Ipamorelin are taken pre-bed — no conflict with daytime Anavar schedule",
          "CRITICAL: Last meal must be 2–3 hours before injection — insulin spike significantly blunts GH pulse",
        ],
        injectionSchedule: [
          { compound: "Anavar (oral)", route: "Oral", timing: "Split AM/PM with food", note: "Unchanged" },
          { compound: "CJC-1295 + Ipamorelin (SubQ)", route: "Combined in one syringe", timing: "30–60 min before sleep — fasted", note: "CJC: 100–300 mcg / Ipamorelin: 200–300 mcg" },
        ],
        supplementChanges: "No additional supplementation required for the GH secretagogue stack. Sleep quality improvement from Ipamorelin typically noticeable within 1–2 weeks (deeper, more vivid dreaming is a common marker of improved slow-wave sleep).",
        additionalNotes: "Run CJC + Ipamorelin on 8–12 week cycles with 4-week breaks to prevent receptor desensitisation. If your Anavar cycle is 6 weeks, you can begin the GH stack simultaneously and continue it for a further 2–6 weeks post-cycle into the PCT phase — the stack has no interaction with Nolvadex.",
        warnings: ["Must be fasted for 2–3 hours before injection — the most common mistake that blunts effectiveness", "Do not inject immediately after a high-carb meal"],
      };
    }

    if (cycle.id === "test_e_anavar" || cycle.id === "test_e_solo") {
      return {
        synergy: "high",
        synergyLabel: "Elite Stack",
        headline: "CJC + Ipamorelin on Test E: the most effective recovery amplifier available",
        why: "Testosterone significantly upregulates IGF-1 at the receptor level. CJC-1295 + Ipamorelin drives a natural GH pulse that further raises IGF-1 — the two mechanisms work synergistically rather than redundantly. The main effect is dramatically improved overnight recovery: on a Test E cycle with the GH secretagogue stack, most users report sleeping harder, recovering faster, and sustaining higher training volumes than on testosterone alone.",
        protocolChanges: [
          "No changes to Test E dose or injection schedule",
          "No conflict with AI protocol (Anastrozole or Exemestane)",
          "GH secretagogues do not aromatise and do not affect E2",
          "Pre-bed injection timing is the critical variable — protect the fasted window",
        ],
        injectionSchedule: [
          { compound: "Test E (IM)", route: "IM — 23–25g", timing: "Mon + Thu (or EOD)", note: "Per cycle protocol" },
          { compound: "CJC-1295 + Ipamorelin (SubQ)", route: "Combined SubQ — abdomen", timing: "30–60 min before sleep — fasted", note: "CJC: 100–300 mcg / Ipamorelin: 200–300 mcg" },
          { compound: "AI", route: "Oral", timing: "Per AI protocol (EOD)", note: "Unchanged" },
        ],
        supplementChanges: "No additional supplementation needed for the GH stack on a Test E cycle. The GH pulse enhancement is additive with testosterone's natural IGF-1 elevation — expect pronounced body composition improvements over the full cycle.",
        additionalNotes: "Unlike exogenous HGH (which suppresses natural GH secretion), CJC + Ipamorelin amplifies your natural pulsatile release. This means no suppression, no long-term axis impact, and you can run it into PCT without issue. Many users report that PCT recovery feels meaningfully better when the GH secretagogue stack is continued through it.",
        warnings: ["No meals for 2–3 hours before the pre-bed injection — this is non-negotiable for GH pulse amplitude"],
      };
    }
  }

  // Fallback for unknown combinations
  return {
    synergy: "medium",
    synergyLabel: "Compatible",
    headline: `${PEPTIDE_STACKS.find(p => p.id === peptideId)?.name || peptideId} pairs safely with this cycle`,
    why: "This peptide is compatible with your selected cycle. No contraindications or conflicts with the cycle compounds or support protocol.",
    protocolChanges: ["Follow the standard peptide dosing protocol", "No changes to cycle compounds required"],
    injectionSchedule: [],
    supplementChanges: "No additional supplementation required.",
    additionalNotes: "",
    warnings: [],
  };
}

function renderPeptidePairingCard() {
  if (selectedPeptideIds.length === 0) return "";

  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);

  const pairingSections = selectedPeptideIds.map(peptideId => {
    const stack       = PEPTIDE_STACKS.find(s => s.id === peptideId);
    if (!stack) return "";

    const interaction = getPeptideCycleInteraction(peptideId, cycle);
    const synergyColor = interaction.synergy === "high" ? "var(--good)" : interaction.synergy === "medium" ? "var(--warn)" : "var(--muted)";

    // Compound details from stack
    const compoundRows = stack.compounds.map(c => `
      <div class="pairing-compound-row">
        <div class="pairing-compound-name">${c.name} <span style="color:var(--muted);font-weight:400;font-size:12px">(${c.fullName})</span></div>
        <div class="pairing-compound-dose">${c.dose}</div>
      </div>`).join("");

    // Injection schedule table
    const injRows = interaction.injectionSchedule.map(r => `
      <tr>
        <td><strong>${r.compound}</strong></td>
        <td class="small">${r.route}</td>
        <td class="small">${r.timing}</td>
        <td class="small" style="color:var(--accent)">${r.note}</td>
      </tr>`).join("");

    const injTable = interaction.injectionSchedule.length > 0 ? `
      <div class="proto-selector-label" style="margin:16px 0 8px">COMBINED INJECTION SCHEDULE</div>
      <div class="table-wrap">
        <table class="dose-table">
          <thead><tr><th>Compound</th><th>Route</th><th>Timing</th><th>Dose</th></tr></thead>
          <tbody>${injRows}</tbody>
        </table>
      </div>` : "";

    // Protocol change list
    const changeList = interaction.protocolChanges.map(c => `<li>${c}</li>`).join("");

    // Warnings
    const warningsBlock = interaction.warnings.length > 0 ? `
      <div class="proto-info-box proto-info-box--warn" style="margin-top:12px">
        <strong>⚠️ Key Rules:</strong>
        <ul style="margin:6px 0 0 16px">${interaction.warnings.map(w => `<li>${w}</li>`).join("")}</ul>
      </div>` : "";

    return `
      <div class="peptide-pairing-block">
        <div class="peptide-pairing-block-header">
          <span class="peptide-stack-icon">${stack.icon}</span>
          <div>
            <div class="peptide-stack-name">${stack.name}</div>
            <div class="small" style="color:var(--muted)">${stack.subtitle}</div>
          </div>
          <span class="badge" style="margin-left:auto;background:${synergyColor}22;color:${synergyColor};border:1px solid ${synergyColor}44">${interaction.synergyLabel}</span>
        </div>

        <p class="small pairing-headline" style="margin:10px 0 6px;font-weight:600;color:var(--text)">${interaction.headline}</p>
        <p class="small" style="color:var(--muted);margin-bottom:12px">${interaction.why}</p>

        <div class="proto-selector-label" style="margin-bottom:8px">DOSES ON THIS PAIRING</div>
        <div class="pairing-compounds-list">${compoundRows}</div>

        ${peptideId === "wolverine" ? `
        <div class="proto-info-box" style="margin-top:10px;margin-bottom:4px">
          <strong>🧪 Pre-blended vial (5mg+5mg)?</strong> Add <strong>2mL BAC water</strong> → 5mg/mL total (2.5mg/mL each).
          <span style="display:block;margin-top:4px;color:var(--muted)">10 units = 250mcg BPC-157 + 250mcg TB-500 &nbsp;|&nbsp; 20 units = 500mcg each. Never shake — swirl gently and let dissolve. Refrigerate; use within 4–6 weeks.</span>
        </div>` : ""}

        <div class="proto-selector-label" style="margin:14px 0 8px">PROTOCOL CHANGES</div>
        <ul class="monitor-list">${changeList}</ul>

        ${interaction.weeklySchedule ? `
        <div class="proto-selector-label" style="margin:16px 0 8px">WEEKLY INJECTION SCHEDULE</div>
        <div class="table-wrap" style="overflow-x:auto">
          <table class="dose-table" style="min-width:460px">
            <thead>
              <tr>${interaction.weeklySchedule.map(d => `<th style="text-align:center;min-width:60px">${d.day}</th>`).join("")}</tr>
            </thead>
            <tbody>
              <tr>${interaction.weeklySchedule.map(d => `
                <td style="vertical-align:top;padding:6px 4px">
                  ${d.items.map(item => `<div class="small" style="color:${item.includes("IM") ? "var(--accent)" : item.includes("TB-500") ? "var(--good)" : "var(--text)"};margin-bottom:3px;line-height:1.3">${item}</div>`).join("")}
                </td>`).join("")}
              </tr>
            </tbody>
          </table>
        </div>
        <div class="small" style="color:var(--muted);margin-top:6px">🔵 Blue = IM injection &nbsp;|&nbsp; 🟢 Green = SubQ TB-500 &nbsp;|&nbsp; White = SubQ BPC-157</div>` : ""}

        ${injTable}

        <div class="proto-info-box" style="margin-top:14px">
          <strong>💊 Supplementation:</strong> ${interaction.supplementChanges}
        </div>

        ${interaction.additionalNotes ? `<div class="proto-info-box proto-info-box--good" style="margin-top:10px"><strong>📋 Notes:</strong> ${interaction.additionalNotes}</div>` : ""}

        ${warningsBlock}

        <div class="pairing-cost-row" style="margin-top:12px">
          <span class="small" style="color:var(--muted)">UK cost (this stack):</span>
          <span class="badge">${stack.totalUKCost}</span>
        </div>
      </div>`;
  }).join(`<div class="pairing-divider"></div>`);

  // Combined schedule note if multiple peptides selected
  const multiNote = selectedPeptideIds.length > 1 ? `
    <div class="proto-info-box proto-info-box--good" style="margin-bottom:16px">
      <strong>🔗 Running ${selectedPeptideIds.length} stacks together:</strong> All selected peptide stacks are compatible with each other and can be run simultaneously. Keep separate injection logs and rotate SubQ sites.
    </div>` : "";

  return `
    <section class="card" id="cyclePeptidePairingCard">
      <div class="section-title">
        <h2>🔬 Peptide Pairing Analysis</h2>
        <span class="badge badge-muted">${cycle.name}</span>
      </div>
      <p class="small" style="margin-bottom:16px">How your selected peptide${selectedPeptideIds.length > 1 ? "s" : ""} interact with <strong>${cycle.compound}</strong> — protocol adjustments, injection scheduling, and what to expect.</p>
      ${multiNote}
      ${pairingSections}
    </section>`;
}

// ─── Render Protocol Section ─────────────────────────────────────────────────

function renderProtocolSection() {
  const cycle = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  return [
    renderCycleSelectorCard(),
    renderDosageScheduleCard(),
    renderSupportProtocolCard(),
    cycle.requiresAI ? renderEstrogenManagementCard() : "",
    cycle.injectable ? renderInjectionProtocolCard() : "",
    renderPCTCard(),
    renderBloodworkCard(),
    renderPeptidePairingCard(),
    renderPeptideCard(),
  ].join("");
}

// ─── Main render ──────────────────────────────────────────────────────────────

function fullRender() {
  const root = $("cycleTabRoot");
  if (!root) return;

  // Reset selectedDuration to the recommended one for the new cycle
  const cycle       = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
  const recIdx      = cycle.durations.findIndex(d => d.recommended);
  selectedDuration  = cycle.durations[recIdx > -1 ? recIdx : 0].weeks;

  root.innerHTML = [
    // ── Protocol builder section ──
    `<div id="protoSection">`,
    renderProtocolSection(),
    `</div>`,

    // ── Nutrition divider ──
    `<section class="card" style="background:transparent;border:none;padding:8px 0 4px">
       <div class="section-title"><h2 style="color:var(--muted)">─── Nutrition & Diet ───────────────────────────────</h2></div>
     </section>`,

    // ── Existing nutrition cards ──
    renderCycleOverviewCard(),
    renderFoodRulesCard(),
    renderMacroTargetsCard(),
    renderMealPlanCard(TRAINING_DAY_MEALS, "training"),
    renderMealPlanCard(REST_DAY_MEALS, "rest"),
    renderCarbTimingCard(),
    renderMealRotationCard(),
    renderSundayPrepCard()
  ].join("");

  attachProtocolListeners();
}

// ─── Event delegation ─────────────────────────────────────────────────────────

function attachProtocolListeners() {
  const root = $("cycleTabRoot");
  if (!root) return;

  root.addEventListener("click", e => {
    const btn = e.target.closest("[data-cycle],[data-goal],[data-duration],[data-peptide]");
    if (!btn) return;

    if (btn.dataset.cycle) {
      selectedCycleId   = btn.dataset.cycle;
      selectedDuration  = null; // reset to recommended
      refreshProtocol();
    } else if (btn.dataset.goal) {
      selectedGoalId = btn.dataset.goal;
      refreshProtocol();
    } else if (btn.dataset.duration) {
      selectedDuration = parseInt(btn.dataset.duration, 10);
      refreshProtocol();
    } else if (btn.dataset.peptide !== undefined) {
      const pid = btn.dataset.peptide;
      if (pid === "none") {
        selectedPeptideIds = [];
      } else {
        // Toggle: add if not present, remove if already selected
        const idx = selectedPeptideIds.indexOf(pid);
        if (idx === -1) {
          selectedPeptideIds = [...selectedPeptideIds, pid];
        } else {
          selectedPeptideIds = selectedPeptideIds.filter(id => id !== pid);
        }
      }
      refreshProtocol();
    }
  });
}

function refreshProtocol() {
  const proto = $("protoSection");
  if (!proto) return;

  // Update selectedDuration if null
  if (!selectedDuration) {
    const cycle  = CYCLE_TEMPLATES.find(c => c.id === selectedCycleId);
    const recIdx = cycle.durations.findIndex(d => d.recommended);
    selectedDuration = cycle.durations[recIdx > -1 ? recIdx : 0].weeks;
  }

  proto.innerHTML = renderProtocolSection();
  // Re-attach — event delegation handles it since we're using a persistent root listener
}

// ─── Public export ────────────────────────────────────────────────────────────

export function renderCycleTab() {
  fullRender();
}
