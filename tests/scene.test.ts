import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import { exportSave, importSave } from "@/src/data/local-repository";
import { es } from "@/src/i18n/es";
import {
  advanceSimulation,
  assignTask,
  buildStructure,
  resetSimulation,
} from "@/src/simulation/engine";
import {
  acknowledgeAnimationCompletion,
  normalizedTaskProgress,
} from "@/src/scene/animation/presentation";
import {
  createSceneReadModel,
  resolveSceneSelection,
} from "@/src/scene/adapters/scene-read-model";
import { validateBuildPreview } from "@/src/scene/adapters/build-preview";
import { dispatchContextualAction } from "@/src/scene/adapters/contextual-actions";
import { logicalToWorld, worldToLogical } from "@/src/scene/navigation/grid";
import { qualityConfig } from "@/src/scene/quality";
import { useGameStore } from "@/src/state/game-store";

describe("V2 authoritative scene boundary", () => {
  it("maps authoritative entities without mutating the game state", () => {
    const state = createInitialGameState();
    const before = structuredClone(state);
    const scene = createSceneReadModel(state, {
      kind: "animal",
      id: "animal-cow-1",
    });
    expect(scene.animals).toHaveLength(12);
    expect(scene.selection).toEqual({
      kind: "animal",
      id: "animal-cow-1",
    });
    expect(state).toEqual(before);
  });

  it("keeps interpolation separate from simulation coordinates and ownership", () => {
    const state = createInitialGameState();
    const task = state.tasks.find(
      (candidate) => candidate.type === "feed_corral",
    )!;
    const worker = state.workers.find(
      (candidate) => candidate.id === "worker-ranch-hand",
    )!;
    const originalLocation = structuredClone(worker.location);
    const originalParcels = state.parcels.map((parcel) => ({
      id: parcel.id,
      owned: parcel.owned,
    }));
    const assigned = assignTask(state, task.id, worker.id, "simulation");
    const advanced = advanceSimulation(assigned, 30, "simulation").state;
    createSceneReadModel(advanced, null);
    expect(
      state.workers.find((candidate) => candidate.id === worker.id)?.location,
    ).toEqual(originalLocation);
    expect(
      state.parcels.map((parcel) => ({ id: parcel.id, owned: parcel.owned })),
    ).toEqual(originalParcels);
  });

  it("resolves world selections only to entities in the active data mode", () => {
    const state = createInitialGameState();
    expect(
      resolveSceneSelection(state, {
        kind: "structure",
        id: "structure-water-tank",
      }),
    ).toEqual({ kind: "structure", id: "structure-water-tank" });
    state.settings.activeDataMode = "real";
    expect(
      resolveSceneSelection(state, {
        kind: "structure",
        id: "structure-water-tank",
      }),
    ).toBeNull();
  });

  it("dispatches contextual actions through command-facing handlers", () => {
    const dispatcher = {
      addRefillTask: vi.fn(),
      switchGate: vi.fn(),
      buyParcel: vi.fn(),
      sell: vi.fn(),
      addMaintenanceTask: vi.fn(),
      focus: vi.fn(),
    };
    dispatchContextualAction(
      "toggleGate",
      { kind: "gate", id: "gate-south-west" },
      dispatcher,
    );
    expect(dispatcher.switchGate).toHaveBeenCalledWith("gate-south-west");
    expect(() =>
      dispatchContextualAction(
        "sell",
        { kind: "gate", id: "gate-south-west" },
        dispatcher,
      ),
    ).toThrow(/no es válida/i);
  });

  it("maps gate animation state from the authoritative gate record", () => {
    const state = createInitialGameState();
    const gate = state.gates.find(
      (candidate) => candidate.id === "gate-south-west",
    )!;
    gate.isOpen = false;
    expect(
      createSceneReadModel(state, null).gates.find(
        (candidate) => candidate.id === gate.id,
      )?.isOpen,
    ).toBe(false);
    gate.isOpen = true;
    expect(
      createSceneReadModel(state, null).gates.find(
        (candidate) => candidate.id === gate.id,
      )?.isOpen,
    ).toBe(true);
  });

  it("maps feeder and trough fill levels from actual occupancy", () => {
    const state = createInitialGameState();
    const scene = createSceneReadModel(state, null);
    const feeder = state.structures.find(
      (structure) => structure.id === "structure-feeder-north",
    )!;
    const trough = state.structures.find(
      (structure) => structure.id === "structure-trough-north",
    )!;
    expect(
      scene.structures.find((structure) => structure.id === feeder.id)
        ?.fillRatio,
    ).toBeCloseTo(feeder.occupancy / feeder.capacity);
    expect(
      scene.structures.find((structure) => structure.id === trough.id)
        ?.fillRatio,
    ).toBeCloseTo(trough.occupancy / trough.capacity);
  });

  it("derives worker visual state from authoritative task state", () => {
    const state = createInitialGameState();
    const task = state.tasks.find(
      (candidate) => candidate.type === "feed_corral",
    )!;
    const assigned = assignTask(
      state,
      task.id,
      "worker-ranch-hand",
      "simulation",
    );
    const advanced = advanceSimulation(assigned, 10, "simulation").state;
    const worker = createSceneReadModel(advanced, null).workers.find(
      (candidate) => candidate.id === "worker-ranch-hand",
    );
    expect(worker?.taskId).toBe(task.id);
    expect(worker?.visualState).toBe("walkingToSource");
    expect(worker?.taskProgress).toBeGreaterThan(0);
  });

  it("does not complete a task when a presentation animation finishes", () => {
    const state = createInitialGameState();
    const task = state.tasks[0];
    const before = structuredClone(task);
    expect(acknowledgeAnimationCompletion()).toEqual({
      domainMutation: false,
      completedTaskId: null,
    });
    expect(task).toEqual(before);
  });

  it("cannot use animation completion to bypass blocked task validation", () => {
    const state = createInitialGameState();
    const task = state.tasks[0];
    task.status = "blocked";
    task.failureReason = "Inventario insuficiente.";
    acknowledgeAnimationCompletion();
    expect(task.status).toBe("blocked");
    expect(task.failureReason).toBe("Inventario insuficiente.");
  });

  it("resets renderer-local selection while preserving real records", () => {
    const state = createInitialGameState();
    const realAnimal = {
      ...structuredClone(state.animals[0]),
      id: "real-animal-v2",
      dataMode: "real" as const,
      ranchId: state.ranch.id,
    };
    state.animals.push(realAnimal);
    const reset = resetSimulation(state);
    expect(reset.animals).toContainEqual(realAnimal);
    useGameStore.setState({
      game: state,
      selection: { kind: "animal", id: state.animals[0].id },
    });
    useGameStore.getState().setDataMode("real");
    expect(useGameStore.getState().selection).toBeNull();
  });

  it("keeps build preview local and final placement authoritative", () => {
    const state = createInitialGameState();
    expect(validateBuildPreview(state, "simulation", "feeder", 1, 2)).toEqual({
      valid: true,
      reason: "Ubicación válida para construir.",
    });
    const built = buildStructure(state, "feeder", 1, 2, "simulation");
    expect(
      built.structures.some(
        (structure) => structure.x === 1 && structure.y === 2,
      ),
    ).toBe(true);
    expect(() => buildStructure(built, "trough", 1, 2, "simulation")).toThrow(
      /ocupada/i,
    );
  });

  it("keeps roster and world selection IDs consistent", () => {
    const state = createInitialGameState();
    const selection = { kind: "animal" as const, id: state.animals[3].id };
    const scene = createSceneReadModel(state, selection);
    expect(scene.selection).toEqual(selection);
    expect(scene.animals.find((animal) => animal.selected)?.id).toBe(
      selection.id,
    );
  });

  it("keeps camera rotation independent from logical grid coordinates", () => {
    const logical = { x: 7, y: 2 };
    const world = logicalToWorld(logical);
    expect(worldToLogical(world)).toEqual(logical);
    const scene = createSceneReadModel(createInitialGameState(), null);
    const parcel = scene.parcels.find(
      (candidate) =>
        candidate.logical.x === logical.x && candidate.logical.y === logical.y,
    );
    expect(parcel?.position).toEqual(logicalToWorld(logical, -0.08));
  });

  it("rebuilds the scene correctly after save import", () => {
    const state = createInitialGameState();
    const imported = importSave(exportSave(state));
    const scene = createSceneReadModel(imported, null);
    expect(scene.animals.map((animal) => animal.id).sort()).toEqual(
      state.animals.map((animal) => animal.id).sort(),
    );
    expect(scene.structures.map((structure) => structure.id).sort()).toEqual(
      state.structures.map((structure) => structure.id).sort(),
    );
  });

  it("leaves persisted simulation state intact after renderer mapping errors", () => {
    const state = createInitialGameState();
    const serialized = exportSave(state);
    expect(() =>
      createSceneReadModel(state, {
        kind: "animal",
        id: "missing-render-entity",
      }),
    ).not.toThrow();
    expect(exportSave(state)).toBe(serialized);
  });

  it("keeps all V1 navigation and management destinations reachable", () => {
    expect(Object.keys(es.nav).sort()).toEqual(
      [
        "cattle",
        "equipment",
        "finances",
        "ranch",
        "resources",
        "scenarios",
        "settings",
        "tasks",
        "workers",
      ].sort(),
    );
  });

  it("keeps quality tiers presentation-only", () => {
    const state = createInitialGameState();
    const before = structuredClone(state);
    expect(
      qualityConfig("auto", {
        width: 390,
        deviceMemory: 4,
        hardwareConcurrency: 4,
      }).resolved,
    ).toBe("low");
    expect(qualityConfig("high", { width: 390 }).resolved).toBe("high");
    expect(state).toEqual(before);
  });

  it("normalizes task progress without changing the task", () => {
    const state = createInitialGameState();
    const task = state.tasks[0];
    task.progressMinutes = task.durationMinutes / 2;
    const before = structuredClone(task);
    expect(normalizedTaskProgress(task)).toBe(0.5);
    expect(task).toEqual(before);
  });
});
