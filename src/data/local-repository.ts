import { createInitialGameState } from "@/src/data/seed";
import { parseGameState } from "@/src/domain/validation";
import type { DataMode, GameState } from "@/src/domain/types";
import { filterStateByMode, type RanchRepository } from "./repository";

const STORAGE_KEY = "cowboy-simulator:save:v2";

function migrateSave(input: unknown): unknown {
  if (!input || typeof input !== "object") return input;
  const candidate = input as Record<string, unknown>;
  if (candidate.schemaVersion === 2) {
    const settings = (candidate.settings ?? {}) as Record<string, unknown>;
    settings.qualityTier ??= "auto";
    settings.audio ??= {
      muted: false,
      master: 0.7,
      ambient: 0.35,
      sfx: 0.75,
    };
    candidate.settings = settings;
    const collections = [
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
    ];
    for (const collection of collections) {
      const records = candidate[collection];
      if (!Array.isArray(records)) continue;
      const seen = new Set<string>();
      for (const [index, value] of records.entries()) {
        if (!value || typeof value !== "object") continue;
        const record = value as Record<string, unknown>;
        const recordId = String(record.id ?? "");
        if (seen.has(recordId)) {
          record.id = `${recordId}-migrated-${index}`;
        }
        seen.add(String(record.id ?? ""));
      }
    }
    return candidate;
  }
  if (candidate.schemaVersion === 1) {
    return {
      ...candidate,
      schemaVersion: 2,
      settings: {
        ...(candidate.settings as Record<string, unknown>),
        autosaveSeconds: 20,
        qualityTier: "auto",
        audio: {
          muted: false,
          master: 0.7,
          ambient: 0.35,
          sfx: 0.75,
        },
      },
    };
  }
  return input;
}

export class LocalRanchRepository implements RanchRepository {
  async load(): Promise<GameState | null> {
    if (typeof window === "undefined") return null;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    try {
      return parseGameState(migrateSave(JSON.parse(stored)));
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  async save(state: GameState) {
    if (typeof window === "undefined") return;
    const validated = parseGameState(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
  }

  async loadMode(mode: DataMode) {
    const state = await this.load();
    return state ? filterStateByMode(state, mode) : null;
  }

  async clearSimulation() {
    const current = await this.load();
    if (!current) return;
    const fresh = createInitialGameState();
    const keys = [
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
    for (const key of keys) {
      const real = current[key].filter((record) => record.dataMode === "real");
      (fresh[key] as unknown[]).push(...structuredClone(real));
    }
    fresh.settings = structuredClone(current.settings);
    fresh.ranch.name = current.settings.ranchName;
    fresh.ranch.currency = current.settings.currency;
    await this.save(fresh);
  }
}

export function exportSave(state: GameState) {
  return JSON.stringify(parseGameState(state), null, 2);
}

export function importSave(serialized: string) {
  return parseGameState(migrateSave(JSON.parse(serialized)));
}
