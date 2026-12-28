import { test } from "node:test";
import assert from "node:assert/strict";
import { analyseSms } from "../lib/sms";
import { multiBoost } from "../lib/budget";

test("segments GSM-7 et Unicode", () => {
  assert.equal(analyseSms("a".repeat(160)).segments, 1);
  assert.equal(analyseSms("a".repeat(161)).segments, 2);
  assert.equal(analyseSms("€").units, 2);
  assert.equal(analyseSms("ê".repeat(71)).segments, 2);
});
test("Multi Boost conserve le budget au centime", () => {
  const r = multiBoost(1001, { facebook: 50, sms: 50 }, 10);
  assert.equal(r.channels.reduce((a, c) => a + c.amount, 0), 1001);
  assert.equal(r.total, 1101);
});
