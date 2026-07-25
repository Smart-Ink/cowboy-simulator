import type { Selection } from "@/src/domain/types";

export type ContextualAction =
  "refill" | "toggleGate" | "buyParcel" | "sell" | "maintain" | "focus";

export interface ContextualCommandDispatcher {
  addRefillTask(id: string): void;
  switchGate(id: string): void;
  buyParcel(id: string): void;
  sell(id: string): void;
  addMaintenanceTask(id: string): void;
  focus(selection: Selection): void;
}

export function dispatchContextualAction(
  action: ContextualAction,
  selection: Selection,
  dispatcher: ContextualCommandDispatcher,
): void {
  if (action === "focus") {
    dispatcher.focus(selection);
    return;
  }
  if (action === "refill" && selection.kind === "structure") {
    dispatcher.addRefillTask(selection.id);
    return;
  }
  if (action === "toggleGate" && selection.kind === "gate") {
    dispatcher.switchGate(selection.id);
    return;
  }
  if (action === "buyParcel" && selection.kind === "parcel") {
    dispatcher.buyParcel(selection.id);
    return;
  }
  if (action === "sell" && selection.kind === "animal") {
    dispatcher.sell(selection.id);
    return;
  }
  if (action === "maintain" && selection.kind === "equipment") {
    dispatcher.addMaintenanceTask(selection.id);
    return;
  }
  throw new Error("La acción no es válida para la selección activa.");
}
