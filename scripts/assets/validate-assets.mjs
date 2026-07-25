import { access, readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const manifestPath = resolve(root, "src/assets/manifest.ts");
const source = await readFile(manifestPath, "utf8");
const keys = [...source.matchAll(/^\s*"([^"]+)":/gm)].map((match) => match[1]);
const requiredPrefixes = [
  "environment.",
  "structures.",
  "vehicles.",
  "characters.",
  "cattle.",
  "ui.",
  "audio.",
  "fx.",
];
for (const prefix of requiredPrefixes) {
  if (!keys.some((key) => key.startsWith(prefix))) {
    throw new Error(`Missing asset category: ${prefix}`);
  }
}
const requiredKeys = [
  "structures.warehouse",
  "structures.waterTank",
  "structures.feeder",
  "structures.trough",
  "structures.gate",
  "structures.chute",
  "structures.cattleAlley",
  "vehicles.tractor",
  "vehicles.pickup",
  "characters.foreman",
  "characters.ranchHand",
  "cattle.femaleCalf",
  "cattle.maleCalf",
  "cattle.heifer",
  "cattle.steer",
  "cattle.cow",
  "cattle.bull",
];
for (const key of requiredKeys) {
  if (!keys.includes(key)) throw new Error(`Missing required key: ${key}`);
}
const explicitPaths = [...source.matchAll(/runtimePath: "([^"]+)"/g)].map(
  (match) => match[1],
);
const audioPaths = [...source.matchAll(/:\s*audio\("([^"]+)"\)/g)].map(
  (match) => `/assets/generated/audio/${match[1]}.wav`,
);
const paths = [...new Set([...explicitPaths, ...audioPaths])];
for (const runtimePath of paths) {
  const file = resolve(root, "public", runtimePath.replace(/^\//, ""));
  await access(file);
  if ((await stat(file)).size === 0) {
    throw new Error(`Empty runtime asset: ${runtimePath}`);
  }
}
if (/runtimePath:\s*"https?:\/\//.test(source)) {
  throw new Error("Remote runtime assets are forbidden.");
}
const generatedManifest = JSON.parse(
  await readFile(
    resolve(root, "public/assets/generated/manifest.json"),
    "utf8",
  ),
);
const documentedPaths = [
  ...generatedManifest.audio.map((path) => `/assets/generated/${path}`),
  ...generatedManifest.svg.map((path) => `/assets/generated/${path}`),
  ...generatedManifest.fonts.map((path) => `/assets/generated/${path}`),
];
for (const runtimePath of paths) {
  if (!documentedPaths.includes(runtimePath)) {
    throw new Error(
      `Runtime asset is absent from generated manifest: ${runtimePath}`,
    );
  }
}
console.log(
  `Validated ${keys.length} semantic asset keys and ${paths.length} generated local files.`,
);
