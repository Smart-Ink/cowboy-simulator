"use client";

import {
  Beef,
  CircleDollarSign,
  Droplets,
  MapPinned,
  MoreHorizontal,
  ShoppingCart,
  Wrench,
} from "lucide-react";
import type { GameState, RouteKey, Selection } from "@/src/domain/types";
import { useGameStore } from "@/src/state/game-store";
import { ContextActionButton } from "@/src/ui/windows/GameWindow";
import {
  HUD_DENSITY_CONFIG,
  useHudDensity,
} from "@/src/ui/game-shell/hud-density";

export function ContextualDock({
  game,
  selection,
  onNavigate,
}: {
  game: GameState;
  selection: Selection | null;
  onNavigate(route: RouteKey): void;
}) {
  const density = useHudDensity();
  const {
    addMaintenanceTask,
    addMoveTask,
    addRefillTask,
    addTask,
    buyParcel,
    setConfirmSale,
    switchGate,
  } = useGameStore();
  if (!selection) return null;

  const mode = game.settings.activeDataMode;
  const realMode = mode === "real";
  const actions: React.ReactNode[] = [];

  if (selection.kind === "animal") {
    const animal = game.animals.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!animal) return null;
    const destination = game.corrals.find(
      (item) => item.dataMode === mode && item.id !== animal.corralId,
    );
    actions.push(
      <ContextActionButton
        key="move"
        disabled={
          realMode ||
          animal.status !== "active" ||
          !animal.corralId ||
          !destination
        }
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : "Se necesita un corral de origen y uno de destino."
        }
        onClick={() =>
          animal.corralId &&
          destination &&
          addMoveTask([animal.id], animal.corralId, destination.id)
        }
      >
        <MapPinned aria-hidden="true" /> Mover
      </ContextActionButton>,
      <ContextActionButton
        key="sell"
        disabled={realMode || animal.status !== "active"}
        reason="La venta automática no está disponible en datos reales."
        onClick={() => setConfirmSale(animal.id)}
      >
        <CircleDollarSign aria-hidden="true" /> Vender
      </ContextActionButton>,
    );
  } else if (selection.kind === "structure") {
    const structure = game.structures.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!structure) return null;
    const refillable = ["feeder", "trough"].includes(structure.type);
    actions.push(
      <ContextActionButton
        key="refill"
        disabled={
          realMode || !refillable || structure.occupancy >= structure.capacity
        }
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : !refillable
              ? "Esta estructura no usa inventario rellenable."
              : "La estructura ya está llena."
        }
        onClick={() => addRefillTask(structure.id)}
      >
        <Droplets aria-hidden="true" /> Rellenar
      </ContextActionButton>,
    );
  } else if (selection.kind === "corral") {
    const corral = game.corrals.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!corral) return null;
    const refillTarget = [
      ...corral.feederStructureIds,
      ...corral.troughStructureIds,
    ]
      .map((id) => game.structures.find((item) => item.id === id))
      .find(
        (structure) =>
          structure &&
          structure.dataMode === mode &&
          structure.occupancy < structure.capacity,
      );
    actions.push(
      <ContextActionButton
        key="corral-refill"
        disabled={realMode || !refillTarget}
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : "Los comederos y bebederos ya están llenos."
        }
        onClick={() => refillTarget && addRefillTask(refillTarget.id)}
      >
        <Beef aria-hidden="true" /> Atender corral
      </ContextActionButton>,
    );
  } else if (selection.kind === "gate") {
    const gate = game.gates.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!gate) return null;
    actions.push(
      <ContextActionButton
        key="gate-toggle"
        disabled={gate.condition < 25}
        reason="La puerta está demasiado dañada para operarla."
        onClick={() => switchGate(gate.id)}
      >
        <MapPinned aria-hidden="true" /> {gate.isOpen ? "Cerrar" : "Abrir"}
      </ContextActionButton>,
      <ContextActionButton
        key="gate-repair"
        disabled={realMode || gate.condition >= 100}
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : "La puerta no necesita reparación."
        }
        onClick={() =>
          addTask({
            type: "repair_gate",
            title: `Reparar ${gate.name}`,
            description: "Ajustar bisagras, cierre y condición general.",
            relatedEntityId: gate.id,
            relatedEntityKind: "gate",
            requiredResources: { diesel: 2 },
          })
        }
      >
        <Wrench aria-hidden="true" /> Reparar
      </ContextActionButton>,
    );
  } else if (selection.kind === "equipment") {
    const equipment = game.equipment.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!equipment) return null;
    actions.push(
      <ContextActionButton
        key="maintain"
        disabled={realMode || !equipment.available}
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : "La maquinaria está reservada por una tarea."
        }
        onClick={() => addMaintenanceTask(equipment.id)}
      >
        <Wrench aria-hidden="true" /> Mantener
      </ContextActionButton>,
    );
  } else if (selection.kind === "parcel") {
    const parcel = game.parcels.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!parcel) return null;
    const eligible =
      !parcel.owned &&
      game.parcels.some(
        (candidate) =>
          candidate.dataMode === mode &&
          candidate.owned &&
          Math.abs(candidate.x - parcel.x) +
            Math.abs(candidate.y - parcel.y) ===
            1,
      );
    actions.push(
      <ContextActionButton
        key="buy"
        disabled={realMode || parcel.owned || !eligible}
        reason={
          realMode
            ? "Los registros reales requieren una operación explícita."
            : parcel.owned
              ? "La parcela ya pertenece al rancho."
              : "Solo se pueden comprar parcelas adyacentes."
        }
        onClick={() => buyParcel(parcel.id)}
      >
        <ShoppingCart aria-hidden="true" /> Comprar
      </ContextActionButton>,
    );
  } else if (selection.kind === "worker") {
    actions.push(
      <ContextActionButton
        key="worker-tasks"
        onClick={() => onNavigate("tasks")}
      >
        <Wrench aria-hidden="true" /> Asignar tarea
      </ContextActionButton>,
    );
  }

  if (!actions.length) return null;
  const visibleLimit = HUD_DENSITY_CONFIG[density].actionLimit;
  const visibleActions = actions.slice(0, visibleLimit);
  const overflowActions = actions.slice(visibleLimit);
  return (
    <div
      className="v31-context-dock"
      data-testid="v31-context-dock"
      data-hud-slot="actions"
      aria-label="Acciones contextuales"
    >
      {visibleActions}
      {overflowActions.length ? (
        <details className="v32-action-overflow">
          <summary>
            <MoreHorizontal aria-hidden="true" />
            <span>Más</span>
          </summary>
          <div>{overflowActions}</div>
        </details>
      ) : null}
    </div>
  );
}
