// Writes docs/analytics.md from registries/growth-events.json and product/data.json (bipe-chat/bipe#1633 step 5).
// tools/analytics-doc.test.mjs fails when the file is out of date.
// Usage: node tools/gen-analytics-doc.mjs [--print]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { analyticsDoc } from "./lib/analytics-doc.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const growth = JSON.parse(readFileSync(join(root, "registries/growth-events.json"), "utf8"));
const data = JSON.parse(readFileSync(join(root, "product/data.json"), "utf8"));
const text = analyticsDoc({ growth, data });
if (process.argv.includes("--print")) {
  process.stdout.write(text);
} else {
  writeFileSync(join(root, "docs/analytics.md"), text);
  console.log("docs/analytics.md written");
}
