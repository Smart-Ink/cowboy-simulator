import type { DataMode, GameState } from "@/src/domain/types";

export interface RanchRepository {
  load(): Promise<GameState | null>;
  save(state: GameState): Promise<void>;
  loadMode(mode: DataMode): Promise<GameState | null>;
  clearSimulation(): Promise<void>;
}

export function filterStateByMode(state: GameState, mode: DataMode): GameState {
  return {
    ...structuredClone(state),
    settings: { ...state.settings, activeDataMode: mode },
    animals: state.animals.filter((record) => record.dataMode === mode),
    resources: state.resources.filter((record) => record.dataMode === mode),
    workers: state.workers.filter((record) => record.dataMode === mode),
    equipment: state.equipment.filter((record) => record.dataMode === mode),
    structures: state.structures.filter((record) => record.dataMode === mode),
    corrals: state.corrals.filter((record) => record.dataMode === mode),
    gates: state.gates.filter((record) => record.dataMode === mode),
    parcels: state.parcels.filter((record) => record.dataMode === mode),
    tasks: state.tasks.filter((record) => record.dataMode === mode),
    transactions: state.transactions.filter(
      (record) => record.dataMode === mode,
    ),
    alerts: state.alerts.filter((record) => record.dataMode === mode),
  };
}
