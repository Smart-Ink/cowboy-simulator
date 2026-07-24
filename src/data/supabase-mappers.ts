import type {
  Alert,
  Animal,
  Corral,
  DataMode,
  Equipment,
  FinancialTransaction,
  GameState,
  Gate,
  Parcel,
  Ranch,
  Resource,
  ResourceMovement,
  ScenarioProgress,
  StatusHistory,
  Structure,
  Task,
  Worker,
} from "@/src/domain/types";

export type SupabaseRow = Record<string, unknown>;

const text = (row: SupabaseRow, key: string) => String(row[key] ?? "");
const number = (row: SupabaseRow, key: string) => Number(row[key] ?? 0);
const nullableText = (row: SupabaseRow, key: string) =>
  row[key] == null ? null : String(row[key]);
const boolean = (row: SupabaseRow, key: string) => Boolean(row[key]);
const stringArray = (value: unknown) =>
  Array.isArray(value) ? value.map(String) : [];
const position = (value: unknown) => {
  const candidate =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  return {
    x: Number(candidate.x ?? 0),
    y: Number(candidate.y ?? 0),
  };
};
const positions = (value: unknown) =>
  Array.isArray(value) ? value.map(position) : [];

function mode(row: SupabaseRow): DataMode {
  return row.data_mode === "real" ? "real" : "simulation";
}

function history(value: unknown): StatusHistory[] {
  return Array.isArray(value) ? (value as StatusHistory[]) : [];
}

export function mapAnimalRow(row: SupabaseRow): Animal {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    earTag: text(row, "ear_tag"),
    name: row.name == null ? undefined : String(row.name),
    sex: row.sex === "male" ? "male" : "female",
    birthDate: text(row, "birth_date"),
    ageDays: number(row, "age_days"),
    stage: text(row, "stage") as Animal["stage"],
    weightKg: number(row, "weight_kg"),
    health: number(row, "health"),
    hunger: number(row, "hunger"),
    thirst: number(row, "thirst"),
    stress: number(row, "stress"),
    bodyCondition: number(row, "body_condition"),
    corralId: nullableText(row, "corral_id"),
    motherId: nullableText(row, "mother_id"),
    fatherId: nullableText(row, "father_id"),
    reproductiveState: text(
      row,
      "reproductive_state",
    ) as Animal["reproductiveState"],
    pregnancyProgressDays:
      row.pregnancy_progress_days == null
        ? null
        : number(row, "pregnancy_progress_days"),
    vaccines: Array.isArray(row.vaccines) ? row.vaccines.map(String) : [],
    medications: Array.isArray(row.medications)
      ? row.medications.map(String)
      : [],
    accumulatedCost: number(row, "accumulated_cost"),
    estimatedSaleValue: number(row, "estimated_sale_value"),
    status: row.status === "sold" ? "sold" : "active",
    soldAt: nullableText(row, "sold_at"),
    history: history(row.status_history),
  };
}

export function mapResourceRow(row: SupabaseRow): Resource {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    type: text(row, "type") as Resource["type"],
    name: text(row, "name"),
    stock: number(row, "stock"),
    capacity: number(row, "capacity"),
    unit: text(row, "unit"),
    purchasePrice: number(row, "purchase_price"),
    reorderPoint: number(row, "reorder_point"),
    estimatedDailyConsumption: number(row, "estimated_daily_consumption"),
    movements: Array.isArray(row.movement_history)
      ? (row.movement_history as ResourceMovement[])
      : [],
  };
}

export function mapRanchRow(row: SupabaseRow): Ranch {
  const settings =
    row.settings && typeof row.settings === "object"
      ? (row.settings as Record<string, unknown>)
      : {};
  return {
    id: text(row, "id"),
    ranchId: text(row, "id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    name: text(row, "name"),
    currency: text(row, "currency"),
    cash: number(row, "cash"),
    initialCenter: position(settings.initialCenter),
  };
}

export function mapParcelRow(row: SupabaseRow): Parcel {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    x: number(row, "grid_x"),
    y: number(row, "grid_y"),
    owned: boolean(row, "owned"),
    price: number(row, "price"),
  };
}

export function mapCorralRow(row: SupabaseRow): Corral {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    name: text(row, "name"),
    cells: positions(row.cells),
    capacity: number(row, "capacity"),
    feederStructureIds: stringArray(row.feeder_structure_ids),
    troughStructureIds: stringArray(row.trough_structure_ids),
  };
}

export function mapGateRow(row: SupabaseRow): Gate {
  const connects = stringArray(row.connects);
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    name: text(row, "name"),
    x: number(row, "grid_x"),
    y: number(row, "grid_y"),
    isOpen: boolean(row, "is_open"),
    condition: number(row, "condition"),
    connects: [connects[0] ?? "yard", connects[1] ?? "yard"],
  };
}

export function mapStructureRow(row: SupabaseRow): Structure {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    type: text(row, "type") as Structure["type"],
    name: text(row, "name"),
    x: number(row, "grid_x"),
    y: number(row, "grid_y"),
    capacity: number(row, "capacity"),
    occupancy: number(row, "occupancy"),
    condition: number(row, "condition"),
    maintenanceState: text(
      row,
      "maintenance_state",
    ) as Structure["maintenanceState"],
    corralId: nullableText(row, "corral_id"),
  };
}

export function mapWorkerRow(row: SupabaseRow): Worker {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    name: text(row, "name"),
    role: text(row, "role") as Worker["role"],
    wagePerDay: number(row, "wage_per_day"),
    energy: number(row, "energy"),
    experience: number(row, "experience"),
    skills: stringArray(row.skills),
    available: boolean(row, "available"),
    currentTaskId: nullableText(row, "current_task_id"),
    location: position(row.location),
    taskHistory: stringArray(row.task_history),
  };
}

export function mapEquipmentRow(row: SupabaseRow): Equipment {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    name: text(row, "name"),
    kind: text(row, "kind") as Equipment["kind"],
    fuelType: text(row, "fuel_type") as Equipment["fuelType"],
    fuelLevel: number(row, "fuel_level"),
    condition: number(row, "condition"),
    operatingHours: number(row, "operating_hours"),
    maintenanceThreshold: number(row, "maintenance_threshold"),
    location: position(row.location),
    available: boolean(row, "available"),
    currentTaskId: nullableText(row, "current_task_id"),
    maintenanceHistory: history(row.maintenance_history),
  };
}

export function mapTaskRow(row: SupabaseRow): Task {
  const requiredResources =
    row.required_resources && typeof row.required_resources === "object"
      ? (row.required_resources as Task["requiredResources"])
      : {};
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    title: text(row, "title"),
    description: text(row, "description"),
    type: text(row, "type") as Task["type"],
    priority: number(row, "priority") as Task["priority"],
    status: text(row, "status") as Task["status"],
    assignedWorkerId: nullableText(row, "assigned_worker_id"),
    relatedEntityId: nullableText(row, "related_entity_id"),
    relatedEntityKind: nullableText(
      row,
      "related_entity_kind",
    ) as Task["relatedEntityKind"],
    requiredResources,
    requiredEquipmentId: nullableText(row, "required_equipment_id"),
    sourceId: nullableText(row, "source_id"),
    destinationId: nullableText(row, "destination_id"),
    animalIds: stringArray(row.animal_ids),
    durationMinutes: number(row, "duration_minutes"),
    progressMinutes: number(row, "progress_minutes"),
    startedAt: nullableText(row, "start_time"),
    completedAt: nullableText(row, "completion_time"),
    cost: number(row, "cost"),
    result: nullableText(row, "result"),
    failureReason: nullableText(row, "failure_reason"),
    route: positions(row.route),
  };
}

export function mapFinancialTransactionRow(
  row: SupabaseRow,
): FinancialTransaction {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    type: text(row, "type") as FinancialTransaction["type"],
    category: text(row, "category") as FinancialTransaction["category"],
    amount: number(row, "amount"),
    description: text(row, "description"),
    occurredAt: text(row, "occurred_at"),
  };
}

export function mapAlertRow(row: SupabaseRow): Alert {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    severity: text(row, "severity") as Alert["severity"],
    title: text(row, "title"),
    message: text(row, "message"),
    sourceId: nullableText(row, "source_id"),
    status: text(row, "status") as Alert["status"],
    recommendedAction: text(row, "recommended_action"),
    route: text(row, "route") as Alert["route"],
  };
}

export function mapScenarioProgressRow(row: SupabaseRow): ScenarioProgress {
  return {
    id: text(row, "id"),
    ranchId: text(row, "ranch_id"),
    dataMode: mode(row),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
    startedAt: text(row, "started_at"),
    status: text(row, "status") as ScenarioProgress["status"],
    daysCompleted: number(row, "days_completed"),
    animalSoldInWindow: boolean(row, "animal_sold_in_window"),
    improvementCompleted: boolean(row, "improvement_completed"),
    objectives: Array.isArray(row.objectives)
      ? (row.objectives as ScenarioProgress["objectives"])
      : [],
  };
}

export function toSimulationStateRow(
  state: GameState,
  ranchId: string,
  dataMode: DataMode,
) {
  return {
    id: `${ranchId}-${dataMode}`,
    ranch_id: ranchId,
    data_mode: dataMode,
    snapshot: state,
    schema_version: state.schemaVersion,
    current_time: state.clock.currentTime,
    random_seed: state.clock.seed,
  };
}
