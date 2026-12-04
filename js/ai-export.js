import { findVariant } from "./program.js";
import { dailyDietTotals } from "./skincare.js";
import { dailyProtocolScore, foodSlips } from "./model-protocol.js";

// Export for AI: one Markdown file that lays out every section's data so an LLM can read
// it in one go. Training (the core of the app) gets per-exercise tables in date order; every
// other log is included as compact JSON lines grouped by section. Read-only: never edits data.

const SECTION_GROUPS = [
  ["Body", ["bodyweightLogs", "measurements", "checkins", "goals", "milestones"]],
  ["Cardio", ["cardioLogs"]],
  ["Nutrition", ["nutritionLogs", "mealLogs", "preWorkoutLogs", "postWorkoutLogs", "hydrationLogs", "savedMeals", "foodTemplates", "sessionNutrition"]],
  ["Recovery", ["sleepLogs", "recoveryLogs", "stimulantLogs"]],
  ["Supplements", ["supplements", "supplementLogs"]],
  ["Cycle, peptides and bloodwork", ["peptideRecords", "administrationSchedules", "administrationLogs", "vialRecords", "peptideSources", "bloodworkReports", "bloodworkMarkers", "bloodworkReminders"]],
  ["Appearance", ["modelProtocol", "styleGuide", "skincareProducts", "skinLogs", "hairLogs", "productExperiments", "appearanceCheckins", "progressPhotos"]],
  ["Constraints and interventions", ["constraintCases", "externalConstraintLogs", "interventions"]],
  ["Reviews and records", ["monthlyReviews", "reviews", "prs", "aiSavedInsights"]],
  ["Legacy history", ["historical"]]
];

// Never exported: secrets, device/sync bookkeeping, UI state, chat transcripts and image blobs.
const EXCLUDED_KEYS = new Set([
  "aiSettings", "ntfySettings", "aiConversationsPerformance", "aiConversationsAppearance", "aiConversationsShared",
  "aiAuditLog", "aiProposedChanges", "activeWorkoutDraft", "todaysVariantSelections", "todaysExerciseSubstitutions",
  "images", "imageCategories", "motivationalVisuals", "libraryFavorites", "libraryRecentlyViewed", "_deleted",
  "changeHistory", "tasks", "reminders", "exercises", "trainingSplits", "referenceSources", "equipmentProfiles"
]);
const HANDLED_KEYS = new Set(["schemaVersion", "profile", "trainingProgram", "activeSplitId", "workouts", "customSessions", "preferredVariants", "skincareLogs"]);

const DROP_FIELDS = new Set(["imageId", "imageIds", "photoId", "thumbnail", "dataUrl", "blob", "fileData", "createdAt", "updatedAt", "aiAdvice"]);

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (DROP_FIELDS.has(k) || k.startsWith("_")) continue;
      if (typeof v === "string" && v.startsWith("data:")) continue;
      if (v === null || v === "" || (Array.isArray(v) && !v.length)) continue;
      out[k] = clean(v);
    }
    return out;
  }
  return value;
}

const cell = (v) => (v === null || v === undefined || v === "" ? "" : String(v).replace(/\|/g, "/").replace(/\s+/g, " ").trim());
const set = (w, r) => (r ? `${w ?? 0}×${r}` : "");

function byDate(a, b) { return String(a.date || "").localeCompare(String(b.date || "")); }

function trainingSection(data) {
  const lines = [];
  const program = data.trainingProgram || {};
  lines.push("## Training programme", "");
  for (const [day, exercises] of Object.entries(program)) {
    const list = (exercises || []).map(x => `${x.name} (${x.repRange || "-"})`).join("; ");
    lines.push(`- **${day}**: ${list}`);
  }
  (data.customSessions || []).forEach(cs => {
    lines.push(`- **Custom: ${cs.name}**: ${(cs.exercises || []).map(x => `${x.name} (${x.repRange || "-"})`).join("; ")}`);
  });

  const workouts = [...(data.workouts || [])].sort(byDate);
  lines.push("", "## Workout sessions", "");
  if (!workouts.length) lines.push("No workouts logged yet.");
  else {
    lines.push("| Date | Session | Exercises logged | Session review |", "|---|---|---|---|");
    workouts.forEach(w => {
      const r = w.sessionReview || {};
      const review = ["performanceVsExpected", "energy", "muscularFatigue", "mainLimitingFactor", "notes"]
        .filter(k => r[k] !== undefined && r[k] !== null && r[k] !== "").map(k => `${k}: ${r[k]}`).join(", ");
      lines.push(`| ${cell(w.date)} | ${cell(w.sessionName || w.day)} | ${(w.exercises || []).length} | ${cell(review)} |`);
    });
  }

  // Per-exercise history, oldest first, so trends in load and reps read top to bottom.
  const byExercise = new Map();
  workouts.forEach(w => (w.exercises || []).forEach(e => {
    if (!e.set1Reps && !e.set2Reps) return;
    if (!byExercise.has(e.name)) byExercise.set(e.name, []);
    byExercise.get(e.name).push({ ...e, date: w.date });
  }));
  lines.push("", "## Exercise history (oldest first)", "",
    "Sets are weight in kg × reps (Farmer's Carry: kg per hand × lengths). Form is 1-5. RIR is reps in reserve. Status is the app's progression call after that session.", "");
  if (!byExercise.size) lines.push("No exercise sets logged yet.");
  for (const [name, rows] of [...byExercise.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const def = (data.exercises || []).find(e => e.name === name);
    const range = def?.repRangeMin != null ? ` · target ${def.repRangeMin}-${def.repRangeMax}` : "";
    lines.push(`### ${name}${range}`, "",
      "| Date | Equipment | Set 1 | Set 2 | Set 3 | Form | RIR 1/2 | RPE | Status | Notes |",
      "|---|---|---|---|---|---|---|---|---|---|");
    rows.forEach(e => {
      const rir = (e.set1RIR != null || e.set2RIR != null) ? `${e.set1RIR ?? "-"}/${e.set2RIR ?? "-"}` : "";
      const flags = [e.painFlag ? "PAIN" : "", e.technicalFailureReached ? "tech failure" : "", e.plannedExerciseId ? "substituted" : ""].filter(Boolean).join(", ");
      const notes = [flags, e.notes, e.formNote].filter(Boolean).join(" · ");
      lines.push(`| ${cell(e.date)} | ${cell(findVariant(def, e.selectedVariantId)?.name || def?.name || "")} | ${set(e.set1Weight, e.set1Reps)} | ${set(e.set2Weight, e.set2Reps)} | ${set(e.optionalSet3Weight, e.optionalSet3Reps)} | ${cell(e.formQuality)} | ${rir} | ${cell(e.RPE)} | ${cell(e.progressionStatus)} | ${cell(notes)} |`);
    });
    lines.push("");
  }
  return lines;
}

// Skincare day by day, next to that day's and the previous day's diet, so an LLM can look
// for links between skin quality, products and food without joining tables itself.
function skincareSection(data) {
  const logs = [...(data.skincareLogs || [])].sort(byDate);
  if (!logs.length) return [];
  const diet = dailyDietTotals(data);
  const prev = (date) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() - 1); return d.toLocaleDateString("en-CA"); };
  const food = (t) => (t && t.calories ? `${Math.round(t.calories)} kcal, P${Math.round(t.protein)} C${Math.round(t.carbs)} F${Math.round(t.fat)} Fi${Math.round(t.fibre)}` : "");
  const lines = ["## Skincare log (day by day)", "",
    "Rating is skin quality out of 10 (blank = not rated). AM/PM show the products used, or \"skipped\". Derma pen is a weekly Thursday treatment. Diet columns are grams (P protein, C carbs, F fat, Fi fibre) from the meal log. Habits lists the Model protocol ticks that day (SPF, water target, lights out on time, oily fish, fresh pillowcase); Protocol is the share of that day's daily protocol items done; Food slips are logged meals that broke a food rule.", "",
    "| Date | Rating | AM | PM | Derma pen | Habits | Protocol | Food slips | Diet that day | Diet day before | Notes |", "|---|---|---|---|---|---|---|---|---|---|---|"];
  const habits = (l) => [["spf", "SPF"], ["water", "water"], ["lightsOut", "lights out"], ["oilyFish", "oily fish"], ["pillowcase", "pillowcase"]].filter(([k]) => l[k]).map(([, v]) => v).join(", ");
  logs.forEach(l => {
    const slot = (done, products) => (done ? ((products || []).join(", ") || "done") : "skipped");
    lines.push(`| ${cell(l.date)} | ${cell(l.rating)} | ${cell(slot(l.amDone, l.amProducts))} | ${cell(slot(l.pmDone, l.pmProducts))} | ${l.dermaPen ? "yes" : ""} | ${cell(habits(l))} | ${dailyProtocolScore(data, l.date).pct}% | ${cell(foodSlips(data, l.date).map(x => `${x.groups.join("/")}: ${x.text}`).join("; "))} | ${cell(food(diet[l.date]))} | ${cell(food(diet[prev(l.date)]))} | ${cell(l.notes)} |`);
  });
  lines.push("");
  return lines;
}

function jsonSection(title, data, keys) {
  const present = keys.filter(k => {
    const v = data[k];
    return v && (Array.isArray(v) ? v.length : Object.keys(v).length);
  });
  if (!present.length) return [];
  const lines = [`## ${title}`, ""];
  present.forEach(k => {
    const v = data[k];
    lines.push(`### ${k}`, "");
    if (Array.isArray(v)) {
      const rows = [...v].sort(byDate).map(clean);
      lines.push("```jsonl", ...rows.map(r => JSON.stringify(r)), "```", "");
    } else {
      lines.push("```json", JSON.stringify(clean(v)), "```", "");
    }
  });
  return lines;
}

/** Builds the Markdown export. `now` is injectable for tests. */
export function buildAiExport(data, now = new Date()) {
  const workouts = data.workouts || [];
  const dates = workouts.map(w => w.date).filter(Boolean).sort();
  const lines = [
    "# Aesthetic Protocol: training and physique data export",
    "",
    `Exported ${now.toISOString().slice(0, 10)}. Data schema version ${data.schemaVersion ?? "?"}.`,
    "",
    "## How to read this",
    "",
    "- This is a personal training log built around progressive overload: two hard working sets per exercise in a 6-10 rep range. When both sets reach the top of the range with form 4 or better, the weight goes up.",
    "- Units: kg, cm, dates as YYYY-MM-DD.",
    `- ${workouts.length} workout${workouts.length === 1 ? "" : "s"} logged${dates.length ? `, from ${dates[0]} to ${dates[dates.length - 1]}` : ""}.`,
    "- Sections after Training are raw log entries, one JSON object per line, oldest first.",
    ""
  ];
  const profile = clean(data.profile || {});
  if (Object.keys(profile).length) lines.push("## Profile", "", "```json", JSON.stringify(profile), "```", "");
  lines.push(...trainingSection(data), "");
  lines.push(...skincareSection(data));

  const covered = new Set([...HANDLED_KEYS, ...EXCLUDED_KEYS]);
  SECTION_GROUPS.forEach(([title, keys]) => { keys.forEach(k => covered.add(k)); lines.push(...jsonSection(title, data, keys)); });

  // Anything added to the data model later still gets exported rather than silently dropped.
  const others = Object.keys(data).filter(k => !covered.has(k) && k !== "repRangeProfile" && typeof data[k] === "object");
  lines.push(...jsonSection("Other data", data, others));
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

export function downloadAiExport(data) {
  const text = buildAiExport(data);
  const blob = new Blob([text], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `aesthetic-protocol-ai-export-${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
