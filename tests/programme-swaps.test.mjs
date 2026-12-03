import { test } from "node:test";
import assert from "node:assert/strict";
import { applyProgrammeSwaps } from "../js/data.js";
import { AESTHETIC_PROTOCOL_V2_PROGRAM, EXERCISE_DATABASE } from "../js/program.js";

const names = rows => rows.map(r => r.name);

test("swaps replace only the named rows and keep the user's other edits", () => {
  const days = {
    "Day 1 - Upper A": [{ name: "Incline DB Press" }, { name: "My Custom Raise" }, { name: "Face Pull" }],
    "Day 4 - Lower B": [{ name: "Romanian Deadlift" }, { name: "Hanging Leg Raise" }],
    "Day 5 - Upper C": [{ name: "Smith Incline Press" }, { name: "Wide Grip Lat Pulldown" }, { name: "Shrugs", note: "Dumbbell Shrug — upper traps." }, { name: "Manual Neck Isometrics" }]
  };
  assert.ok(applyProgrammeSwaps(days));
  assert.deepEqual(names(days["Day 1 - Upper A"]), ["Incline DB Press", "My Custom Raise", "Single-Arm Cable Rear Delt Fly"]);
  assert.deepEqual(names(days["Day 4 - Lower B"]), ["Romanian Deadlift"]);
  assert.deepEqual(names(days["Day 5 - Upper C"]), ["Smith Incline Press", "Seated DB Shoulder Press", "Shrugs", "Leg Curl"]);
  assert.match(days["Day 5 - Upper C"][2].note, /Smith-Machine Shrug/);
  assert.equal(applyProgrammeSwaps(days), false, "second run changes nothing");
});

test("template and exercise database agree", () => {
  const all = Object.values(AESTHETIC_PROTOCOL_V2_PROGRAM).flat().map(r => r.name);
  for (const gone of ["Face Pull", "Wide Grip Lat Pulldown", "Manual Neck Isometrics", "Hanging Leg Raise"]) assert.ok(!all.includes(gone), gone);
  for (const n of all) assert.ok(EXERCISE_DATABASE.some(e => e.name === n), `${n} missing from database`);
  const fly = EXERCISE_DATABASE.find(e => e.name === "Single-Arm Cable Rear Delt Fly");
  assert.ok(fly.variants.some(v => v.name === "Seated Dumbbell Rear Delt Fly"));
  assert.ok(EXERCISE_DATABASE.find(e => e.name === "Shrugs").variants.some(v => v.id === "ex_shrugs__var_smith_machine_shrug"));
});
