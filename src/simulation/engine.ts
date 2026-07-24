import { ageBand, SIMULATION_CONFIG, stageFor } from "@/src/domain/config";
import type {
  Alert,
  Animal,
  DataMode,
  FinancialTransaction,
  GameState,
  ResourceType,
  SimulationResult,
  Structure,
  Task,
  TaskType,
} from "@/src/domain/types";
import { createInitialGameState } from "@/src/data/seed";
import { findPath } from "./pathfinding";
import { createSeededRandom } from "./random";

const clone = (state: GameState) => structuredClone(state);
const clamp = (value: number) => Math.max(0, Math.min(100, value));
const round = (value: number, digits = 2) => Number(value.toFixed(digits));
const at = (state: GameState) => state.clock.currentTime;

function id(prefix: string, state: GameState) {
  const sequence =
    state.animals.length +
    state.resources.length +
    state.workers.length +
    state.equipment.length +
    state.structures.length +
    state.corrals.length +
    state.gates.length +
    state.parcels.length +
    state.tasks.length +
    state.transactions.length +
    state.alerts.length;
  return `${prefix}-${state.clock.elapsedMinutes}-${state.clock.seed}-${sequence}`;
}

function assertSimulationMode(mode: DataMode) {
  if (mode !== "simulation") {
    throw new Error(
      "Los sistemas automáticos están desactivados en datos reales.",
    );
  }
}

function assertRanchMode(state: GameState, mode: DataMode) {
  if (state.ranch.dataMode !== mode) {
    throw new Error("El rancho no pertenece al modo de datos activo.");
  }
}

function activeAnimals(state: GameState, mode: DataMode) {
  return state.animals.filter(
    (animal) => animal.dataMode === mode && animal.status === "active",
  );
}

export function isSaleReady(animal: Animal) {
  return (
    animal.status === "active" &&
    ((animal.ageDays >= 180 && animal.ageDays <= 239) ||
      (animal.weightKg >= SIMULATION_CONFIG.saleWeightKg.min &&
        animal.weightKg <= SIMULATION_CONFIG.saleWeightKg.max))
  );
}

export function estimateAnimalValue(animal: Animal) {
  const conditionFactor =
    0.55 + (animal.health / 100) * 0.25 + (animal.bodyCondition / 100) * 0.2;
  return round(
    animal.weightKg *
      SIMULATION_CONFIG.marketPricePerKg[animal.stage] *
      conditionFactor,
  );
}

function addTransaction(
  state: GameState,
  mode: DataMode,
  input: Omit<
    FinancialTransaction,
    "id" | "ranchId" | "dataMode" | "createdAt" | "updatedAt" | "occurredAt"
  >,
) {
  const transaction: FinancialTransaction = {
    id: id("transaction", state),
    ranchId: state.ranch.id,
    dataMode: mode,
    createdAt: at(state),
    updatedAt: at(state),
    occurredAt: at(state),
    ...input,
  };
  state.transactions.unshift(transaction);
}

function addAlert(
  state: GameState,
  mode: DataMode,
  input: Omit<
    Alert,
    "id" | "ranchId" | "dataMode" | "createdAt" | "updatedAt" | "status"
  >,
) {
  const exists = state.alerts.some(
    (alert) =>
      alert.dataMode === mode &&
      alert.status === "active" &&
      alert.title === input.title &&
      alert.sourceId === input.sourceId,
  );
  if (exists) return;
  state.alerts.unshift({
    id: id("alert", state),
    ranchId: state.ranch.id,
    dataMode: mode,
    createdAt: at(state),
    updatedAt: at(state),
    status: "active",
    ...input,
  });
}

function syncAlert(
  state: GameState,
  mode: DataMode,
  active: boolean,
  input: Omit<
    Alert,
    "id" | "ranchId" | "dataMode" | "createdAt" | "updatedAt" | "status"
  >,
) {
  const existing = state.alerts.find(
    (alert) =>
      alert.dataMode === mode &&
      alert.title === input.title &&
      alert.sourceId === input.sourceId,
  );
  if (!active) {
    if (existing?.status === "active") {
      existing.status = "resolved";
      existing.updatedAt = at(state);
    }
    return;
  }
  if (existing) {
    existing.severity = input.severity;
    existing.message = input.message;
    existing.recommendedAction = input.recommendedAction;
    existing.route = input.route;
    existing.status = "active";
    existing.updatedAt = at(state);
    return;
  }
  addAlert(state, mode, input);
}

function getResource(state: GameState, mode: DataMode, type: ResourceType) {
  return state.resources.find(
    (resource) => resource.dataMode === mode && resource.type === type,
  );
}

function getStructure(state: GameState, mode: DataMode, structureId: string) {
  return state.structures.find(
    (structure) => structure.id === structureId && structure.dataMode === mode,
  );
}

function consumeAtSixHourBoundary(state: GameState, events: string[]) {
  const mode: DataMode = "simulation";
  for (const corral of state.corrals.filter((item) => item.dataMode === mode)) {
    const herd = activeAnimals(state, mode).filter(
      (animal) => animal.corralId === corral.id,
    );
    if (herd.length === 0) continue;

    const feedNeed = herd.reduce(
      (total, animal) =>
        total +
        SIMULATION_CONFIG.feedRequirementsKg[ageBand(animal.ageDays)] / 4,
      0,
    );
    const waterNeed = herd.reduce(
      (total, animal) =>
        total +
        SIMULATION_CONFIG.waterRequirementsL[ageBand(animal.ageDays)] / 4,
      0,
    );
    const feeders = corral.feederStructureIds
      .map((structureId) => getStructure(state, mode, structureId))
      .filter((value): value is Structure => Boolean(value));
    const troughs = corral.troughStructureIds
      .map((structureId) => getStructure(state, mode, structureId))
      .filter((value): value is Structure => Boolean(value));
    const availableFeed = feeders.reduce(
      (total, feeder) => total + feeder.occupancy,
      0,
    );
    const availableWater = troughs.reduce(
      (total, trough) => total + trough.occupancy,
      0,
    );
    const feedRatio = Math.min(1, availableFeed / feedNeed);
    const waterRatio = Math.min(1, availableWater / waterNeed);
    let feedToConsume = Math.min(feedNeed, availableFeed);
    let waterToConsume = Math.min(waterNeed, availableWater);

    for (const feeder of feeders) {
      const amount = Math.min(feeder.occupancy, feedToConsume);
      feeder.occupancy = round(feeder.occupancy - amount);
      feeder.updatedAt = at(state);
      feedToConsume -= amount;
    }
    for (const trough of troughs) {
      const amount = Math.min(trough.occupancy, waterToConsume);
      trough.occupancy = round(trough.occupancy - amount);
      trough.updatedAt = at(state);
      waterToConsume -= amount;
    }

    for (const animal of herd) {
      animal.hunger = clamp(
        animal.hunger + (feedRatio === 1 ? -10 : 15 * (1 - feedRatio) + 4),
      );
      animal.thirst = clamp(
        animal.thirst + (waterRatio === 1 ? -12 : 18 * (1 - waterRatio) + 5),
      );
      if (feedRatio === 1 && waterRatio === 1 && animal.health >= 60) {
        animal.weightKg = round(animal.weightKg + 0.18);
        animal.bodyCondition = clamp(animal.bodyCondition + 0.2);
      } else {
        animal.weightKg = round(
          animal.weightKg - (2 - feedRatio - waterRatio) * 0.25,
        );
        animal.health = clamp(
          animal.health - (2 - feedRatio - waterRatio) * 0.8,
        );
      }
      animal.updatedAt = at(state);
    }

    if (feedRatio < 1) {
      syncAlert(state, mode, true, {
        severity: feedRatio < 0.25 ? "critical" : "high",
        title: `Falta alimento en ${corral.name}`,
        message: "El ganado no recibió la ración completa en este periodo.",
        sourceId: corral.id,
        recommendedAction: "Asignar una tarea de relleno del comedero.",
        route: "tasks",
      });
    } else {
      syncAlert(state, mode, false, {
        severity: "high",
        title: `Falta alimento en ${corral.name}`,
        message: "El ganado recibió la ración completa en este periodo.",
        sourceId: corral.id,
        recommendedAction: "Mantener el comedero abastecido.",
        route: "tasks",
      });
    }
    if (waterRatio < 1) {
      syncAlert(state, mode, true, {
        severity: waterRatio < 0.25 ? "critical" : "high",
        title: `Falta agua en ${corral.name}`,
        message: "El ganado no recibió toda el agua requerida.",
        sourceId: corral.id,
        recommendedAction: "Rellenar el bebedero de inmediato.",
        route: "tasks",
      });
    } else {
      syncAlert(state, mode, false, {
        severity: "high",
        title: `Falta agua en ${corral.name}`,
        message: "El ganado recibió toda el agua requerida.",
        sourceId: corral.id,
        recommendedAction: "Mantener el bebedero abastecido.",
        route: "tasks",
      });
    }
  }
  events.push("Consumo de alimento y agua procesado.");
}

function createCalf(
  state: GameState,
  mother: Animal,
  bull: Animal | undefined,
  sex: "female" | "male",
) {
  const calfId = id("animal-calf", state);
  const stage = stageFor(0, sex);
  const calf: Animal = {
    id: calfId,
    ranchId: mother.ranchId,
    dataMode: mother.dataMode,
    createdAt: at(state),
    updatedAt: at(state),
    earTag: `LF-${String(state.animals.length + 601).padStart(3, "0")}`,
    sex,
    birthDate: at(state),
    ageDays: 0,
    stage,
    weightKg: sex === "female" ? 34 : 37,
    health: 90,
    hunger: 12,
    thirst: 12,
    stress: 22,
    bodyCondition: 72,
    corralId: mother.corralId,
    motherId: mother.id,
    fatherId: bull?.id ?? null,
    reproductiveState: "none",
    pregnancyProgressDays: null,
    vaccines: [],
    medications: [],
    accumulatedCost: 1_800,
    estimatedSaleValue: 0,
    status: "active",
    soldAt: null,
    history: [
      {
        id: `${calfId}-birth`,
        at: at(state),
        label: "Nacimiento",
        detail: `Nacimiento en ${state.corrals.find((corral) => corral.id === mother.corralId)?.name ?? "el rancho"}.`,
      },
    ],
  };
  calf.estimatedSaleValue = estimateAnimalValue(calf);
  state.animals.push(calf);
  mother.reproductiveState = "postpartum";
  mother.pregnancyProgressDays = null;
  mother.history.unshift({
    id: `${mother.id}-birth-${state.clock.elapsedMinutes}`,
    at: at(state),
    label: "Parto completado",
    detail: `Cría ${sex === "female" ? "hembra" : "macho"} con arete ${calf.earTag}.`,
  });
  addAlert(state, "simulation", {
    severity: "info",
    title: "Nacimiento exitoso",
    message: `${mother.name ?? mother.earTag} parió una cría sana (${calf.earTag}).`,
    sourceId: calf.id,
    recommendedAction:
      "Inspeccionar la cría y programar su calendario sanitario.",
    route: "cattle",
  });
}

function runDailySystems(state: GameState, events: string[]) {
  const mode: DataMode = "simulation";
  const random = createSeededRandom(state.clock.seed);
  const animals = activeAnimals(state, mode);
  const bulls = animals.filter(
    (animal) => animal.sex === "male" && animal.ageDays >= 600,
  );

  for (const animal of animals) {
    animal.ageDays += 1;
    animal.stage = stageFor(animal.ageDays, animal.sex);
    if (animal.hunger > 65 || animal.thirst > 65) {
      animal.health = clamp(animal.health - 2.2);
      animal.bodyCondition = clamp(animal.bodyCondition - 1.1);
    } else {
      animal.health = clamp(animal.health + 0.25);
    }
    animal.stress = clamp(animal.stress - 1);

    if (
      animal.sex === "female" &&
      animal.reproductiveState === "pregnant" &&
      animal.pregnancyProgressDays !== null
    ) {
      animal.pregnancyProgressDays += 1;
      if (animal.pregnancyProgressDays >= SIMULATION_CONFIG.gestationDays) {
        const bull = bulls.find(
          (candidate) => candidate.corralId === animal.corralId,
        );
        createCalf(
          state,
          animal,
          bull,
          random.next() < 0.5 ? "female" : "male",
        );
      } else if (animal.pregnancyProgressDays >= 278) {
        addAlert(state, mode, {
          severity: "high",
          title: "Parto próximo",
          message: `${animal.name ?? animal.earTag} está a ${SIMULATION_CONFIG.gestationDays - animal.pregnancyProgressDays} días del parto estimado.`,
          sourceId: animal.id,
          recommendedAction: "Inspeccionar la vaca y preparar el corral.",
          route: "cattle",
        });
      }
    } else if (
      animal.sex === "female" &&
      animal.stage === "vaca" &&
      animal.reproductiveState === "open" &&
      animal.health >= 70 &&
      bulls.some(
        (bull) => bull.corralId === animal.corralId && bull.health >= 70,
      ) &&
      random.next() < state.settings.conceptionProbability
    ) {
      animal.reproductiveState = "pregnant";
      animal.pregnancyProgressDays = 0;
      animal.history.unshift({
        id: `${animal.id}-conception-${state.clock.elapsedMinutes}`,
        at: at(state),
        label: "Preñez estimada",
        detail: "Concepción determinada por el sistema de simulación.",
      });
    }

    animal.estimatedSaleValue = estimateAnimalValue(animal);
    if (isSaleReady(animal)) {
      addAlert(state, mode, {
        severity: "medium",
        title: "Animal en ventana de venta",
        message: `${animal.name ?? animal.earTag} tiene un valor estimado de ${Math.round(animal.estimatedSaleValue).toLocaleString("es-MX")} MXN.`,
        sourceId: animal.id,
        recommendedAction: "Revisar condición y decidir si conviene vender.",
        route: "cattle",
      });
    }
    animal.updatedAt = at(state);
  }

  const wageTotal = state.workers
    .filter((worker) => worker.dataMode === mode)
    .reduce((total, worker) => total + worker.wagePerDay, 0);
  state.ranch.cash = round(state.ranch.cash - wageTotal);
  addTransaction(state, mode, {
    type: "expense",
    category: "wages",
    amount: wageTotal,
    description: "Nómina diaria del equipo del rancho",
  });
  for (const worker of state.workers.filter((item) => item.dataMode === mode)) {
    worker.energy = clamp(worker.energy + (worker.available ? 12 : 4));
  }
  generateOperationalAlerts(state);
  state.clock.seed = random.seed();
  updateScenario(state);
  events.push("Sistemas diarios, nómina y valuación procesados.");
}

function generateOperationalAlerts(state: GameState) {
  const mode: DataMode = "simulation";
  for (const resource of state.resources.filter(
    (item) => item.dataMode === mode,
  )) {
    const daysRemaining =
      resource.estimatedDailyConsumption > 0
        ? resource.stock / resource.estimatedDailyConsumption
        : Infinity;
    const lowStock = resource.stock <= resource.reorderPoint;
    syncAlert(state, mode, lowStock, {
      severity:
        resource.type === "water" && resource.stock <= resource.reorderPoint / 2
          ? "critical"
          : "high",
      title: `Inventario bajo: ${resource.name}`,
      message: `${round(resource.stock, 1)} ${resource.unit} disponibles; punto de reorden ${round(resource.reorderPoint, 1)}.`,
      sourceId: resource.id,
      recommendedAction: "Programar una compra antes de agotar el inventario.",
      route: "resources",
    });
    syncAlert(state, mode, daysRemaining <= 3, {
      severity: daysRemaining <= 1 ? "critical" : "high",
      title: `Poca autonomía: ${resource.name}`,
      message: `Quedan aproximadamente ${round(daysRemaining, 1)} días al consumo actual.`,
      sourceId: resource.id,
      recommendedAction: "Comprar inventario y revisar el ritmo de consumo.",
      route: "resources",
    });
  }

  for (const structure of state.structures.filter(
    (item) => item.dataMode === mode,
  )) {
    const refillable =
      structure.type === "feeder" || structure.type === "trough";
    syncAlert(state, mode, refillable && structure.occupancy <= 0, {
      severity: structure.type === "trough" ? "critical" : "high",
      title: `${structure.type === "trough" ? "Bebedero" : "Comedero"} vacío: ${structure.name}`,
      message: "La instalación no tiene inventario disponible.",
      sourceId: structure.id,
      recommendedAction: "Crear y asignar una tarea de relleno.",
      route: "tasks",
    });
    const damaged =
      structure.condition < 45 || structure.maintenanceState === "damaged";
    syncAlert(state, mode, damaged, {
      severity: structure.condition < 25 ? "critical" : "high",
      title: `Estructura dañada: ${structure.name}`,
      message: `Condición actual ${round(structure.condition)}%.`,
      sourceId: structure.id,
      recommendedAction: "Programar reparación antes de operar la instalación.",
      route: "ranch",
    });
  }

  for (const animal of activeAnimals(state, mode)) {
    const atRisk =
      animal.health < 65 ||
      animal.hunger > 65 ||
      animal.thirst > 65 ||
      animal.stress > 70;
    const riskDetails = [
      animal.health < 65 ? `salud ${round(animal.health)}%` : null,
      animal.hunger > 65 ? `hambre ${round(animal.hunger)}%` : null,
      animal.thirst > 65 ? `sed ${round(animal.thirst)}%` : null,
      animal.stress > 70 ? `estrés ${round(animal.stress)}%` : null,
    ]
      .filter(Boolean)
      .join(", ");
    syncAlert(state, mode, atRisk, {
      severity: animal.health < 40 || animal.thirst > 85 ? "critical" : "high",
      title: `Riesgo animal: ${animal.name ?? animal.earTag}`,
      message: atRisk
        ? `Indicadores fuera de rango: ${riskDetails}.`
        : "Indicadores nuevamente dentro de rango.",
      sourceId: animal.id,
      recommendedAction:
        "Inspeccionar, alimentar, hidratar o tratar al animal.",
      route: "cattle",
    });
  }

  for (const worker of state.workers.filter((item) => item.dataMode === mode)) {
    syncAlert(state, mode, worker.energy < 25, {
      severity: worker.energy < 12 ? "high" : "medium",
      title: `Energía baja: ${worker.name}`,
      message: `Nivel de energía ${round(worker.energy)}%.`,
      sourceId: worker.id,
      recommendedAction: "Evitar nuevas asignaciones y permitir recuperación.",
      route: "workers",
    });
  }

  for (const gate of state.gates.filter((item) => item.dataMode === mode)) {
    syncAlert(state, mode, gate.condition < 45, {
      severity: gate.condition < 25 ? "critical" : "high",
      title: `Puerta dañada: ${gate.name}`,
      message: `Condición actual ${round(gate.condition)}%.`,
      sourceId: gate.id,
      recommendedAction: "Crear una tarea de reparación de puerta.",
      route: "tasks",
    });
  }

  for (const equipment of state.equipment.filter(
    (item) => item.dataMode === mode,
  )) {
    const maintenanceDue =
      equipment.operatingHours >= equipment.maintenanceThreshold ||
      equipment.condition < 50;
    syncAlert(state, mode, maintenanceDue, {
      severity: equipment.condition < 30 ? "critical" : "high",
      title: `Mantenimiento requerido: ${equipment.name}`,
      message: `${round(equipment.operatingHours, 1)} h operadas; condición ${round(equipment.condition)}%.`,
      sourceId: equipment.id,
      recommendedAction: "Programar mantenimiento antes de otra tarea pesada.",
      route: "equipment",
    });
    syncAlert(state, mode, equipment.fuelLevel < 20, {
      severity: equipment.fuelLevel < 8 ? "critical" : "high",
      title: `Combustible bajo: ${equipment.name}`,
      message: `Nivel del tanque ${round(equipment.fuelLevel)}%.`,
      sourceId: equipment.id,
      recommendedAction: `Abastecer ${equipment.fuelType === "diesel" ? "diésel" : "gasolina"}.`,
      route: "equipment",
    });
  }

  for (const task of state.tasks.filter(
    (item) =>
      item.dataMode === mode &&
      item.type === "buy_feed" &&
      ["queued", "assigned", "blocked"].includes(item.status),
  )) {
    syncAlert(state, mode, task.cost > state.ranch.cash, {
      severity: "high",
      title: `Efectivo insuficiente: ${task.title}`,
      message: `La compra cuesta ${round(task.cost)} MXN y hay ${round(state.ranch.cash)} MXN disponibles.`,
      sourceId: task.id,
      recommendedAction:
        "Reducir la compra, vender ganado o recuperar efectivo.",
      route: "tasks",
    });
  }
}

function reservedResourceQuantity(
  state: GameState,
  task: Task,
  resourceType: ResourceType,
) {
  return state.tasks
    .filter(
      (candidate) =>
        candidate.id !== task.id &&
        candidate.dataMode === task.dataMode &&
        candidate.type !== "buy_feed" &&
        candidate.status === "in_progress",
    )
    .reduce(
      (total, candidate) =>
        total + (candidate.requiredResources[resourceType] ?? 0),
      0,
    );
}

function taskBlockingReason(state: GameState, task: Task) {
  if (!task.assignedWorkerId) return "Asigna una persona responsable.";
  const worker = state.workers.find(
    (candidate) =>
      candidate.id === task.assignedWorkerId &&
      candidate.dataMode === task.dataMode,
  );
  if (!worker) return "La persona asignada no pertenece al modo activo.";
  if (worker.currentTaskId && worker.currentTaskId !== task.id) {
    return "La persona ya está atendiendo otra tarea.";
  }
  if (worker.energy < 12) return "La persona no tiene suficiente energía.";
  if (task.requiredEquipmentId) {
    const equipment = state.equipment.find(
      (candidate) =>
        candidate.id === task.requiredEquipmentId &&
        candidate.dataMode === task.dataMode,
    );
    if (!equipment)
      return "El equipo requerido no está disponible en este modo.";
    if (
      !equipment.available ||
      (equipment.currentTaskId && equipment.currentTaskId !== task.id)
    ) {
      return "El equipo requerido está ocupado.";
    }
    const fuel = getResource(state, task.dataMode, equipment.fuelType);
    const fuelRequired = round((task.durationMinutes / 60) * 2);
    if (!fuel || fuel.stock < fuelRequired) {
      return `Combustible insuficiente para ${equipment.name}.`;
    }
  }
  if (task.cost > state.ranch.cash) {
    return "Efectivo insuficiente para completar la tarea.";
  }
  if (task.type === "buy_feed") {
    for (const [resourceType, quantity] of Object.entries(
      task.requiredResources,
    ) as Array<[ResourceType, number]>) {
      const resource = getResource(state, task.dataMode, resourceType);
      if (!resource) return `Recurso ${resourceType} no encontrado.`;
      if (resource.stock + quantity > resource.capacity) {
        return `La compra excede la capacidad de ${resource.name}.`;
      }
    }
    return null;
  }
  for (const [resourceType, quantity] of Object.entries(
    task.requiredResources,
  ) as Array<[ResourceType, number]>) {
    const resource = getResource(state, task.dataMode, resourceType);
    const available =
      (resource?.stock ?? 0) -
      reservedResourceQuantity(state, task, resourceType);
    if (!resource || available < quantity) {
      return `Inventario insuficiente de ${resource?.name ?? resourceType}.`;
    }
  }
  return null;
}

function startAssignedTasks(state: GameState) {
  for (const task of state.tasks.filter(
    (candidate) =>
      candidate.dataMode === "simulation" && candidate.status === "assigned",
  )) {
    const reason = taskBlockingReason(state, task);
    if (reason) {
      task.status = "blocked";
      task.failureReason = reason;
      addAlert(state, task.dataMode, {
        severity: "medium",
        title: "Tarea bloqueada",
        message: `${task.title}: ${reason}`,
        sourceId: task.id,
        recommendedAction: "Corregir el bloqueo o reasignar la tarea.",
        route: "tasks",
      });
      continue;
    }
    task.status = "in_progress";
    task.startedAt = at(state);
    task.failureReason = null;
    for (const alert of state.alerts.filter(
      (candidate) =>
        candidate.dataMode === task.dataMode &&
        candidate.sourceId === task.id &&
        candidate.title === "Tarea bloqueada",
    )) {
      alert.status = "resolved";
      alert.updatedAt = at(state);
    }
    const worker = state.workers.find(
      (candidate) => candidate.id === task.assignedWorkerId,
    )!;
    worker.available = false;
    worker.currentTaskId = task.id;
    if (task.requiredEquipmentId) {
      const equipment = state.equipment.find(
        (candidate) => candidate.id === task.requiredEquipmentId,
      )!;
      equipment.available = false;
      equipment.currentTaskId = task.id;
    }
  }
}

function consumeTaskResources(state: GameState, task: Task) {
  if (task.type === "buy_feed") return;
  for (const [resourceType, quantity] of Object.entries(
    task.requiredResources,
  ) as Array<[ResourceType, number]>) {
    const resource = getResource(state, task.dataMode, resourceType);
    if (!resource) throw new Error(`Recurso ${resourceType} no encontrado.`);
    resource.stock = round(resource.stock - quantity);
    resource.updatedAt = at(state);
    resource.movements.unshift({
      id: id(`movement-${resourceType}`, state),
      at: at(state),
      quantity: -quantity,
      reason: `Consumido por ${task.title}`,
      taskId: task.id,
    });
  }
}

function releaseTaskAssignments(state: GameState, task: Task) {
  const worker = state.workers.find(
    (candidate) => candidate.id === task.assignedWorkerId,
  );
  if (worker) {
    worker.available = true;
    worker.currentTaskId = null;
  }
  if (task.requiredEquipmentId) {
    const equipment = state.equipment.find(
      (candidate) => candidate.id === task.requiredEquipmentId,
    );
    if (equipment) {
      equipment.available = true;
      equipment.currentTaskId = null;
    }
  }
}

function finalizeTask(state: GameState, task: Task) {
  consumeTaskResources(state, task);
  const target = task.relatedEntityId
    ? getStructure(state, task.dataMode, task.relatedEntityId)
    : undefined;
  let result = "Tarea completada correctamente.";

  switch (task.type) {
    case "feed_corral": {
      if (!target || target.type !== "feeder") {
        throw new Error("El comedero de destino no es válido.");
      }
      const quantity = Object.values(task.requiredResources).reduce(
        (total, value) => total + (value ?? 0),
        0,
      );
      target.occupancy = round(
        Math.min(target.capacity, target.occupancy + quantity),
      );
      result = `${round(quantity)} kg transferidos al comedero.`;
      break;
    }
    case "fill_trough": {
      if (!target || target.type !== "trough") {
        throw new Error("El bebedero de destino no es válido.");
      }
      const quantity = task.requiredResources.water ?? 0;
      target.occupancy = round(
        Math.min(target.capacity, target.occupancy + quantity),
      );
      result = `${round(quantity)} L transferidos al bebedero.`;
      break;
    }
    case "move_cattle": {
      if (!task.destinationId) throw new Error("Falta el corral de destino.");
      for (const animalId of task.animalIds) {
        const animal = state.animals.find(
          (candidate) =>
            candidate.id === animalId &&
            candidate.dataMode === task.dataMode &&
            candidate.status === "active",
        );
        if (animal) {
          animal.corralId = task.destinationId;
          animal.stress = clamp(animal.stress + 7);
          animal.history.unshift({
            id: `${animal.id}-move-${state.clock.elapsedMinutes}`,
            at: at(state),
            label: "Movimiento de corral",
            detail: `Trasladado a ${state.corrals.find((corral) => corral.id === task.destinationId)?.name ?? task.destinationId}.`,
          });
        }
      }
      result = `${task.animalIds.length} ${
        task.animalIds.length === 1
          ? "animal trasladado"
          : "animales trasladados"
      }.`;
      break;
    }
    case "vaccinate":
    case "medicate":
    case "inspect_animal":
    case "pregnancy_check":
    case "attach_tag": {
      const animal = state.animals.find(
        (candidate) =>
          candidate.id === task.relatedEntityId &&
          candidate.dataMode === task.dataMode,
      );
      if (!animal) throw new Error("Animal no encontrado.");
      if (task.type === "vaccinate")
        animal.vaccines.push("Refuerzo programado");
      if (task.type === "medicate")
        animal.medications.push("Tratamiento aplicado");
      if (task.type === "inspect_animal")
        animal.stress = clamp(animal.stress + 2);
      if (task.type === "attach_tag") {
        animal.earTag = `LF-R${String(state.clock.elapsedMinutes).padStart(5, "0")}`;
      }
      animal.history.unshift({
        id: `${animal.id}-${task.type}-${state.clock.elapsedMinutes}`,
        at: at(state),
        label: task.title,
        detail: "Procedimiento completado por el personal asignado.",
      });
      result =
        task.type === "pregnancy_check"
          ? `${animal.name ?? animal.earTag}: estado ${animal.reproductiveState}${
              animal.pregnancyProgressDays === null
                ? ""
                : `, día ${animal.pregnancyProgressDays} de gestación`
            }.`
          : `Registro actualizado para ${animal.name ?? animal.earTag}.`;
      break;
    }
    case "repair_gate": {
      const gate = state.gates.find(
        (candidate) =>
          candidate.id === task.relatedEntityId &&
          candidate.dataMode === task.dataMode,
      );
      if (!gate) throw new Error("Puerta no encontrada.");
      gate.condition = Math.min(100, gate.condition + 28);
      result = `${gate.name} reparada al ${gate.condition}%.`;
      break;
    }
    case "maintain_tractor": {
      const equipment = state.equipment.find(
        (candidate) =>
          candidate.id === (task.relatedEntityId ?? task.requiredEquipmentId) &&
          candidate.dataMode === task.dataMode,
      );
      if (!equipment) throw new Error("Maquinaria no encontrada.");
      equipment.condition = Math.min(100, equipment.condition + 24);
      equipment.maintenanceThreshold += 250;
      equipment.maintenanceHistory.unshift({
        id: `${equipment.id}-maintenance-${state.clock.elapsedMinutes}`,
        at: at(state),
        label: "Mantenimiento preventivo",
        detail: "Servicio completo registrado.",
      });
      state.scenario.improvementCompleted = true;
      result = `${equipment.name} recibió mantenimiento.`;
      break;
    }
    case "sell_animal": {
      if (task.animalIds.length !== 1) throw new Error("Selecciona un animal.");
      const sold = sellAnimalMutable(state, task.dataMode, task.animalIds[0]);
      result = `${sold.earTag} vendido por ${Math.round(sold.estimatedSaleValue).toLocaleString("es-MX")} MXN.`;
      break;
    }
    case "buy_feed": {
      for (const [resourceType, quantity] of Object.entries(
        task.requiredResources,
      ) as Array<[ResourceType, number]>) {
        const resource = getResource(state, task.dataMode, resourceType);
        if (!resource) throw new Error("Recurso de compra no encontrado.");
        resource.stock = round(resource.stock + quantity);
        resource.updatedAt = at(state);
        resource.movements.unshift({
          id: id(`movement-${resourceType}`, state),
          at: at(state),
          quantity,
          reason: `Entrega de ${task.title}`,
          taskId: task.id,
        });
      }
      state.ranch.cash = round(state.ranch.cash - task.cost);
      addTransaction(state, task.dataMode, {
        type: "expense",
        category: "feed",
        amount: task.cost,
        description: task.title,
      });
      result = `Compra entregada por ${round(task.cost).toLocaleString("es-MX")} MXN e inventario actualizado.`;
      break;
    }
  }

  if (task.cost > 0 && task.type !== "buy_feed") {
    state.ranch.cash = round(state.ranch.cash - task.cost);
    addTransaction(state, task.dataMode, {
      type: "expense",
      category:
        task.type === "repair_gate" || task.type === "maintain_tractor"
          ? "repairs"
          : "medicine",
      amount: task.cost,
      description: `Costo de tarea: ${task.title}`,
    });
  }
  task.status = "completed";
  task.completedAt = at(state);
  task.result = result;
  task.failureReason = null;
  const worker = state.workers.find(
    (candidate) => candidate.id === task.assignedWorkerId,
  );
  if (worker) {
    worker.available = true;
    worker.currentTaskId = null;
    worker.energy = clamp(
      worker.energy - Math.max(6, task.durationMinutes / 40),
    );
    worker.experience = clamp(worker.experience + 0.5);
    worker.taskHistory.unshift(task.id);
  }
  if (task.requiredEquipmentId) {
    const equipment = state.equipment.find(
      (candidate) => candidate.id === task.requiredEquipmentId,
    );
    if (equipment) {
      equipment.available = true;
      equipment.currentTaskId = null;
      equipment.operatingHours = round(
        equipment.operatingHours + task.durationMinutes / 60,
      );
      equipment.condition = clamp(equipment.condition - 0.8);
      const fuel = getResource(state, task.dataMode, equipment.fuelType);
      if (fuel) {
        const fuelUse = round((task.durationMinutes / 60) * 2);
        fuel.stock = Math.max(0, round(fuel.stock - fuelUse));
        fuel.movements.unshift({
          id: id(`movement-${equipment.fuelType}`, state),
          at: at(state),
          quantity: -fuelUse,
          reason: `Uso de ${equipment.name} en ${task.title}`,
          taskId: task.id,
        });
        equipment.fuelLevel = clamp(equipment.fuelLevel - fuelUse * 1.5);
      }
    }
  }
  updateScenario(state);
}

function advanceTasks(state: GameState, minutes: number, events: string[]) {
  startAssignedTasks(state);
  for (const task of state.tasks.filter(
    (candidate) =>
      candidate.dataMode === "simulation" && candidate.status === "in_progress",
  )) {
    task.progressMinutes += minutes;
    if (task.progressMinutes >= task.durationMinutes) {
      try {
        finalizeTask(state, task);
        events.push(`Completada: ${task.title}.`);
      } catch (error) {
        task.status = "failed";
        task.failureReason =
          error instanceof Error
            ? error.message
            : "No fue posible completar la tarea.";
        releaseTaskAssignments(state, task);
      }
    }
  }
}

export function advanceSimulation(
  original: GameState,
  minutes: number,
  mode: DataMode = "simulation",
): SimulationResult {
  assertSimulationMode(mode);
  assertRanchMode(original, mode);
  if (minutes <= 0) return { state: clone(original), events: [] };
  const state = clone(original);
  const events: string[] = [];
  const targetMinutes = state.clock.elapsedMinutes + minutes;

  while (state.clock.elapsedMinutes < targetMinutes) {
    const step = Math.min(60, targetMinutes - state.clock.elapsedMinutes);
    state.clock.elapsedMinutes += step;
    state.clock.currentTime = new Date(
      Date.parse(SIMULATION_CONFIG.startTime) +
        state.clock.elapsedMinutes * 60_000,
    ).toISOString();
    state.clock.day =
      Math.floor(state.clock.elapsedMinutes / SIMULATION_CONFIG.dayMinutes) + 1;
    advanceTasks(state, step, events);

    const sixHourIndex = Math.floor(
      state.clock.elapsedMinutes / SIMULATION_CONFIG.sixHourMinutes,
    );
    if (sixHourIndex > state.clock.lastSixHourIndex) {
      consumeAtSixHourBoundary(state, events);
      state.clock.lastSixHourIndex = sixHourIndex;
    }
    const dailyIndex = Math.floor(
      state.clock.elapsedMinutes / SIMULATION_CONFIG.dayMinutes,
    );
    if (dailyIndex > state.clock.lastDailyIndex) {
      runDailySystems(state, events);
      state.clock.lastDailyIndex = dailyIndex;
    }
  }
  updateScenario(state);
  return { state, events };
}

export function assignTask(
  original: GameState,
  taskId: string,
  workerId: string,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  const task = state.tasks.find(
    (candidate) => candidate.id === taskId && candidate.dataMode === mode,
  );
  const worker = state.workers.find(
    (candidate) => candidate.id === workerId && candidate.dataMode === mode,
  );
  if (!task || !worker)
    throw new Error("Tarea o persona no encontrada en el modo activo.");
  if (!["queued", "blocked"].includes(task.status)) {
    throw new Error("Esta tarea ya no puede asignarse.");
  }
  if (worker.currentTaskId || !worker.available) {
    throw new Error("La persona ya está asignada a otra tarea.");
  }
  if (
    state.tasks.some(
      (candidate) =>
        candidate.id !== task.id &&
        candidate.dataMode === mode &&
        candidate.assignedWorkerId === worker.id &&
        ["assigned", "in_progress"].includes(candidate.status),
    )
  ) {
    throw new Error("La persona ya está asignada a otra tarea.");
  }
  task.assignedWorkerId = worker.id;
  task.status = "assigned";
  task.failureReason = null;
  task.updatedAt = at(state);
  return state;
}

export interface CreateTaskInput {
  type: TaskType;
  title: string;
  description: string;
  priority?: 1 | 2 | 3 | 4 | 5;
  relatedEntityId?: string;
  relatedEntityKind?: Task["relatedEntityKind"];
  sourceId?: string;
  destinationId?: string;
  animalIds?: string[];
  requiredEquipmentId?: string;
  requiredResources?: Task["requiredResources"];
}

export function createTask(
  original: GameState,
  input: CreateTaskInput,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  const durationMinutes = SIMULATION_CONFIG.taskDurationsMinutes[input.type];
  let taskCost: number = SIMULATION_CONFIG.taskCosts[input.type];
  if (input.type === "buy_feed") {
    const entries = Object.entries(input.requiredResources ?? {}) as Array<
      [ResourceType, number]
    >;
    if (
      entries.length === 0 ||
      entries.some(
        ([resourceType, quantity]) =>
          !["corn", "alfalfa", "straw"].includes(resourceType) ||
          !Number.isFinite(quantity) ||
          quantity <= 0,
      )
    ) {
      throw new Error("La compra debe incluir cantidades válidas de forraje.");
    }
    taskCost = round(
      entries.reduce((total, [resourceType, quantity]) => {
        const resource = getResource(state, mode, resourceType);
        if (!resource)
          throw new Error("Recurso de compra no encontrado en el modo activo.");
        return total + resource.purchasePrice * quantity;
      }, 0),
    );
  }
  let route: Array<{ x: number; y: number }> = [];
  if (input.type === "move_cattle" && input.sourceId && input.destinationId) {
    const source = state.corrals.find(
      (corral) => corral.id === input.sourceId && corral.dataMode === mode,
    );
    const destination = state.corrals.find(
      (corral) => corral.id === input.destinationId && corral.dataMode === mode,
    );
    if (!source || !destination)
      throw new Error("Los corrales no son válidos.");
    const openEdges = state.gates
      .filter((gate) => gate.dataMode === mode && gate.isOpen)
      .flatMap((gate) => [
        [gate.connects[0], gate.connects[1]] as const,
        [gate.connects[1], gate.connects[0]] as const,
      ]);
    const reachable = new Set<string>([source.id]);
    const frontier = [source.id];
    while (frontier.length > 0) {
      const node = frontier.shift()!;
      for (const [, next] of openEdges.filter(([from]) => from === node)) {
        if (!reachable.has(next)) {
          reachable.add(next);
          frontier.push(next);
        }
      }
    }
    if (!reachable.has(destination.id)) {
      throw new Error("Abre las puertas de la ruta antes de mover ganado.");
    }
    const sourceKey = `${source.cells[0].x},${source.cells[0].y}`;
    const destinationKey = `${destination.cells[0].x},${destination.cells[0].y}`;
    const blocked = new Set([
      ...state.gates
        .filter((gate) => gate.dataMode === mode && !gate.isOpen)
        .map((gate) => `${gate.x},${gate.y}`),
      ...state.structures
        .filter((structure) => structure.dataMode === mode)
        .map((structure) => `${structure.x},${structure.y}`)
        .filter((cell) => cell !== sourceKey && cell !== destinationKey),
    ]);
    route = findPath(
      source.cells[0],
      destination.cells[0],
      SIMULATION_CONFIG.mapColumns,
      SIMULATION_CONFIG.mapRows,
      blocked,
    );
    if (route.length === 0) {
      throw new Error("No existe una ruta abierta entre los corrales.");
    }
  }
  const task: Task = {
    id: id("task", state),
    ranchId: state.ranch.id,
    dataMode: mode,
    createdAt: at(state),
    updatedAt: at(state),
    title: input.title,
    description: input.description,
    type: input.type,
    priority: input.priority ?? 3,
    status: "queued",
    assignedWorkerId: null,
    relatedEntityId: input.relatedEntityId ?? null,
    relatedEntityKind: input.relatedEntityKind ?? null,
    requiredResources: input.requiredResources ?? {},
    requiredEquipmentId: input.requiredEquipmentId ?? null,
    sourceId: input.sourceId ?? null,
    destinationId: input.destinationId ?? null,
    animalIds: input.animalIds ?? [],
    durationMinutes,
    progressMinutes: 0,
    startedAt: null,
    completedAt: null,
    cost: taskCost,
    result: null,
    failureReason: null,
    route,
  };
  state.tasks.unshift(task);
  return { state, task };
}

function sellAnimalMutable(state: GameState, mode: DataMode, animalId: string) {
  const animal = state.animals.find(
    (candidate) =>
      candidate.id === animalId &&
      candidate.dataMode === mode &&
      candidate.status === "active",
  );
  if (!animal) throw new Error("Animal no encontrado en el modo activo.");
  animal.estimatedSaleValue = estimateAnimalValue(animal);
  const saleValue = animal.estimatedSaleValue;
  const inWindow = isSaleReady(animal);
  animal.status = "sold";
  animal.soldAt = at(state);
  animal.corralId = null;
  animal.updatedAt = at(state);
  animal.history.unshift({
    id: `${animal.id}-sold-${state.clock.elapsedMinutes}`,
    at: at(state),
    label: "Venta registrada",
    detail: `Ingreso simulado de ${Math.round(saleValue).toLocaleString("es-MX")} MXN.`,
  });
  for (const alert of state.alerts.filter(
    (candidate) =>
      candidate.dataMode === mode &&
      candidate.sourceId === animal.id &&
      candidate.title.toLowerCase().includes("venta"),
  )) {
    alert.status = "resolved";
    alert.updatedAt = at(state);
  }
  state.ranch.cash = round(state.ranch.cash + saleValue);
  addTransaction(state, mode, {
    type: "income",
    category: "animal_sale",
    amount: saleValue,
    description: `Venta de ${animal.name ?? animal.earTag}`,
  });
  if (inWindow) state.scenario.animalSoldInWindow = true;
  updateScenario(state);
  return animal;
}

export function sellAnimal(
  original: GameState,
  animalId: string,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  sellAnimalMutable(state, mode, animalId);
  return state;
}

export function buyResource(
  original: GameState,
  type: ResourceType,
  quantity: number,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Ingresa una cantidad válida.");
  }
  const resource = getResource(state, mode, type);
  if (!resource) throw new Error("Recurso no encontrado en el modo activo.");
  if (resource.stock + quantity > resource.capacity) {
    throw new Error("La compra excede la capacidad de almacenamiento.");
  }
  const cost = round(quantity * resource.purchasePrice);
  if (state.ranch.cash < cost) throw new Error("Efectivo insuficiente.");
  state.ranch.cash = round(state.ranch.cash - cost);
  resource.stock = round(resource.stock + quantity);
  resource.updatedAt = at(state);
  resource.movements.unshift({
    id: id(`movement-${type}`, state),
    at: at(state),
    quantity,
    reason: "Compra entregada",
  });
  addTransaction(state, mode, {
    type: "expense",
    category:
      type === "water"
        ? "water"
        : ["diesel", "gasoline"].includes(type)
          ? "fuel"
          : type === "vaccines"
            ? "vaccines"
            : type === "medicine"
              ? "medicine"
              : type === "electricity"
                ? "electricity"
                : "feed",
    amount: cost,
    description: `Compra de ${quantity} ${resource.unit} de ${resource.name}`,
  });
  return state;
}

export function configureSimulation(
  original: GameState,
  input: {
    conceptionProbability: number;
    ration: { corn: number; alfalfa: number; straw: number };
  },
) {
  assertRanchMode(original, "simulation");
  if (original.settings.activeDataMode !== "simulation") {
    throw new Error(
      "Los parámetros automáticos solo se editan en modo simulación.",
    );
  }
  const values = [
    input.conceptionProbability,
    input.ration.corn,
    input.ration.alfalfa,
    input.ration.straw,
  ];
  if (
    values.some((value) => !Number.isFinite(value) || value < 0 || value > 1)
  ) {
    throw new Error("Cada porcentaje debe estar entre 0 y 100.");
  }
  const rationTotal =
    input.ration.corn + input.ration.alfalfa + input.ration.straw;
  if (Math.abs(rationTotal - 1) > 0.001) {
    throw new Error("La ración de maíz, alfalfa y paja debe sumar 100%.");
  }
  const state = clone(original);
  state.settings.conceptionProbability = input.conceptionProbability;
  state.settings.ration = { ...input.ration };
  return state;
}

export function toggleGate(
  original: GameState,
  gateId: string,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  const gate = state.gates.find(
    (candidate) => candidate.id === gateId && candidate.dataMode === mode,
  );
  if (!gate) throw new Error("Puerta no encontrada en el modo activo.");
  if (gate.condition < 25) throw new Error("La puerta requiere reparación.");
  gate.isOpen = !gate.isOpen;
  gate.updatedAt = at(state);
  return state;
}

export function purchaseParcel(
  original: GameState,
  parcelId: string,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  const parcel = state.parcels.find(
    (candidate) => candidate.id === parcelId && candidate.dataMode === mode,
  );
  if (!parcel || parcel.owned)
    throw new Error("La parcela no está disponible.");
  const adjacent = state.parcels.some(
    (candidate) =>
      candidate.dataMode === mode &&
      candidate.owned &&
      Math.abs(candidate.x - parcel.x) + Math.abs(candidate.y - parcel.y) === 1,
  );
  if (!adjacent) throw new Error("Solo puedes comprar parcelas adyacentes.");
  if (state.ranch.cash < parcel.price)
    throw new Error("Efectivo insuficiente.");
  parcel.owned = true;
  parcel.updatedAt = at(state);
  state.ranch.cash = round(state.ranch.cash - parcel.price);
  state.scenario.improvementCompleted = true;
  addTransaction(state, mode, {
    type: "expense",
    category: "land",
    amount: parcel.price,
    description: `Compra de parcela ${parcel.x + 1}-${parcel.y + 1}`,
  });
  updateScenario(state);
  return state;
}

export function buildStructure(
  original: GameState,
  type:
    | "feeder"
    | "trough"
    | "gate"
    | "corral_extension"
    | "water_tank"
    | "feed_storage",
  x: number,
  y: number,
  mode: DataMode,
) {
  assertRanchMode(original, mode);
  const state = clone(original);
  const parcel = state.parcels.find(
    (candidate) =>
      candidate.dataMode === mode &&
      candidate.x === x &&
      candidate.y === y &&
      candidate.owned,
  );
  if (!parcel)
    throw new Error("La celda debe estar dentro de una parcela propia.");
  if (
    state.structures.some(
      (structure) =>
        structure.dataMode === mode && structure.x === x && structure.y === y,
    ) ||
    state.gates.some(
      (gate) => gate.dataMode === mode && gate.x === x && gate.y === y,
    )
  ) {
    throw new Error("La celda ya está ocupada.");
  }
  const cost = SIMULATION_CONFIG.buildCosts[type];
  if (state.ranch.cash < cost) throw new Error("Efectivo insuficiente.");
  const nearestCorrals = state.corrals
    .filter((corral) => corral.dataMode === mode)
    .map((corral) => ({
      corral,
      distance: Math.min(
        ...corral.cells.map(
          (cell) => Math.abs(cell.x - x) + Math.abs(cell.y - y),
        ),
      ),
    }))
    .sort((left, right) => left.distance - right.distance);
  if (type === "gate") {
    state.gates.push({
      id: id("gate", state),
      ranchId: state.ranch.id,
      dataMode: mode,
      createdAt: at(state),
      updatedAt: at(state),
      name: "Nueva puerta",
      x,
      y,
      isOpen: false,
      condition: 100,
      connects: [
        nearestCorrals[0]?.corral.id ?? "yard",
        nearestCorrals[1]?.corral.id ?? "yard",
      ],
    });
    state.ranch.cash = round(state.ranch.cash - cost);
    state.scenario.improvementCompleted = true;
    addTransaction(state, mode, {
      type: "expense",
      category: "construction",
      amount: cost,
      description: "Construcción: gate",
    });
    updateScenario(state);
    return state;
  }
  const structureType = type === "feed_storage" ? "feed_warehouse" : type;
  const structureId = id(`structure-${type}`, state);
  const nearestCorral =
    type === "feeder" || type === "trough" || type === "corral_extension"
      ? (nearestCorrals[0]?.corral ?? null)
      : null;
  state.structures.push({
    id: structureId,
    ranchId: state.ranch.id,
    dataMode: mode,
    createdAt: at(state),
    updatedAt: at(state),
    type: structureType,
    name:
      type === "feeder"
        ? "Nuevo comedero"
        : type === "trough"
          ? "Nuevo bebedero"
          : type === "water_tank"
            ? "Tanque auxiliar"
            : type === "feed_storage"
              ? "Ampliación de almacén"
              : "Ampliación de corral",
    x,
    y,
    capacity:
      type === "feeder"
        ? 450
        : type === "trough"
          ? 3_000
          : type === "water_tank"
            ? 35_000
            : type === "feed_storage"
              ? 5_000
              : 8,
    occupancy: 0,
    condition: 100,
    maintenanceState: "good",
    corralId: nearestCorral?.id ?? null,
  });
  if (type === "feeder" && nearestCorral) {
    nearestCorral.feederStructureIds.push(structureId);
  }
  if (type === "trough" && nearestCorral) {
    nearestCorral.troughStructureIds.push(structureId);
  }
  if (type === "corral_extension" && nearestCorral) {
    nearestCorral.cells.push({ x, y });
    nearestCorral.capacity += 8;
  }
  if (type === "water_tank") {
    const water = getResource(state, mode, "water");
    if (water) water.capacity = round(water.capacity + 35_000);
  }
  if (type === "feed_storage") {
    for (const [resourceType, addedCapacity] of [
      ["corn", 2_000],
      ["alfalfa", 2_000],
      ["straw", 1_000],
    ] as const) {
      const resource = getResource(state, mode, resourceType);
      if (resource)
        resource.capacity = round(resource.capacity + addedCapacity);
    }
  }
  state.ranch.cash = round(state.ranch.cash - cost);
  state.scenario.improvementCompleted = true;
  addTransaction(state, mode, {
    type: "expense",
    category: "construction",
    amount: cost,
    description: `Construcción: ${type}`,
  });
  updateScenario(state);
  return state;
}

export function updateScenario(state: GameState) {
  const herd = activeAnimals(state, "simulation");
  const averageHealth =
    herd.length === 0
      ? 0
      : herd.reduce((total, animal) => total + animal.health, 0) / herd.length;
  const criticalWater = state.alerts.some(
    (alert) =>
      alert.dataMode === "simulation" &&
      alert.status === "active" &&
      alert.severity === "critical" &&
      alert.title.toLowerCase().includes("agua"),
  );
  state.scenario.daysCompleted = Math.min(30, state.clock.day - 1);
  state.scenario.objectives = [
    {
      key: "days",
      label: "Completar 30 días",
      complete: state.scenario.daysCompleted >= 30,
      detail: `${state.scenario.daysCompleted} / 30 días`,
    },
    {
      key: "cash",
      label: "Mantener efectivo positivo",
      complete: state.ranch.cash > 0,
      detail: `${Math.round(state.ranch.cash).toLocaleString("es-MX")} MXN`,
    },
    {
      key: "health",
      label: "Salud promedio ≥ 70",
      complete: averageHealth >= 70,
      detail: `${round(averageHealth, 1)}%`,
    },
    {
      key: "water",
      label: "Sin alerta crítica de agua",
      complete: !criticalWater,
      detail: criticalWater ? "Requiere atención" : "En control",
    },
    {
      key: "sale",
      label: "Vender en ventana óptima",
      complete: state.scenario.animalSoldInWindow,
      detail: state.scenario.animalSoldInWindow ? "Completado" : "Pendiente",
    },
    {
      key: "improvement",
      label: "Completar una mejora",
      complete: state.scenario.improvementCompleted,
      detail: state.scenario.improvementCompleted ? "Completado" : "Pendiente",
    },
  ];
  const allComplete = state.scenario.objectives.every(
    (objective) => objective.complete,
  );
  state.scenario.status = allComplete
    ? "success"
    : state.ranch.cash <= 0 || criticalWater
      ? "recovery"
      : "active";
}

const collectionKeys = [
  "animals",
  "resources",
  "workers",
  "equipment",
  "structures",
  "corrals",
  "gates",
  "parcels",
  "tasks",
  "transactions",
  "alerts",
] as const;

export function resetSimulation(original: GameState) {
  const fresh = createInitialGameState();
  for (const key of collectionKeys) {
    const realRecords = original[key].filter(
      (record) => record.dataMode === "real",
    );
    // The collections share BaseRecord but have distinct payload shapes.
    (fresh[key] as unknown[]).push(...structuredClone(realRecords));
  }
  fresh.settings = structuredClone(original.settings);
  fresh.ranch.name = original.settings.ranchName;
  fresh.ranch.currency = original.settings.currency;
  return fresh;
}
