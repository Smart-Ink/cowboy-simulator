import type { GameState, Task, Worker } from "@/src/domain/types";
import {
  interpolateWorldPath,
  logicalToWorld,
} from "@/src/scene/navigation/grid";
import type { WorldPoint, WorkerVisualState } from "@/src/scene/types";

function targetLogical(state: GameState, id: string | null) {
  if (!id) return null;
  const structure = state.structures.find((candidate) => candidate.id === id);
  if (structure) return { x: structure.x, y: structure.y };
  const gate = state.gates.find((candidate) => candidate.id === id);
  if (gate) return { x: gate.x, y: gate.y };
  const equipment = state.equipment.find((candidate) => candidate.id === id);
  if (equipment) return equipment.location;
  const animal = state.animals.find((candidate) => candidate.id === id);
  if (animal?.corralId) {
    const corral = state.corrals.find(
      (candidate) => candidate.id === animal.corralId,
    );
    return corral?.cells[0] ?? null;
  }
  const corral = state.corrals.find((candidate) => candidate.id === id);
  return corral?.cells[0] ?? null;
}

export function normalizedTaskProgress(task: Task): number {
  if (task.durationMinutes <= 0) return 0;
  return Math.max(0, Math.min(1, task.progressMinutes / task.durationMinutes));
}

export function workerVisualState(task: Task | null): WorkerVisualState {
  if (!task) return "idle";
  if (task.status === "blocked") return "blocked";
  if (task.status === "queued") return "waiting";
  if (task.status === "assigned") return "planning";
  if (task.status === "completed") return "completed";
  if (task.status === "failed" || task.status === "cancelled") return "waiting";
  const progress = normalizedTaskProgress(task);
  if (task.requiredEquipmentId && progress >= 0.25 && progress < 0.65) {
    return "driving";
  }
  if (progress < 0.18) return "walkingToSource";
  if (progress < 0.28) return "collecting";
  if (progress < 0.5) return "walkingToTarget";
  if (progress < 0.96) return "working";
  return "completed";
}

function linear(
  from: WorldPoint,
  to: WorldPoint,
  progress: number,
): WorldPoint {
  const clamped = Math.max(0, Math.min(1, progress));
  return {
    x: from.x + (to.x - from.x) * clamped,
    y: from.y + (to.y - from.y) * clamped,
    z: from.z + (to.z - from.z) * clamped,
  };
}

export function workerPresentationPosition(
  state: GameState,
  worker: Worker,
  task: Task | null,
): WorldPoint {
  const home = logicalToWorld(worker.location, 0.08);
  if (!task || !["assigned", "in_progress"].includes(task.status)) return home;
  const progress = normalizedTaskProgress(task);
  if (task.route.length > 1) {
    return interpolateWorldPath(task.route, progress, 0.08);
  }
  const source = logicalToWorld(
    targetLogical(state, task.sourceId) ?? worker.location,
    0.08,
  );
  const destination = logicalToWorld(
    targetLogical(
      state,
      task.destinationId ?? task.relatedEntityId ?? task.animalIds[0] ?? null,
    ) ?? worker.location,
    0.08,
  );
  if (progress < 0.18) return linear(home, source, progress / 0.18);
  if (progress < 0.28) return source;
  if (progress < 0.5)
    return linear(source, destination, (progress - 0.28) / 0.22);
  return destination;
}

export function equipmentPresentationPosition(
  state: GameState,
  equipmentLocation: { x: number; y: number },
  task: Task | null,
): WorldPoint {
  const home = logicalToWorld(equipmentLocation, 0.12);
  if (!task || !["assigned", "in_progress"].includes(task.status)) return home;
  const progress = normalizedTaskProgress(task);
  if (task.route.length > 1) {
    return interpolateWorldPath(task.route, progress, 0.12);
  }
  const destination = logicalToWorld(
    targetLogical(
      state,
      task.destinationId ?? task.relatedEntityId ?? task.sourceId,
    ) ?? equipmentLocation,
    0.12,
  );
  return linear(home, destination, Math.min(1, progress * 1.7));
}

export function acknowledgeAnimationCompletion(): {
  domainMutation: false;
  completedTaskId: null;
} {
  return { domainMutation: false, completedTaskId: null };
}
