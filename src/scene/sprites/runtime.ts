import type { AnimalStage, TaskType } from "@/src/domain/types";
import type { CattleVisualState, WorkerVisualState } from "@/src/scene/types";

export type SpriteDirection = "ne" | "se" | "sw" | "nw";

export interface SpriteAnchor {
  x: number;
  y: number;
}

export interface SpriteClip {
  name: string;
  frameCount: number;
  fps: number;
  loop: boolean;
}

export interface SpriteAtlasDescriptor {
  assetId: string;
  runtimePath: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  anchor: SpriteAnchor;
  worldSize: readonly [number, number];
  clips: Readonly<Record<string, SpriteClip>>;
  rowFor(clip: string, direction: SpriteDirection): number;
  columnFor(frame: number, direction: SpriteDirection): number;
  fallback: boolean;
}

const DIRECTIONS: readonly SpriteDirection[] = ["ne", "se", "sw", "nw"];

export function direction4(
  dx: number,
  dz: number,
  previous: SpriteDirection = "se",
  epsilon = 0.001,
): SpriteDirection {
  if (Math.hypot(dx, dz) <= epsilon) return previous;
  if (dx >= 0 && dz < 0) return "ne";
  if (dx >= 0 && dz >= 0) return "se";
  if (dx < 0 && dz >= 0) return "sw";
  return "nw";
}

export function rotateDirectionForCamera(
  direction: SpriteDirection,
  quarterTurns: 0 | 1 | 2 | 3,
): SpriteDirection {
  const index = DIRECTIONS.indexOf(direction);
  return DIRECTIONS[(index - quarterTurns + 4) % 4];
}

export function animationFrame(
  clip: SpriteClip,
  elapsedSeconds: number,
  options: {
    paused?: boolean;
    reducedMotion?: boolean;
    distanceThrottle?: number;
  } = {},
): number {
  if (clip.frameCount <= 1 || options.paused || options.reducedMotion) return 0;
  const throttle = Math.max(1, options.distanceThrottle ?? 1);
  const frame = Math.floor((elapsedSeconds * clip.fps) / throttle);
  if (clip.loop) return frame % clip.frameCount;
  return Math.min(clip.frameCount - 1, frame);
}

export function stableBottomCenterAnchor(
  anchor: SpriteAnchor = { x: 0.5, y: 1 },
): SpriteAnchor {
  return {
    x: Math.max(0, Math.min(1, anchor.x)),
    y: Math.max(0, Math.min(1, anchor.y)),
  };
}

export type CattleSpriteKind =
  "female-calf" | "male-calf" | "heifer" | "steer" | "cow" | "bull";

export function cattleSpriteKind(
  stage: AnimalStage,
  sex: "female" | "male",
): CattleSpriteKind {
  if (stage === "becerra") return "female-calf";
  if (stage === "becerro") return "male-calf";
  if (stage === "vaquilla") return "heifer";
  if (stage === "torete") return "steer";
  if (stage === "vaca") return "cow";
  if (stage === "toro") return "bull";
  return sex === "female" ? "cow" : "bull";
}

export function cattleClipForState(state: CattleVisualState): string {
  const clips: Record<CattleVisualState, string> = {
    idle: "idle",
    look: "idle",
    walk: "walk",
    eat: "eat",
    drink: "drink",
    rest: "rest",
    agitated: "stressed",
    chute: "chute-inspection-idle",
    birth: "stressed",
  };
  return clips[state];
}

const TASK_WORK_CLIP: Record<TaskType, string> = {
  feed_corral: "fill-feeder",
  fill_trough: "fill-trough",
  buy_feed: "carry",
  move_cattle: "operate-chute",
  inspect_animal: "inspect",
  vaccinate: "vaccinate-treat",
  medicate: "vaccinate-treat",
  attach_tag: "vaccinate-treat",
  pregnancy_check: "vaccinate-treat",
  repair_gate: "repair",
  maintain_tractor: "repair",
  sell_animal: "operate-chute",
};

export function workerClipForPresentation(
  state: WorkerVisualState,
  taskType: TaskType | null,
  energy = 100,
): string {
  if (energy < 25 && state === "idle") return "low-energy";
  if (state === "idle" || state === "waiting") return "idle";
  if (state === "planning") return "point-prioritize";
  if (state === "walkingToSource" || state === "walkingToTarget") return "walk";
  if (state === "collecting") return "carry";
  if (state === "driving") return "drive";
  if (state === "blocked") return "blocked";
  if (state === "completed") return "complete-task";
  return taskType ? TASK_WORK_CLIP[taskType] : "inspect";
}

export function vehicleClip(moving: boolean): string {
  return moving ? "drive" : "idle";
}

export function distanceAnimationThrottle(
  distance: number,
  quality: "high" | "medium" | "low",
): number {
  if (quality === "low") return distance > 20 ? 4 : distance > 10 ? 2 : 1;
  if (quality === "medium") return distance > 24 ? 3 : distance > 14 ? 2 : 1;
  return distance > 30 ? 2 : 1;
}

export function clipRows(
  clips: readonly string[],
): (clip: string, direction: SpriteDirection) => number {
  return (clip, direction) => {
    const clipIndex = Math.max(0, clips.indexOf(clip));
    const directionIndex = DIRECTIONS.indexOf(direction);
    return clipIndex * DIRECTIONS.length + directionIndex;
  };
}

export function directionColumns(
  frame: number,
  direction: SpriteDirection,
): number {
  return DIRECTIONS.indexOf(direction) * 4 + frame;
}
