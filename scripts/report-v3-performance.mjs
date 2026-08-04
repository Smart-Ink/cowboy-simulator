import { readFile, writeFile } from "node:fs/promises";

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

const desktop = await readJson(".logs/v3-performance-desktop.json");
const mobile = await readJson(".logs/v3-performance-mobile.json");

if (!desktop || !mobile) {
  throw new Error(
    "Both desktop and mobile V3 performance samples are required. Run npm run test:e2e:v3 first.",
  );
}

const report = {
  generatedAt: new Date().toISOString(),
  targets: {
    desktop: "60 FPS on a typical modern desktop",
    mobile: "stable 30 FPS or better on a representative mid-range mobile",
  },
  desktop: desktop.desktop,
  mobile: mobile.mobile,
  methodology: [
    desktop.note,
    mobile.note,
    "Results are short requestAnimationFrame samples collected while the animated ranch is visible.",
  ],
  result: {
    desktop: desktop.desktop.averageFps >= 55 ? "within-target-band" : "review",
    mobile: mobile.mobile.averageFps >= 30 ? "within-target-band" : "review",
  },
};

await writeFile(
  ".logs/v3-performance.json",
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(
  `V3 performance: desktop ${desktop.desktop.averageFps} FPS; mobile ${mobile.mobile.averageFps} FPS.`,
);
