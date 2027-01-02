import assert from "node:assert/strict";
import { test } from "node:test";
import { addToTrails } from "../js/trail.js";

test("a trail grows only when the cow moves, up to 50 positions", () => {
  const trails = new Map();
  const move = (latitude) => addToTrails(trails, [{ id: "1", latitude, longitude: 0 }]);
  move(1);
  move(1);
  assert.equal(trails.get("1").length, 1);
  for (let i = 2; i < 70; i++) move(i);
  assert.equal(trails.get("1").length, 50);
  assert.deepEqual(trails.get("1").at(-1), [69, 0]);
});
