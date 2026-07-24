import type {
  Animal,
  DataMode,
  GameState,
  Resource,
  ResourceMovement,
  StatusHistory,
} from "@/src/domain/types";

export type SupabaseRow = Record<string, unknown>;

const text = (row: SupabaseRow, key: string) => String(row[key] ?? "");
const number = (row: SupabaseRow, key: string) => Number(row[key] ?? 0);
const nullableText = (row: SupabaseRow, key: string) =>
  row[key] == null ? null : String(row[key]);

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
