import { z } from "zod";
import type { GameState } from "./types";

export const dataModeSchema = z.enum(["simulation", "real"]);
const isoDateTime = z.string().datetime();
const percentage = z.number().finite().min(0).max(100);
const nonnegativeNumber = z.number().finite().nonnegative();
const nonnegativeInteger = z.number().int().nonnegative();
const positionSchema = z
  .object({
    x: z.number().int().nonnegative(),
    y: z.number().int().nonnegative(),
  })
  .strict();

const baseRecordSchema = z
  .object({
    id: z.string().min(1).max(200),
    ranchId: z.string().min(1).max(200),
    dataMode: dataModeSchema,
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
  })
  .strict();

const statusHistorySchema = z
  .object({
    id: z.string().min(1).max(250),
    at: isoDateTime,
    label: z.string().min(1).max(200),
    detail: z.string().min(1).max(2_000),
  })
  .strict();

const resourceMovementSchema = z
  .object({
    id: z.string().min(1).max(250),
    at: isoDateTime,
    quantity: z.number().finite(),
    reason: z.string().min(1).max(500),
    taskId: z.string().min(1).max(200).optional(),
  })
  .strict();

const animalStageSchema = z.enum([
  "becerra",
  "becerro",
  "vaquilla",
  "torete",
  "vaca",
  "toro",
]);
const resourceTypeSchema = z.enum([
  "corn",
  "alfalfa",
  "straw",
  "water",
  "vaccines",
  "medicine",
  "diesel",
  "gasoline",
  "electricity",
]);
const taskTypeSchema = z.enum([
  "feed_corral",
  "fill_trough",
  "buy_feed",
  "move_cattle",
  "inspect_animal",
  "vaccinate",
  "medicate",
  "attach_tag",
  "pregnancy_check",
  "repair_gate",
  "maintain_tractor",
  "sell_animal",
]);
const taskStatusSchema = z.enum([
  "queued",
  "assigned",
  "in_progress",
  "blocked",
  "completed",
  "failed",
  "cancelled",
]);
const entityKindSchema = z.enum([
  "animal",
  "worker",
  "equipment",
  "structure",
  "corral",
  "gate",
  "parcel",
  "resource",
]);
const routeSchema = z.enum([
  "ranch",
  "cattle",
  "resources",
  "tasks",
  "workers",
  "equipment",
  "finances",
  "scenarios",
  "settings",
]);

const ranchSchema = baseRecordSchema.extend({
  name: z.string().trim().min(1).max(100),
  currency: z.string().regex(/^[A-Z]{3}$/),
  cash: z.number().finite(),
  initialCenter: positionSchema,
});

const animalSchema = baseRecordSchema.extend({
  earTag: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(100).optional(),
  sex: z.enum(["female", "male"]),
  birthDate: isoDateTime,
  ageDays: nonnegativeInteger,
  stage: animalStageSchema,
  weightKg: nonnegativeNumber,
  health: percentage,
  hunger: percentage,
  thirst: percentage,
  stress: percentage,
  bodyCondition: percentage,
  corralId: z.string().min(1).max(200).nullable(),
  motherId: z.string().min(1).max(200).nullable(),
  fatherId: z.string().min(1).max(200).nullable(),
  reproductiveState: z.enum(["none", "open", "pregnant", "postpartum"]),
  pregnancyProgressDays: nonnegativeInteger.nullable(),
  vaccines: z.array(z.string().min(1).max(200)).max(500),
  medications: z.array(z.string().min(1).max(200)).max(500),
  accumulatedCost: nonnegativeNumber,
  estimatedSaleValue: nonnegativeNumber,
  status: z.enum(["active", "sold"]),
  soldAt: isoDateTime.nullable(),
  history: z.array(statusHistorySchema).max(5_000),
});

const resourceSchema = baseRecordSchema.extend({
  type: resourceTypeSchema,
  name: z.string().trim().min(1).max(100),
  stock: nonnegativeNumber,
  capacity: nonnegativeNumber,
  unit: z.string().trim().min(1).max(30),
  purchasePrice: nonnegativeNumber,
  reorderPoint: nonnegativeNumber,
  estimatedDailyConsumption: nonnegativeNumber,
  movements: z.array(resourceMovementSchema).max(10_000),
});

const workerSchema = baseRecordSchema.extend({
  name: z.string().trim().min(1).max(100),
  role: z.enum(["foreman", "ranch_hand"]),
  wagePerDay: nonnegativeNumber,
  energy: percentage,
  experience: percentage,
  skills: z.array(z.string().min(1).max(100)).max(100),
  available: z.boolean(),
  currentTaskId: z.string().min(1).max(200).nullable(),
  location: positionSchema,
  taskHistory: z.array(z.string().min(1).max(200)).max(10_000),
});

const equipmentSchema = baseRecordSchema.extend({
  name: z.string().trim().min(1).max(100),
  kind: z.enum(["tractor", "pickup"]),
  fuelType: z.enum(["diesel", "gasoline"]),
  fuelLevel: percentage,
  condition: percentage,
  operatingHours: nonnegativeNumber,
  maintenanceThreshold: nonnegativeNumber,
  location: positionSchema,
  available: z.boolean(),
  currentTaskId: z.string().min(1).max(200).nullable(),
  maintenanceHistory: z.array(statusHistorySchema).max(5_000),
});

const structureSchema = baseRecordSchema.extend({
  type: z.enum([
    "cattle_alley",
    "squeeze_chute",
    "feed_warehouse",
    "water_tank",
    "feeder",
    "trough",
    "corral_extension",
  ]),
  name: z.string().trim().min(1).max(100),
  x: nonnegativeInteger,
  y: nonnegativeInteger,
  capacity: nonnegativeNumber,
  occupancy: nonnegativeNumber,
  condition: percentage,
  maintenanceState: z.enum(["good", "due", "damaged"]),
  corralId: z.string().min(1).max(200).nullable(),
});

const corralSchema = baseRecordSchema.extend({
  name: z.string().trim().min(1).max(100),
  cells: z.array(positionSchema).min(1).max(120),
  capacity: nonnegativeInteger,
  feederStructureIds: z.array(z.string().min(1).max(200)).max(100),
  troughStructureIds: z.array(z.string().min(1).max(200)).max(100),
});

const gateSchema = baseRecordSchema.extend({
  name: z.string().trim().min(1).max(100),
  x: nonnegativeInteger,
  y: nonnegativeInteger,
  isOpen: z.boolean(),
  condition: percentage,
  connects: z.tuple([z.string().min(1).max(200), z.string().min(1).max(200)]),
});

const parcelSchema = baseRecordSchema.extend({
  x: nonnegativeInteger,
  y: nonnegativeInteger,
  owned: z.boolean(),
  price: nonnegativeNumber,
});

const requiredResourcesSchema = z
  .object({
    corn: nonnegativeNumber.optional(),
    alfalfa: nonnegativeNumber.optional(),
    straw: nonnegativeNumber.optional(),
    water: nonnegativeNumber.optional(),
    vaccines: nonnegativeNumber.optional(),
    medicine: nonnegativeNumber.optional(),
    diesel: nonnegativeNumber.optional(),
    gasoline: nonnegativeNumber.optional(),
    electricity: nonnegativeNumber.optional(),
  })
  .strict();

const taskSchema = baseRecordSchema.extend({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2_000),
  type: taskTypeSchema,
  priority: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  status: taskStatusSchema,
  assignedWorkerId: z.string().min(1).max(200).nullable(),
  relatedEntityId: z.string().min(1).max(200).nullable(),
  relatedEntityKind: entityKindSchema.nullable(),
  requiredResources: requiredResourcesSchema,
  requiredEquipmentId: z.string().min(1).max(200).nullable(),
  sourceId: z.string().min(1).max(200).nullable(),
  destinationId: z.string().min(1).max(200).nullable(),
  animalIds: z.array(z.string().min(1).max(200)).max(1_000),
  durationMinutes: z.number().int().positive(),
  progressMinutes: nonnegativeNumber,
  startedAt: isoDateTime.nullable(),
  completedAt: isoDateTime.nullable(),
  cost: nonnegativeNumber,
  result: z.string().min(1).max(2_000).nullable(),
  failureReason: z.string().min(1).max(2_000).nullable(),
  route: z.array(positionSchema).max(1_000),
});

const transactionSchema = baseRecordSchema.extend({
  type: z.enum(["income", "expense"]),
  category: z.enum([
    "animal_sale",
    "feed",
    "water",
    "cattle",
    "medicine",
    "vaccines",
    "fuel",
    "electricity",
    "wages",
    "repairs",
    "construction",
    "land",
  ]),
  amount: nonnegativeNumber,
  description: z.string().trim().min(1).max(500),
  occurredAt: isoDateTime,
});

const alertSchema = baseRecordSchema.extend({
  severity: z.enum(["info", "low", "medium", "high", "critical"]),
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(2_000),
  sourceId: z.string().min(1).max(200).nullable(),
  status: z.enum(["active", "acknowledged", "resolved"]),
  recommendedAction: z.string().trim().min(1).max(2_000),
  route: routeSchema,
});

const scenarioSchema = baseRecordSchema.extend({
  startedAt: isoDateTime,
  status: z.enum(["active", "success", "recovery"]),
  daysCompleted: z.number().int().min(0).max(30),
  animalSoldInWindow: z.boolean(),
  improvementCompleted: z.boolean(),
  objectives: z
    .array(
      z
        .object({
          key: z.string().min(1).max(100),
          label: z.string().min(1).max(300),
          complete: z.boolean(),
          detail: z.string().min(1).max(500),
        })
        .strict(),
    )
    .max(100),
});

const rationSchema = z
  .object({
    corn: z.number().min(0).max(1),
    alfalfa: z.number().min(0).max(1),
    straw: z.number().min(0).max(1),
  })
  .strict()
  .refine(
    (ration) =>
      Math.abs(ration.corn + ration.alfalfa + ration.straw - 1) < 0.001,
    "La ración debe sumar 100%.",
  );

export const gameStateSchema = z
  .object({
    schemaVersion: z.literal(2),
    ranch: ranchSchema,
    clock: z
      .object({
        currentTime: isoDateTime,
        elapsedMinutes: nonnegativeNumber,
        day: z.number().int().positive(),
        speed: z.union([
          z.literal(0),
          z.literal(1),
          z.literal(4),
          z.literal(12),
        ]),
        seed: z.number().int(),
        lastSixHourIndex: nonnegativeInteger,
        lastDailyIndex: nonnegativeInteger,
      })
      .strict(),
    settings: z
      .object({
        ranchName: z.string().trim().min(1).max(100),
        currency: z.string().regex(/^[A-Z]{3}$/),
        activeDataMode: dataModeSchema,
        persistenceMode: z.enum(["local", "supabase"]),
        onboardingDismissed: z.boolean(),
        ration: rationSchema,
        conceptionProbability: z.number().min(0).max(1),
        autosaveSeconds: z.number().int().min(5).max(600),
        qualityTier: z.enum(["auto", "high", "medium", "low"]),
        audio: z
          .object({
            muted: z.boolean(),
            master: z.number().min(0).max(1),
            ambient: z.number().min(0).max(1),
            sfx: z.number().min(0).max(1),
          })
          .strict(),
      })
      .strict(),
    animals: z.array(animalSchema).max(100_000),
    resources: z.array(resourceSchema).max(10_000),
    workers: z.array(workerSchema).max(10_000),
    equipment: z.array(equipmentSchema).max(10_000),
    structures: z.array(structureSchema).max(100_000),
    corrals: z.array(corralSchema).max(10_000),
    gates: z.array(gateSchema).max(100_000),
    parcels: z.array(parcelSchema).max(100_000),
    tasks: z.array(taskSchema).max(100_000),
    transactions: z.array(transactionSchema).max(100_000),
    alerts: z.array(alertSchema).max(100_000),
    scenario: scenarioSchema,
  })
  .strict() as z.ZodType<GameState>;

export function parseGameState(input: unknown): GameState {
  return gameStateSchema.parse(input);
}
