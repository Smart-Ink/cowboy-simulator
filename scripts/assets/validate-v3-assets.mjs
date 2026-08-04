import { createHash } from "node:crypto";
import { readFile, stat, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { inflateSync } from "node:zlib";

const root = process.cwd();
const reportOnly = process.argv.includes("--report-only");
const logsRoot = resolve(root, ".logs");
const reportPath = resolve(logsRoot, "v3-asset-report.json");
const missingPath = resolve(logsRoot, "v3-missing-assets.md");
const uiMissingPath = resolve(logsRoot, "v3-ui-missing-assets.md");
const environmentMissingPath = resolve(
  logsRoot,
  "v3-environment-missing-assets.md",
);
const sourcePackRoot = resolve(root, "cowboy-simulator-v3-assets");
const canonicalCandidates = [
  resolve(root, "public/assets/v3/user/V3_ASSET_MANIFEST.json"),
  resolve(sourcePackRoot, "docs/V3_ASSET_MANIFEST.json"),
];
const canonicalPath = canonicalCandidates.find(existsSync) ?? null;
const runtimeManifestPath = resolve(
  root,
  "public/assets/v3/runtime/v3-runtime-manifest.json",
);
const userRuntimeIndexPath = resolve(
  root,
  "public/assets/v3/user/V3_RUNTIME_INDEX.json",
);
const v31ManifestPath = resolve(
  root,
  "public/assets/v3/runtime/v31-presentation-manifest.json",
);

const errors = [];
const warnings = [];
const sourceChecks = [];
const runtimeChecks = [];
const userRuntimeChecks = [];
const missing = {
  planned: [],
  candidate: [],
  rejected: [],
  unavailable: [],
  brokenRuntime: [],
};

function parseJson(path, label) {
  return readFile(path, "utf8")
    .then((text) => JSON.parse(text))
    .catch((error) => {
      errors.push(`${label} could not be parsed: ${error.message}`);
      return null;
    });
}

function duplicateIds(records, field) {
  const counts = new Map();
  for (const record of records) {
    const id = record[field];
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([id]) => id);
}

function paeth(left, above, upperLeft) {
  const value = left + above - upperLeft;
  const leftDistance = Math.abs(value - left);
  const aboveDistance = Math.abs(value - above);
  const upperLeftDistance = Math.abs(value - upperLeft);
  if (leftDistance <= aboveDistance && leftDistance <= upperLeftDistance)
    return left;
  return aboveDistance <= upperLeftDistance ? above : upperLeft;
}

function decodePng(buffer) {
  const signature = "89504e470d0a1a0a";
  if (buffer.subarray(0, 8).toString("hex") !== signature) {
    throw new Error("invalid PNG signature");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let interlace = 0;
  const compressed = [];
  let hasTransparencyChunk = false;
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (offset + 12 + length > buffer.length) {
      throw new Error(`truncated PNG chunk ${type}`);
    }
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "IDAT") {
      compressed.push(data);
    } else if (type === "tRNS") {
      hasTransparencyChunk = true;
    } else if (type === "IEND") {
      break;
    }
    offset += length + 12;
  }
  if (!width || !height || compressed.length === 0) {
    throw new Error("missing PNG image data");
  }
  if (bitDepth !== 8 || interlace !== 0) {
    return {
      width,
      height,
      bitDepth,
      colorType,
      alpha: colorType === 4 || colorType === 6 || hasTransparencyChunk,
      decoded: true,
      pixelScan: "skipped-non-8bit-or-interlaced",
    };
  }
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`unsupported PNG color type ${colorType}`);
  const rowBytes = width * channels;
  const raw = inflateSync(Buffer.concat(compressed));
  if (raw.length !== (rowBytes + 1) * height) {
    throw new Error("decoded PNG scanline length mismatch");
  }
  const decoded = Buffer.alloc(rowBytes * height);
  let sourceOffset = 0;
  let targetOffset = 0;
  let hasTransparentPixel = false;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[sourceOffset];
    sourceOffset += 1;
    for (let x = 0; x < rowBytes; x += 1) {
      const current = raw[sourceOffset + x];
      const left = x >= channels ? decoded[targetOffset + x - channels] : 0;
      const above = y > 0 ? decoded[targetOffset + x - rowBytes] : 0;
      const upperLeft =
        y > 0 && x >= channels
          ? decoded[targetOffset + x - rowBytes - channels]
          : 0;
      let value;
      if (filter === 0) value = current;
      else if (filter === 1) value = current + left;
      else if (filter === 2) value = current + above;
      else if (filter === 3) value = current + Math.floor((left + above) / 2);
      else if (filter === 4) value = current + paeth(left, above, upperLeft);
      else throw new Error(`unsupported PNG filter ${filter}`);
      decoded[targetOffset + x] = value & 0xff;
    }
    if (colorType === 6 || colorType === 4) {
      const alphaOffset = colorType === 6 ? 3 : 1;
      for (let x = alphaOffset; x < rowBytes; x += channels) {
        if (decoded[targetOffset + x] < 255) {
          hasTransparentPixel = true;
          break;
        }
      }
    }
    sourceOffset += rowBytes;
    targetOffset += rowBytes;
  }
  return {
    width,
    height,
    bitDepth,
    colorType,
    alpha:
      hasTransparentPixel ||
      colorType === 4 ||
      colorType === 6 ||
      hasTransparencyChunk,
    decoded: true,
    pixelScan: "complete",
  };
}

async function inspectSvg(path) {
  const text = await readFile(path, "utf8");
  if (!/<svg[\s>]/i.test(text) || !/<\/svg>/i.test(text)) {
    throw new Error("invalid SVG document");
  }
  const width = Number(text.match(/\bwidth="(\d+(?:\.\d+)?)"/i)?.[1] ?? 0);
  const height = Number(text.match(/\bheight="(\d+(?:\.\d+)?)"/i)?.[1] ?? 0);
  const viewBox = text.match(/\bviewBox="([^"]+)"/i)?.[1] ?? "";
  if (!width || !height || !viewBox) {
    throw new Error("SVG is missing width, height, or viewBox");
  }
  return {
    width,
    height,
    decoded: true,
    alpha: true,
    viewBox,
  };
}

async function inspectImage(path) {
  const extension = path.toLowerCase().split(".").pop();
  if (extension === "png") return decodePng(await readFile(path));
  if (extension === "svg") return inspectSvg(path);
  const file = await stat(path);
  if (!file.size) throw new Error("empty image file");
  return { decoded: true, bytes: file.size, alpha: "not-inspected" };
}

function expectedDimensions(text) {
  const match = String(text ?? "").match(/(\d+)\s*x\s*(\d+)/i);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

const canonical = canonicalPath
  ? await parseJson(canonicalPath, "Canonical V3 manifest")
  : null;
const canonicalRecords = canonical?.assets ?? [];
const userRuntime = existsSync(userRuntimeIndexPath)
  ? await parseJson(userRuntimeIndexPath, "Approved V3 user runtime index")
  : null;
const userRuntimeRecords = userRuntime?.assets ?? [];
const integratedAssetIds = new Set(
  userRuntimeRecords.map((record) => record.assetId),
);
const v31Manifest = existsSync(v31ManifestPath)
  ? await parseJson(v31ManifestPath, "V3.1 presentation manifest")
  : null;
const v31Records = v31Manifest?.assets ?? [];
if (!v31Manifest) {
  errors.push("V3.1 presentation manifest is missing.");
} else {
  const duplicates = duplicateIds(v31Records, "assetId");
  if (duplicates.length) {
    errors.push(`Duplicate V3.1 presentation IDs: ${duplicates.join(", ")}`);
  }
  for (const record of v31Records) {
    if (!["ui", "environment"].includes(record.category)) {
      errors.push(`${record.assetId}: invalid V3.1 presentation category`);
    }
    if (
      record.source !== "fallback" ||
      record.status !== "runtime-ready" ||
      record.approvalStatus !== "fallback-not-approved" ||
      !record.fallbackKind ||
      !record.coverage
    ) {
      errors.push(`${record.assetId}: incomplete V3.1 fallback contract`);
    }
    if (record.category === "environment" && record.rendererOnly !== true) {
      errors.push(
        `${record.assetId}: environment fallback is not renderer-only`,
      );
    }
  }
}
if (!canonicalPath) {
  warnings.push(
    "No user V3 manifest was found; the local fallback runtime remains valid.",
  );
}
if (canonical) {
  if (canonical.asset_count !== canonicalRecords.length) {
    errors.push(
      `Canonical asset_count ${canonical.asset_count} does not match ${canonicalRecords.length} records.`,
    );
  }
  const duplicates = duplicateIds(canonicalRecords, "asset_id");
  if (duplicates.length) {
    errors.push(`Duplicate canonical asset IDs: ${duplicates.join(", ")}`);
  }
  const statuses = new Set([
    "planned",
    "concept",
    "candidate",
    "approved-source",
    "normalized",
    "runtime-ready",
    "rejected",
    "superseded",
  ]);
  const approvals = new Set(["not-reviewed", "needs-revision", "approved"]);
  const validDirections = new Set(["ne", "se", "sw", "nw", "none"]);
  for (const record of canonicalRecords) {
    if (!statuses.has(record.status)) {
      errors.push(`${record.asset_id}: invalid status ${record.status}`);
    }
    if (!approvals.has(record.approval_status)) {
      errors.push(
        `${record.asset_id}: invalid approval ${record.approval_status}`,
      );
    }
    if (!validDirections.has(record.direction)) {
      errors.push(`${record.asset_id}: invalid direction ${record.direction}`);
    }
    if (!Number.isInteger(record.frame_count) || record.frame_count < 1) {
      errors.push(`${record.asset_id}: frame_count must be positive`);
    }
    if (
      [
        "animation-strip",
        "directional-sprite-seed",
        "directional-vehicle-seed",
      ].includes(record.asset_type) &&
      !["ne", "se", "sw", "nw"].includes(record.direction)
    ) {
      errors.push(`${record.asset_id}: directional sprite lacks a direction`);
    }
    if (
      [
        "animation-strip",
        "directional-sprite-seed",
        "directional-vehicle-seed",
        "sprite-seed",
        "isometric-structure-sprite",
        "isometric-prop-sprite",
      ].includes(record.asset_type) &&
      !String(record.anchor).includes("0.5,1.0")
    ) {
      errors.push(`${record.asset_id}: world sprite is not bottom-center`);
    }
    const runtimeRelevant = !["review-sheet", "review-board"].includes(
      record.asset_type,
    );
    if (record.status === "planned" && runtimeRelevant)
      missing.planned.push(record.asset_id);
    else if (
      record.status === "candidate" &&
      runtimeRelevant &&
      !integratedAssetIds.has(record.asset_id)
    )
      missing.candidate.push(record.asset_id);
    else if (record.status === "rejected")
      missing.rejected.push(record.asset_id);

    const mustHaveSource = [
      "candidate",
      "approved-source",
      "normalized",
      "runtime-ready",
      "rejected",
      "superseded",
    ].includes(record.status);
    if (mustHaveSource && record.source_file) {
      const path = resolve(sourcePackRoot, record.source_file);
      if (!existsSync(path)) {
        errors.push(`${record.asset_id}: source file is missing`);
        missing.unavailable.push(record.asset_id);
      } else if (path.toLowerCase().endsWith(".png")) {
        try {
          const image = await inspectImage(path);
          const expected = expectedDimensions(record.dimensions);
          const dimensionMatch =
            !expected ||
            (expected.width === image.width &&
              expected.height === image.height);
          if (!dimensionMatch) {
            errors.push(
              `${record.asset_id}: expected ${expected.width}x${expected.height}, got ${image.width}x${image.height}`,
            );
          }
          if (
            ["sprite-seed", "nine-slice-frame", "branding-mark"].includes(
              record.asset_type,
            ) &&
            !image.alpha
          ) {
            errors.push(`${record.asset_id}: expected transparent PNG`);
          }
          sourceChecks.push({
            assetId: record.asset_id,
            path: record.source_file,
            ...image,
            dimensionMatch,
          });
        } catch (error) {
          errors.push(
            `${record.asset_id}: image decode failed: ${error.message}`,
          );
        }
      }
    }
    if (
      record.status === "runtime-ready" &&
      record.approval_status === "approved"
    ) {
      const runtimePath = resolve(sourcePackRoot, record.runtime_file ?? "");
      if (!record.runtime_file || !existsSync(runtimePath)) {
        errors.push(`${record.asset_id}: approved runtime file is missing`);
        missing.brokenRuntime.push(record.asset_id);
      }
    }
  }
}

if (!userRuntime) {
  warnings.push(
    "Approved V3 user runtime index is missing; only fallback art can load.",
  );
} else {
  const duplicates = duplicateIds(userRuntimeRecords, "assetId");
  if (duplicates.length) {
    errors.push(
      `Duplicate approved user runtime IDs: ${duplicates.join(", ")}`,
    );
  }
  for (const record of userRuntimeRecords) {
    const canonicalRecord = canonicalRecords.find(
      (candidate) => candidate.asset_id === record.assetId,
    );
    if (!canonicalRecord) {
      errors.push(`${record.assetId}: approved runtime ID is not canonical`);
    }
    if (
      record.status !== "runtime-ready" ||
      record.approvalStatus !== "approved"
    ) {
      errors.push(
        `${record.assetId}: user runtime record is not runtime-ready and approved`,
      );
    }
    if (
      !String(record.runtimePath).startsWith("/assets/v3/user/") ||
      record.source !== "user"
    ) {
      errors.push(`${record.assetId}: invalid approved user runtime source`);
      continue;
    }
    const path = resolve(root, "public", record.runtimePath.replace(/^\//, ""));
    if (!existsSync(path)) {
      errors.push(
        `${record.assetId}: broken approved runtime path ${record.runtimePath}`,
      );
      missing.brokenRuntime.push(record.assetId);
      continue;
    }
    if (record.sourcePath && !existsSync(resolve(root, record.sourcePath))) {
      errors.push(`${record.assetId}: preserved source path is missing`);
      missing.unavailable.push(record.assetId);
    }
    try {
      const runtimeBuffer = await readFile(path);
      const runtimeSha256 = createHash("sha256")
        .update(runtimeBuffer)
        .digest("hex");
      const sourceSha256 = record.sourcePath
        ? createHash("sha256")
            .update(await readFile(resolve(root, record.sourcePath)))
            .digest("hex")
        : null;
      if (
        runtimeSha256 !== record.sha256 ||
        (sourceSha256 && runtimeSha256 !== sourceSha256)
      ) {
        errors.push(
          `${record.assetId}: approved runtime copy does not match its preserved source`,
        );
      }
      const image = await inspectImage(path);
      const dimensionMatch =
        image.width === record.dimensions?.width &&
        image.height === record.dimensions?.height;
      if (!dimensionMatch) {
        errors.push(
          `${record.assetId}: approved runtime dimensions do not match the index`,
        );
      }
      if (!image.alpha) {
        errors.push(`${record.assetId}: approved runtime PNG lacks alpha`);
      }
      if (
        record.kind === "neutral-sprite" &&
        (record.anchor?.x !== 0.5 ||
          record.anchor?.y !== 1 ||
          record.coverage !== "neutral-idle")
      ) {
        errors.push(
          `${record.assetId}: neutral sprite anchor or coverage is invalid`,
        );
      }
      if (
        record.kind === "nine-slice-frame" &&
        (!record.slice ||
          !record.safePadding ||
          Object.values(record.slice).some((value) => value <= 0) ||
          record.slice.left + record.slice.right >= image.width ||
          record.slice.top + record.slice.bottom >= image.height)
      ) {
        errors.push(`${record.assetId}: invalid approved nine-slice metadata`);
      }
      userRuntimeChecks.push({
        assetId: record.assetId,
        runtimePath: record.runtimePath,
        sourcePath: record.sourcePath,
        kind: record.kind,
        coverage: record.coverage,
        sha256: runtimeSha256,
        sourceCopyMatch: runtimeSha256 === sourceSha256,
        ...image,
        dimensionMatch,
      });
    } catch (error) {
      errors.push(
        `${record.assetId}: approved runtime decode failed: ${error.message}`,
      );
      missing.brokenRuntime.push(record.assetId);
    }
  }
}

const runtime = existsSync(runtimeManifestPath)
  ? await parseJson(runtimeManifestPath, "V3 runtime manifest")
  : null;
const runtimeRecords = runtime?.assets ?? [];
if (!runtime) {
  errors.push("V3 fallback runtime manifest is missing.");
} else {
  const duplicates = duplicateIds(runtimeRecords, "assetId");
  if (duplicates.length) {
    errors.push(`Duplicate runtime asset IDs: ${duplicates.join(", ")}`);
  }
  for (const record of runtimeRecords) {
    if (record.source !== "fallback") {
      errors.push(`${record.assetId}: runtime source is not marked fallback`);
    }
    const path = resolve(root, "public", record.runtimePath.replace(/^\//, ""));
    if (!existsSync(path)) {
      errors.push(
        `${record.assetId}: broken runtime path ${record.runtimePath}`,
      );
      missing.brokenRuntime.push(record.assetId);
      continue;
    }
    try {
      const image = await inspectImage(path);
      const dimensionMatch =
        image.width === record.dimensions?.width &&
        image.height === record.dimensions?.height;
      if (!dimensionMatch) {
        errors.push(
          `${record.assetId}: runtime dimensions do not match the manifest`,
        );
      }
      if (
        record.kind === "sprite-atlas" &&
        (record.directions?.length !== 4 ||
          record.frame?.columns !== 16 ||
          record.anchor?.x !== 0.5 ||
          record.anchor?.y !== 1)
      ) {
        errors.push(`${record.assetId}: invalid atlas directions or anchor`);
      }
      if (
        record.kind === "nine-slice-svg" &&
        (!record.slice ||
          !record.safePadding ||
          Object.values(record.slice).some((value) => value <= 0))
      ) {
        errors.push(`${record.assetId}: invalid nine-slice metadata`);
      }
      runtimeChecks.push({
        assetId: record.assetId,
        runtimePath: record.runtimePath,
        ...image,
        dimensionMatch,
      });
    } catch (error) {
      errors.push(`${record.assetId}: runtime decode failed: ${error.message}`);
      missing.brokenRuntime.push(record.assetId);
    }
  }
}

const countBy = (records, field) =>
  Object.fromEntries(
    [...new Set(records.map((record) => record[field]))]
      .sort()
      .map((value) => [
        value,
        records.filter((record) => record[field] === value).length,
      ]),
  );

const remainingAssetIds = new Set([...missing.planned, ...missing.candidate]);
const remainingRecords = canonicalRecords.filter((record) =>
  remainingAssetIds.has(record.asset_id),
);

const report = {
  generatedAt: new Date().toISOString(),
  status: errors.length ? "failed" : "pass-with-fallbacks",
  canonicalManifest: canonicalPath
    ? canonicalPath.slice(root.length + 1).replaceAll("\\", "/")
    : null,
  canonical: canonical
    ? {
        schemaVersion: canonical.schema_version,
        declaredCount: canonical.asset_count,
        actualCount: canonicalRecords.length,
        statuses: countBy(canonicalRecords, "status"),
        approvals: countBy(canonicalRecords, "approval_status"),
        types: countBy(canonicalRecords, "asset_type"),
        productionEligible: canonicalRecords.filter(
          (record) =>
            record.status === "runtime-ready" &&
            record.approval_status === "approved",
        ).length,
      }
    : null,
  approvedUserRuntime: {
    index: userRuntimeIndexPath.slice(root.length + 1).replaceAll("\\", "/"),
    declared: userRuntimeRecords.length,
    decoded: userRuntimeChecks.length,
    assetIds: userRuntimeChecks.map((record) => record.assetId).sort(),
  },
  v31Presentation: {
    manifest: v31ManifestPath.slice(root.length + 1).replaceAll("\\", "/"),
    assets: v31Records.length,
    uiFallbackSlots: v31Records.filter((record) => record.category === "ui")
      .length,
    environmentFallbackSlots: v31Records.filter(
      (record) => record.category === "environment",
    ).length,
  },
  runtime: {
    manifest: runtimeManifestPath.slice(root.length + 1).replaceAll("\\", "/"),
    assets: runtimeRecords.length + userRuntimeRecords.length,
    decoded: runtimeChecks.length + userRuntimeChecks.length,
    fallbacks: runtimeRecords.filter((record) => record.source === "fallback")
      .length,
    approvedUserAssets: userRuntimeRecords.length,
  },
  sourceImages: {
    decoded: sourceChecks.length,
    checks: sourceChecks,
  },
  runtimeImages: {
    decoded: runtimeChecks.length + userRuntimeChecks.length,
    checks: [...userRuntimeChecks, ...runtimeChecks],
  },
  remaining: {
    total: remainingRecords.length,
    byCategory: countBy(remainingRecords, "category"),
    byType: countBy(remainingRecords, "asset_type"),
  },
  missing: Object.fromEntries(
    Object.entries(missing).map(([key, value]) => [key, value.length]),
  ),
  warnings,
  errors,
};

const markdownSections = [
  "# Cowboy Simulator V3 Missing Assets",
  "",
  `Generated: ${report.generatedAt}`,
  "",
  `${userRuntimeChecks.length} approved user assets are integrated. Explicit compatible fallbacks cover the remaining visual gaps.`,
  "",
  "## Summary",
  "",
  `- Approved user runtime assets integrated: ${userRuntimeChecks.length}`,
  `- Planned runtime assets still missing: ${missing.planned.length}`,
  `- Usable candidates still awaiting integration: ${missing.candidate.length}`,
  `- Rejected revisions: ${missing.rejected.length}`,
  `- Missing required source files: ${missing.unavailable.length}`,
  `- Broken production/runtime paths: ${missing.brokenRuntime.length}`,
  "",
  "## Remaining gaps by category",
  "",
  ...Object.entries(report.remaining.byCategory).map(
    ([category, count]) => `- ${category}: ${count}`,
  ),
  "",
  "## Remaining gaps by asset type",
  "",
  ...Object.entries(report.remaining.byType).map(
    ([type, count]) => `- ${type}: ${count}`,
  ),
  "",
  "## Integrated approved user assets",
  "",
  ...(userRuntimeChecks.length
    ? userRuntimeChecks
        .map((record) => record.assetId)
        .sort()
        .map((id) => `- \`${id}\``)
    : ["- None"]),
];
for (const [key, title] of [
  ["candidate", "Usable candidates still awaiting integration"],
  ["planned", "Planned assets without production runtime art"],
  ["rejected", "Rejected revisions"],
  ["unavailable", "Missing required source files"],
  ["brokenRuntime", "Broken runtime paths"],
]) {
  markdownSections.push("", `## ${title}`, "");
  markdownSections.push(
    ...(missing[key].length
      ? [...new Set(missing[key])].sort().map((id) => `- \`${id}\``)
      : ["- None"]),
  );
}

await mkdir(dirname(reportPath), { recursive: true });
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
await writeFile(missingPath, `${markdownSections.join("\n")}\n`, "utf8");

const targetedReport = (title, category, guidance) => {
  const records = v31Records
    .filter((record) => record.category === category)
    .sort((left, right) => left.assetId.localeCompare(right.assetId));
  return [
    `# ${title}`,
    "",
    `Generated: ${report.generatedAt}`,
    "",
    guidance,
    "",
    `All ${records.length} slots have compatible local fallbacks and remain missing as approved user artwork. They do not block local gameplay.`,
    "",
    "## Missing approved art with runtime fallback coverage",
    "",
    ...records.map(
      (record) =>
        `- \`${record.assetId}\` — ${record.coverage}; fallback: \`${record.fallbackKind}\``,
    ),
    "",
    "## Runtime integrity",
    "",
    `- Broken runtime paths: ${missing.brokenRuntime.length}`,
    `- Missing required source files: ${missing.unavailable.length}`,
    "- Functional text: live DOM",
    "- Gameplay mutation authority: none",
    "",
  ].join("\n");
};

const uiGroupOrder = [
  "desktop HUD",
  "phone-landscape HUD",
  "tablet HUD",
  "overlay windows",
  "modal frames",
  "buttons",
  "tabs",
  "badges/chips",
  "progress bars",
  "resource icons",
  "launcher icons",
  "action icons",
  "system icons",
  "responsive variants",
];

const targetedUiReport = () => {
  const records = v31Records
    .filter((record) => record.category === "ui")
    .sort((left, right) => left.assetId.localeCompare(right.assetId));
  const sections = uiGroupOrder.flatMap((group) => {
    const groupRecords = records.filter(
      (record) => (record.group ?? "overlay windows") === group,
    );
    return [
      `## ${group}`,
      "",
      ...(groupRecords.length
        ? groupRecords.map((record) =>
            [
              `- \`${record.assetId}\``,
              `  - Target component: ${record.targetComponent ?? record.coverage}`,
              "  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible",
              `  - Runtime size: ${record.runtimeSize ?? "component slot dimensions"}`,
              `  - Nine-slice metadata: ${record.nineSlice ?? "not required"}`,
              `  - Shared across breakpoints: ${record.shareAcrossBreakpoints === false ? "no" : "yes"}`,
              `  - Phone-specific variant required: ${record.phoneSpecific ? "yes" : "no"}`,
              `  - Current fallback: \`${record.fallbackKind}\` (not approved final art)`,
            ].join("\n"),
          )
        : ["- None"]),
      "",
    ];
  });
  return [
    "# Cowboy Simulator V3.2 UI Missing Assets",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    "This targeted report excludes worker, cattle, vehicle, and environment animation gaps. The approved ranch crest and primary overlay frame are integrated and therefore omitted.",
    "",
    `All ${records.length} listed slots have dimension-compatible local fallbacks and remain missing as approved user artwork. Fallbacks do not block local gameplay and are not approved final assets.`,
    "",
    ...sections,
    "## Runtime integrity",
    "",
    `- Broken runtime paths: ${missing.brokenRuntime.length}`,
    `- Missing required source files: ${missing.unavailable.length}`,
    "- Functional text: live DOM",
    "- Gameplay mutation authority: none",
    "",
  ].join("\n");
};

await writeFile(uiMissingPath, targetedUiReport(), "utf8");
await writeFile(
  environmentMissingPath,
  targetedReport(
    "Cowboy Simulator V3.1 Environment Missing Assets",
    "environment",
    "This targeted report excludes worker, cattle, vehicle, and UI animation art. Every listed treatment is renderer-only and currently resolves to a shared procedural material, instanced decal, outline, or contact shadow.",
  ),
  "utf8",
);

console.log(
  `V3 asset audit: ${report.status}; ${report.runtime.decoded} runtime files decoded (${report.runtime.approvedUserAssets} approved user, ${report.runtime.fallbacks} fallback); ${sourceChecks.length} source PNGs decoded; ${errors.length} errors.`,
);
console.log(
  `Reports: ${reportPath}, ${missingPath}, ${uiMissingPath}, and ${environmentMissingPath}`,
);

if (errors.length && !reportOnly) {
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
}
