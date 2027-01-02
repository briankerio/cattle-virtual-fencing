import assert from "node:assert/strict";
import { test } from "node:test";
import { firstZone } from "../js/zones.js";

const POINT = { lat: 1, lng: 2 };

test("the first zone is used", () => {
  const zones = { a: { path: [POINT] }, b: { path: [] } };
  assert.deepEqual(firstZone(zones), { key: "a", points: [POINT] });
});

test("a list with gaps and incomplete points is accepted", () => {
  assert.deepEqual(firstZone({ a: { path: { 0: POINT, 2: { lat: 3 } } } }).points, [POINT]);
});

test("there may be no zones", () => {
  assert.deepEqual(firstZone(null), { key: undefined, points: [] });
});
