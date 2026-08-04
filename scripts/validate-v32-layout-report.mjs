import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const reportPath = resolve(".logs/v3-2-layout-report.json");
const requiredLabels = [
  "desktop-1920x1080",
  "desktop-1600x900",
  "desktop-1440x900",
  "desktop-1366x768",
  "desktop-1180x820",
  "tablet-1024x768",
  "tablet-1180x820",
  "tablet-1366x1024",
  "phone-932x430",
  "phone-896x414",
  "phone-844x390",
  "phone-800x360",
];

let report;
try {
  report = JSON.parse(await readFile(reportPath, "utf8"));
} catch (error) {
  console.error(`V3.2 layout report is unavailable: ${error.message}`);
  process.exit(1);
}

const labels = new Set(report.targets?.map((target) => target.label) ?? []);
const missing = requiredLabels.filter((label) => !labels.has(label));
const errors = [
  ...(report.collisions ?? []).map((item) => `collision ${item}`),
  ...(report.outOfBounds ?? []).map((item) => `out of bounds ${item}`),
  ...(report.clippedValues ?? []).map((item) => `clipped value ${item}`),
  ...missing.map((item) => `missing viewport ${item}`),
];

if (report.status !== "pass") errors.push(`report status ${report.status}`);
if (errors.length) {
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `V3.2 layout report passed: ${report.targets.length} viewport profiles, 0 critical collisions, 0 out-of-bounds clusters, 0 clipped resource values.`,
);
