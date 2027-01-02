import assert from "node:assert/strict";
import { test } from "node:test";
import { readSettings } from "../js/settings.js";

test("settings are read in the format that the firmware uses", () => {
  assert.deepEqual(readSettings({ buzzerDelay: "7 s", nearDistance: 2.5 }), { buzzerDelay: 7, nearDistance: 2.5 });
});

test("missing settings use the defaults", () => {
  assert.deepEqual(readSettings(null), { buzzerDelay: 3, nearDistance: 5 });
});
