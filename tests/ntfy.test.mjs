// Run with: node --test tests/ntfy.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { buildNtfyPlan, buildProgressionAlert, isValidTopic } from "../js/ntfy.js";

const NOW = new Date(2026, 11, 3, 10, 0); // Thu 3 Dec 2026, 10:00 local
const base = () => ({
  ntfySettings: { enabled: true, topic: "reacher-test", reminders: true, trainingNudge: true, nudgeTime: "07:30", nudgeDays: [1, 2, 3, 4, 5, 6], progressionAlerts: true },
  reminders: [{ id: "rem1", title: "Creatine", description: "5g", scheduledTime: "09:00", additionalTimes: ["21:00"], repeatRule: "daily", enabled: true }],
  trainingProgram: { "Day 1 - Upper A": [{ name: "Incline DB Press" }], "Day 2 - Lower A": [{ name: "Hack Squat" }] },
  exercises: [{ name: "Hack Squat", repRangeMin: 6, repRangeMax: 10 }],
  workouts: []
});

test("nothing is planned until ntfy is switched on with a valid topic", () => {
  const d = base(); d.ntfySettings.enabled = false;
  assert.deepEqual(buildNtfyPlan(d, NOW), []);
  const d2 = base(); d2.ntfySettings.topic = "bad topic!";
  assert.deepEqual(buildNtfyPlan(d2, NOW), []);
  assert.equal(isValidTopic("reacher-abc_123"), true);
});

test("reminders are planned for the next ~3 days only, with stable sequence ids", () => {
  const plan = buildNtfyPlan(base(), NOW).filter(p => p.seq.startsWith("pr-r-"));
  // Today 09:00 has passed; today 21:00, 09:00 + 21:00 on Fri and Sat, then Sun 09:00 (exactly 71h ahead); Sun 21:00 is beyond it.
  assert.deepEqual(plan.map(p => p.seq), [
    "pr-r-rem1-202612032100", "pr-r-rem1-202612040900", "pr-r-rem1-202612042100",
    "pr-r-rem1-202612050900", "pr-r-rem1-202612052100", "pr-r-rem1-202612060900"
  ]);
  assert.deepEqual(buildNtfyPlan(base(), NOW).map(p => p.seq), buildNtfyPlan(base(), NOW).map(p => p.seq));
});

test("disabled and suggested reminders are skipped; weekday rules are respected", () => {
  const d = base();
  d.reminders.push({ id: "off", scheduledTime: "12:00", repeatRule: "daily", enabled: false });
  d.reminders.push({ id: "sug", scheduledTime: "12:00", repeatRule: "daily", enabled: true, suggested: true });
  d.reminders.push({ id: "wk", scheduledTime: "12:00", repeatRule: "weekends", enabled: true });
  const seqs = buildNtfyPlan(d, NOW).map(p => p.seq);
  assert.ok(!seqs.some(s => s.includes("-off-") || s.includes("-sug-")));
  assert.deepEqual(seqs.filter(s => s.includes("-wk-")), ["pr-r-wk-202612051200"]); // Sat only (Sun 12:00 is past the horizon)
});

test("training nudge names the next sessions in rotation and lifts ready to add load", () => {
  const d = base();
  d.workouts = [{ id: "w1", date: "2026-12-02", programDay: "Day 1 - Upper A", exercises: [
    { name: "Hack Squat", set1Reps: 10, set2Reps: 10, formQuality: 4 }
  ] }];
  const nudges = buildNtfyPlan(d, NOW).filter(p => p.seq.startsWith("pr-t-"));
  // Thu 07:30 has passed, so Fri gets the session after Wednesday's Day 1, then Sat wraps round.
  assert.deepEqual(nudges.map(n => n.seq), ["pr-t-20261204", "pr-t-20261205"]);
  assert.equal(nudges[0].title, "Training today: Day 2 - Lower A");
  assert.match(nudges[0].message, /Ready to add load: Hack Squat/);
  assert.equal(nudges[1].title, "Training today: Day 1 - Upper A");
});

test("progression alert only fires when a lift in that workout earned a load increase", () => {
  const d = base();
  const w = { id: "w9", date: "2026-12-03", exercises: [{ name: "Hack Squat", set1Reps: 10, set2Reps: 11, formQuality: 5 }] };
  d.workouts = [w];
  const alert = buildProgressionAlert(d, w);
  assert.equal(alert.seq, "pr-p-w9");
  assert.match(alert.title, /Hack Squat/);
  const w2 = { id: "w10", date: "2026-12-03", exercises: [{ name: "Hack Squat", set1Reps: 8, set2Reps: 7, formQuality: 5 }] };
  d.workouts = [w2];
  assert.equal(buildProgressionAlert(d, w2), null);
});

test("Thursday derma pen nudge at 19:00, skipped once logged or switched off", () => {
  const seqs = d => buildNtfyPlan(d, NOW).filter(p => p.seq.startsWith("pr-dp-")).map(p => p.seq);
  assert.deepEqual(seqs(base()), ["pr-dp-20261203"]);
  const done = base(); done.skincareLogs = [{ id: "skin-2026-12-03", date: "2026-12-03", dermaPen: true }];
  assert.deepEqual(seqs(done), []);
  const off = base(); off.ntfySettings.dermaPenNudge = false;
  assert.deepEqual(seqs(off), []);
});

test("evening food-log nudge is planned at 20:30 and skipped once that day is logged", () => {
  const nudges = buildNtfyPlan(base(), NOW).filter(p => p.seq.startsWith("pr-food-"));
  // Thu, Fri and Sat 20:30; Sun 20:30 is past the 71h horizon.
  assert.deepEqual(nudges.map(n => n.seq), ["pr-food-20261203", "pr-food-20261204", "pr-food-20261205"]);
  assert.equal(nudges[0].title, "Log today's food");
  const logged = base(); logged.mealLogs = [{ id: "m1", date: "2026-12-03", calories: 2600 }];
  assert.ok(!buildNtfyPlan(logged, NOW).some(p => p.seq === "pr-food-20261203"));
  const draft = base(); draft.mealLogs = [{ id: "m2", date: "2026-12-03", isDraft: true }];
  assert.ok(buildNtfyPlan(draft, NOW).some(p => p.seq === "pr-food-20261203"));
  const off = base(); off.ntfySettings.foodLogNudge = false;
  assert.ok(!buildNtfyPlan(off, NOW).some(p => p.seq.startsWith("pr-food-")));
});
