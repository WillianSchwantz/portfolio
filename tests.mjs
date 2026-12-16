import test from "node:test";
import assert from "node:assert/strict";
import { check, classify } from "./src/demo.ts";
test("saldos", () => {
  assert.equal(check(3, 5), 2);
  assert.equal(check(5, 5), 0);
  assert.equal(check(10, 5), 0);
  assert.throws(() => check(-1, 5));
});
test("conferência", () => {
  assert.equal(classify("6,0"), "ok");
  assert.equal(classify("5,9"), "review");
  assert.equal(classify(""), "missing");
});
