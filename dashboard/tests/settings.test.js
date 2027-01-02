import assert from "node:assert/strict";
import { test } from "node:test";
import { readSettings, toStored } from "../js/settings.js";

test("settings are read in the format that the firmware uses", () => {
  assert.deepEqual(readSettings({ buzzerDelay: "7 s", nearDistance: 2.5 }), { buzzerDelay: 7, nearDistance: 2.5 });
});

test("missing settings use the defaults", () => {
  assert.deepEqual(readSettings(null), { buzzerDelay: 3, nearDistance: 5 });
});

test("saved settings can be read back", () => {
  assert.deepEqual(readSettings(toStored(4, 10)), { buzzerDelay: 4, nearDistance: 10 });
});
