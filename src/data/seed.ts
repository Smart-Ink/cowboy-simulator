import {
  RESOURCE_LABELS,
  SIMULATION_CONFIG,
  stageFor,
} from "@/src/domain/config";
import type {
  Alert,
  Animal,
  BaseRecord,
  Corral,
  Equipment,
  FinancialTransaction,
  GameState,
  Gate,
  Parcel,
  Resource,
  ResourceType,
  Structure,
  Task,
  Worker,
} from "@/src/domain/types";

const RANCH_ID = "ranch-la-frontera-simulation";
const NOW = SIMULATION_CONFIG.startTime;

const base = (id: string): BaseRecord => ({
  id,
  ranchId: RANCH_ID,
  dataMode: "simulation",
  createdAt: NOW,
  updatedAt: NOW,
});

const daysAgo = (days: number) =>
  new Date(Date.parse(NOW) - days * 86_400_000).toISOString();

function animal(
  id: string,
  earTag: string,
  sex: "female" | "male",
  ageDays: number,
  weightKg: number,
  corralId: string,
  overrides: Partial<Animal> = {},
): Animal {
  const stage = stageFor(ageDays, sex);
  return {
    ...base(id),
    earTag,
    sex,
    birthDate: daysAgo(ageDays),
    ageDays,
    stage,
    weightKg,
    health: 88,
    hunger: 18,
    thirst: 16,
    stress: 14,
    bodyCondition: 74,
    corralId,
    motherId: null,
    fatherId: null,
    reproductiveState: sex === "female" && ageDays >= 600 ? "open" : "none",
    pregnancyProgressDays: null,
    vaccines: ["Clostridial"],
    medications: [],
    accumulatedCost: 12_500,
    estimatedSaleValue:
      weightKg * SIMULATION_CONFIG.marketPricePerKg[stage] * 0.96,
    status: "active",
    soldAt: null,
    history: [
      {
        id: `${id}-history-1`,
        at: daysAgo(14),
        label: "Revisión rutinaria",
        detail: "Condición estable; sin hallazgos clínicos.",
      },
    ],
    ...overrides,
  };
}

const animals: Animal[] = [
  animal("animal-f-calf-1", "LF-201", "female", 205, 212, "corral-north", {
    name: "Canela",
    bodyCondition: 82,
  }),
  animal("animal-f-calf-2", "LF-202", "female", 118, 128, "corral-north"),
  animal("animal-m-calf-1", "LF-203", "male", 195, 224, "corral-north", {
    name: "Relámpago",
  }),
  animal("animal-m-calf-2", "LF-204", "male", 92, 109, "corral-north"),
  animal("animal-heifer-1", "LF-301", "female", 420, 332, "corral-south"),
  animal("animal-heifer-2", "LF-302", "female", 510, 374, "corral-south"),
  animal("animal-steer-1", "LF-401", "male", 430, 366, "corral-north", {
    reproductiveState: "none",
  }),
  animal("animal-steer-2", "LF-402", "male", 560, 412, "corral-south", {
    reproductiveState: "none",
  }),
  animal("animal-cow-1", "LF-501", "female", 1_220, 522, "corral-south", {
    name: "Luna",
    reproductiveState: "pregnant",
    pregnancyProgressDays: 281,
    health: 94,
    bodyCondition: 80,
  }),
  animal("animal-cow-2", "LF-502", "female", 1_460, 548, "corral-south"),
  animal("animal-cow-3", "LF-503", "female", 1_050, 505, "corral-south"),
  animal("animal-bull-1", "LF-601", "male", 1_390, 792, "corral-south", {
    name: "Centinela",
  }),
];

const resourceSeed: Array<
  [ResourceType, number, number, string, number, number, number]
> = [
  ["corn", 3_000, 5_000, "kg", 7.4, 650, 37],
  ["alfalfa", 2_000, 4_000, "kg", 8.8, 500, 42],
  ["straw", 1_500, 3_000, "kg", 4.2, 400, 26],
  ["water", 40_000, 60_000, "L", 0.05, 9_000, 510],
  ["vaccines", 30, 80, "dosis", 115, 12, 0.3],
  ["medicine", 20, 60, "dosis", 165, 10, 0.2],
  ["diesel", 300, 600, "L", 25.8, 90, 12],
  ["gasoline", 250, 500, "L", 24.9, 75, 9],
  ["electricity", 1_000, 2_000, "kWh", 3.2, 250, 32],
];

const resources: Resource[] = resourceSeed.map(
  ([type, stock, capacity, unit, purchasePrice, reorderPoint, daily]) => ({
    ...base(`resource-${type}`),
    type,
    name: RESOURCE_LABELS[type],
    stock,
    capacity,
    unit,
    purchasePrice,
    reorderPoint,
    estimatedDailyConsumption: daily,
    movements: [
      {
        id: `movement-${type}-initial`,
        at: daysAgo(3),
        quantity: stock,
        reason: "Inventario inicial de demostración",
      },
    ],
  }),
);

const corrals: Corral[] = [
  {
    ...base("corral-north"),
    name: "Corral Norte",
    cells: [
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
    ],
    capacity: 14,
    feederStructureIds: ["structure-feeder-north"],
    troughStructureIds: ["structure-trough-north"],
  },
  {
    ...base("corral-south"),
    name: "Corral Sur",
    cells: [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 5, y: 6 },
      { x: 6, y: 6 },
    ],
    capacity: 18,
    feederStructureIds: ["structure-feeder-south"],
    troughStructureIds: ["structure-trough-south"],
  },
];

const structures: Structure[] = [
  {
    ...base("structure-alley"),
    type: "cattle_alley",
    name: "Manga ganadera",
    x: 4,
    y: 4,
    capacity: 4,
    occupancy: 0,
    condition: 91,
    maintenanceState: "good",
    corralId: null,
  },
  {
    ...base("structure-chute"),
    type: "squeeze_chute",
    name: "Trampa de manejo",
    x: 4,
    y: 5,
    capacity: 1,
    occupancy: 0,
    condition: 84,
    maintenanceState: "good",
    corralId: null,
  },
  {
    ...base("structure-feed-warehouse"),
    type: "feed_warehouse",
    name: "Almacén de forraje",
    x: 1,
    y: 6,
    capacity: 12_000,
    occupancy: 6_500,
    condition: 88,
    maintenanceState: "good",
    corralId: null,
  },
  {
    ...base("structure-water-tank"),
    type: "water_tank",
    name: "Tanque principal",
    x: 7,
    y: 2,
    capacity: 60_000,
    occupancy: 40_000,
    condition: 93,
    maintenanceState: "good",
    corralId: null,
  },
  {
    ...base("structure-feeder-north"),
    type: "feeder",
    name: "Comedero Norte",
    x: 2,
    y: 3,
    capacity: 450,
    occupancy: 280,
    condition: 86,
    maintenanceState: "good",
    corralId: "corral-north",
  },
  {
    ...base("structure-feeder-south"),
    type: "feeder",
    name: "Comedero Sur",
    x: 6,
    y: 5,
    capacity: 600,
    occupancy: 350,
    condition: 78,
    maintenanceState: "good",
    corralId: "corral-south",
  },
  {
    ...base("structure-trough-north"),
    type: "trough",
    name: "Bebedero Norte",
    x: 3,
    y: 4,
    capacity: 2_500,
    occupancy: 1_900,
    condition: 89,
    maintenanceState: "good",
    corralId: "corral-north",
  },
  {
    ...base("structure-trough-south"),
    type: "trough",
    name: "Bebedero Sur",
    x: 5,
    y: 6,
    capacity: 3_500,
    occupancy: 2_400,
    condition: 83,
    maintenanceState: "good",
    corralId: "corral-south",
  },
];

const gates: Gate[] = [
  {
    ...base("gate-north-west"),
    name: "Puerta Norte",
    x: 2,
    y: 2,
    isOpen: true,
    condition: 92,
    connects: ["yard", "corral-north"],
  },
  {
    ...base("gate-north-east"),
    name: "Puerta de manga",
    x: 4,
    y: 3,
    isOpen: true,
    condition: 76,
    connects: ["corral-north", "alley"],
  },
  {
    ...base("gate-south-west"),
    name: "Puerta Sur",
    x: 4,
    y: 6,
    isOpen: false,
    condition: 68,
    connects: ["alley", "corral-south"],
  },
  {
    ...base("gate-south-east"),
    name: "Puerta de embarque",
    x: 7,
    y: 6,
    isOpen: true,
    condition: 88,
    connects: ["corral-south", "shipping"],
  },
];

const workers: Worker[] = [
  {
    ...base("worker-foreman"),
    name: "Mateo Herrera",
    role: "foreman",
    wagePerDay: 850,
    energy: 92,
    experience: 88,
    skills: ["Inspección", "Priorización", "Manejo básico"],
    available: true,
    currentTaskId: null,
    location: { x: 3, y: 2 },
    taskHistory: [],
  },
  {
    ...base("worker-ranch-hand"),
    name: "Sofía Reyes",
    role: "ranch_hand",
    wagePerDay: 720,
    energy: 96,
    experience: 79,
    skills: ["Manejo de ganado", "Reparación", "Maquinaria", "Sanidad"],
    available: true,
    currentTaskId: null,
    location: { x: 6, y: 4 },
    taskHistory: [],
  },
];

const equipment: Equipment[] = [
  {
    ...base("equipment-tractor"),
    name: "Tractor Valiente",
    kind: "tractor",
    fuelType: "diesel",
    fuelLevel: 72,
    condition: 74,
    operatingHours: 468,
    maintenanceThreshold: 500,
    location: { x: 2, y: 7 },
    available: true,
    currentTaskId: null,
    maintenanceHistory: [],
  },
  {
    ...base("equipment-pickup"),
    name: "Pickup Frontera",
    kind: "pickup",
    fuelType: "gasoline",
    fuelLevel: 81,
    condition: 87,
    operatingHours: 232,
    maintenanceThreshold: 350,
    location: { x: 3, y: 7 },
    available: true,
    currentTaskId: null,
    maintenanceHistory: [],
  },
];

const tasks: Task[] = [
  {
    ...base("task-feed-north"),
    title: "Rellenar comedero norte",
    description: "Preparar la ración y llevarla al Corral Norte.",
    type: "feed_corral",
    priority: 3,
    status: "queued",
    assignedWorkerId: null,
    relatedEntityId: "structure-feeder-north",
    relatedEntityKind: "structure",
    requiredResources: { corn: 56, alfalfa: 64, straw: 40 },
    requiredEquipmentId: "equipment-tractor",
    sourceId: "structure-feed-warehouse",
    destinationId: "structure-feeder-north",
    animalIds: [],
    durationMinutes: 90,
    progressMinutes: 0,
    startedAt: null,
    completedAt: null,
    cost: 0,
    result: null,
    failureReason: null,
    route: [],
  },
  {
    ...base("task-inspect-luna"),
    title: "Revisar preñez de Luna",
    description: "Confirmar condición y proximidad del parto.",
    type: "pregnancy_check",
    priority: 4,
    status: "queued",
    assignedWorkerId: null,
    relatedEntityId: "animal-cow-1",
    relatedEntityKind: "animal",
    requiredResources: {},
    requiredEquipmentId: null,
    sourceId: null,
    destinationId: null,
    animalIds: ["animal-cow-1"],
    durationMinutes: 60,
    progressMinutes: 0,
    startedAt: null,
    completedAt: null,
    cost: 0,
    result: null,
    failureReason: null,
    route: [],
  },
];

const transactions: FinancialTransaction[] = [
  {
    ...base("transaction-seed-feed"),
    type: "expense",
    category: "feed",
    amount: 18_450,
    description: "Compra mensual de forraje",
    occurredAt: daysAgo(8),
  },
  {
    ...base("transaction-seed-fuel"),
    type: "expense",
    category: "fuel",
    amount: 4_920,
    description: "Abastecimiento de combustible",
    occurredAt: daysAgo(5),
  },
  {
    ...base("transaction-seed-cattle"),
    type: "income",
    category: "animal_sale",
    amount: 29_800,
    description: "Venta simulada anterior al inicio",
    occurredAt: daysAgo(20),
  },
];

const alerts: Alert[] = [
  {
    ...base("alert-pregnancy-due"),
    severity: "high",
    title: "Parto próximo",
    message: "Luna puede parir dentro de los próximos dos días.",
    sourceId: "animal-cow-1",
    status: "active",
    recommendedAction: "Asignar revisión de preñez y vigilar el Corral Sur.",
    route: "cattle",
  },
  {
    ...base("alert-sale-ready"),
    severity: "medium",
    title: "Ventana óptima de venta",
    message: "Canela y Relámpago cumplen criterios de venta simulada.",
    sourceId: "animal-f-calf-1",
    status: "active",
    recommendedAction: "Comparar valor estimado y flujo de efectivo.",
    route: "cattle",
  },
  {
    ...base("alert-gate-condition"),
    severity: "low",
    title: "Revisión preventiva de puerta",
    message: "La Puerta Sur está al 68% de condición.",
    sourceId: "gate-south-west",
    status: "active",
    recommendedAction: "Programar reparación antes de un movimiento grande.",
    route: "tasks",
  },
];

const parcels: Parcel[] = [];
for (let y = 0; y < SIMULATION_CONFIG.mapRows; y += 1) {
  for (let x = 0; x < SIMULATION_CONFIG.mapColumns; x += 1) {
    const owned = x >= 1 && x <= 7 && y >= 2 && y <= 7;
    const distance = Math.abs(x - 4) + Math.abs(y - 4);
    parcels.push({
      ...base(`parcel-${x}-${y}`),
      x,
      y,
      owned,
      price: Math.round(6_500 * (1 + distance * 0.08)),
    });
  }
}

export function createInitialGameState(): GameState {
  return structuredClone({
    schemaVersion: 2,
    ranch: {
      ...base(RANCH_ID),
      name: "Rancho La Frontera",
      currency: "MXN",
      cash: SIMULATION_CONFIG.startCash,
      initialCenter: { x: 4, y: 4 },
    },
    clock: {
      currentTime: NOW,
      elapsedMinutes: 0,
      day: 1,
      speed: 0,
      seed: 2_608_173,
      lastSixHourIndex: 0,
      lastDailyIndex: 0,
    },
    settings: {
      ranchName: "Rancho La Frontera",
      currency: "MXN",
      activeDataMode: "simulation",
      persistenceMode: "local",
      onboardingDismissed: false,
      ration: { ...SIMULATION_CONFIG.defaultRation },
      conceptionProbability: SIMULATION_CONFIG.conceptionProbability,
      autosaveSeconds: 20,
      qualityTier: "auto",
      audio: {
        muted: false,
        master: 0.7,
        ambient: 0.35,
        sfx: 0.75,
      },
    },
    animals,
    resources,
    workers,
    equipment,
    structures,
    corrals,
    gates,
    parcels,
    tasks,
    transactions,
    alerts,
    scenario: {
      ...base("scenario-first-30-days"),
      startedAt: NOW,
      status: "active",
      daysCompleted: 0,
      animalSoldInWindow: false,
      improvementCompleted: false,
      objectives: [],
    },
  } satisfies GameState);
}
