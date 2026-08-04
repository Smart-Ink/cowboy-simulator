import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const sourceRoot = resolve(root, "cowboy-simulator-v3-assets");
const outputRoot = resolve(root, "public/assets/v3/user");
const approvalContext =
  "Approved for Cowboy Simulator integration by the user on 2026-07-29.";

const assets = [
  {
    assetId: "branding.ranch-crest",
    kind: "branding-mark",
    source: "source/branding/v3_branding_ranch-crest_r001.png",
    destination: "branding/v3_branding_ranch-crest_r001.png",
    dimensions: { width: 1024, height: 1024 },
    anchor: { x: 0.5, y: 0.5 },
    coverage: "hud-and-ranch-branding",
  },
  {
    assetId: "ui.frame.primary-overlay",
    kind: "nine-slice-frame",
    source: "source/ui/v3_ui_primary-overlay_r001.png",
    destination: "ui/v3_ui_primary-overlay_r001.png",
    dimensions: { width: 1536, height: 1024 },
    anchor: { x: 0.5, y: 0.5 },
    coverage: "primary-management-window",
    slice: { left: 190, top: 170, right: 190, bottom: 160 },
    safePadding: { left: 215, top: 190, right: 215, bottom: 185 },
  },
  {
    assetId: "worker.capataz.seed.neutral",
    kind: "neutral-sprite",
    source: "source/sprites/workers/v3_worker_capataz_neutral_r001.png",
    destination: "sprites/workers/v3_worker_capataz_neutral_r001.png",
    dimensions: { width: 512, height: 512 },
    anchor: { x: 0.5, y: 1 },
    coverage: "neutral-idle",
  },
  {
    assetId: "worker.mano-derecha.seed.neutral",
    kind: "neutral-sprite",
    source: "source/sprites/workers/v3_worker_mano-derecha_neutral_r001.png",
    destination: "sprites/workers/v3_worker_mano-derecha_neutral_r001.png",
    dimensions: { width: 512, height: 512 },
    anchor: { x: 0.5, y: 1 },
    coverage: "neutral-idle",
  },
  ...[
    ["bull", "v3_cattle_bull_neutral_r001.png"],
    ["cow", "v3_cattle_cow_neutral_r001.png"],
    ["female-calf", "v3_cattle_female-calf_neutral_r001.png"],
    ["heifer", "v3_cattle_heifer_neutral_r001.png"],
    ["male-calf", "v3_cattle_male-calf_neutral_r001.png"],
    ["steer", "v3_cattle_steer_neutral_r002.png"],
  ].map(([kind, file]) => ({
    assetId: `cattle.${kind}.seed.neutral`,
    kind: "neutral-sprite",
    source: `source/sprites/cattle/${file}`,
    destination: `sprites/cattle/${file}`,
    dimensions: { width: 512, height: 512 },
    anchor: { x: 0.5, y: 1 },
    coverage: "neutral-idle",
  })),
];

const sourceHashes = new Map();
for (const asset of assets) {
  const sourcePath = resolve(sourceRoot, asset.source);
  const destinationPath = resolve(outputRoot, asset.destination);
  const sourceBuffer = await readFile(sourcePath);
  if (!sourceBuffer.length) {
    throw new Error(`${asset.assetId}: source file is empty`);
  }
  sourceHashes.set(
    asset.assetId,
    createHash("sha256").update(sourceBuffer).digest("hex"),
  );
  await mkdir(dirname(destinationPath), { recursive: true });
  await copyFile(sourcePath, destinationPath);
}

const runtimeAssets = assets.map((asset) => ({
  assetId: asset.assetId,
  runtimePath: `/assets/v3/user/${asset.destination.replaceAll("\\", "/")}`,
  status: "runtime-ready",
  approvalStatus: "approved",
  source: "user",
  sourcePath: `cowboy-simulator-v3-assets/${asset.source}`,
  sha256: sourceHashes.get(asset.assetId),
  kind: asset.kind,
  dimensions: asset.dimensions,
  anchor: asset.anchor,
  coverage: asset.coverage,
  ...(asset.slice
    ? { slice: asset.slice, safePadding: asset.safePadding }
    : {}),
}));

await mkdir(outputRoot, { recursive: true });
await writeFile(
  resolve(outputRoot, "V3_RUNTIME_INDEX.json"),
  `${JSON.stringify(
    {
      schemaVersion: 1,
      generatedBy: "scripts/assets/integrate-v3-user-assets.mjs",
      approvalContext,
      assets: runtimeAssets,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

const primaryFrame = runtimeAssets.find(
  (asset) => asset.assetId === "ui.frame.primary-overlay",
);
await writeFile(
  resolve(outputRoot, "ui/v3_ui_primary-overlay_r001.9slice.json"),
  `${JSON.stringify(
    {
      assetId: primaryFrame.assetId,
      sourceDimensions: primaryFrame.dimensions,
      slice: primaryFrame.slice,
      safePadding: primaryFrame.safePadding,
      measuredFor: "CSS border-image",
      approvalContext,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Integrated ${runtimeAssets.length} approved user assets into public/assets/v3/user.`,
);
