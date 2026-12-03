// Run with: node --test tests/sync-merge.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mergeBlobs, buildBase } from "../js/sync-merge.js";

const NOW = "2026-12-03T10:00:00.000Z";
const ids = arr => arr.map(x => x.id).sort();

test("records added on either device all survive, for every collection", () => {
  const base = buildBase({});
  const local = { workouts: [{ id: "w1" }], peptideRecords: [{ id: "p1" }] };
  const cloud = { workouts: [{ id: "w2" }], cardioLogs: [{ id: "c1" }], peptideRecords: [{ id: "p2" }] };
  const m = mergeBlobs(local, cloud, base, NOW);
  assert.deepEqual(ids(m.workouts), ["w1", "w2"]);
  assert.deepEqual(ids(m.peptideRecords), ["p1", "p2"]);
  assert.deepEqual(ids(m.cardioLogs), ["c1"]);
});

test("a local delete becomes a tombstone and removes the cloud copy", () => {
  const synced = { workouts: [{ id: "w1" }, { id: "w2" }] };
  const m = mergeBlobs({ workouts: [{ id: "w2" }] }, synced, buildBase(synced), NOW);
  assert.deepEqual(ids(m.workouts), ["w2"]);
  assert.equal(m._deleted.workouts.w1, NOW);
});

test("a tombstone from the cloud removes the record on another device", () => {
  const synced = { workouts: [{ id: "w1" }, { id: "w2" }] };
  const cloud = { workouts: [{ id: "w2" }], _deleted: { workouts: { w1: NOW } } };
  const m = mergeBlobs(synced, cloud, buildBase(synced), NOW);
  assert.deepEqual(ids(m.workouts), ["w2"]);
});

test("a remote edit to a record without timestamps is kept, not undone by a stale device", () => {
  const synced = { savedMeals: [{ id: "m1", pinned: false }] };
  const cloud = { savedMeals: [{ id: "m1", pinned: true }] };   // edited on device A
  const m = mergeBlobs(synced, cloud, buildBase(synced), NOW);   // device B untouched since sync
  assert.equal(m.savedMeals[0].pinned, true);
});

test("a local edit to a record is kept when the cloud copy is unchanged", () => {
  const synced = { savedMeals: [{ id: "m1", pinned: false }] };
  const local = { savedMeals: [{ id: "m1", pinned: true }] };
  const m = mergeBlobs(local, synced, buildBase(synced), NOW);
  assert.equal(m.savedMeals[0].pinned, true);
});

test("both sides edited a record: newer updatedAt wins, otherwise this device", () => {
  const synced = { goals: [{ id: "g", v: 0 }, { id: "h", v: 0 }] };
  const local = { goals: [{ id: "g", v: "local", updatedAt: "2026-12-01" }, { id: "h", v: "local" }] };
  const cloud = { goals: [{ id: "g", v: "cloud", updatedAt: "2026-12-02" }, { id: "h", v: "cloud" }] };
  const m = mergeBlobs(local, cloud, buildBase(synced), NOW);
  assert.equal(m.goals.find(g => g.id === "g").v, "cloud");
  assert.equal(m.goals.find(g => g.id === "h").v, "local");
});

test("settings follow whichever side changed them since the last sync", () => {
  const synced = { profile: { name: "A" }, activeSplitId: "s1" };
  const local = { profile: { name: "A" }, activeSplitId: "s2" };   // device changed split
  const cloud = { profile: { name: "B" }, activeSplitId: "s1" };   // other device changed profile
  const m = mergeBlobs(local, cloud, buildBase(synced), NOW);
  assert.equal(m.profile.name, "B");
  assert.equal(m.activeSplitId, "s2");
});

test("a device's first sync takes the cloud copy on every clash", () => {
  const local = { profile: { name: "default" }, prs: [{ id: "bench", kg: 0 }], workouts: [] };
  const cloud = { profile: { name: "Lewis" }, prs: [{ id: "bench", kg: 100 }], workouts: [{ id: "w1" }] };
  const m = mergeBlobs(local, cloud, null, NOW);
  assert.equal(m.profile.name, "Lewis");
  assert.equal(m.prs[0].kg, 100);
  assert.deepEqual(ids(m.workouts), ["w1"]);
});

test("first sync with an empty cloud keeps everything local and infers no deletes", () => {
  const local = { workouts: [{ id: "w1" }], profile: { a: 1 } };
  const m = mergeBlobs(local, null, null, NOW);
  assert.deepEqual(m.workouts, local.workouts);
  assert.deepEqual(m._deleted, {});
});

test("an old id-list base from the previous build still detects deletions", () => {
  const m = mergeBlobs({ workouts: [{ id: "w2" }] }, { workouts: [{ id: "w1" }, { id: "w2" }] }, { workouts: ["w1", "w2"] }, NOW);
  assert.deepEqual(ids(m.workouts), ["w2"]);
});
