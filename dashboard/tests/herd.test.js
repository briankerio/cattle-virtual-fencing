import assert from "node:assert/strict";
import { test } from "node:test";
import { byUrgency, search, summary } from "../js/herd.js";

const lastSeen = Date.now();
const COWS = [
  { id: "1", name: "Bella", tag: "#001", status: "safe", lastSeen },
  { id: "2", name: "Molly", tag: "#002", status: "breach", lastSeen: 0 },
  { id: "3", name: "Daisy", tag: "#003", status: "near", lastSeen },
  { id: "4", name: "Annie", tag: "#004", status: "safe", lastSeen },
];

test("the summary counts each status", () => {
  assert.equal(summary(COWS), "2 inside, 1 near fence, 1 offline");
  assert.equal(summary([]), "");
});

test("an offline cow that was outside still comes first", () => {
  assert.deepEqual(byUrgency(COWS).map((cow) => cow.name), ["Molly", "Daisy", "Annie", "Bella"]);
});

test("search matches the name or tag", () => {
  assert.deepEqual(search(COWS, " dai").map((cow) => cow.id), ["3"]);
  assert.deepEqual(search(COWS, "#004").map((cow) => cow.id), ["4"]);
  assert.equal(search(COWS, "").length, 4);
});
