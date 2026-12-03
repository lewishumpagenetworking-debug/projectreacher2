import test from "node:test";
import assert from "node:assert/strict";
import { ensureSkincareLog, lastUsedProducts, isDermaPenDay, skinRatingInsights, dailyDietTotals, skincareLogId } from "../js/skincare.js";
import { buildAiExport } from "../js/ai-export.js";
import { mergeBlobs } from "../js/sync-merge.js";

const day = (i) => { const d = new Date(2026, 10, 1 + i, 12); return d.toLocaleDateString("en-CA"); };

test("one log per day, with a deterministic id that merges across devices", () => {
  const data = {};
  const a = ensureSkincareLog(data, "2026-12-03");
  assert.equal(ensureSkincareLog(data, "2026-12-03"), a);
  assert.equal(a.id, skincareLogId("2026-12-03"));
  const phone = { skincareLogs: [{ ...a, amDone: true, updatedAt: "2026-12-03T08:00:00Z" }] };
  const laptop = { skincareLogs: [{ ...a, pmDone: true, updatedAt: "2026-12-03T21:00:00Z" }] };
  const merged = mergeBlobs(phone, laptop, null);
  assert.equal(merged.skincareLogs.length, 1);
});

test("Thursday is derma pen day", () => {
  assert.equal(isDermaPenDay("2026-12-03"), true);
  assert.equal(isDermaPenDay("2026-12-04"), false);
});

test("ticking a routine reuses the products from last time", () => {
  const data = { skincareProducts: [{ id: "1", name: "Cleanser", slot: "both" }, { id: "2", name: "Retinol", slot: "pm" }],
    skincareLogs: [{ date: "2026-12-01", pmDone: true, pmProducts: ["Cleanser"] }] };
  assert.deepEqual(lastUsedProducts(data, "pm", "2026-12-03"), ["Cleanser"]);
  assert.deepEqual(lastUsedProducts(data, "am", "2026-12-03"), ["Cleanser"]); // no AM history: all AM products
});

test("insights compare products and the previous day's diet", () => {
  const skincareLogs = [], mealLogs = [];
  for (let i = 0; i < 10; i++) {
    const retinol = i % 2 === 0;
    skincareLogs.push({ date: day(i + 1), amDone: true, amProducts: ["Cleanser"], pmDone: true, pmProducts: retinol ? ["Retinol"] : [], rating: retinol ? 8 : 6 });
    mealLogs.push({ date: day(i), calories: 2000 + i * 100, protein: 150, carbs: 200 + i * 20, fat: 60, fibre: 30 });
  }
  mealLogs.push({ date: day(3), calories: 9999, isDraft: true });
  const data = { skincareLogs, mealLogs };
  assert.equal(dailyDietTotals(data)[day(3)].calories, 2300, "drafts ignored");
  const ins = skinRatingInsights(data);
  const ret = ins.productRows.find(r => r.name === "Retinol");
  assert.equal(ret.withAvg, 8); assert.equal(ret.withoutAvg, 6);
  assert.ok(!ins.productRows.some(r => r.name === "Cleanser"), "used every day: nothing to compare");
  assert.equal(ins.dietDays, 10);
  assert.deepEqual(ins.dietRows.map(r => r.key), ["calories", "carbs"], "constant macros give no correlation");
});

test("Export for AI has the skincare table with diet alongside", () => {
  const md = buildAiExport({ skincareLogs: [{ date: "2026-12-03", amDone: true, amProducts: ["Cleanser"], pmDone: false, dermaPen: true, rating: 7 }],
    mealLogs: [{ date: "2026-12-02", calories: 2500, protein: 180, carbs: 250, fat: 70, fibre: 35 }], workouts: [] }, new Date("2026-12-03"));
  assert.match(md, /## Skincare log \(day by day\)/);
  assert.match(md, /\| 2026-12-03 \| 7 \| Cleanser \| skipped \| yes \|  \| 2500 kcal, P180 C250 F70 Fi35 \|/);
  assert.ok(!/### skincareLogs/.test(md), "not duplicated as raw JSON");
});
