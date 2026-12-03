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
      <p class="small">Clean-bulk protocol: no dairy, no processed sugar, no seed/vegetable oils, no nuts.</p>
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
    const btn = e.target.closest("[data-cycle],[data-goal],[data-duration]");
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
