// docs/analytics.md is generated (bipe-chat/bipe#1633 step 5): it must equal what the generator writes, and it
// must name every growth event and the register items that hold the counts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { ANALYTICS_ITEMS, analyticsDoc } from "./lib/analytics-doc.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const growth = JSON.parse(readFileSync(join(root, "registries/growth-events.json"), "utf8"));
const data = JSON.parse(readFileSync(join(root, "product/data.json"), "utf8"));
const doc = readFileSync(join(root, "docs/analytics.md"), "utf8");

test("docs/analytics.md is what the generator writes", () => {
  assert.equal(doc, analyticsDoc({ growth, data }));
});

test("docs/analytics.md names every growth event, the funnel and the retention event", () => {
  for (const event of growth.events) assert.ok(doc.includes(`\`${event.id}\``), event.id);
  for (const id of growth.funnel) assert.ok(doc.includes(`1. \`${id}\``) || doc.includes(`\`${id}\``), id);
  assert.ok(doc.includes(`\`${growth.retentionEvent}\``));
  assert.ok(doc.includes(`${growth.retentionDaysKept} days`));
});

test("docs/analytics.md names the register items that hold the counts", () => {
  for (const id of ANALYTICS_ITEMS) {
    const item = data.items.find((i) => i.id === id);
    assert.ok(doc.includes(`### ${item.en.name} (\`${id}\`)`), id);
    assert.ok(doc.includes(item.en.retention), id);
  }
});

test("a table cell never breaks the table", () => {
  const text = analyticsDoc({ growth: { ...growth, events: [{ id: "x", source: "api", once: false, content: "none", detail: "a | b\nc" }], funnel: ["x"], retentionEvent: "x" }, data });
  assert.ok(text.includes("| `x` | `api` | every day | none | a \\| b c |"));
});

test("a missing register item or funnel event fails the generator", () => {
  assert.throws(() => analyticsDoc({ growth, data: { items: data.items.filter((i) => i.id !== "app-growth") } }), /no item app-growth/);
  assert.throws(() => analyticsDoc({ growth: { ...growth, funnel: ["nope"] }, data }), /no event nope in its funnel/);
  assert.throws(() => analyticsDoc({ growth: { ...growth, retentionEvent: "nope" }, data }), /no event nope as its retentionEvent/);
});
