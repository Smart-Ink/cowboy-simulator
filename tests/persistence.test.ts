import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import { exportSave, importSave } from "@/src/data/local-repository";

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
});
