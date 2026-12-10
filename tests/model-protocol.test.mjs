import test from "node:test";
import assert from "node:assert/strict";
import { foodSlips, dailyProtocolScore, supplementConflicts, weeklyProgress, protocolSettings } from "../js/model-protocol.js";
import { buildNtfyPlan } from "../js/ntfy.js";
import { buildAiExport } from "../js/ai-export.js";

const meal = (mealName, extra = {}) => ({ id: mealName, date: "2026-12-03", mealName, ...extra });

test("food slips catch banned groups without false alarms", () => {
  const data = { mealLogs: [
    meal("Whey shake"), meal("Peanut butter on rice cakes"), meal("Oat milk porridge"),
    meal("Chicken, rice and broccoli"), meal("Battered chicken"), meal("Lunch", { rawDescription: "2 pints of lager" }),
    meal("Almond butter"), meal("Sugar-free jelly"), meal("Coconut cream curry"), meal("Cream of rice"), meal("Strawberries and cream"), meal("Draft cheese", { isDraft: true }), meal("Cheese", { date: "2026-12-02" })
  ] };
  const slips = Object.fromEntries(foodSlips(data, "2026-12-03").map(s => [s.id, s.groups]));
  assert.deepEqual(slips["Whey shake"], ["A1 dairy (incl. whey and casein)"]);
  assert.deepEqual(slips["Peanut butter on rice cakes"], ["Nuts and nut butters"], "nut butter is not dairy");
  assert.deepEqual(slips["Almond butter"], ["Nuts and nut butters"]);
  assert.deepEqual(slips["Battered chicken"], ["Pre-made and ultra-processed food"]);
  assert.deepEqual(slips["Lunch"], ["Alcohol"]);
  assert.deepEqual(slips["Strawberries and cream"], ["A1 dairy (incl. whey and casein)"]);
  for (const ok of ["Oat milk porridge", "Chicken, rice and broccoli", "Sugar-free jelly", "Coconut cream curry", "Cream of rice", "Draft cheese", "Cheese"]) assert.ok(!slips[ok], ok);
  data.modelProtocol = { bannedGroups: { alcohol: false } };
  assert.ok(!foodSlips(data, "2026-12-03").some(s => s.id === "Lunch"), "unticked rule isn't checked");
  assert.equal(protocolSettings(data).bannedGroups.dairy, true, "other rules keep their defaults");
});

test("A2 dairy and kefir are allowed; A1 dairy, whey and casein are not", () => {
  const data = { mealLogs: [
    meal("Raw A2 milk"), meal("Kefir and blueberries"), meal("A2 whole milk with oats"), meal("Breakfast", { rawDescription: "oats, 300ml raw A2 milk, sauerkraut" }),
    meal("Glass of milk"), meal("Raw milk"), meal("A2 milk and whey shake"), meal("Kefir, cheese omelette")
  ] };
  const slips = Object.fromEntries(foodSlips(data, "2026-12-03").map(s => [s.id, s.groups]));
  for (const ok of ["Raw A2 milk", "Kefir and blueberries", "A2 whole milk with oats", "Breakfast"]) assert.ok(!slips[ok], ok);
  for (const bad of ["Glass of milk", "Raw milk", "A2 milk and whey shake", "Kefir, cheese omelette"]) assert.deepEqual(slips[bad], ["A1 dairy (incl. whey and casein)"], bad);
});

test("daily score counts the derma pen only on Thursdays and reads skincare ticks", () => {
  const data = { skincareLogs: [{ date: "2026-12-03", spf: true, amDone: true, water: true }], mealLogs: [] };
  const thu = dailyProtocolScore(data, "2026-12-03");
  assert.equal(thu.total, 7); assert.equal(thu.done, 4); // spf, AM, water, clean food
  assert.equal(dailyProtocolScore(data, "2026-12-04").total, 6);
});

test("weekly items count Monday to Sunday", () => {
  const data = { skincareLogs: [{ date: "2026-11-30", oilyFish: true }, { date: "2026-12-03", oilyFish: true, pillowcase: true }, { date: "2026-11-29", oilyFish: true }] };
  const w = Object.fromEntries(weeklyProgress(data, "2026-12-03").map(x => [x.key, x.count]));
  assert.deepEqual(w, { oilyFish: 2, pillowcase: 1 });
});

test("active whey clashes with the no-dairy rule", () => {
  assert.deepEqual(supplementConflicts({ supplements: [{ supplementName: "Whey/casein", active: true }, { supplementName: "Creatine", active: true }] }), ["Whey/casein"]);
  assert.deepEqual(supplementConflicts({ supplements: [{ supplementName: "Whey/casein", active: false }] }), []);
});

test("ntfy plans morning and night nudges, skipping what's ticked, with a no-actives note before the pen", () => {
  const NOW = new Date(2026, 11, 2, 6, 0); // Wed 06:00
  const base = { ntfySettings: { enabled: true, topic: "reacher-test", reminders: false, trainingNudge: false, dermaPenNudge: false, foodLogNudge: false }, trainingProgram: {}, workouts: [] };
  const seqs = (d) => buildNtfyPlan(d, NOW).map(p => p.seq);
  assert.ok(seqs(base).includes("pr-mam-20261202") && seqs(base).includes("pr-mpm-20261202"));
  const wedNight = buildNtfyPlan(base, NOW).find(p => p.seq === "pr-mpm-20261202");
  assert.match(wedNight.message, /no retinol or acids tonight/);
  const ticked = { ...base, skincareLogs: [{ date: "2026-12-02", spf: true, amDone: true, pmDone: true }] };
  assert.ok(!seqs(ticked).some(s => s.endsWith("20261202")));
  const off = { ...base, ntfySettings: { ...base.ntfySettings, modelProtocolNudges: false } };
  assert.ok(!seqs(off).some(s => s.startsWith("pr-m")));
});

test("export shows habits, protocol score and slips per day", () => {
  const md = buildAiExport({ workouts: [], skincareLogs: [{ date: "2026-12-03", spf: true, water: true, amDone: true, rating: 8 }], mealLogs: [meal("Whey shake")] }, new Date("2026-12-03"));
  assert.match(md, /\| 2026-12-03 \| 8 \| done \| skipped \|  \| SPF, water \| 43% \| A1 dairy \(incl\. whey and casein\): Whey shake \|/);
});

test("score history is date-ordered even when sync leaves the array unsorted", async () => {
  const { protocolScoreHistory } = await import("../js/model-protocol.js");
  const data = { skincareLogs: [{ date: "2026-12-03" }, { date: "2026-12-01" }, { date: "2026-12-02" }] };
  assert.deepEqual(protocolScoreHistory(data, 2).map(h => h.date), ["2026-12-02", "2026-12-03"]);
});
