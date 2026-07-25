import type {
  AnimalStage,
  BuildableStructureType,
  DataMode,
  EntityKind,
  Equipment,
  Selection,
  Structure,
  TaskType,
  TaskStatus,
  Worker,
} from "@/src/domain/types";

export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

export type WorkerVisualState =
  | "idle"
  | "planning"
  | "walkingToSource"
  | "collecting"
  | "walkingToTarget"
  | "working"
  | "driving"
  | "waiting"
  | "blocked"
  | "completed";

export type CattleVisualState =
  | "idle"
  | "look"
  | "walk"
  | "eat"
  | "drink"
  | "rest"
  | "agitated"
  | "chute"
  | "birth";

export interface SceneParcel {
  id: string;
  dataMode: DataMode;
  logical: { x: number; y: number };
  position: WorldPoint;
  owned: boolean;
  purchasable: boolean;
  price: number;
  selected: boolean;
}

export interface SceneStructure {
  id: string;
  dataMode: DataMode;
  type: Structure["type"];
  name: string;
  position: WorldPoint;
  logical: { x: number; y: number };
  fillRatio: number;
  condition: number;
  maintenanceState: Structure["maintenanceState"];
  selected: boolean;
}

export interface SceneGate {
  id: string;
  dataMode: DataMode;
  name: string;
  position: WorldPoint;
  logical: { x: number; y: number };
  isOpen: boolean;
  condition: number;
  selected: boolean;
}

export interface SceneAnimal {
  id: string;
  dataMode: DataMode;
  name: string;
  stage: AnimalStage;
  sex: "female" | "male";
  position: WorldPoint;
  homePosition: WorldPoint;
  visualState: CattleVisualState;
  health: number;
  hunger: number;
  thirst: number;
  stress: number;
  saleReady: boolean;
  selected: boolean;
}

export interface SceneWorker {
  id: string;
  dataMode: DataMode;
  name: string;
  role: Worker["role"];
  position: WorldPoint;
  homePosition: WorldPoint;
  visualState: WorkerVisualState;
  taskId: string | null;
  taskType: TaskType | null;
  taskStatus: TaskStatus | null;
  taskProgress: number;
  energy: number;
  available: boolean;
  selected: boolean;
}

export interface SceneEquipment {
  id: string;
  dataMode: DataMode;
  name: string;
  kind: Equipment["kind"];
  position: WorldPoint;
  homePosition: WorldPoint;
  taskId: string | null;
  moving: boolean;
  taskProgress: number;
  fuelLevel: number;
  condition: number;
  selected: boolean;
}

export interface ScenePath {
  id: string;
  points: WorldPoint[];
  progress: number;
  status: TaskStatus;
}

export interface SceneFence {
  id: string;
  position: WorldPoint;
  rotationY: number;
  material: "wood" | "metal";
}

export interface SceneCorralSign {
  id: string;
  name: string;
  position: WorldPoint;
}

export interface SceneReadModel {
  mode: DataMode;
  timeHour: number;
  parcels: SceneParcel[];
  structures: SceneStructure[];
  gates: SceneGate[];
  animals: SceneAnimal[];
  workers: SceneWorker[];
  equipment: SceneEquipment[];
  paths: ScenePath[];
  fences: SceneFence[];
  corralSigns: SceneCorralSign[];
  selection: Selection | null;
  activeAnimatedEntities: number;
}

export interface BuildPreview {
  active: boolean;
  type: BuildableStructureType;
  logical: { x: number; y: number } | null;
  rotation: 0 | 1 | 2 | 3;
  valid: boolean;
  reason: string;
}

export interface SceneInteractionIntent {
  kind: EntityKind;
  id: string;
}
