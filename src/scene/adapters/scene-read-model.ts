import type { DataMode, GameState, Selection, Task } from "@/src/domain/types";
import { isSaleReady } from "@/src/simulation/engine";
import {
  equipmentPresentationPosition,
  normalizedTaskProgress,
  workerPresentationPosition,
  workerVisualState,
} from "@/src/scene/animation/presentation";
import {
  interpolateWorldPath,
  logicalToWorld,
  stableUnit,
} from "@/src/scene/navigation/grid";
import type {
  CattleVisualState,
  SceneReadModel,
  WorldPoint,
} from "@/src/scene/types";

function selected(
  selection: Selection | null,
  kind: Selection["kind"],
  id: string,
) {
  return selection?.kind === kind && selection.id === id;
}

function corralHome(
  state: GameState,
  corralId: string | null,
  animalId: string,
): WorldPoint {
  const corral = state.corrals.find((candidate) => candidate.id === corralId);
  if (!corral || corral.cells.length === 0)
    return logicalToWorld({ x: 4, y: 4 });
  const center = corral.cells.reduce(
    (sum, cell) => ({ x: sum.x + cell.x, y: sum.y + cell.y }),
    { x: 0, y: 0 },
  );
  const x = center.x / corral.cells.length;
  const y = center.y / corral.cells.length;
  const angle = stableUnit(animalId, 17) * Math.PI * 2;
  const radius = 0.22 + stableUnit(animalId, 29) * 0.42;
  const world = logicalToWorld({ x, y }, 0.04);
  return {
    x: world.x + Math.cos(angle) * radius,
    y: world.y,
    z: world.z + Math.sin(angle) * radius,
  };
}

function activeTaskForAnimal(state: GameState, mode: DataMode, id: string) {
  return state.tasks.find(
    (task) =>
      task.dataMode === mode &&
      (task.animalIds.includes(id) ||
        (task.relatedEntityKind === "animal" && task.relatedEntityId === id)) &&
      ["assigned", "in_progress"].includes(task.status),
  );
}

function cattleVisualState(
  task: Task | undefined,
  hunger: number,
  thirst: number,
  stress: number,
  pregnancyProgressDays: number | null,
  timeHour: number,
): CattleVisualState {
  if (task?.type === "move_cattle") return "walk";
  if (
    task &&
    [
      "inspect_animal",
      "vaccinate",
      "medicate",
      "attach_tag",
      "pregnancy_check",
    ].includes(task.type)
  )
    return "chute";
  if (pregnancyProgressDays !== null && pregnancyProgressDays >= 282)
    return "birth";
  if (stress >= 65) return "agitated";
  if (thirst >= 60) return "drink";
  if (hunger >= 60) return "eat";
  if (timeHour >= 21 || timeHour < 6) return "rest";
  return "idle";
}

export function resolveSceneSelection(
  state: GameState,
  selection: Selection | null,
): Selection | null {
  if (!selection) return null;
  const mode = state.settings.activeDataMode;
  const collections = {
    animal: state.animals,
    worker: state.workers,
    equipment: state.equipment,
    structure: state.structures,
    corral: state.corrals,
    gate: state.gates,
    parcel: state.parcels,
    resource: state.resources,
  } as const;
  const record = collections[selection.kind].find(
    (candidate) => candidate.id === selection.id && candidate.dataMode === mode,
  );
  return record ? selection : null;
}

export function createSceneReadModel(
  state: GameState,
  selection: Selection | null,
): SceneReadModel {
  const mode = state.settings.activeDataMode;
  const activeSelection = resolveSceneSelection(state, selection);
  const timeHour = Number(state.clock.currentTime.slice(11, 13));
  const owned = state.parcels.filter(
    (parcel) => parcel.dataMode === mode && parcel.owned,
  );
  const parcels = state.parcels
    .filter((parcel) => parcel.dataMode === mode)
    .map((parcel) => {
      const purchasable =
        !parcel.owned &&
        owned.some(
          (candidate) =>
            Math.abs(candidate.x - parcel.x) +
              Math.abs(candidate.y - parcel.y) ===
            1,
        );
      return {
        id: parcel.id,
        dataMode: parcel.dataMode,
        logical: { x: parcel.x, y: parcel.y },
        position: logicalToWorld(parcel, -0.08),
        owned: parcel.owned,
        purchasable,
        price: parcel.price,
        selected: selected(activeSelection, "parcel", parcel.id),
      };
    });
  const structures = state.structures
    .filter((structure) => structure.dataMode === mode)
    .map((structure) => ({
      id: structure.id,
      dataMode: structure.dataMode,
      type: structure.type,
      name: structure.name,
      position: logicalToWorld(structure, 0),
      logical: { x: structure.x, y: structure.y },
      fillRatio:
        structure.capacity > 0
          ? Math.max(0, Math.min(1, structure.occupancy / structure.capacity))
          : 0,
      condition: structure.condition,
      maintenanceState: structure.maintenanceState,
      selected: selected(activeSelection, "structure", structure.id),
    }));
  const gates = state.gates
    .filter((gate) => gate.dataMode === mode)
    .map((gate) => ({
      id: gate.id,
      dataMode: gate.dataMode,
      name: gate.name,
      position: logicalToWorld(gate, 0),
      logical: { x: gate.x, y: gate.y },
      isOpen: gate.isOpen,
      condition: gate.condition,
      selected: selected(activeSelection, "gate", gate.id),
    }));
  const animals = state.animals
    .filter((animal) => animal.dataMode === mode && animal.status === "active")
    .map((animal) => {
      const animalTask = activeTaskForAnimal(state, mode, animal.id);
      const movement =
        animalTask?.type === "move_cattle" ? animalTask : undefined;
      const homePosition = corralHome(state, animal.corralId, animal.id);
      const position =
        movement && movement.route.length > 1
          ? interpolateWorldPath(
              movement.route,
              normalizedTaskProgress(movement),
              0.04,
            )
          : homePosition;
      return {
        id: animal.id,
        dataMode: animal.dataMode,
        name: animal.name ?? animal.earTag,
        stage: animal.stage,
        sex: animal.sex,
        position,
        homePosition,
        visualState: cattleVisualState(
          movement,
          animal.hunger,
          animal.thirst,
          animal.stress,
          animal.pregnancyProgressDays,
          timeHour,
        ),
        health: animal.health,
        hunger: animal.hunger,
        thirst: animal.thirst,
        stress: animal.stress,
        saleReady: isSaleReady(animal),
        selected: selected(activeSelection, "animal", animal.id),
      };
    });
  const workers = state.workers
    .filter((worker) => worker.dataMode === mode)
    .map((worker) => {
      const task =
        state.tasks.find(
          (candidate) =>
            candidate.id === worker.currentTaskId &&
            candidate.dataMode === mode,
        ) ??
        state.tasks.find(
          (candidate) =>
            candidate.assignedWorkerId === worker.id &&
            candidate.dataMode === mode &&
            ["assigned", "in_progress", "blocked"].includes(candidate.status),
        ) ??
        null;
      return {
        id: worker.id,
        dataMode: worker.dataMode,
        name: worker.name,
        role: worker.role,
        position: workerPresentationPosition(state, worker, task),
        homePosition: logicalToWorld(worker.location, 0.08),
        visualState: workerVisualState(task),
        taskId: task?.id ?? null,
        taskType: task?.type ?? null,
        taskStatus: task?.status ?? null,
        taskProgress: task ? normalizedTaskProgress(task) : 0,
        energy: worker.energy,
        available: worker.available,
        selected: selected(activeSelection, "worker", worker.id),
      };
    });
  const equipment = state.equipment
    .filter((item) => item.dataMode === mode)
    .map((item) => {
      const task =
        state.tasks.find(
          (candidate) =>
            candidate.id === item.currentTaskId && candidate.dataMode === mode,
        ) ??
        state.tasks.find(
          (candidate) =>
            candidate.requiredEquipmentId === item.id &&
            candidate.dataMode === mode &&
            ["assigned", "in_progress"].includes(candidate.status),
        ) ??
        null;
      return {
        id: item.id,
        dataMode: item.dataMode,
        name: item.name,
        kind: item.kind,
        position: equipmentPresentationPosition(state, item.location, task),
        homePosition: logicalToWorld(item.location, 0.12),
        taskId: task?.id ?? null,
        moving: task?.status === "in_progress",
        taskProgress: task ? normalizedTaskProgress(task) : 0,
        fuelLevel: item.fuelLevel,
        condition: item.condition,
        selected: selected(activeSelection, "equipment", item.id),
      };
    });
  const paths = state.tasks
    .filter(
      (task) =>
        task.dataMode === mode &&
        task.route.length > 1 &&
        ["assigned", "in_progress"].includes(task.status),
    )
    .map((task) => ({
      id: task.id,
      points: task.route.map((point) => logicalToWorld(point, 0.06)),
      progress: normalizedTaskProgress(task),
      status: task.status,
    }));
  const fenceEdges = new Map<
    string,
    {
      count: number;
      x: number;
      y: number;
      side: "horizontal" | "vertical";
    }
  >();
  const addFenceEdge = (
    key: string,
    x: number,
    y: number,
    side: "horizontal" | "vertical",
  ) => {
    const existing = fenceEdges.get(key);
    if (existing) existing.count += 1;
    else fenceEdges.set(key, { count: 1, x, y, side });
  };
  const modeCorrals = state.corrals.filter(
    (corral) => corral.dataMode === mode,
  );
  for (const corral of modeCorrals) {
    for (const cell of corral.cells) {
      addFenceEdge(`h:${cell.x}:${cell.y}`, cell.x, cell.y - 0.5, "horizontal");
      addFenceEdge(
        `h:${cell.x}:${cell.y + 1}`,
        cell.x,
        cell.y + 0.5,
        "horizontal",
      );
      addFenceEdge(`v:${cell.x}:${cell.y}`, cell.x - 0.5, cell.y, "vertical");
      addFenceEdge(
        `v:${cell.x + 1}:${cell.y}`,
        cell.x + 0.5,
        cell.y,
        "vertical",
      );
    }
  }
  const fences = [...fenceEdges.entries()]
    .filter(([, edge]) => edge.count === 1)
    .map(([id, edge]) => ({
      id,
      position: logicalToWorld({ x: edge.x, y: edge.y }, 0.02),
      rotationY: edge.side === "vertical" ? Math.PI / 2 : 0,
      material:
        edge.side === "vertical" ? ("metal" as const) : ("wood" as const),
    }));
  const corralSigns = modeCorrals.map((corral) => {
    const cell = corral.cells[0] ?? { x: 4, y: 4 };
    return {
      id: `sign-${corral.id}`,
      name: corral.name,
      position: logicalToWorld({ x: cell.x - 0.42, y: cell.y - 0.46 }, 0.02),
    };
  });
  return {
    mode,
    timeHour,
    parcels,
    structures,
    gates,
    animals,
    workers,
    equipment,
    paths,
    fences,
    corralSigns,
    selection: activeSelection,
    activeAnimatedEntities:
      animals.length +
      workers.filter((worker) => worker.visualState !== "idle").length +
      equipment.filter((item) => item.moving).length,
  };
}
