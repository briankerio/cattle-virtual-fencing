import assert from "node:assert/strict";
import { test } from "node:test";
import { fenceProblem } from "../js/geo.js";

const points = (...pairs) => pairs.map(([lat, lng]) => ({ lat, lng }));

test("a simple fence is accepted", () => {
  assert.equal(fenceProblem(points([0, 0], [0, 1], [1, 1], [1, 0])), "");
});

test("the number of corners is limited", () => {
  assert.match(fenceProblem(points([0, 0], [0, 1])), /at least 3/);
  assert.match(fenceProblem(Array(21).fill({ lat: 0, lng: 0 })), /at most 20/);
});

test("crossing edges are rejected", () => {
  assert.match(fenceProblem(points([0, 0], [1, 1], [0, 1], [1, 0])), /edges cross/);
});
