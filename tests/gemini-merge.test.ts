import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveHudVariant } from "@/src/ui/game-shell/hud-variant";

describe("Gemini donor HUD boundary", () => {
  it("resolves an explicit current comparison and otherwise defaults to merged", () => {
    expect(resolveHudVariant("?hud=current")).toBe("current");
    expect(resolveHudVariant("?hud=merged")).toBe("merged");
    expect(resolveHudVariant("")).toBe("merged");
    expect(resolveHudVariant("?hud=unknown")).toBe("merged");
  });

  it("keeps donor code out of the authoritative runtime", () => {
    const gameApp = readFileSync(
      resolve(process.cwd(), "src/components/GameApp.tsx"),
      "utf8",
    );
    const mergedCss = readFileSync(
      resolve(process.cwd(), "app/gemini-merged-hud.css"),
      "utf8",
    );
    expect(gameApp).toContain("<RanchScene");
    expect(gameApp).toContain('data-gemini-authority="presentation-only"');
    expect(gameApp).not.toContain("references/gemini-prototype");
    expect(gameApp).not.toContain("PixelArtSpriteGenerator");
    expect(gameApp).not.toContain("Math.random()");
    expect(mergedCss).toContain('[data-hud-variant="merged"]');
    expect(mergedCss).not.toContain("#game-canvas");
  });

  it("declares every new merged-HUD art slot as a fallback requirement", () => {
    const manifest = JSON.parse(
      readFileSync(
        resolve(
          process.cwd(),
          "public/assets/v3/runtime/v31-presentation-manifest.json",
        ),
        "utf8",
      ),
    ) as { assets: Array<{ assetId: string; source: string }> };
    const byId = new Map(
      manifest.assets.map((asset) => [asset.assetId, asset]),
    );
    for (const assetId of [
      "hud.frame.command-dock",
      "hud.frame.objective-panel",
      "hud.frame.objective-chip",
      "hud.frame.build-tray",
    ]) {
      expect(byId.get(assetId)?.source).toBe("fallback");
    }
  });
});
