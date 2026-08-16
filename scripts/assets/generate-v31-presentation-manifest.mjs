import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const outputPath = resolve(
  root,
  "public/assets/v3/runtime/v31-presentation-manifest.json",
);

const uiSlot = (
  assetId,
  group,
  targetComponent,
  runtimeSize,
  fallbackKind,
  {
    nineSlice = "not required",
    shareAcrossBreakpoints = true,
    phoneSpecific = false,
  } = {},
) => ({
  assetId,
  group,
  targetComponent,
  runtimeSize,
  fallbackKind,
  nineSlice,
  shareAcrossBreakpoints,
  phoneSpecific,
  coverage: targetComponent,
});

const uiSlots = [
  uiSlot(
    "hud.frame.identity",
    "desktop HUD",
    "RanchIdentity",
    "370x64",
    "css-nine-slice-compatible",
    { nineSlice: "required: 20/20/20/20" },
  ),
  uiSlot(
    "hud.frame.resource-ribbon",
    "desktop HUD",
    "ResourceRibbon",
    "690x64",
    "css-nine-slice-compatible",
    { nineSlice: "required: 20/20/20/20" },
  ),
  uiSlot(
    "hud.frame.time-controls",
    "desktop HUD",
    "TimeControls",
    "170x52",
    "css-nine-slice-compatible",
    { nineSlice: "required: 16/16/16/16" },
  ),
  uiSlot(
    "hud.frame.system-controls",
    "desktop HUD",
    "SystemControls",
    "190x52",
    "css-nine-slice-compatible",
    { nineSlice: "required: 16/16/16/16" },
  ),
  uiSlot(
    "hud.frame.phone-resource-summary",
    "phone-landscape HUD",
    "ResourceRibbon compact",
    "326x52",
    "css-nine-slice-compatible",
    {
      nineSlice: "required: 14/14/14/14",
      shareAcrossBreakpoints: false,
      phoneSpecific: true,
    },
  ),
  uiSlot(
    "hud.frame.phone-system-menu",
    "phone-landscape HUD",
    "SystemMenu",
    "184x146",
    "css-nine-slice-compatible",
    {
      nineSlice: "required: 14/14/14/14",
      shareAcrossBreakpoints: false,
      phoneSpecific: true,
    },
  ),
  uiSlot(
    "hud.frame.tablet-cluster",
    "tablet HUD",
    "Tablet HUD clusters",
    "400x54",
    "css-nine-slice-compatible",
    { nineSlice: "required: 16/16/16/16" },
  ),
  uiSlot(
    "hud.frame.management-launcher",
    "launcher icons",
    "ManagementLauncher",
    "52x52",
    "css-nine-slice-compatible",
    { nineSlice: "required: 14/14/14/14" },
  ),
  uiSlot(
    "hud.frame.command-dock",
    "Gemini merged HUD",
    "ManagementLauncher compact command dock",
    "620x134 desktop; 330x286 phone-landscape",
    "css-nine-slice-compatible",
    { nineSlice: "required: 18/22/18/22" },
  ),
  uiSlot(
    "hud.frame.objective-panel",
    "Gemini merged HUD",
    "ScenarioObjectivePanel expanded",
    "292x190 desktop; 250x260 phone-landscape",
    "css-nine-slice-compatible",
    { nineSlice: "required: 18/22/18/22" },
  ),
  uiSlot(
    "hud.frame.objective-chip",
    "Gemini merged HUD",
    "ScenarioObjectivePanel collapsed",
    "292x76 desktop; 218x72 phone-landscape",
    "css-nine-slice-compatible",
    { nineSlice: "required: 16/18/16/18" },
  ),
  uiSlot(
    "hud.frame.build-tray",
    "Gemini merged HUD",
    "Authoritative construction tray",
    "900x104 desktop; 670x100 phone-landscape",
    "css-nine-slice-compatible",
    { nineSlice: "required: 18/22/18/22" },
  ),
  uiSlot(
    "hud.frame.contextual-dock",
    "action icons",
    "ContextualDock",
    "320x52",
    "css-nine-slice-compatible",
    { nineSlice: "required: 16/16/16/16" },
  ),
  uiSlot(
    "hud.frame.inspector",
    "overlay windows",
    "Inspector",
    "330x600",
    "css-nine-slice-compatible",
    { nineSlice: "required: 28/28/28/28" },
  ),
  uiSlot(
    "ui.frame.secondary-overlay",
    "overlay windows",
    "GameWindow secondary",
    "1140x760",
    "css-nine-slice-compatible",
    { nineSlice: "required: 32/36/30/36" },
  ),
  uiSlot(
    "ui.frame.mobile-landscape-overlay",
    "responsive variants",
    "GameWindow phone compact",
    "388x360",
    "css-nine-slice-compatible",
    {
      nineSlice: "required: 22/24/22/24",
      shareAcrossBreakpoints: false,
      phoneSpecific: true,
    },
  ),
  uiSlot(
    "ui.frame.rotate-device-gate",
    "responsive variants",
    "OrientationGate",
    "390x844",
    "css-illustrated-fallback",
    { shareAcrossBreakpoints: false, phoneSpecific: true },
  ),
  uiSlot(
    "ui.frame.confirmation-modal",
    "modal frames",
    "GameModal confirmation",
    "520x300",
    "css-nine-slice-compatible",
    { nineSlice: "required: 30/34/28/34" },
  ),
  ...[
    ["ui.frame.window-header", "GameWindowHeader", "520x52"],
    ["ui.frame.game-section", "GameSection", "520x180"],
    ["ui.frame.game-toolbar", "GameToolbar", "520x52"],
    ["ui.frame.filter-popover", "GameFilterPopover", "520x190"],
    ["ui.frame.list-row", "GameListRow", "520x56"],
    ["ui.frame.modal-actions", "GameModalActions", "360x52"],
    ["ui.frame.select", "GameSelect", "180x44"],
  ].map(([assetId, component, size]) =>
    uiSlot(
      assetId,
      "overlay windows",
      component,
      size,
      "css-nine-slice-compatible",
      { nineSlice: "required: 12/16/12/16" },
    ),
  ),
  ...["normal", "hover", "disabled"].map((state) =>
    uiSlot(
      `ui.button.primary.${state}`,
      "buttons",
      `GamePrimaryButton ${state}`,
      "160x44",
      "css-live-control",
      { nineSlice: "required: 12/18/12/18" },
    ),
  ),
  uiSlot(
    "ui.button.secondary.normal",
    "buttons",
    "GameSecondaryButton",
    "160x44",
    "css-live-control",
    { nineSlice: "required: 12/18/12/18" },
  ),
  uiSlot(
    "ui.button.danger.normal",
    "buttons",
    "GameDangerButton",
    "160x44",
    "css-live-control",
    { nineSlice: "required: 12/18/12/18" },
  ),
  uiSlot(
    "ui.button.icon.normal",
    "buttons",
    "GameIconButton",
    "44x44",
    "css-live-control",
    { nineSlice: "required: 10/12/10/12" },
  ),
  uiSlot(
    "ui.tab.normal",
    "tabs",
    "GameTab normal",
    "132x44",
    "css-live-control",
    { nineSlice: "required: 12/16/12/16" },
  ),
  uiSlot(
    "ui.tab.active",
    "tabs",
    "GameTab selected",
    "132x44",
    "css-live-control",
    { nineSlice: "required: 12/16/12/16" },
  ),
  uiSlot(
    "ui.badge.status",
    "badges/chips",
    "StatusChip",
    "88x24",
    "css-live-control",
    { nineSlice: "required: 10/12/10/12" },
  ),
  uiSlot(
    "ui.badge.resource",
    "badges/chips",
    "ResourceBadge",
    "96x58",
    "css-live-control",
    { nineSlice: "required: 12/14/12/14" },
  ),
  uiSlot(
    "ui.progress.standard",
    "progress bars",
    "GameProgress",
    "180x10",
    "css-live-control",
    { nineSlice: "required: 4/6/4/6" },
  ),
  ...["cash", "water", "feed", "diesel", "gasoline", "cattle"].map((name) =>
    uiSlot(
      `icon.resource.${name}`,
      "resource icons",
      `ResourceBadge ${name}`,
      "24x24",
      "lucide-dom-icon",
    ),
  ),
  ...["management", "build"].map((name) =>
    uiSlot(
      `icon.ui.${name}`,
      "launcher icons",
      `ManagementLauncher ${name}`,
      "24x24",
      "lucide-dom-icon",
    ),
  ),
  ...["move", "sell", "refill", "repair", "maintain", "buy"].map((name) =>
    uiSlot(
      `icon.action.${name}`,
      "action icons",
      `ContextActionButton ${name}`,
      "22x22",
      "lucide-dom-icon",
    ),
  ),
  ...["alert", "quality", "sound", "settings"].map((name) =>
    uiSlot(
      `icon.ui.${name}`,
      "system icons",
      `SystemControls ${name}`,
      "22x22",
      "lucide-dom-icon",
    ),
  ),
  uiSlot(
    "icon.ui.rotate-device",
    "responsive variants",
    "OrientationGate guidance",
    "64x64",
    "lucide-dom-icon",
    { shareAcrossBreakpoints: false, phoneSpecific: true },
  ),
  uiSlot(
    "ui.notification.success",
    "badges/chips",
    "NotificationFrame success",
    "360x56",
    "css-live-control",
    { nineSlice: "required: 14/18/14/18" },
  ),
  uiSlot(
    "ui.notification.warning",
    "badges/chips",
    "NotificationFrame warning",
    "360x56",
    "css-live-control",
    { nineSlice: "required: 14/18/14/18" },
  ),
  uiSlot(
    "ui.notification.info",
    "badges/chips",
    "NotificationFrame info",
    "360x56",
    "css-live-control",
    { nineSlice: "required: 14/18/14/18" },
  ),
];

const environmentSlots = [
  ["texture.ranch-dirt.base", "procedural-shared-material", "owned terrain"],
  [
    "texture.ranch-dirt.variant-01",
    "procedural-shared-material",
    "owned terrain variation",
  ],
  [
    "texture.ranch-dirt.variant-02",
    "procedural-shared-material",
    "owned terrain variation",
  ],
  ["texture.compacted-path", "procedural-instanced-geometry", "ranch paths"],
  [
    "texture.dry-grass-transition",
    "procedural-instanced-geometry",
    "terrain edge transition",
  ],
  [
    "texture.corral-worn-ground",
    "procedural-transparent-decal",
    "working ground",
  ],
  ["texture.trough-mud", "procedural-transparent-decal", "trough mud"],
  ["decal.tire-tracks", "procedural-instanced-decal", "vehicle tracks"],
  ["decal.hoof-marks", "procedural-instanced-decal", "cattle marks"],
  ["decal.dry-grass-small", "procedural-instanced-geometry", "dry grass"],
  ["parcel.owned.normal", "procedural-shared-material", "owned parcel"],
  [
    "parcel.purchasable.normal",
    "procedural-shared-material",
    "purchasable parcel",
  ],
  [
    "parcel.unavailable.normal",
    "procedural-shared-material",
    "unavailable parcel",
  ],
  ["parcel.hover", "procedural-outline", "parcel hover"],
  ["parcel.selected", "procedural-outline", "parcel selection"],
  ["build.footprint.valid", "procedural-outline", "valid build footprint"],
  ["build.footprint.invalid", "procedural-outline", "invalid build footprint"],
  ["shadow.worker", "procedural-contact-shadow", "worker grounding"],
  ["shadow.cattle", "procedural-contact-shadow", "cattle grounding"],
  ["shadow.vehicle", "procedural-contact-shadow", "vehicle grounding"],
  [
    "shadow.structure-small",
    "procedural-contact-shadow",
    "structure grounding",
  ],
];

const toRecords = (category, slots) =>
  slots.map((slot) => {
    const record = Array.isArray(slot)
      ? {
          assetId: slot[0],
          fallbackKind: slot[1],
          coverage: slot[2],
        }
      : slot;
    return {
      ...record,
      category,
      status: "runtime-ready",
      approvalStatus: "fallback-not-approved",
      source: "fallback",
      rendererOnly: category === "environment",
    };
  });

const manifest = {
  schemaVersion: 1,
  generatedBy: "scripts/assets/generate-v31-presentation-manifest.mjs",
  assets: [
    ...toRecords("ui", uiSlots),
    ...toRecords("environment", environmentSlots),
  ],
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(
  `Generated ${manifest.assets.length} V3.1 UI/environment fallback slots.`,
);
