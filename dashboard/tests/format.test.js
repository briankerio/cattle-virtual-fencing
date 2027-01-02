import assert from "node:assert/strict";
import { test } from "node:test";
import { isOffline, timeAgo } from "../js/format.js";

const NOW = 1_000_000_000_000;

test("timeAgo uses the largest whole unit", () => {
  const ago = (seconds) => timeAgo(NOW - seconds * 1000, NOW);
  assert.equal(ago(5), "5 s ago");
  assert.equal(ago(119), "1 min ago");
  assert.equal(ago(7200), "2 h ago");
  assert.equal(ago(200000), "2 d ago");
});

test("timeAgo handles missing times and fast clocks", () => {
  assert.equal(timeAgo(undefined, NOW), "never");
  assert.equal(timeAgo(NOW + 5000, NOW), "0 s ago");
});

test("a collar is offline after a minute, or if it was never seen", () => {
  assert.equal(isOffline({ lastSeen: NOW - 59000 }, NOW), false);
  assert.equal(isOffline({ lastSeen: NOW - 61000 }, NOW), true);
  assert.equal(isOffline({}, NOW), true);
});
