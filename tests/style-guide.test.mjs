import test from "node:test";
import assert from "node:assert/strict";
import { capsuleProgress, haircutStatus, styleState, CAPSULE } from "../js/style-guide.js";
import { buildAiExport } from "../js/ai-export.js";

test("capsule progress counts only the core pieces and their prices", () => {
  const core = CAPSULE.filter(i => i.phase === 1);
  assert.equal(core.reduce((n, i) => n + i.price, 0), 285);
  const p = capsuleProgress({ styleGuide: { owned: { tees: true, overcoat: true } } });
  assert.deepEqual(p, { owned: 1, total: core.length, spent: 45, remaining: 240 });
  assert.equal(capsuleProgress({}).owned, 0);
});

test("haircut status follows the 4-6 week cycle", () => {
  assert.equal(haircutStatus({}, "2026-12-04").last, null);
  const data = { styleGuide: { haircuts: ["2026-12-01", "2026-10-01"] } };
  assert.equal(styleState(data).haircuts[1], "2026-12-01", "sorted, latest last");
  const fresh = haircutStatus(data, "2026-12-10");
  assert.equal(fresh.days, 9); assert.equal(fresh.state, "fresh");
  assert.equal(fresh.dueFrom, "2026-12-29"); assert.equal(fresh.dueBy, "2027-01-12");
  assert.equal(haircutStatus(data, "2027-01-01").state, "due");
  assert.equal(haircutStatus(data, "2027-01-20").state, "overdue");
});

test("style guide state goes into the AI export", () => {
  const md = buildAiExport({ styleGuide: { owned: { oxford: true }, haircuts: ["2026-12-04"] } });
  assert.match(md, /oxford/);
  assert.match(md, /2026-12-04/);
});
