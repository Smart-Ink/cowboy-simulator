export type DataMode = "simulation" | "real";
export type QualityTier = "auto" | "high" | "medium" | "low";
export type BuildableStructureType =
  | "feeder"
  | "trough"
  | "gate"
  | "corral_extension"
  | "water_tank"
  | "feed_storage";
export type Sex = "female" | "male";
export type AnimalStage =
  "becerra" | "becerro" | "vaquilla" | "torete" | "vaca" | "toro";
export type ReproductiveState = "none" | "open" | "pregnant" | "postpartum";
export type TaskStatus =
  | "queued"
  | "assigned"
  | "in_progress"
  | "blocked"
  | "completed"
  | "failed"
  | "cancelled";
export type TaskType =
  | "feed_corral"
  | "fill_trough"
  | "buy_feed"
  | "move_cattle"
  | "inspect_animal"
  | "vaccinate"
  | "medicate"
  | "attach_tag"
  | "pregnancy_check"
  | "repair_gate"
  | "maintain_tractor"
  | "sell_animal";
export type ResourceType =
  | "corn"
  | "alfalfa"
  | "straw"
  | "water"
  | "vaccines"
  | "medicine"
  | "diesel"
  | "gasoline"
  | "electricity";
export type AlertSeverity = "info" | "low" | "medium" | "high" | "critical";
export type EntityKind =
  | "animal"
  | "worker"
  | "equipment"
  | "structure"
  | "corral"
  | "gate"
  | "parcel"
  | "resource";
export type RouteKey =
  | "ranch"
  | "cattle"
  | "resources"
  | "tasks"
  | "workers"
  | "equipment"
  | "finances"
  | "scenarios"
  | "settings";

export interface BaseRecord {
  id: string;
  ranchId: string;
  dataMode: DataMode;
  createdAt: string;
  updatedAt: string;
}

export interface StatusHistory {
  id: string;
  at: string;
  label: string;
  detail: string;
}

export interface Ranch extends BaseRecord {
  name: string;
  currency: string;
  cash: number;
  initialCenter: { x: number; y: number };
}

export interface SimulationClock {
  currentTime: string;
  elapsedMinutes: number;
  day: number;
  speed: 0 | 1 | 4 | 12;
  seed: number;
  lastSixHourIndex: number;
  lastDailyIndex: number;
}

export interface Animal extends BaseRecord {
  earTag: string;
  name?: string;
  sex: Sex;
  birthDate: string;
  ageDays: number;
  stage: AnimalStage;
  weightKg: number;
  health: number;
  hunger: number;
  thirst: number;
  stress: number;
  bodyCondition: number;
  corralId: string | null;
  motherId: string | null;
  fatherId: string | null;
  reproductiveState: ReproductiveState;
  pregnancyProgressDays: number | null;
  vaccines: string[];
  medications: string[];
  accumulatedCost: number;
  estimatedSaleValue: number;
  status: "active" | "sold";
  soldAt: string | null;
  history: StatusHistory[];
}

export interface ResourceMovement {
  id: string;
  at: string;
  quantity: number;
  reason: string;
  taskId?: string;
}

export interface Resource extends BaseRecord {
  type: ResourceType;
  name: string;
  stock: number;
  capacity: number;
  unit: string;
  purchasePrice: number;
  reorderPoint: number;
  estimatedDailyConsumption: number;
  movements: ResourceMovement[];
}

export interface Worker extends BaseRecord {
  name: string;
  role: "foreman" | "ranch_hand";
  wagePerDay: number;
  energy: number;
  experience: number;
  skills: string[];
  available: boolean;
  currentTaskId: string | null;
  location: { x: number; y: number };
  taskHistory: string[];
}

export interface Equipment extends BaseRecord {
  name: string;
  kind: "tractor" | "pickup";
  fuelType: "diesel" | "gasoline";
  fuelLevel: number;
  condition: number;
  operatingHours: number;
  maintenanceThreshold: number;
  location: { x: number; y: number };
  available: boolean;
  currentTaskId: string | null;
  maintenanceHistory: StatusHistory[];
}

export interface Structure extends BaseRecord {
  type:
    | "cattle_alley"
    | "squeeze_chute"
    | "feed_warehouse"
    | "water_tank"
    | "feeder"
    | "trough"
    | "corral_extension";
  name: string;
  x: number;
  y: number;
  capacity: number;
  occupancy: number;
  condition: number;
  maintenanceState: "good" | "due" | "damaged";
  corralId: string | null;
}

export interface Corral extends BaseRecord {
  name: string;
  cells: Array<{ x: number; y: number }>;
  capacity: number;
  feederStructureIds: string[];
  troughStructureIds: string[];
}

export interface Gate extends BaseRecord {
  name: string;
  x: number;
  y: number;
  isOpen: boolean;
  condition: number;
  connects: [string, string];
}

export interface Parcel extends BaseRecord {
  x: number;
  y: number;
  owned: boolean;
  price: number;
}

export interface Task extends BaseRecord {
  title: string;
  description: string;
  type: TaskType;
  priority: 1 | 2 | 3 | 4 | 5;
  status: TaskStatus;
  assignedWorkerId: string | null;
  relatedEntityId: string | null;
  relatedEntityKind: EntityKind | null;
  requiredResources: Partial<Record<ResourceType, number>>;
  requiredEquipmentId: string | null;
  sourceId: string | null;
  destinationId: string | null;
  animalIds: string[];
  durationMinutes: number;
  progressMinutes: number;
  startedAt: string | null;
  completedAt: string | null;
  cost: number;
  result: string | null;
  failureReason: string | null;
  route: Array<{ x: number; y: number }>;
}

export interface FinancialTransaction extends BaseRecord {
  type: "income" | "expense";
  category:
    | "animal_sale"
    | "feed"
    | "water"
    | "cattle"
    | "medicine"
    | "vaccines"
    | "fuel"
    | "electricity"
    | "wages"
    | "repairs"
    | "construction"
    | "land";
  amount: number;
  description: string;
  occurredAt: string;
}

export interface Alert extends BaseRecord {
  severity: AlertSeverity;
  title: string;
  message: string;
  sourceId: string | null;
  status: "active" | "acknowledged" | "resolved";
  recommendedAction: string;
  route: RouteKey;
}

export interface ScenarioProgress extends BaseRecord {
  startedAt: string;
  status: "active" | "success" | "recovery";
  daysCompleted: number;
  animalSoldInWindow: boolean;
  improvementCompleted: boolean;
  objectives: Array<{
    key: string;
    label: string;
    complete: boolean;
    detail: string;
  }>;
}

export interface GameSettings {
  ranchName: string;
  currency: string;
  activeDataMode: DataMode;
  persistenceMode: "local" | "supabase";
  onboardingDismissed: boolean;
  ration: {
    corn: number;
    alfalfa: number;
    straw: number;
  };
  conceptionProbability: number;
  autosaveSeconds: number;
  qualityTier: QualityTier;
  audio: {
    muted: boolean;
    master: number;
    ambient: number;
    sfx: number;
  };
}

export interface GameState {
  schemaVersion: 2;
  ranch: Ranch;
  clock: SimulationClock;
  settings: GameSettings;
  animals: Animal[];
  resources: Resource[];
  workers: Worker[];
  equipment: Equipment[];
  structures: Structure[];
  corrals: Corral[];
  gates: Gate[];
  parcels: Parcel[];
  tasks: Task[];
  transactions: FinancialTransaction[];
  alerts: Alert[];
  scenario: ScenarioProgress;
}

export interface Selection {
  kind: EntityKind;
  id: string;
}

export interface SimulationResult {
  state: GameState;
  events: string[];
}
