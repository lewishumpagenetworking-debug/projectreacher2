// Run with: node --test tests/sync-merge.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mergeBlobs, collectIds } from "../js/sync-merge.js";

const T1 = "2026-12-01T10:00:00.000Z", T2 = "2026-12-02T10:00:00.000Z", NOW = "2026-12-03T10:00:00.000Z";

test("records added on either device all survive, for every collection", () => {
  const local = { _modifiedAt: T2, workouts: [{ id: "w1" }], peptideRecords: [{ id: "p1" }] };
  const cloud = { _modifiedAt: T1, workouts: [{ id: "w2" }], cardioLogs: [{ id: "c1" }], peptideRecords: [{ id: "p2" }] };
  const m = mergeBlobs(local, cloud, {}, NOW);
  assert.deepEqual(m.workouts.map(x => x.id).sort(), ["w1", "w2"]);
  assert.deepEqual(m.peptideRecords.map(x => x.id).sort(), ["p1", "p2"]);
  assert.deepEqual(m.cardioLogs.map(x => x.id), ["c1"]);
});

test("a local delete becomes a tombstone and removes the cloud copy", () => {
  const base = { workouts: ["w1", "w2"] };
  const local = { _modifiedAt: T2, workouts: [{ id: "w2" }] };
  const cloud = { _modifiedAt: T1, workouts: [{ id: "w1" }, { id: "w2" }] };
  const m = mergeBlobs(local, cloud, base, NOW);
  assert.deepEqual(m.workouts.map(x => x.id), ["w2"]);
  assert.equal(m._deleted.workouts.w1, NOW);
});

test("a tombstone from the cloud removes the record on another device", () => {
  const local = { _modifiedAt: T2, workouts: [{ id: "w1" }, { id: "w2" }] };
  const cloud = { _modifiedAt: T1, workouts: [{ id: "w2" }], _deleted: { workouts: { w1: T1 } } };
  const m = mergeBlobs(local, cloud, { workouts: ["w1", "w2"] }, NOW);
  assert.deepEqual(m.workouts.map(x => x.id), ["w2"]);
});

test("record clash: newer updatedAt wins, otherwise local wins", () => {
  const local = { _modifiedAt: T2, goals: [{ id: "g", v: "local", updatedAt: T1 }, { id: "h", v: "local" }] };
  const cloud = { _modifiedAt: T1, goals: [{ id: "g", v: "cloud", updatedAt: T2 }, { id: "h", v: "cloud" }] };
  const m = mergeBlobs(local, cloud, {}, NOW);
  assert.equal(m.goals.find(g => g.id === "g").v, "cloud");
  assert.equal(m.goals.find(g => g.id === "h").v, "local");
});

test("settings come from the most recently modified blob", () => {
  const local = { _modifiedAt: T1, profile: { name: "old" } };
  const cloud = { _modifiedAt: T2, profile: { name: "new" } };
  assert.equal(mergeBlobs(local, cloud, {}, NOW).profile.name, "new");
  assert.equal(mergeBlobs({ ...local, _modifiedAt: NOW }, cloud, {}, NOW).profile.name, "old");
});

test("a device's first sync takes settings from the cloud even if it saved later", () => {
  const local = { _modifiedAt: NOW, profile: { name: "default" }, workouts: [] };
  const cloud = { _modifiedAt: T1, profile: { name: "Lewis" }, workouts: [{ id: "w1" }] };
  const m = mergeBlobs(local, cloud, null, NOW);
  assert.equal(m.profile.name, "Lewis");
  assert.deepEqual(m.workouts.map(x => x.id), ["w1"]);
});

test("first sync with an empty cloud keeps everything local and infers no deletes", () => {
  const local = { _modifiedAt: T1, workouts: [{ id: "w1" }], profile: { a: 1 } };
  const m = mergeBlobs(local, null, null, NOW);
  assert.deepEqual(m.workouts, local.workouts);
  assert.deepEqual(m._deleted, {});
});

test("collectIds only covers id-keyed arrays", () => {
  assert.deepEqual(collectIds({ a: [{ id: 1 }], b: ["x"], c: {}, d: [] }), { a: ["1"] });
});
