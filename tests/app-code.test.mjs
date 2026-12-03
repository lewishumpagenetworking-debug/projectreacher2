import { test } from "node:test";
import assert from "node:assert/strict";
import { codeToPassword, isValidCode } from "../js/cloud.js";

test("app code must be exactly 6 digits", () => {
  assert.ok(isValidCode("012345"));
  for (const bad of ["12345", "1234567", "12a456", " 123456", ""]) assert.ok(!isValidCode(bad), bad);
});

test("code is stretched into a stable, non-trivial password", async () => {
  const a = await codeToPassword("123456");
  assert.equal(a, await codeToPassword("123456"));
  assert.notEqual(a, await codeToPassword("123457"));
  assert.match(a, /^ap1-[0-9a-f]{64}$/);
});
