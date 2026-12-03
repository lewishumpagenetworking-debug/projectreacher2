import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAiExport } from "../js/ai-export.js";

const data = {
  schemaVersion: 2,
  profile: { name: "Test", heightCm: 180 },
  trainingProgram: { "Day 1": [{ name: "Incline Press", repRange: "6-10" }] },
  exercises: [{ id: "ex1", name: "Incline Press", repRangeMin: 6, repRangeMax: 10 }],
  workouts: [
    { id: "w2", date: "2026-11-08", day: "Day 1", sessionName: "Day 1", exercises: [{ name: "Incline Press", exerciseId: "ex1", selectedVariantId: "ex1", set1Weight: 62.5, set1Reps: 7, set2Weight: 62.5, set2Reps: 6, formQuality: 4, progressionStatus: "Increase Reps" }] },
    { id: "w1", date: "2026-11-01", day: "Day 1", sessionName: "Day 1", exercises: [{ name: "Incline Press", exerciseId: "ex1", set1Weight: 60, set1Reps: 10, set2Weight: 60, set2Reps: 10, formQuality: 5, progressionStatus: "Increase Load", painFlag: true, notes: "left | shoulder" }] }
  ],
  bodyweightLogs: [{ id: "b1", date: "2026-11-02", morningBodyweight: 82.4, notes: "" }],
  aiSettings: { apiKey: "sk-secret" },
  ntfySettings: { topic: "secret-topic" },
  progressPhotos: [{ id: "p1", date: "2026-11-01", dataUrl: "data:image/png;base64,AAAA" }],
  brandNewLogs: [{ date: "2026-11-03", value: 1 }]
};

test("export lays out exercise history oldest first with sets and status", () => {
  const md = buildAiExport(data, new Date("2026-12-03T00:00:00Z"));
  assert.match(md, /### Incline Press · target 6-10/);
  const a = md.indexOf("| 2026-11-01 |"), b = md.indexOf("| 2026-11-08 |", md.indexOf("### Incline Press"));
  assert.ok(a > 0 && b > a, "oldest session first");
  assert.match(md, /60×10 \| 60×10/);
  assert.match(md, /Increase Load \| PAIN · left \/ shoulder/);
  assert.match(md, /2 workouts logged, from 2026-11-01 to 2026-11-08/);
});

test("export includes other sections and new keys, but no secrets or image data", () => {
  const md = buildAiExport(data);
  assert.match(md, /"morningBodyweight":82.4/);
  assert.match(md, /## Other data[\s\S]*brandNewLogs/);
  assert.doesNotMatch(md, /sk-secret|secret-topic|base64/);
});
