import { SIMULATION_CONFIG } from "@/src/domain/config";
import type {
  BuildableStructureType,
  DataMode,
  GameState,
} from "@/src/domain/types";

export interface BuildValidation {
  valid: boolean;
  reason: string;
}

export function validateBuildPreview(
  state: GameState,
  mode: DataMode,
  type: BuildableStructureType,
  x: number,
  y: number,
): BuildValidation {
  if (mode !== "simulation") {
    return {
      valid: false,
      reason: "La construcción automática está bloqueada en datos reales.",
    };
  }
  const parcel = state.parcels.find(
    (candidate) =>
      candidate.dataMode === mode && candidate.x === x && candidate.y === y,
  );
  if (!parcel?.owned) {
    return { valid: false, reason: "La celda no pertenece al rancho." };
  }
  const occupied =
    state.structures.some(
      (structure) =>
        structure.dataMode === mode && structure.x === x && structure.y === y,
    ) ||
    state.gates.some(
      (gate) => gate.dataMode === mode && gate.x === x && gate.y === y,
    );
  if (occupied) {
    return { valid: false, reason: "La celda ya está ocupada." };
  }
  if (state.ranch.cash < SIMULATION_CONFIG.buildCosts[type]) {
    return { valid: false, reason: "Efectivo insuficiente." };
  }
  return { valid: true, reason: "Ubicación válida para construir." };
}
