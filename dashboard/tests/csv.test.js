import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "../js/csv.js";

const row = (cow) => toCsv([cow]).split("\r\n")[1];

test("special characters are quoted", () => {
  assert.ok(row({ id: "1", name: 'Big "B", old' }).startsWith('1,"Big ""B"", old",'));
});

test("text that looks like a formula is made harmless", () => {
  assert.ok(row({ id: "1", name: "=1+1" }).startsWith("1,'=1+1,"));
});

test("negative coordinates stay numbers", () => {
  assert.ok(row({ id: "1", latitude: -1.5 }).includes(",-1.5,"));
});
