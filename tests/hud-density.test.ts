import { describe, expect, it } from "vitest";
import {
  HUD_DENSITY_CONFIG,
  resolveHudDensity,
} from "@/src/ui/game-shell/hud-density";

describe("V3.2 HUD density", () => {
  it.each([
    [1920, 1080, "desktop-spacious"],
    [1600, 900, "desktop-spacious"],
    [1440, 900, "desktop-compact"],
    [1366, 768, "desktop-compact"],
    [1180, 820, "desktop-compact"],
    [1024, 768, "tablet-landscape"],
    [1366, 1024, "tablet-landscape"],
    [932, 430, "phone-landscape-wide"],
    [896, 414, "phone-landscape-wide"],
    [844, 390, "phone-landscape-wide"],
    [800, 360, "phone-landscape-compact"],
  ] as const)("maps %sx%s to %s", (width, height, expected) => {
    expect(resolveHudDensity({ width, height })).toBe(expected);
  });

  it("caps compact-phone disclosure without reducing touch content to zero", () => {
    expect(HUD_DENSITY_CONFIG["phone-landscape-compact"]).toMatchObject({
      identityVariant: "phone",
      resourceLimit: 4,
      actionLimit: 1,
      overlayWidthPercent: 44,
    });
  });
});
