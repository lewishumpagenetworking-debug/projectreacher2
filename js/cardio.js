// Aesthetic Protocol — Cardio / Leanness Integration Update.
//
// Cardio is deliberately kept OUT of data.trainingProgram (the 6-day resistance split):
// every weekly-volume audit, recovery-spacing rule, Program Editor, split-versioning and
// programme-evolution engine in this app iterates Object.keys(data.trainingProgram) and
// assumes every entry is a set/rep hypertrophy exercise. Folding a cardio node in there
// would silently corrupt all of that (e.g. peptide-correlation.js's programDaysPerWeek,
// which drives expected-session-count math). Cardio gets its own small, separate data
// collection (data.cardioLogs) and its own progression model instead — see the directive's
// own "Cardio Is NOT Progressive Overload Training" section.
import { parseLogDate } from "./dates.js";
import { average, sevenDayAverage, weeklyRateOfGain, gainRateStatus } from "./calculations.js";

export const CARDIO_DAY_VALUE = "Day 7 - Cardio / Step Machine";
export const CARDIO_FINISHER_AFTER_DAY = "Day 5 - Upper C";

// Static config, not user-editable data (the directive explicitly says not to build a full
// cardio exercise database/editor for this update — Step Machine is the sole default method).
export const CARDIO_NODES = {
  day7: {
    slot: "day7",
    label: CARDIO_DAY_VALUE,
    exerciseName: "Step Machine",
    durationRangeMin: 20,
    durationRangeMax: 30,
    intensity: "Low-to-moderate steady-state",
    defaultDurationTarget: 25,
    maxDurationTarget: 35
  },
  day5Finisher: {
    slot: "day5Finisher",
    label: "Cardio Finisher",
    exerciseName: "Step Machine",
    durationRangeMin: 15,
    durationRangeMax: 20,
    intensity: "Low-to-moderate steady-state",
    defaultDurationTarget: 18,
    maxDurationTarget: 25
  }
};

function round1(n) { return Math.round(n * 10) / 10; }

/** Newest-first session log for one cardio slot ("day7" or "day5Finisher"). */
export function cardioSessionsForSlot(cardioLogs, slot) {
  return (cardioLogs || [])
    .filter(l => l.slot === slot)
    .sort((a, b) => (b.date + (b.createdAt || "")).localeCompare(a.date + (a.createdAt || "")));
}

/**
 * A session only counts toward "increase the target slightly" (directive: consistency and
 * low fatigue first, never chase intensity) — pain, an inability to continue, or elevated
 * effort/fatigue all break the streak rather than just being ignored.
 */
function qualifiesForProgression(session) {
  return !!session.completed && !session.pain && session.couldContinue === true
    && Number(session.cardioEffort) > 0 && Number(session.cardioEffort) <= 3
    && Number(session.overallFatigue) > 0 && Number(session.overallFatigue) <= 3;
}

/**
 * Cardio's own progression model. Duration only nudges up (+5 min, capped) after 3
 * consecutive qualifying sessions, and resistance/level is never auto-increased at all —
 * matching the directive's explicit "not to become progressively better at exhausting the
 * legs" rule. Entirely derived from the log history each call (no separate mutable counter
 * to keep in sync/merge across devices).
 */
export function evaluateCardioProgression(cardioLogs, slot) {
  const node = CARDIO_NODES[slot];
  const sessions = cardioSessionsForSlot(cardioLogs, slot);
  if (!sessions.length) {
    return { currentDurationTarget: node.defaultDurationTarget, consecutiveQualifying: 0, previousSessionMinutes: null };
  }
  let consecutiveQualifying = 0;
  for (const s of sessions) {
    if (qualifiesForProgression(s)) consecutiveQualifying++;
    else break;
  }
  const bumps = Math.floor(consecutiveQualifying / 3);
  const currentDurationTarget = Math.min(node.maxDurationTarget, node.defaultDurationTarget + bumps * 5);
  return { currentDurationTarget, consecutiveQualifying, previousSessionMinutes: sessions[0].durationMinutes ?? null };
}

// The lower-body lifts the directive names as the ones cardio could plausibly interfere
// with (js/program.js Day 2 - Lower A / Day 4 - Lower B).
const LOWER_BODY_EXERCISES = ["Hack Squat", "Leg Press", "Romanian Deadlift", "Leg Curl", "Leg Extension", "Standing Calf Raise"];

function sessionLoadScore(entry) {
  const s1 = (Number(entry.set1Weight) || 0) * (Number(entry.set1Reps) || 0);
  const s2 = (Number(entry.set2Weight) || 0) * (Number(entry.set2Reps) || 0);
  const total = s1 + s2;
  return total > 0 ? total : null;
}

/**
 * "Look for a trend" (directive), not a single bad workout: compares the average of each
 * tracked lower-body lift's most recent 2 logged sessions against the 2 before that. Needs
 * at least 4 logged sessions of a given lift before it's considered comparable evidence at
 * all — this is intentionally conservative so a single off day never fires the interference
 * warning below.
 */
export function lowerBodyPerformanceTrend(workouts) {
  const byExercise = {};
  LOWER_BODY_EXERCISES.forEach(name => { byExercise[name] = []; });
  (workouts || []).forEach(w => {
    (w.exercises || []).forEach(e => {
      if (!LOWER_BODY_EXERCISES.includes(e.name)) return;
      const score = sessionLoadScore(e);
      if (score != null) byExercise[e.name].push({ date: w.date, score });
    });
  });

  const details = {};
  let decliningCount = 0, comparableCount = 0;
  LOWER_BODY_EXERCISES.forEach(name => {
    const sorted = byExercise[name].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length < 4) { details[name] = "insufficient-data"; return; }
    comparableCount++;
    const recentAvg = average(sorted.slice(-2).map(x => x.score));
    const priorAvg = average(sorted.slice(-4, -2).map(x => x.score));
    if (recentAvg != null && priorAvg != null && recentAvg < priorAvg * 0.92) {
      decliningCount++;
      details[name] = "declining";
    } else {
      details[name] = "stable-or-improving";
    }
  });

  if (!comparableCount) return { status: "insufficient-data", details };
  return { status: decliningCount >= 2 ? "declining" : "stable", decliningCount, comparableCount, details };
}

/** Elevated leg fatigue across the last 3 cardio sessions (either slot combined) — a repeated pattern, not one hard session. */
export function cardioFatigueTrend(cardioLogs) {
  const recent = [...(cardioLogs || [])]
    .sort((a, b) => (b.date + (b.createdAt || "")).localeCompare(a.date + (a.createdAt || "")))
    .slice(0, 3);
  if (recent.length < 3) return { status: "insufficient-data" };
  const legFatigueAvgs = recent.map(l => average([l.quadFatigue, l.gluteFatigue, l.calfFatigue].filter(v => v != null)));
  const avgLegFatigue = average(legFatigueAvgs.filter(v => v != null));
  if (avgLegFatigue == null) return { status: "insufficient-data" };
  return { status: avgLegFatigue >= 3.5 ? "elevated" : "normal", avgLegFatigue: round1(avgLegFatigue) };
}

/**
 * Interference detection (directive: "If cardio-related leg fatigue is repeatedly elevated
 * AND lower-body performance deteriorates..."). Both signals must independently fire —
 * elevated fatigue alone, or a lower-body dip alone, is not enough. Advisory only: this
 * never edits data.trainingProgram or data.cardioLogs itself, it only returns a message and
 * the next step in the directive's fixed reduction order (Day 5 finisher first, then Day 7
 * intensity, then Day 7 duration).
 */
export function cardioInterferenceCheck(data) {
  const fatigue = cardioFatigueTrend(data.cardioLogs);
  const lowerBody = lowerBodyPerformanceTrend(data.workouts);
  if (fatigue.status !== "elevated" || lowerBody.status !== "declining") {
    return { fired: false, fatigue, lowerBody };
  }
  const finisherProgression = evaluateCardioProgression(data.cardioLogs, "day5Finisher");
  const suggestion = finisherProgression.currentDurationTarget > CARDIO_NODES.day5Finisher.durationRangeMin
    ? "Reduce the Day 5 secondary cardio session first (e.g. 20 → 15 → 10 minutes, or temporarily remove it)."
    : "The Day 5 secondary session is already at its minimum — reduce Day 7 intensity/level next, then Day 7 duration if that's still not enough.";
  return {
    fired: true,
    fatigue,
    lowerBody,
    message: "Cardio may be interfering with lower-body recovery. Hypertrophy remains the priority.",
    suggestion
  };
}

/**
 * Waist trend from data.measurements: latest reading vs. the nearest reading at least 14
 * days earlier — deliberately not comparing consecutive check-ins (directive: "Do not react
 * to individual scale readings. Use trends.").
 */
export function waistTrend(measurements) {
  const dated = (measurements || [])
    .filter(m => m.waist != null && m.waist !== "")
    .map(m => ({ ...m, d: parseLogDate(m.date) }))
    .filter(x => x.d)
    .sort((a, b) => a.d - b.d);
  if (dated.length < 2) return { status: "insufficient-data" };

  const latest = dated[dated.length - 1];
  const cutoff = new Date(latest.d);
  cutoff.setDate(cutoff.getDate() - 14);
  const prior = [...dated].reverse().find(x => x.d <= cutoff && x !== latest);
  if (!prior) return { status: "insufficient-data" };

  const deltaCm = round1(Number(latest.waist) - Number(prior.waist));
  if (deltaCm >= 1) return { status: "rising", deltaCm };
  if (deltaCm <= -1) return { status: "falling", deltaCm };
  return { status: "stable", deltaCm };
}

/**
 * Maintain / Reduce / Increase Slightly — the directive's three adaptive states (its own
 * wording is reused verbatim in the returned message where possible). Built entirely from
 * existing trend primitives (weeklyRateOfGain/gainRateStatus already power the nutrition
 * calorie-adjustment logic; waistTrend/lowerBodyPerformanceTrend are this module's own).
 */
export function adaptiveCardioRecommendation(data) {
  const gainRate = weeklyRateOfGain(data.bodyweightLogs);
  const gainStatus = gainRate != null ? gainRateStatus(gainRate).status : "unknown";
  const waist = waistTrend(data.measurements);
  const lowerBody = lowerBodyPerformanceTrend(data.workouts);

  if (gainRate == null && waist.status === "insufficient-data") {
    return { recommendation: "insufficient-data", message: "Log more bodyweight and waist measurements to get a cardio recommendation." };
  }
  if (gainStatus === "low" && lowerBody.status === "declining") {
    return { recommendation: "reduce", message: "Bodyweight gain has slowed and lower-body performance is declining." };
  }
  if (waist.status === "rising" && lowerBody.status !== "declining") {
    return { recommendation: "increase", message: "Waist/body-fat trend is rising faster than desired while resistance performance and recovery remain strong." };
  }
  return { recommendation: "maintain", message: "Leanness and weight gain are progressing appropriately." };
}
