// render-cycle.js — Cycle tab renderer
// Consumes cycle-nutrition.js exports and renders all cards into #cycleTabRoot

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
import { $ } from "./dom.js";

// ─── Helpers ────────────────────────────────────────────────────────────────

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
  const timingNote = meal.timing_note ? `<p class="small status-under">${meal.timing_note}</p>` : "";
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
      ${timingNote}
    </details>`;
}

function rotationSection(title, meals) {
  if (!meals || meals.length === 0) return "";
  const cards = meals.map(m => {
    const macros = m.macros ? ` <span style="color:var(--muted);font-size:11px">[${m.macros}]</span>` : "";
    const items = m.items ? `<br><span style="color:var(--muted);font-size:12px">${m.items}</span>` : "";
    return `<li><strong>${m.name || m}</strong>${macros}${items}</li>`;
  }).join("");
  return `
    <div class="rotation-group">
      <h4>${title}</h4>
      <ul>${cards}</ul>
    </div>`;
}

// ─── Card renderers ──────────────────────────────────────────────────────────

function renderCycleOverviewCard() {
  const ctx = CURRENT_CYCLE_CONTEXT;
  const start = new Date(ctx.cycleStartDate);
  const endDate = new Date(start);
  endDate.setDate(start.getDate() + ctx.cycleLengthWeeks * 7);

  const today = new Date();
  const dayNum = Math.max(1, Math.ceil((today - start) / (1000 * 60 * 60 * 24)) + 1);
  const weekNum = Math.min(ctx.cycleLengthWeeks, Math.ceil(dayNum / 7));
  const daysLeft = Math.max(0, Math.ceil((endDate - today) / (1000 * 60 * 60 * 24)));
  const pct = Math.min(100, Math.round(((dayNum - 1) / (ctx.cycleLengthWeeks * 7)) * 100));

  const fmt = d => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return `
    <section class="card" id="cycleOverviewCard">
      <div class="section-title"><h2>⚗️ Cycle Overview</h2></div>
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
      <p class="small">${ctx.pctNote || "Post-cycle therapy required after completing the cycle."}</p>` : ""}
      ${ctx.keyDietaryConcern ? `<p class="small status-under" style="margin-top:8px">⚠️ ${ctx.keyDietaryConcern}</p>` : ""}
    </section>`;
}

function renderFoodRulesCard() {
  const approved = [
    { label: "✅ Proteins", items: APPROVED_PROTEINS },
    { label: "✅ Carbs", items: APPROVED_CARBS },
    { label: "✅ Fats", items: APPROVED_FATS }
  ];
  const approvedHtml = approved.map(group => `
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
  const rest = CYCLE_MACRO_TARGETS.restDay;
  const maxCal = Math.max(train.calories, rest.calories);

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
          ${macroBar("Carbs", train.carbs, 500, "macro-carbs")}
          ${macroBar("Fat", train.fat, 100, "macro-fat")}
        </div>
        <div class="macro-day-col">
          <div class="section-title"><h3>😴 ${rest.label}</h3><span class="badge">${rest.calories} kcal</span></div>
          <p class="small">${rest.rationale}</p>
          ${macroBar("Protein", rest.protein, 400, "macro-protein")}
          ${macroBar("Carbs", rest.carbs, 500, "macro-carbs")}
          ${macroBar("Fat", rest.fat, 100, "macro-fat")}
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
  const icon = dayType === "training" ? "🏋️" : "😴";
  const title = dayType === "training" ? "Training Day Meal Plan" : "Rest Day Meal Plan";
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0);
  const totalFat = meals.reduce((s, m) => s + m.fat, 0);
  const totalCal = meals.reduce((s, m) => s + m.calories, 0);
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
    const days = i.daysLasts ? ` <span style="color:var(--muted);font-size:11px">(lasts ${i.daysLasts} days)</span>` : "";
    return `<li><strong>${i.item}</strong>${days}<br><span style="color:var(--muted);font-size:12px">${detail}</span></li>`;
  }).join("");
  const fridgeList = (p.fridgeStock || []).map(i => `<li>${i}</li>`).join("");
  const dryList = (p.dryPantryStock || []).map(i => `<li>${i}</li>`).join("");

  return `
    <section class="card" id="cycleSundayPrepCard">
      <div class="section-title"><h2>🥘 Sunday Prep Protocol</h2></div>
      <div class="badge-row">
        ${p.prepTime ? `<span class="badge">⏰ ${p.prepTime}</span>` : ""}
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

// ─── Main render function ────────────────────────────────────────────────────

export function renderCycleTab() {
  const root = $("cycleTabRoot");
  if (!root) return;

  root.innerHTML = [
    renderCycleOverviewCard(),
    renderFoodRulesCard(),
    renderMacroTargetsCard(),
    renderMealPlanCard(TRAINING_DAY_MEALS, "training"),
    renderMealPlanCard(REST_DAY_MEALS, "rest"),
    renderCarbTimingCard(),
    renderMealRotationCard(),
    renderSundayPrepCard()
  ].join("");
}
