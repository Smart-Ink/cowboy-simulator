import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import { exportSave, importSave } from "@/src/data/local-repository";
import {
  V3_CATTLE_ATLASES,
  V3_VEHICLE_ATLASES,
  V3_WORKER_ATLASES,
  resolveFallbackAtlas,
} from "@/src/assets/fallbacks/v3-fallbacks";
import { createSceneReadModel } from "@/src/scene/adapters/scene-read-model";
import {
  acknowledgeAnimationCompletion,
  workerVisualState,
} from "@/src/scene/animation/presentation";
import {
  animationFrame,
  cattleClipForState,
  cattleSpriteKind,
  direction4,
  rotateDirectionForCamera,
  stableBottomCenterAnchor,
  workerClipForPresentation,
} from "@/src/scene/sprites/runtime";
import {
  fillVisualBand,
  gateVisualVariant,
} from "@/src/scene/sprites/variants";
import {
  parcelMaterialColor,
  parcelMaterialState,
  V31_ENVIRONMENT_ASSET_IDS,
  V31_ENVIRONMENT_FALLBACKS,
} from "@/src/scene/environment/materials";
import { assignTask, buildStructure } from "@/src/simulation/engine";
import { useGameStore } from "@/src/state/game-store";

describe("V3 sprite runtime", () => {
  it("selects four directions from movement vectors", () => {
    expect(direction4(1, -1)).toBe("ne");
    expect(direction4(1, 1)).toBe("se");
    expect(direction4(-1, 1)).toBe("sw");
    expect(direction4(-1, -1)).toBe("nw");
  });

  it("preserves the previous direction while stationary", () => {
    expect(direction4(0, 0, "nw")).toBe("nw");
    expect(direction4(0.0001, 0.0001, "sw", 0.01)).toBe("sw");
  });

  it("keeps semantic facing correct across supported camera quarter turns", () => {
    expect(rotateDirectionForCamera("se", 0)).toBe("se");
    expect(rotateDirectionForCamera("se", 1)).toBe("ne");
    expect(rotateDirectionForCamera("se", 2)).toBe("nw");
    expect(rotateDirectionForCamera("se", 3)).toBe("sw");
  });

  it("advances looping and one-shot clips from elapsed time", () => {
    const looping = { name: "walk", frameCount: 4, fps: 8, loop: true };
    const oneShot = { name: "complete", frameCount: 4, fps: 8, loop: false };
    expect(animationFrame(looping, 0.26)).toBe(2);
    expect(animationFrame(looping, 0.76)).toBe(2);
    expect(animationFrame(oneShot, 9)).toBe(3);
    expect(animationFrame(looping, 9, { paused: true })).toBe(0);
    expect(animationFrame(looping, 9, { reducedMotion: true })).toBe(0);
  });

  it("uses stable bottom-center anchors for every world atlas", () => {
    const atlases = [
      ...Object.values(V3_WORKER_ATLASES),
      ...Object.values(V3_CATTLE_ATLASES),
      ...Object.values(V3_VEHICLE_ATLASES),
    ];
    expect(stableBottomCenterAnchor({ x: 0.5, y: 1 })).toEqual({
      x: 0.5,
      y: 1,
    });
    expect(atlases.every((atlas) => atlas.anchor.x === 0.5)).toBe(true);
    expect(atlases.every((atlas) => atlas.anchor.y === 1)).toBe(true);
  });

  it("maps authoritative sex and life stage to cattle sprite families", () => {
    expect(cattleSpriteKind("becerra", "female")).toBe("female-calf");
    expect(cattleSpriteKind("becerro", "male")).toBe("male-calf");
    expect(cattleSpriteKind("vaquilla", "female")).toBe("heifer");
    expect(cattleSpriteKind("torete", "male")).toBe("steer");
    expect(cattleSpriteKind("vaca", "female")).toBe("cow");
    expect(cattleSpriteKind("toro", "male")).toBe("bull");
  });

  it("maps every cattle presentation state to a named clip", () => {
    expect(cattleClipForState("walk")).toBe("walk");
    expect(cattleClipForState("eat")).toBe("eat");
    expect(cattleClipForState("drink")).toBe("drink");
    expect(cattleClipForState("agitated")).toBe("stressed");
    expect(cattleClipForState("chute")).toBe("chute-inspection-idle");
  });

  it("maps worker task phases and task types to presentation clips", () => {
    expect(workerClipForPresentation("walkingToSource", "feed_corral")).toBe(
      "walk",
    );
    expect(workerClipForPresentation("collecting", "feed_corral")).toBe(
      "carry",
    );
    expect(workerClipForPresentation("working", "feed_corral")).toBe(
      "fill-feeder",
    );
    expect(workerClipForPresentation("working", "fill_trough")).toBe(
      "fill-trough",
    );
    expect(workerClipForPresentation("working", "repair_gate")).toBe("repair");
    expect(workerClipForPresentation("working", "vaccinate")).toBe(
      "vaccinate-treat",
    );
    expect(workerClipForPresentation("working", "pregnancy_check")).toBe(
      "vaccinate-treat",
    );
    expect(workerClipForPresentation("working", "move_cattle")).toBe(
      "operate-chute",
    );
    expect(workerClipForPresentation("completed", "sell_animal")).toBe(
      "complete-task",
    );
    expect(workerClipForPresentation("idle", null, 20)).toBe("low-energy");
  });

  it("derives the worker phase from authoritative task progress", () => {
    const state = createInitialGameState();
    const task = state.tasks.find(
      (candidate) => candidate.type === "feed_corral",
    )!;
    expect(workerVisualState(task)).toBe("waiting");
    const assigned = assignTask(
      state,
      task.id,
      "worker-ranch-hand",
      "simulation",
    );
    const assignedTask = assigned.tasks.find(
      (candidate) => candidate.id === task.id,
    )!;
    expect(["planning", "walkingToSource"]).toContain(
      workerVisualState(assignedTask),
    );
  });

  it("never lets animation completion mutate or complete a task", () => {
    const state = createInitialGameState();
    const before = structuredClone(state.tasks[0]);
    expect(acknowledgeAnimationCompletion()).toEqual({
      domainMutation: false,
      completedTaskId: null,
    });
    expect(state.tasks[0]).toEqual(before);
  });
});

describe("V3 authoritative visual variants", () => {
  it("maps resource visuals from authoritative inventory ratios", () => {
    const state = createInitialGameState();
    const scene = createSceneReadModel(state, null);
    const feeder = scene.structures.find(
      (structure) => structure.id === "structure-feeder-north",
    )!;
    const authoritative = state.structures.find(
      (structure) => structure.id === feeder.id,
    )!;
    expect(feeder.fillRatio).toBeCloseTo(
      authoritative.occupancy / authoritative.capacity,
    );
    expect(fillVisualBand(0)).toBe("empty");
    expect(fillVisualBand(0.2)).toBe("low");
    expect(fillVisualBand(0.7)).toBe("high");
    expect(fillVisualBand(1)).toBe("full");
  });

  it("maps gate facade variants from authoritative open and condition state", () => {
    expect(gateVisualVariant({ isOpen: true, condition: 30 })).toBe("damaged");
    expect(gateVisualVariant({ isOpen: true, condition: 80 })).toBe("open");
    expect(gateVisualVariant({ isOpen: false, condition: 80 })).toBe("closed");
    expect(gateVisualVariant({ isOpen: false, condition: 100 })).toBe(
      "repaired",
    );
  });

  it("keeps roster and world selection synchronized without mutation", () => {
    const state = createInitialGameState();
    const before = structuredClone(state);
    const selection = { kind: "animal" as const, id: state.animals[2].id };
    const scene = createSceneReadModel(state, selection);
    expect(scene.selection).toEqual(selection);
    expect(scene.animals.find((animal) => animal.selected)?.id).toBe(
      selection.id,
    );
    expect(state).toEqual(before);
  });

  it("rebuilds sprite-facing scene data after an imported save", () => {
    const state = createInitialGameState();
    const imported = importSave(exportSave(state));
    const scene = createSceneReadModel(imported, null);
    expect(scene.animals).toHaveLength(
      state.animals.filter((animal) => animal.status === "active").length,
    );
    expect(
      scene.animals.every(
        (animal) =>
          V3_CATTLE_ATLASES[cattleSpriteKind(animal.stage, animal.sex)],
      ),
    ).toBe(true);
  });

  it("keeps construction authoritative while the ghost remains local", () => {
    const state = createInitialGameState();
    const built = buildStructure(state, "feeder", 1, 2, "simulation");
    expect(
      built.structures.some(
        (structure) => structure.x === 1 && structure.y === 2,
      ),
    ).toBe(true);
    expect(state.structures).not.toBe(built.structures);
  });

  it("resolves declared missing art to explicit fallbacks", () => {
    const atlas = resolveFallbackAtlas("worker.capataz.fallback-atlas");
    expect(atlas?.fallback).toBe(true);
    expect(atlas?.runtimePath).toContain("/assets/v3/runtime/");
    expect(resolveFallbackAtlas("missing.unregistered")).toBeNull();
  });

  it("keeps terrain materials presentation-only and color-stable", () => {
    const scene = createSceneReadModel(createInitialGameState(), null);
    const before = structuredClone(scene.parcels);
    const states = scene.parcels.map(parcelMaterialState);
    const colors = states.map(parcelMaterialColor);
    expect(states).toContain("purchasable");
    expect(states).toContain("unavailable");
    expect(colors.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
    expect(scene.parcels).toEqual(before);
    expect(V31_ENVIRONMENT_ASSET_IDS).toHaveLength(21);
    expect(
      Object.values(V31_ENVIRONMENT_FALLBACKS).every(
        (fallback) => fallback.rendererOnly && fallback.source === "fallback",
      ),
    ).toBe(true);
  });

  it("validates the V3.2 targeted presentation fallback manifest", () => {
    const manifestPath = resolve(
      process.cwd(),
      "public/assets/v3/runtime/v31-presentation-manifest.json",
    );
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      assets: Array<{
        assetId: string;
        category: string;
        source: string;
        status: string;
        approvalStatus: string;
        rendererOnly: boolean;
      }>;
    };
    expect(manifest.assets).toHaveLength(79);
    expect(new Set(manifest.assets.map((asset) => asset.assetId)).size).toBe(
      79,
    );
    expect(
      manifest.assets.every(
        (asset) =>
          asset.source === "fallback" &&
          asset.status === "runtime-ready" &&
          asset.approvalStatus === "fallback-not-approved",
      ),
    ).toBe(true);
    expect(
      manifest.assets
        .filter((asset) => asset.category === "environment")
        .every((asset) => asset.rendererOnly),
    ).toBe(true);
    expect(
      manifest.assets.filter((asset) => asset.category === "ui"),
    ).toHaveLength(58);
    expect(
      manifest.assets.filter((asset) => asset.category === "environment"),
    ).toHaveLength(21);
  });

  it("integrates only approved runtime-ready user art and preserves its sources", () => {
    const indexPath = resolve(
      process.cwd(),
      "public/assets/v3/user/V3_RUNTIME_INDEX.json",
    );
    const index = JSON.parse(readFileSync(indexPath, "utf8")) as {
      assets: Array<{
        assetId: string;
        runtimePath: string;
        sourcePath: string;
        status: string;
        approvalStatus: string;
        kind: string;
        anchor: { x: number; y: number };
        coverage: string;
      }>;
    };
    expect(index.assets).toHaveLength(10);
    expect(new Set(index.assets.map((asset) => asset.assetId)).size).toBe(10);
    for (const asset of index.assets) {
      expect(asset.status).toBe("runtime-ready");
      expect(asset.approvalStatus).toBe("approved");
      expect(asset.runtimePath).toMatch(/^\/assets\/v3\/user\//);
      expect(
        existsSync(
          resolve(
            process.cwd(),
            "public",
            asset.runtimePath.replace(/^\//, ""),
          ),
        ),
      ).toBe(true);
      expect(existsSync(resolve(process.cwd(), asset.sourcePath))).toBe(true);
      if (asset.kind === "neutral-sprite") {
        expect(asset.anchor).toEqual({ x: 0.5, y: 1 });
        expect(asset.coverage).toBe("neutral-idle");
      }
    }
  });

  it("clears transient V3 selection on reset and mode changes", () => {
    const state = createInitialGameState();
    useGameStore.setState({
      game: state,
      hydrated: true,
      selection: { kind: "animal", id: "animal-cow-1" },
      route: "cattle",
      buildUi: { active: true, type: "feeder", rotation: 2 },
    });
    useGameStore.getState().reset();
    expect(useGameStore.getState().selection).toBeNull();
    expect(useGameStore.getState().route).toBe("ranch");
    expect(useGameStore.getState().buildUi.active).toBe(false);
    useGameStore.getState().select({
      kind: "animal",
      id: "animal-cow-1",
    });
    useGameStore.getState().setDataMode("real");
    expect(useGameStore.getState().selection).toBeNull();
  });
});
