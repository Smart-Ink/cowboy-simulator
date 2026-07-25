export type AssetKind =
  | "procedural-3d"
  | "generated-audio"
  | "generated-font"
  | "generated-svg"
  | "runtime-effect";

export interface AssetManifestEntry {
  kind: AssetKind;
  source: "original";
  runtimePath?: string;
  scale?: number;
  pivot?: "ground-center" | "hinge-left" | "screen-center";
  animations?: string[];
  lods?: number;
  collision?: "none" | "box" | "cylinder" | "thin";
}

const procedural = (
  extras: Partial<AssetManifestEntry> = {},
): AssetManifestEntry => ({
  kind: "procedural-3d",
  source: "original",
  scale: 1,
  pivot: "ground-center",
  collision: "box",
  ...extras,
});

const audio = (name: string): AssetManifestEntry => ({
  kind: "generated-audio",
  source: "original",
  runtimePath: `/assets/generated/audio/${name}.wav`,
  collision: "none",
});

const effect = (): AssetManifestEntry => ({
  kind: "runtime-effect",
  source: "original",
  collision: "none",
});

export const ASSET_MANIFEST = {
  "environment.ground.owned": procedural({ collision: "thin", lods: 2 }),
  "environment.ground.unowned": procedural({ collision: "thin", lods: 2 }),
  "environment.fence.wood": procedural({ collision: "thin", lods: 2 }),
  "environment.fence.metal": procedural({ collision: "thin", lods: 2 }),
  "environment.props.grass": procedural({ collision: "none", lods: 2 }),
  "environment.props.rocks": procedural({ collision: "none", lods: 2 }),
  "environment.props.tireMarks": procedural({ collision: "none" }),
  "environment.props.feedSacks": procedural(),
  "environment.props.bales": procedural({ collision: "cylinder" }),
  "environment.props.medicineCrate": procedural(),
  "environment.props.fuelContainers": procedural({ collision: "cylinder" }),
  "environment.props.repairKit": procedural(),
  "environment.sign.corral": procedural({ collision: "thin" }),
  "structures.warehouse": procedural({ lods: 2 }),
  "structures.waterTank": procedural({ collision: "cylinder", lods: 2 }),
  "structures.feeder": procedural(),
  "structures.trough": procedural(),
  "structures.gate": procedural({
    pivot: "hinge-left",
    collision: "thin",
    animations: ["gate.open", "gate.close", "gate.damaged"],
  }),
  "structures.chute": procedural(),
  "structures.cattleAlley": procedural(),
  "structures.corralExtension": procedural({ collision: "thin" }),
  "vehicles.tractor": procedural({
    lods: 2,
    animations: ["vehicle.idle", "vehicle.drive", "vehicle.wheel"],
  }),
  "vehicles.pickup": procedural({
    lods: 2,
    animations: ["vehicle.idle", "vehicle.drive", "vehicle.wheel"],
  }),
  "characters.foreman": procedural({
    animations: [
      "worker.idle",
      "worker.look",
      "worker.walk",
      "worker.carry",
      "worker.inspect",
      "worker.fill",
      "worker.repair",
      "worker.treat",
      "worker.chute",
      "worker.enterVehicle",
      "worker.drive",
      "worker.celebrate",
    ],
  }),
  "characters.ranchHand": procedural({
    animations: [
      "worker.idle",
      "worker.look",
      "worker.walk",
      "worker.carry",
      "worker.inspect",
      "worker.fill",
      "worker.repair",
      "worker.treat",
      "worker.chute",
      "worker.enterVehicle",
      "worker.drive",
      "worker.celebrate",
    ],
  }),
  "cattle.femaleCalf": procedural({ animations: ["cattle.shared"] }),
  "cattle.maleCalf": procedural({ animations: ["cattle.shared"] }),
  "cattle.heifer": procedural({ animations: ["cattle.shared"] }),
  "cattle.steer": procedural({ animations: ["cattle.shared"] }),
  "cattle.cow": procedural({
    animations: ["cattle.shared", "cattle.birth"],
  }),
  "cattle.bull": procedural({ animations: ["cattle.shared"] }),
  "ui.icons.atlas": {
    kind: "generated-svg",
    source: "original",
    runtimePath: "/assets/generated/frontier-icons.svg",
    pivot: "screen-center",
    collision: "none",
  },
  "ui.font.inWorld": {
    kind: "generated-font",
    source: "original",
    runtimePath: "/assets/generated/inter-latin-600-normal.woff",
    pivot: "screen-center",
    collision: "none",
  },
  "audio.sfx.click": audio("ui-click"),
  "audio.sfx.menu": audio("menu"),
  "audio.sfx.selection": audio("selection"),
  "audio.sfx.taskAssigned": audio("task-assigned"),
  "audio.sfx.taskCompleted": audio("task-completed"),
  "audio.sfx.purchase": audio("purchase"),
  "audio.sfx.sale": audio("sale"),
  "audio.sfx.warning": audio("warning"),
  "audio.sfx.construction": audio("construction"),
  "audio.sfx.gate": audio("gate"),
  "audio.sfx.water": audio("water"),
  "audio.sfx.feed": audio("feed"),
  "audio.sfx.vehicle": audio("vehicle"),
  "audio.ambient.ranch": audio("ranch-ambient"),
  "fx.selectionRing": effect(),
  "fx.pathPreview": effect(),
  "fx.destinationMarker": effect(),
  "fx.taskMarker": effect(),
  "fx.saleReadyMarker": effect(),
  "fx.alertMarker": effect(),
  "fx.dust": effect(),
  "fx.waterFill": effect(),
  "fx.feedFill": effect(),
  "fx.repairSparks": effect(),
  "fx.construction": effect(),
  "fx.completion": effect(),
  "fx.resourceDelta": effect(),
  "fx.buildGhost": effect(),
} as const satisfies Record<string, AssetManifestEntry>;

export type AssetKey = keyof typeof ASSET_MANIFEST;
export const REQUIRED_ASSET_KEYS = Object.freeze(
  Object.keys(ASSET_MANIFEST) as AssetKey[],
);

export function assetEntry(key: AssetKey): AssetManifestEntry {
  return ASSET_MANIFEST[key];
}
