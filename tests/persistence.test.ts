import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import { exportSave, importSave } from "@/src/data/local-repository";
import type { GameState } from "@/src/domain/types";

describe("local save import and export", () => {
  it("round-trips a validated save", () => {
    const state = createInitialGameState();
    const restored = importSave(exportSave(state));
    expect(restored).toEqual(state);
  });

  it("rejects malformed imports", () => {
    expect(() => importSave('{"schemaVersion":2,"animals":"bad"}')).toThrow();
    expect(() => importSave("not json")).toThrow();
  });

  it("rejects unsafe nested entity data instead of shallowly accepting it", () => {
    const state = createInitialGameState();
    const malformed = structuredClone(state) as unknown as {
      animals: Array<Record<string, unknown>>;
    };
    malformed.animals[0].health = 150;
    malformed.animals[0].weightKg = "heavy";
    expect(() => importSave(JSON.stringify(malformed))).toThrow();
  });

  it("strips no domain fields because unknown imported keys are rejected", () => {
    const state = createInitialGameState() as GameState & {
      injected?: string;
    };
    state.injected = "not part of the save schema";
    expect(() => importSave(JSON.stringify(state))).toThrow();
  });

  it("migrates duplicate legacy record IDs without discarding the save", () => {
    const state = createInitialGameState();
    state.alerts[1].id = state.alerts[0].id;
    const restored = importSave(JSON.stringify(state));
    const ids = restored.alerts.map((alert) => alert.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
