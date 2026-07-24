"use client";

import { create } from "zustand";
import type {
  DataMode,
  GameState,
  ResourceType,
  RouteKey,
  Selection,
  TaskType,
} from "@/src/domain/types";
import { createInitialGameState } from "@/src/data/seed";
import {
  exportSave,
  importSave,
  LocalRanchRepository,
} from "@/src/data/local-repository";
import {
  advanceSimulation,
  assignTask,
  buildStructure,
  buyResource,
  createTask,
  purchaseParcel,
  resetSimulation,
  sellAnimal,
  toggleGate,
  type CreateTaskInput,
} from "@/src/simulation/engine";

const repository = new LocalRanchRepository();

interface GameStore {
  game: GameState;
  hydrated: boolean;
  route: RouteKey;
  selection: Selection | null;
  toast: { type: "success" | "error"; message: string } | null;
  hydrate(): Promise<void>;
  persist(): Promise<void>;
  setRoute(route: RouteKey): void;
  select(selection: Selection | null): void;
  clearToast(): void;
  setSpeed(speed: 0 | 1 | 4 | 12): void;
  advance(minutes: number): void;
  assign(taskId: string, workerId: string): void;
  addTask(input: CreateTaskInput): void;
  addRefillTask(structureId: string): void;
  addMaintenanceTask(equipmentId: string): void;
  addMoveTask(
    animalIds: string[],
    sourceId: string,
    destinationId: string,
  ): void;
  purchaseResource(type: ResourceType, quantity: number): void;
  sell(animalId: string): void;
  switchGate(gateId: string): void;
  buyParcel(parcelId: string): void;
  construct(
    type:
      | "feeder"
      | "trough"
      | "gate"
      | "corral_extension"
      | "water_tank"
      | "feed_storage",
    x: number,
    y: number,
  ): void;
  setDataMode(mode: DataMode): void;
  dismissOnboarding(): void;
  updateRanchName(name: string): void;
  updateCurrency(currency: string): void;
  reset(): void;
  importJson(serialized: string): void;
  exportJson(): string;
}

function messageFor(error: unknown) {
  return error instanceof Error
    ? error.message
    : "No fue posible completar la acción.";
}

function saveSoon(game: GameState) {
  void repository.save(game);
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialGameState(),
  hydrated: false,
  route: "ranch",
  selection: { kind: "animal", id: "animal-cow-1" },
  toast: null,

  async hydrate() {
    const saved = await repository.load();
    set({ game: saved ?? createInitialGameState(), hydrated: true });
  },

  async persist() {
    await repository.save(get().game);
  },

  setRoute(route) {
    set({ route });
  },

  select(selection) {
    set({ selection });
  },

  clearToast() {
    set({ toast: null });
  },

  setSpeed(speed) {
    const game = structuredClone(get().game);
    if (game.settings.activeDataMode === "real" && speed !== 0) {
      set({
        toast: {
          type: "error",
          message:
            "Los controles de tiempo están desactivados en datos reales.",
        },
      });
      return;
    }
    game.clock.speed = speed;
    set({ game });
    saveSoon(game);
  },

  advance(minutes) {
    try {
      const current = get().game;
      const result = advanceSimulation(
        current,
        minutes,
        current.settings.activeDataMode,
      );
      set({ game: result.state });
      saveSoon(result.state);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  assign(taskId, workerId) {
    try {
      const current = get().game;
      const game = assignTask(
        current,
        taskId,
        workerId,
        current.settings.activeDataMode,
      );
      set({
        game,
        toast: {
          type: "success",
          message: "Tarea asignada. Avanza el tiempo para verla progresar.",
        },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  addTask(input) {
    try {
      const current = get().game;
      const { state, task } = createTask(
        current,
        input,
        current.settings.activeDataMode,
      );
      set({
        game: state,
        route: "tasks",
        selection: { kind: "structure", id: task.relatedEntityId ?? "" },
        toast: { type: "success", message: "Tarea añadida a la cola." },
      });
      saveSoon(state);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  addRefillTask(structureId) {
    const game = get().game;
    const structure = game.structures.find(
      (item) =>
        item.id === structureId &&
        item.dataMode === game.settings.activeDataMode,
    );
    if (!structure) return;
    if (structure.type === "trough") {
      get().addTask({
        type: "fill_trough",
        title: `Rellenar ${structure.name}`,
        description: "Transferir agua del tanque principal al bebedero.",
        relatedEntityId: structure.id,
        relatedEntityKind: "structure",
        requiredResources: {
          water: Math.min(1_000, structure.capacity - structure.occupancy),
        },
        requiredEquipmentId: "equipment-pickup",
      });
      return;
    }
    get().addTask({
      type: "feed_corral",
      title: `Rellenar ${structure.name}`,
      description: "Preparar la ración configurada y llevarla al comedero.",
      relatedEntityId: structure.id,
      relatedEntityKind: "structure",
      sourceId: "structure-feed-warehouse",
      destinationId: structure.id,
      requiredEquipmentId: "equipment-tractor",
      requiredResources: { corn: 56, alfalfa: 64, straw: 40 },
    });
  },

  addMaintenanceTask(equipmentId) {
    const equipment = get().game.equipment.find(
      (item) => item.id === equipmentId,
    );
    if (!equipment) return;
    get().addTask({
      type: "maintain_tractor",
      title: `Dar mantenimiento a ${equipment.name}`,
      description:
        "Servicio preventivo, lubricación y revisión de componentes.",
      relatedEntityId: equipment.id,
      relatedEntityKind: "equipment",
      requiredResources: { diesel: equipment.kind === "tractor" ? 8 : 0 },
    });
  },

  addMoveTask(animalIds, sourceId, destinationId) {
    get().addTask({
      type: "move_cattle",
      title: `Mover ${animalIds.length} ${animalIds.length === 1 ? "animal" : "animales"}`,
      description: "Traslado controlado entre corrales.",
      sourceId,
      destinationId,
      animalIds,
      requiredEquipmentId: "equipment-pickup",
    });
  },

  purchaseResource(type, quantity) {
    try {
      const current = get().game;
      const game = buyResource(
        current,
        type,
        quantity,
        current.settings.activeDataMode,
      );
      set({
        game,
        toast: {
          type: "success",
          message: "Compra entregada e inventario actualizado.",
        },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  sell(animalId) {
    try {
      const current = get().game;
      const game = sellAnimal(
        current,
        animalId,
        current.settings.activeDataMode,
      );
      set({
        game,
        toast: { type: "success", message: "Venta registrada en Finanzas." },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  switchGate(gateId) {
    try {
      const current = get().game;
      const game = toggleGate(current, gateId, current.settings.activeDataMode);
      set({ game });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  buyParcel(parcelId) {
    try {
      const current = get().game;
      const game = purchaseParcel(
        current,
        parcelId,
        current.settings.activeDataMode,
      );
      set({
        game,
        toast: { type: "success", message: "Parcela incorporada al rancho." },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  construct(type, x, y) {
    try {
      const current = get().game;
      const game = buildStructure(
        current,
        type,
        x,
        y,
        current.settings.activeDataMode,
      );
      set({
        game,
        toast: { type: "success", message: "Mejora construida y registrada." },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  setDataMode(mode) {
    const game = structuredClone(get().game);
    game.settings.activeDataMode = mode;
    game.clock.speed = 0;
    set({
      game,
      selection: null,
      toast: {
        type: mode === "real" ? "error" : "success",
        message:
          mode === "real"
            ? "Viendo registros reales. La simulación automática está detenida."
            : "Modo simulación activo.",
      },
    });
    saveSoon(game);
  },

  dismissOnboarding() {
    const game = structuredClone(get().game);
    game.settings.onboardingDismissed = true;
    set({ game });
    saveSoon(game);
  },

  updateRanchName(name) {
    if (!name.trim()) return;
    const game = structuredClone(get().game);
    game.settings.ranchName = name.trim();
    game.ranch.name = name.trim();
    set({ game });
    saveSoon(game);
  },

  updateCurrency(currency) {
    const game = structuredClone(get().game);
    game.settings.currency = currency;
    game.ranch.currency = currency;
    set({ game });
    saveSoon(game);
  },

  reset() {
    const game = resetSimulation(get().game);
    set({
      game,
      selection: { kind: "animal", id: "animal-cow-1" },
      route: "ranch",
      toast: {
        type: "success",
        message: "Simulación restaurada. Los datos reales no cambiaron.",
      },
    });
    saveSoon(game);
  },

  importJson(serialized) {
    try {
      const game = importSave(serialized);
      set({
        game,
        toast: { type: "success", message: "Partida importada y validada." },
      });
      saveSoon(game);
    } catch (error) {
      set({
        toast: {
          type: "error",
          message: `Archivo rechazado: ${messageFor(error)}`,
        },
      });
    }
  },

  exportJson() {
    return exportSave(get().game);
  },
}));

export const QUICK_TASKS: Array<{
  type: TaskType;
  label: string;
  description: string;
}> = [
  {
    type: "inspect_animal",
    label: "Inspeccionar animal",
    description: "Registrar condición, estrés y hallazgos.",
  },
  {
    type: "repair_gate",
    label: "Reparar puerta",
    description: "Recuperar condición y evitar bloqueos.",
  },
  {
    type: "pregnancy_check",
    label: "Revisar preñez",
    description: "Confirmar progreso reproductivo.",
  },
];
