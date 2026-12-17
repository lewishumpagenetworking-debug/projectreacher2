// Run with: node --test tests/partial-session.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { getExerciseHistory } from "../js/calculations.js";

test("a partial (stopped-early) entry never becomes last session or best", () => {
  const workouts = [
    { date: "2026-12-11", exercises: [{ name: "Reverse Curl", set1Weight: 28.4, set1Reps: 8, set2Weight: 28.4, set2Reps: 8 }] },
    { date: "2026-12-17", partial: true, exercises: [{ name: "Reverse Curl", set1Weight: 30, set1Reps: 9, set2Weight: 0, set2Reps: 0, incomplete: true }] }
  ];
  const h = getExerciseHistory(workouts, "Reverse Curl", { referenceDate: new Date("2026-12-18") });
  assert.equal(h.lastSession.date, "2026-12-11");
  assert.equal(h.previousBest.date, "2026-12-11");
});

test("a full entry in a partial workout still counts normally", () => {
  const workouts = [
    { date: "2026-12-11", exercises: [{ name: "Seated Cable Row", set1Weight: 95, set1Reps: 10, set2Weight: 95, set2Reps: 10 }] },
    { date: "2026-12-17", partial: true, exercises: [{ name: "Seated Cable Row", set1Weight: 100, set1Reps: 11, set2Weight: 100, set2Reps: 11, formQuality: 5 }] }
  ];
  assert.equal(getExerciseHistory(workouts, "Seated Cable Row").lastSession.date, "2026-12-17");
});

test("partial entries add no muscle-group progression evidence", async () => {
  const { computeMuscleGroupProgressionProfile } = await import("../js/calculations.js");
  const exercises = [{ name: "Reverse Curl", primaryMuscle: "Forearms", repRangeMin: 6, repRangeMax: 10 }];
  const full = d => ({ date: d, exercises: [{ name: "Reverse Curl", set1Weight: 50, set1Reps: 10, set2Weight: 50, set2Reps: 10, formQuality: 4 }] });
  const part = d => ({ date: d, exercises: [{ name: "Reverse Curl", set1Weight: 60, set1Reps: 10, set2Weight: 0, set2Reps: 0, incomplete: true }] });
  const ref = new Date("2026-12-18");
  const base = [full("2026-12-01"), full("2026-12-08")];
  assert.deepEqual(
    computeMuscleGroupProgressionProfile([...base, part("2026-12-11"), part("2026-12-17")], exercises, "Forearms", ref),
    computeMuscleGroupProgressionProfile(base, exercises, "Forearms", ref)
  );
});
