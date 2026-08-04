import type {
  SpriteAtlasDescriptor,
  SpriteClip,
} from "@/src/scene/sprites/runtime";
import { directionColumns } from "@/src/scene/sprites/runtime";

export const WORKER_CLIPS = [
  "idle",
  "walk",
  "inspect",
  "point-prioritize",
  "carry",
  "fill-feeder",
  "fill-trough",
  "repair",
  "vaccinate-treat",
  "operate-chute",
  "enter-vehicle",
  "drive",
  "complete-task",
  "blocked",
  "low-energy",
] as const;

export const CATTLE_CLIPS = [
  "idle",
  "walk",
  "eat",
  "drink",
  "rest",
  "stressed",
  "chute-inspection-idle",
] as const;

export const VEHICLE_CLIPS = ["idle", "drive"] as const;

function clips(
  names: readonly string[],
  fps: number,
): Record<string, SpriteClip> {
  return Object.fromEntries(
    names.map((name) => [
      name,
      {
        name,
        frameCount: 4,
        fps:
          name === "idle" || name === "rest" || name === "low-energy"
            ? Math.max(2, fps - 3)
            : fps,
        loop: !["complete-task", "enter-vehicle"].includes(name),
      },
    ]),
  );
}

function atlas(
  assetId: string,
  file: string,
  clipNames: readonly string[],
  worldSize: readonly [number, number],
  fps: number,
): SpriteAtlasDescriptor {
  return {
    assetId,
    runtimePath: `/assets/v3/runtime/sprites/${file}`,
    frameWidth: 256,
    frameHeight: 256,
    columns: 16,
    rows: clipNames.length,
    anchor: { x: 0.5, y: 1 },
    worldSize,
    clips: clips(clipNames, fps),
    rowFor: (clip) => Math.max(0, clipNames.indexOf(clip)),
    columnFor: directionColumns,
    fallback: true,
  };
}

export const V3_WORKER_ATLASES = {
  foreman: atlas(
    "worker.capataz.fallback-atlas",
    "worker-capataz-atlas.svg",
    WORKER_CLIPS,
    [1.65, 2.55],
    7,
  ),
  ranch_hand: atlas(
    "worker.mano-derecha.fallback-atlas",
    "worker-mano-derecha-atlas.svg",
    WORKER_CLIPS,
    [1.6, 2.45],
    7,
  ),
} as const;

export const V3_CATTLE_ATLASES = {
  "female-calf": atlas(
    "cattle.female-calf.fallback-atlas",
    "cattle-female-calf-atlas.svg",
    CATTLE_CLIPS,
    [1.7, 1.45],
    6,
  ),
  "male-calf": atlas(
    "cattle.male-calf.fallback-atlas",
    "cattle-male-calf-atlas.svg",
    CATTLE_CLIPS,
    [1.78, 1.5],
    6,
  ),
  heifer: atlas(
    "cattle.heifer.fallback-atlas",
    "cattle-heifer-atlas.svg",
    CATTLE_CLIPS,
    [2.05, 1.65],
    6,
  ),
  steer: atlas(
    "cattle.steer.fallback-atlas",
    "cattle-steer-atlas.svg",
    CATTLE_CLIPS,
    [2.16, 1.72],
    6,
  ),
  cow: atlas(
    "cattle.cow.fallback-atlas",
    "cattle-cow-atlas.svg",
    CATTLE_CLIPS,
    [2.3, 1.82],
    6,
  ),
  bull: atlas(
    "cattle.bull.fallback-atlas",
    "cattle-bull-atlas.svg",
    CATTLE_CLIPS,
    [2.5, 1.95],
    6,
  ),
} as const;

export const V3_VEHICLE_ATLASES = {
  tractor: atlas(
    "vehicle.tractor.fallback-atlas",
    "vehicle-tractor-atlas.svg",
    VEHICLE_CLIPS,
    [2.7, 2.3],
    8,
  ),
  pickup: atlas(
    "vehicle.pickup.fallback-atlas",
    "vehicle-pickup-atlas.svg",
    VEHICLE_CLIPS,
    [2.85, 2.15],
    8,
  ),
} as const;

export const V3_FACADE_PATHS = {
  cattle_alley: "/assets/v3/runtime/structures/cattle-alley.svg",
  squeeze_chute: "/assets/v3/runtime/structures/squeeze-chute.svg",
  feed_warehouse: "/assets/v3/runtime/structures/feed-warehouse.svg",
  water_tank: "/assets/v3/runtime/structures/water-tank.svg",
  feeder: "/assets/v3/runtime/structures/feeder.svg",
  trough: "/assets/v3/runtime/structures/trough.svg",
  corral_extension: "/assets/v3/runtime/structures/corral-extension.svg",
  "gate-open": "/assets/v3/runtime/structures/gate-open.svg",
  "gate-closed": "/assets/v3/runtime/structures/gate-closed.svg",
  "gate-damaged": "/assets/v3/runtime/structures/gate-damaged.svg",
  "gate-repaired": "/assets/v3/runtime/structures/gate-repaired.svg",
} as const;

export const V3_UI_FALLBACKS = {
  crest: "/assets/v3/runtime/ui/ranch-crest.svg",
  frame: "/assets/v3/runtime/ui/window-frame.svg",
} as const;

export function resolveFallbackAtlas(
  assetId: string,
): SpriteAtlasDescriptor | null {
  const all = [
    ...Object.values(V3_WORKER_ATLASES),
    ...Object.values(V3_CATTLE_ATLASES),
    ...Object.values(V3_VEHICLE_ATLASES),
  ];
  return all.find((entry) => entry.assetId === assetId) ?? null;
}
