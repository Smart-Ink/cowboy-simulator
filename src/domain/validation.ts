import { z } from "zod";
import type { GameState } from "./types";

export const dataModeSchema = z.enum(["simulation", "real"]);
const baseRecordSchema = z
  .object({
    id: z.string().min(1),
    ranchId: z.string().min(1),
    dataMode: dataModeSchema,
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
  })
  .passthrough();

const stateShape = z.object({
  schemaVersion: z.literal(2),
  ranch: baseRecordSchema.extend({
    name: z.string().min(1).max(100),
    currency: z.string().min(3).max(3),
    cash: z.number().finite(),
  }),
  clock: z.object({
    currentTime: z.string().datetime(),
    elapsedMinutes: z.number().nonnegative(),
    day: z.number().int().positive(),
    speed: z.union([z.literal(0), z.literal(1), z.literal(4), z.literal(12)]),
    seed: z.number().int(),
    lastSixHourIndex: z.number().int().nonnegative(),
    lastDailyIndex: z.number().int().nonnegative(),
  }),
  settings: z
    .object({
      ranchName: z.string().min(1).max(100),
      currency: z.string().min(3).max(3),
      activeDataMode: dataModeSchema,
      persistenceMode: z.enum(["local", "supabase"]),
      onboardingDismissed: z.boolean(),
      conceptionProbability: z.number().min(0).max(1),
      autosaveSeconds: z.number().int().min(5).max(600),
    })
    .passthrough(),
  animals: z.array(baseRecordSchema),
  resources: z.array(baseRecordSchema),
  workers: z.array(baseRecordSchema),
  equipment: z.array(baseRecordSchema),
  structures: z.array(baseRecordSchema),
  corrals: z.array(baseRecordSchema),
  gates: z.array(baseRecordSchema),
  parcels: z.array(baseRecordSchema),
  tasks: z.array(baseRecordSchema),
  transactions: z.array(baseRecordSchema),
  alerts: z.array(baseRecordSchema),
  scenario: baseRecordSchema,
});

export const gameStateSchema = stateShape as unknown as z.ZodType<GameState>;

export function parseGameState(input: unknown): GameState {
  return gameStateSchema.parse(input);
}
