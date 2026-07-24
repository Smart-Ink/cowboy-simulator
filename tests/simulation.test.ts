import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import {
  advanceSimulation,
  assignTask,
  buildStructure,
  buyResource,
  createTask,
  isSaleReady,
  purchaseParcel,
  resetSimulation,
  sellAnimal,
  toggleGate,
} from "@/src/simulation/engine";
import type { Animal, GameState, Task, Worker } from "@/src/domain/types";

function simulationState() {
  return createInitialGameState();
}

function withRealRecords(state: GameState) {
  const realAnimal: Animal = {
    ...structuredClone(state.animals[0]),
    id: "real-animal-1",
    ranchId: "real-ranch",
    dataMode: "real",
    earTag: "REAL-001",
    name: "Registro real",
  };
  const realWorker: Worker = {
    ...structuredClone(state.workers[0]),
    id: "real-worker-1",
    ranchId: "real-ranch",
    dataMode: "real",
    name: "Trabajador real",
  };
  const realTask: Task = {
    ...structuredClone(state.tasks[0]),
    id: "real-task-1",
    ranchId: "real-ranch",
    dataMode: "real",
    assignedWorkerId: realWorker.id,
    status: "in_progress",
    progressMinutes: 12,
  };
  realWorker.available = false;
  realWorker.currentTaskId = realTask.id;
  state.animals.push(realAnimal);
  state.workers.push(realWorker);
  state.tasks.push(realTask);
  return { state, realAnimal, realWorker, realTask };
}

describe("deterministic simulation", () => {
  it("seeds the complete demonstration ranch", () => {
    const state = simulationState();
    expect(
      state.animals.filter((animal) => animal.status === "active"),
    ).toHaveLength(12);
    expect(state.corrals).toHaveLength(2);
    expect(state.gates).toHaveLength(4);
    expect(state.workers).toHaveLength(2);
    expect(state.equipment).toHaveLength(2);
    expect(state.parcels.filter((parcel) => parcel.owned)).toHaveLength(42);
    expect(
      state.resources.find((resource) => resource.type === "water")?.stock,
    ).toBe(40_000);
  });

  it("produces identical results for the same state, minutes, and seed", () => {
    const first = advanceSimulation(simulationState(), 2_880).state;
    const second = advanceSimulation(simulationState(), 2_880).state;
    expect(first).toEqual(second);
  });

  it("runs one six-hour feed and water cycle", () => {
    const state = simulationState();
    const feeder = state.structures.find(
      (structure) => structure.id === "structure-feeder-north",
    )!;
    const trough = state.structures.find(
      (structure) => structure.id === "structure-trough-north",
    )!;
    const feedBefore = feeder.occupancy;
    const waterBefore = trough.occupancy;
    const result = advanceSimulation(state, 360).state;
    expect(
      result.structures.find((structure) => structure.id === feeder.id)
        ?.occupancy,
    ).toBeLessThan(feedBefore);
    expect(
      result.structures.find((structure) => structure.id === trough.id)
        ?.occupancy,
    ).toBeLessThan(waterBefore);
  });

  it("worsens condition and generates alerts when feed and water are missing", () => {
    const state = simulationState();
    for (const structure of state.structures.filter(
      (item) => item.type === "feeder" || item.type === "trough",
    )) {
      structure.occupancy = 0;
    }
    const animalBefore = state.animals[0];
    const result = advanceSimulation(state, 360).state;
    const animalAfter = result.animals.find(
      (animal) => animal.id === animalBefore.id,
    )!;
    expect(animalAfter.hunger).toBeGreaterThan(animalBefore.hunger);
    expect(animalAfter.thirst).toBeGreaterThan(animalBefore.thirst);
    expect(
      result.alerts.some((alert) => alert.title.includes("Falta agua")),
    ).toBe(true);
    expect(
      result.alerts.some((alert) => alert.title.includes("Falta alimento")),
    ).toBe(true);
  });

  it("completes a refill task and transfers inventory to the feeder", () => {
    const state = simulationState();
    const task = state.tasks.find((item) => item.id === "task-feed-north")!;
    const feederBefore = state.structures.find(
      (item) => item.id === task.relatedEntityId,
    )!.occupancy;
    const cornBefore = state.resources.find(
      (item) => item.type === "corn",
    )!.stock;
    const assigned = assignTask(
      state,
      task.id,
      "worker-ranch-hand",
      "simulation",
    );
    const completed = advanceSimulation(assigned, 90).state;
    expect(completed.tasks.find((item) => item.id === task.id)?.status).toBe(
      "completed",
    );
    expect(
      completed.structures.find((item) => item.id === task.relatedEntityId)
        ?.occupancy,
    ).toBeGreaterThan(feederBefore);
    expect(
      completed.resources.find((item) => item.type === "corn")?.stock,
    ).toBe(cornBefore - 56);
  });

  it("prevents one worker from holding two tasks", () => {
    const state = simulationState();
    const first = assignTask(
      state,
      "task-feed-north",
      "worker-ranch-hand",
      "simulation",
    );
    expect(() =>
      assignTask(first, "task-inspect-luna", "worker-ranch-hand", "simulation"),
    ).toThrow(/otra tarea/i);
  });

  it("blocks a task when required equipment is unavailable", () => {
    const state = simulationState();
    const tractor = state.equipment.find(
      (item) => item.id === "equipment-tractor",
    )!;
    tractor.available = false;
    tractor.currentTaskId = "other-task";
    const assigned = assignTask(
      state,
      "task-feed-north",
      "worker-ranch-hand",
      "simulation",
    );
    const result = advanceSimulation(assigned, 60).state;
    const task = result.tasks.find((item) => item.id === "task-feed-north")!;
    expect(task.status).toBe("blocked");
    expect(task.failureReason).toMatch(/equipo/i);
  });

  it("requires the gate network to be open for cattle movement", () => {
    const state = simulationState();
    expect(() =>
      createTask(
        state,
        {
          type: "move_cattle",
          title: "Mover lote",
          description: "Traslado operativo",
          sourceId: "corral-north",
          destinationId: "corral-south",
          animalIds: ["animal-f-calf-1"],
        },
        "simulation",
      ),
    ).toThrow(/puertas/i);
    const opened = toggleGate(state, "gate-south-west", "simulation");
    const created = createTask(
      opened,
      {
        type: "move_cattle",
        title: "Mover lote",
        description: "Traslado operativo",
        sourceId: "corral-north",
        destinationId: "corral-south",
        animalIds: ["animal-f-calf-1"],
      },
      "simulation",
    );
    expect(created.task.route.length).toBeGreaterThan(0);
  });

  it("moves cattle after the assigned movement task completes", () => {
    let state = toggleGate(simulationState(), "gate-south-west", "simulation");
    const created = createTask(
      state,
      {
        type: "move_cattle",
        title: "Mover a Canela",
        description: "Traslado al corral sur",
        sourceId: "corral-north",
        destinationId: "corral-south",
        animalIds: ["animal-f-calf-1"],
      },
      "simulation",
    );
    state = assignTask(
      created.state,
      created.task.id,
      "worker-ranch-hand",
      "simulation",
    );
    const completed = advanceSimulation(state, 150).state;
    expect(
      completed.animals.find((animal) => animal.id === "animal-f-calf-1")
        ?.corralId,
    ).toBe("corral-south");
  });

  it("creates a deterministic calf when the due pregnancy completes", () => {
    const result = advanceSimulation(simulationState(), 2_880).state;
    const calf = result.animals.find(
      (animal) => animal.motherId === "animal-cow-1",
    );
    expect(calf).toBeDefined();
    expect(["female", "male"]).toContain(calf?.sex);
    expect(
      result.animals.find((animal) => animal.id === "animal-cow-1")
        ?.reproductiveState,
    ).toBe("postpartum");
  });

  it("sells in-window animals, preserves history, and records income", () => {
    const state = simulationState();
    const animal = state.animals.find((item) => item.id === "animal-f-calf-1")!;
    expect(isSaleReady(animal)).toBe(true);
    const cashBefore = state.ranch.cash;
    const sold = sellAnimal(state, animal.id, "simulation");
    const after = sold.animals.find((item) => item.id === animal.id)!;
    expect(after.status).toBe("sold");
    expect(after.corralId).toBeNull();
    expect(after.history[0].label).toMatch(/Venta/);
    expect(sold.ranch.cash).toBeGreaterThan(cashBefore);
    expect(sold.scenario.animalSoldInWindow).toBe(true);
    expect(
      sold.transactions.some(
        (transaction) =>
          transaction.type === "income" &&
          transaction.category === "animal_sale",
      ),
    ).toBe(true);
  });

  it("buys resources with cash and movement history", () => {
    const state = simulationState();
    const resource = state.resources.find((item) => item.type === "diesel")!;
    const cashBefore = state.ranch.cash;
    const purchased = buyResource(state, "diesel", 20, "simulation");
    const after = purchased.resources.find((item) => item.type === "diesel")!;
    expect(after.stock).toBe(resource.stock + 20);
    expect(after.movements[0].quantity).toBe(20);
    expect(purchased.ranch.cash).toBeLessThan(cashBefore);
  });

  it("rejects nonadjacent land and purchases an eligible parcel", () => {
    const state = simulationState();
    const nonAdjacent = state.parcels.find(
      (parcel) => !parcel.owned && parcel.x === 11 && parcel.y === 9,
    )!;
    expect(() => purchaseParcel(state, nonAdjacent.id, "simulation")).toThrow(
      /adyacentes/i,
    );
    const adjacent = state.parcels.find(
      (parcel) => !parcel.owned && parcel.x === 8 && parcel.y === 4,
    )!;
    const purchased = purchaseParcel(state, adjacent.id, "simulation");
    expect(
      purchased.parcels.find((parcel) => parcel.id === adjacent.id)?.owned,
    ).toBe(true);
    expect(purchased.scenario.improvementCompleted).toBe(true);
  });

  it("validates ownership and occupancy before construction", () => {
    const state = simulationState();
    expect(() => buildStructure(state, "feeder", 11, 9, "simulation")).toThrow(
      /propia/i,
    );
    expect(() => buildStructure(state, "feeder", 2, 3, "simulation")).toThrow(
      /ocupada/i,
    );
    const built = buildStructure(state, "feeder", 7, 7, "simulation");
    expect(
      built.structures.some(
        (structure) =>
          structure.type === "feeder" && structure.x === 7 && structure.y === 7,
      ),
    ).toBe(true);
  });

  it("adds a functional gate through the construction catalog", () => {
    const state = simulationState();
    const built = buildStructure(state, "gate", 7, 7, "simulation");
    const gate = built.gates.find((item) => item.x === 7 && item.y === 7);
    expect(gate).toBeDefined();
    expect(gate?.isOpen).toBe(false);

    const opened = toggleGate(built, gate!.id, "simulation");
    expect(opened.gates.find((item) => item.id === gate!.id)?.isOpen).toBe(
      true,
    );
  });
});

describe("data-mode isolation", () => {
  it("time advancement and task completion leave real records unchanged", () => {
    const { state, realAnimal, realWorker, realTask } =
      withRealRecords(simulationState());
    const assigned = assignTask(
      state,
      "task-feed-north",
      "worker-ranch-hand",
      "simulation",
    );
    const advanced = advanceSimulation(assigned, 1_440).state;
    expect(advanced.animals.find((item) => item.id === realAnimal.id)).toEqual(
      realAnimal,
    );
    expect(advanced.workers.find((item) => item.id === realWorker.id)).toEqual(
      realWorker,
    );
    expect(advanced.tasks.find((item) => item.id === realTask.id)).toEqual(
      realTask,
    );
  });

  it("selling a simulation animal never changes the matching real record", () => {
    const state = simulationState();
    const real = {
      ...structuredClone(state.animals[0]),
      dataMode: "real" as const,
      ranchId: "real-ranch",
      name: "Real con id duplicado",
    };
    state.animals.push(real);
    const sold = sellAnimal(state, state.animals[0].id, "simulation");
    expect(
      sold.animals.find(
        (animal) => animal.id === real.id && animal.dataMode === "real",
      ),
    ).toEqual(real);
  });

  it("reset restores simulation records and preserves real records exactly", () => {
    const { state, realAnimal, realWorker, realTask } =
      withRealRecords(simulationState());
    state.ranch.cash = 1;
    state.animals[0].health = 2;
    const reset = resetSimulation(state);
    expect(reset.ranch.cash).toBe(250_000);
    expect(reset.animals[0].health).toBeGreaterThan(2);
    expect(reset.animals.find((item) => item.id === realAnimal.id)).toEqual(
      realAnimal,
    );
    expect(reset.workers.find((item) => item.id === realWorker.id)).toEqual(
      realWorker,
    );
    expect(reset.tasks.find((item) => item.id === realTask.id)).toEqual(
      realTask,
    );
  });

  it("rejects automatic simulation ticks in real-data mode", () => {
    expect(() => advanceSimulation(simulationState(), 60, "real")).toThrow(
      /desactivados/i,
    );
  });
});
