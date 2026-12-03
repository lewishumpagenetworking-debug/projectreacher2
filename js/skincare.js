// Skincare log (Appearance tab). One record per day in data.skincareLogs, keyed by a
// deterministic id ("skin-YYYY-MM-DD") so two devices logging the same day merge into one
// record on sync instead of creating duplicates. Products are stored by name in each log so
// the history stays readable (and exportable) even if a product is later removed.
//
// Pure functions only: the UI lives in render-skincare.js.

export const DERMA_PEN_WEEKDAY = 4; // Thursday (Date#getDay)

export const skincareLogId = (date) => `skin-${date}`;

export function emptySkincareLog(date) {
  return { id: skincareLogId(date), date, amDone: false, pmDone: false, amProducts: [], pmProducts: [], dermaPen: false, rating: null, notes: "" };
}

export function findSkincareLog(data, date) {
  return (data.skincareLogs || []).find(l => l.date === date) || null;
}

/** Returns the day's log, creating it (and the array) when missing. */
export function ensureSkincareLog(data, date, nowIso = new Date().toISOString()) {
  if (!Array.isArray(data.skincareLogs)) data.skincareLogs = [];
  let log = findSkincareLog(data, date);
  if (!log) {
    log = { ...emptySkincareLog(date), createdAt: nowIso, updatedAt: nowIso };
    data.skincareLogs.push(log);
    data.skincareLogs.sort((a, b) => a.date.localeCompare(b.date));
  }
  return log;
}

export function isDermaPenDay(date) {
  return new Date(`${date}T12:00:00`).getDay() === DERMA_PEN_WEEKDAY;
}

export function activeProducts(data, slot) {
  return (data.skincareProducts || []).filter(p => p.active !== false && (!slot || p.slot === "both" || p.slot === slot));
}

/** The products used in this slot the last time it was done, so a routine is one tap. */
export function lastUsedProducts(data, slot, beforeDate) {
  const key = slot === "am" ? "amProducts" : "pmProducts";
  const done = slot === "am" ? "amDone" : "pmDone";
  const prev = (data.skincareLogs || []).filter(l => l.date < beforeDate && l[done] && (l[key] || []).length).at(-1);
  if (prev) return [...prev[key]];
  return activeProducts(data, slot).map(p => p.name);
}

/** Calories and macros eaten per date. Meal logs (non-draft) win; a daily nutrition entry
 *  is only the fallback for dates with no meals, since meals can be copied into it. */
export function dailyDietTotals(data) {
  const sum = (rows) => {
    const out = {};
    rows.forEach(r => {
      if (!r.date) return;
      const t = out[r.date] || (out[r.date] = { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 });
      ["calories", "protein", "carbs", "fat", "fibre"].forEach(k => { t[k] += Number(r[k]) || 0; });
    });
    return out;
  };
  const meals = sum((data.mealLogs || []).filter(m => !m.isDraft));
  const daily = sum(data.nutritionLogs || []);
  return { ...daily, ...meals };
}

/** Stamps which fields changed and when, so sync can merge one day's record field by field. */
export function stampChangedFields(before, after, nowIso = new Date().toISOString()) {
  const times = { ...(after._fieldTimes || {}) };
  Object.keys(after).forEach(k => {
    if (k.startsWith("_") || k === "updatedAt" || k === "createdAt") return;
    if (JSON.stringify(before?.[k]) !== JSON.stringify(after[k])) times[k] = nowIso;
  });
  after._fieldTimes = times;
  return after;
}

const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

function pearson(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  let num = 0, dx = 0, dy = 0;
  xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); dx += (x - mx) ** 2; dy += (ys[i] - my) ** 2; });
  return dx && dy ? num / Math.sqrt(dx * dy) : null;
}

const prevDay = (date) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("en-CA");
};

export const MIN_DAYS_PER_GROUP = 3;
export const MIN_DIET_DAYS = 7;

/**
 * Simple, honest comparisons for the rating. Products: average rating on days a product was
 * used vs days it wasn't (needs MIN_DAYS_PER_GROUP rated days on each side). Diet: correlation
 * between the rating and the previous day's intake, since skin tends to lag what was eaten
 * (needs MIN_DIET_DAYS rated days with a logged diet the day before). Correlation, not cause.
 */
export function skinRatingInsights(data) {
  const rated = (data.skincareLogs || []).filter(l => Number.isFinite(l.rating));
  const products = new Set();
  rated.forEach(l => [...(l.amProducts || []), ...(l.pmProducts || [])].forEach(p => products.add(p)));
  const productRows = [];
  products.forEach(name => {
    const used = (l) => (l.amProducts || []).includes(name) || (l.pmProducts || []).includes(name);
    const withP = rated.filter(used).map(l => l.rating);
    const without = rated.filter(l => !used(l)).map(l => l.rating);
    if (withP.length < MIN_DAYS_PER_GROUP || without.length < MIN_DAYS_PER_GROUP) return;
    productRows.push({ name, withAvg: mean(withP), withoutAvg: mean(without), diff: mean(withP) - mean(without), nWith: withP.length, nWithout: without.length });
  });
  productRows.sort((a, b) => b.diff - a.diff);

  const dermaRows = [];
  const afterPen = rated.filter(l => {
    const d = new Date(`${l.date}T12:00:00`);
    return [1, 2, 3].some(back => { const p = new Date(d); p.setDate(d.getDate() - back); return findSkincareLog(data, p.toLocaleDateString("en-CA"))?.dermaPen; });
  });
  if (afterPen.length >= MIN_DAYS_PER_GROUP && rated.length - afterPen.length >= MIN_DAYS_PER_GROUP) {
    const others = rated.filter(l => !afterPen.includes(l));
    dermaRows.push({ name: "1-3 days after derma pen", withAvg: mean(afterPen.map(l => l.rating)), withoutAvg: mean(others.map(l => l.rating)), nWith: afterPen.length, nWithout: others.length });
  }

  const diet = dailyDietTotals(data);
  const paired = rated.map(l => ({ rating: l.rating, food: diet[prevDay(l.date)] })).filter(p => p.food && p.food.calories > 0);
  const dietRows = [];
  if (paired.length >= MIN_DIET_DAYS) {
    [["calories", "Calories"], ["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"], ["fibre", "Fibre"]].forEach(([k, label]) => {
      const r = pearson(paired.map(p => p.food[k]), paired.map(p => p.rating));
      if (r != null) dietRows.push({ key: k, label, r, n: paired.length });
    });
  }
  return { ratedDays: rated.length, productRows, dermaRows, dietRows, dietDays: paired.length };
}

export function describeCorrelation(r) {
  const a = Math.abs(r);
  const strength = a >= 0.5 ? "strong" : a >= 0.3 ? "moderate" : a >= 0.1 ? "weak" : "no clear";
  if (strength === "no clear") return "no clear link";
  return `${strength} ${r > 0 ? "positive" : "negative"} link`;
}
