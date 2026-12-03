import { test } from "node:test";
import assert from "node:assert/strict";
import { applyProgrammeSwaps } from "../js/data.js";
import { AESTHETIC_PROTOCOL_V2_PROGRAM, EXERCISE_DATABASE } from "../js/program.js";

const names = rows => rows.map(r => r.name);

test("swaps replace only the named rows and keep the user's other edits", () => {
  const days = {
    "Day 1 - Upper A": [{ name: "Incline DB Press" }, { name: "My Custom Raise" }, { name: "Face Pull" }],
    "Day 4 - Lower B": [{ name: "Romanian Deadlift" }, { name: "Hanging Leg Raise" }],
    "Day 6 - Arms and Forearms": [{ name: "Hammer Curl" }, { name: "Wrist Curl" }, { name: "Reverse Wrist Curl" }],
    "Day 5 - Upper C": [{ name: "Smith Incline Press" }, { name: "Wide Grip Lat Pulldown" }, { name: "Shrugs", note: "Dumbbell Shrug — upper traps." }, { name: "Manual Neck Isometrics" }]
  };
  assert.ok(applyProgrammeSwaps(days));
  assert.deepEqual(names(days["Day 1 - Upper A"]), ["Incline DB Press", "My Custom Raise", "Single-Arm Cable Rear Delt Fly"]);
  assert.deepEqual(names(days["Day 4 - Lower B"]), ["Romanian Deadlift"]);
  assert.deepEqual(names(days["Day 6 - Arms and Forearms"]), ["Hammer Curl"]);
  assert.deepEqual(names(days["Day 5 - Upper C"]), ["Smith Incline Press", "Seated DB Shoulder Press", "Shrugs", "Hack Squat"]);
  assert.match(days["Day 5 - Upper C"][2].note, /Smith-Machine Shrug/);
  assert.equal(applyProgrammeSwaps(days), false, "second run changes nothing");
});

test("template and exercise database agree", () => {
  const all = Object.values(AESTHETIC_PROTOCOL_V2_PROGRAM).flat().map(r => r.name);
  for (const gone of ["Face Pull", "Wide Grip Lat Pulldown", "Manual Neck Isometrics", "Hanging Leg Raise", "Wrist Curl", "Reverse Wrist Curl"]) assert.ok(!all.includes(gone), gone);
  for (const n of all) assert.ok(EXERCISE_DATABASE.some(e => e.name === n), `${n} missing from database`);
  const fly = EXERCISE_DATABASE.find(e => e.name === "Single-Arm Cable Rear Delt Fly");
  assert.ok(fly.variants.some(v => v.name === "Seated Dumbbell Rear Delt Fly"));
  assert.ok(EXERCISE_DATABASE.find(e => e.name === "Shrugs").variants.some(v => v.id === "ex_shrugs__var_smith_machine_shrug"));
});

test("swaps re-apply when a first sync brings back the cloud's older programme", async () => {
  const { applyProgrammeRevision } = await import("../js/data.js");
  const { mergeBlobs } = await import("../js/sync-merge.js");
  const oldDays = () => ({ "Day 1 - Upper A": [{ name: "Incline DB Press" }, { name: "Face Pull" }], "Day 4 - Lower B": [{ name: "Hanging Leg Raise" }] });
  const cloud = { activeSplitId: "s1", trainingSplits: [{ id: "s1", splitKey: "aesthetic-protocol-v2", days: oldDays() }], trainingProgram: oldDays(), preferredVariants: {} };
  // Fresh device: migrated its default data (marker set) before ever syncing.
  const local = structuredClone(cloud);
  assert.ok(applyProgrammeRevision(local));
  const merged = mergeBlobs(local, cloud, null);
  assert.ok(merged.trainingProgram["Day 1 - Upper A"].some(r => r.name === "Face Pull"), "cloud copy won the merge");
  assert.ok(applyProgrammeRevision(merged));
  assert.deepEqual(names(merged.trainingProgram["Day 1 - Upper A"]), ["Incline DB Press", "Single-Arm Cable Rear Delt Fly"]);
  assert.deepEqual(names(merged.trainingSplits[0].days["Day 4 - Lower B"]), []);
  assert.equal(merged.preferredVariants.Shrugs, "ex_shrugs__var_smith_machine_shrug");
  assert.equal(applyProgrammeRevision(merged), false, "second run changes nothing");
});

test("a stale live programme is fixed even when its split is already marked", async () => {
  const { applyProgrammeRevision, PROGRAMME_REVISION } = await import("../js/data.js");
  const data = { activeSplitId: "s1", trainingSplits: [{ id: "s1", splitKey: "aesthetic-protocol-v2", programmeRevision: PROGRAMME_REVISION, days: { "Day 1 - Upper A": [{ name: "Single-Arm Cable Rear Delt Fly" }] } }], trainingProgram: { "Day 1 - Upper A": [{ name: "Face Pull" }] }, preferredVariants: { Shrugs: "x" } };
  assert.ok(applyProgrammeRevision(data));
  assert.deepEqual(names(data.trainingProgram["Day 1 - Upper A"]), ["Single-Arm Cable Rear Delt Fly"]);
  assert.equal(data.preferredVariants.Shrugs, "x", "existing equipment choice kept");
});
