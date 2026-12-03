// Run with: node --test tests/rep-range.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { applyRepRangeProfile } from "../js/data.js";

test("moves rep-based exercises and programme rows to 6-10, leaves carries/holds alone", () => {
  const data = {
    exercises: [
      { id: "ex_leg_press", repRangeMin: 10, repRangeMax: 15 },
      { id: "ex_farmer_s_carry", repRangeMin: 4, repRangeMax: 6, distanceBased: true },
      { id: "ex_trap_bar_hold", repRangeMin: null, repRangeMax: null }
    ],
    trainingProgram: { "Day 2": [
      { id: "ex_leg_press", repRange: "10-15" },
      { id: "ex_farmer_s_carry", repRange: "4-6" },
      { id: "ex_manual_neck_isometrics", repRange: "3 x 20-30 sec" }
    ] },
    trainingSplits: [{ id: "s1", days: { "Day 1": [{ id: "ex_face_pull", repRange: "12–15" }] } }],
    customSessions: [{ id: "c1", exercises: [{ id: "ex_ez_curl", repRange: "8-12" }] }],
    workouts: [{ id: "w1", exercises: [{ name: "Leg Press", set1Reps: 14 }] }]
  };
  const before = JSON.stringify(data.workouts);
  assert.equal(applyRepRangeProfile(data), true);
  assert.deepEqual([data.exercises[0].repRangeMin, data.exercises[0].repRangeMax], [6, 10]);
  assert.equal(data.exercises[1].repRangeMin, 4);
  assert.equal(data.exercises[2].repRangeMin, null);
  assert.deepEqual(data.trainingProgram["Day 2"].map(r => r.repRange), ["6-10", "4-6", "3 x 20-30 sec"]);
  assert.equal(data.trainingSplits[0].days["Day 1"][0].repRange, "6-10");
  assert.equal(data.customSessions[0].exercises[0].repRange, "6-10");
  assert.equal(JSON.stringify(data.workouts), before, "logged history is never touched");
  assert.equal(applyRepRangeProfile(data), false, "second run is a no-op");
});
