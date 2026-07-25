"use client";

import { create } from "zustand";
import type {
  BuildableStructureType,
  DataMode,
  GameState,
  QualityTier,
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
import { SupabaseRanchRepository } from "@/src/data/supabase-repository";
import { supabaseConfigured } from "@/src/data/supabase-client";
import {
  advanceSimulation,
  assignTask,
  buildStructure,
  buyResource,
  configureSimulation,
  createTask,
  purchaseParcel,
  resetSimulation,
  sellAnimal,
  toggleGate,
  type CreateTaskInput,
} from "@/src/simulation/engine";

const localRepository = new LocalRanchRepository();
const supabaseRepository = new SupabaseRanchRepository();
let hydrationInFlight: Promise<void> | null = null;

function activeRepository(state: GameState) {
  return state.settings.persistenceMode === "supabase"
    ? supabaseRepository
    : localRepository;
}

interface GameStore {
  game: GameState;
  hydrated: boolean;
  route: RouteKey;
  selection: Selection | null;
  onboardingOpen: boolean | null;
  confirmSaleId: string | null;
  buildUi: {
    active: boolean;
    type: BuildableStructureType;
    rotation: 0 | 1 | 2 | 3;
  };
  toast: { type: "success" | "error"; message: string } | null;
  hydrate(): Promise<void>;
  persist(): Promise<void>;
  setRoute(route: RouteKey): void;
  select(selection: Selection | null): void;
  setConfirmSale(id: string | null): void;
  setBuildMode(active: boolean): void;
  setBuildType(type: BuildableStructureType): void;
  rotateBuild(): void;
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
  setPersistenceMode(mode: "local" | "supabase"): Promise<void>;
  updateSimulationSettings(input: {
    conceptionProbability: number;
    ration: { corn: number; alfalfa: number; straw: number };
  }): void;
  setQualityTier(tier: QualityTier): void;
  updateAudioSettings(input: Partial<GameState["settings"]["audio"]>): void;
  replayOnboarding(): void;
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
  void activeRepository(game)
    .save(game)
    .catch((error) => {
      void localRepository.save(game);
      useGameStore.setState({
        toast: {
          type: "error",
          message: `No se pudo guardar en la nube; se conservó una copia local. ${messageFor(error)}`,
        },
      });
    });
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialGameState(),
  hydrated: false,
  route: "ranch",
  selection: null,
  onboardingOpen: null,
  confirmSaleId: null,
  buildUi: {
    active: false,
    type: "feeder",
    rotation: 0,
  },
  toast: null,

  hydrate() {
    if (get().hydrated) return Promise.resolve();
    if (hydrationInFlight) return hydrationInFlight;
    hydrationInFlight = (async () => {
      const local = await localRepository.load();
      let game = local ?? createInitialGameState();
      if (
        game.settings.persistenceMode === "supabase" &&
        supabaseConfigured()
      ) {
        try {
          game = (await supabaseRepository.load()) ?? game;
        } catch {
          game.settings.persistenceMode = "local";
        }
      }
      set({
        game,
        hydrated: true,
        onboardingOpen: !game.settings.onboardingDismissed,
      });
    })().finally(() => {
      hydrationInFlight = null;
    });
    return hydrationInFlight;
  },

  async persist() {
    const game = get().game;
    try {
      await activeRepository(game).save(game);
    } catch (error) {
      await localRepository.save(game);
      set({
        toast: {
          type: "error",
          message: `Falló el autoguardado en la nube; copia local protegida. ${messageFor(error)}`,
        },
      });
    }
  },

  setRoute(route) {
    set({ route });
  },

  select(selection) {
    set({ selection });
  },

  setConfirmSale(confirmSaleId) {
    set({ confirmSaleId });
  },

  setBuildMode(active) {
    set((state) => ({
      buildUi: { ...state.buildUi, active },
    }));
  },

  setBuildType(type) {
    set((state) => ({
      buildUi: { ...state.buildUi, type },
    }));
  },

  rotateBuild() {
    set((state) => ({
      buildUi: {
        ...state.buildUi,
        rotation: ((state.buildUi.rotation + 1) % 4) as 0 | 1 | 2 | 3,
      },
    }));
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
    const refillQuantity = Math.min(
      160,
      structure.capacity - structure.occupancy,
    );
    get().addTask({
      type: "feed_corral",
      title: `Rellenar ${structure.name}`,
      description: "Preparar la ración configurada y llevarla al comedero.",
      relatedEntityId: structure.id,
      relatedEntityKind: "structure",
      sourceId: "structure-feed-warehouse",
      destinationId: structure.id,
      requiredEquipmentId: "equipment-tractor",
      requiredResources: {
        corn: refillQuantity * game.settings.ration.corn,
        alfalfa: refillQuantity * game.settings.ration.alfalfa,
        straw: refillQuantity * game.settings.ration.straw,
      },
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
        buildUi: { ...get().buildUi, active: false },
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
      confirmSaleId: null,
      buildUi: { ...get().buildUi, active: false },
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
    set({ game, onboardingOpen: false });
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

  async setPersistenceMode(mode) {
    const current = structuredClone(get().game);
    if (mode === "supabase" && !supabaseConfigured()) {
      set({
        toast: {
          type: "error",
          message:
            "Configura las variables públicas de Supabase antes de activar la nube.",
        },
      });
      return;
    }
    try {
      current.settings.persistenceMode = mode;
      if (mode === "supabase") {
        const cloud = await supabaseRepository.load();
        if (cloud) {
          cloud.settings.persistenceMode = "supabase";
          set({
            game: cloud,
            toast: {
              type: "success",
              message: "Partida cargada desde Supabase.",
            },
          });
          await localRepository.save(cloud);
          return;
        }
        await supabaseRepository.save(current);
      } else {
        await localRepository.save(current);
      }
      set({
        game: current,
        toast: {
          type: "success",
          message:
            mode === "supabase"
              ? "Persistencia en Supabase activada."
              : "Persistencia local activada.",
        },
      });
      await localRepository.save(current);
    } catch (error) {
      current.settings.persistenceMode = "local";
      set({
        game: current,
        toast: { type: "error", message: messageFor(error) },
      });
      await localRepository.save(current);
    }
  },

  updateSimulationSettings(input) {
    try {
      const game = configureSimulation(get().game, input);
      set({
        game,
        toast: {
          type: "success",
          message: "Constantes de simulación actualizadas.",
        },
      });
      saveSoon(game);
    } catch (error) {
      set({ toast: { type: "error", message: messageFor(error) } });
    }
  },

  setQualityTier(tier) {
    const game = structuredClone(get().game);
    game.settings.qualityTier = tier;
    set({
      game,
      toast: {
        type: "success",
        message: `Calidad visual: ${tier === "auto" ? "Automática" : tier}.`,
      },
    });
    saveSoon(game);
  },

  updateAudioSettings(input) {
    const game = structuredClone(get().game);
    game.settings.audio = {
      ...game.settings.audio,
      ...input,
    };
    set({ game });
    saveSoon(game);
  },

  replayOnboarding() {
    const game = structuredClone(get().game);
    game.settings.onboardingDismissed = false;
    set({
      game,
      route: "ranch",
      selection: null,
      onboardingOpen: true,
    });
    saveSoon(game);
  },

  reset() {
    const game = resetSimulation(get().game);
    set({
      game,
      selection: { kind: "animal", id: "animal-cow-1" },
      confirmSaleId: null,
      buildUi: { ...get().buildUi, active: false },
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
        selection: null,
        confirmSaleId: null,
        buildUi: { ...get().buildUi, active: false },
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
