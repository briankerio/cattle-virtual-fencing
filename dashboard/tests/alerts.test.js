import assert from "node:assert/strict";
import { test } from "node:test";
import { bannerText } from "../js/alerts.js";

const IN = { id: "1", name: "Bella", status: "safe" };
const OUT = { id: "2", name: "Molly", status: "breach" };

test("the banner names the cows outside the fence", () => {
  assert.equal(bannerText([IN, OUT]), "Outside the fence: Molly");
  assert.equal(bannerText([IN]), "");
});
