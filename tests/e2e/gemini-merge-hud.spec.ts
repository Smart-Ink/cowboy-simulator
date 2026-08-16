import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const evidenceRoot = ".logs/screenshots/gemini-merge";

const comparisonViewports = [
  ["1920x1080", 1920, 1080],
  ["1440x900", 1440, 900],
  ["1366x768", 1366, 768],
  ["932x430", 932, 430],
  ["844x390", 844, 390],
  ["800x360", 800, 360],
] as const;

const criticalPairs = [
  ["identity", "resources"],
  ["resources", "system"],
  ["identity", "build"],
  ["inspector", "foreman"],
  ["inspector", "actions"],
  ["actions", "hint"],
  ["camera", "actions"],
  ["launcher", "camera"],
  ["objectives", "inspector"],
  ["objectives", "actions"],
  ["objectives", "launcher"],
  ["overlay", "identity"],
  ["overlay", "resources"],
  ["overlay", "system"],
] as const;

async function enterRanch(page: Page, variant: "current" | "merged") {
  await page.goto(`/?hud=${variant}`);
  await expect(page.getByTestId("game-shell")).toHaveAttribute(
    "data-hud-variant",
    variant,
  );
  const enter = page.getByRole("button", {
    name: "Entrar a Rancho La Frontera",
    exact: true,
  });
  if (await enter.isVisible()) await enter.click();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
}

async function measure(page: Page, label: string) {
  await page.waitForTimeout(220);
  return page.evaluate(
    ({ targetLabel, pairs }) => {
      const visible = (element: HTMLElement) => {
        const style = getComputedStyle(element);
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          element.getClientRects().length > 0
        );
      };
      const bounds = Array.from(
        document.querySelectorAll<HTMLElement>("[data-hud-slot]"),
      )
        .filter(visible)
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            id: element.dataset.hudSlot ?? "unknown",
            left: Number(rect.left.toFixed(1)),
            top: Number(rect.top.toFixed(1)),
            right: Number(rect.right.toFixed(1)),
            bottom: Number(rect.bottom.toFixed(1)),
            width: Number(rect.width.toFixed(1)),
            height: Number(rect.height.toFixed(1)),
          };
        });
      const byId = new Map(bounds.map((item) => [item.id, item]));
      const collisions = pairs.flatMap(([leftId, rightId]) => {
        const left = byId.get(leftId);
        const right = byId.get(rightId);
        if (!left || !right) return [];
        const overlaps =
          left.left < right.right - 2 &&
          left.right > right.left + 2 &&
          left.top < right.bottom - 2 &&
          left.bottom > right.top + 2;
        return overlaps ? [`${leftId}:${rightId}`] : [];
      });
      const outOfBounds = bounds
        .filter(
          (item) =>
            item.left < -1 ||
            item.top < -1 ||
            item.right > window.innerWidth + 1 ||
            item.bottom > window.innerHeight + 1,
        )
        .map((item) => item.id);
      const ranch = document
        .querySelector<HTMLElement>('[data-testid="v3-persistent-ranch"]')
        ?.getBoundingClientRect();
      return {
        label: targetLabel,
        variant:
          document.querySelector<HTMLElement>(".v31-game-shell")?.dataset
            .hudVariant ?? "unknown",
        density:
          document.querySelector<HTMLElement>(".v31-game-shell")?.dataset
            .hudDensity ?? "unknown",
        viewport: { width: window.innerWidth, height: window.innerHeight },
        bounds,
        collisions,
        outOfBounds,
        ranch: ranch
          ? {
              left: Math.round(ranch.left),
              top: Math.round(ranch.top),
              width: Math.round(ranch.width),
              height: Math.round(ranch.height),
            }
          : null,
      };
    },
    { targetLabel: label, pairs: criticalPairs },
  );
}

async function capture(page: Page, testInfo: TestInfo, name: string) {
  const path = `${evidenceRoot}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  await testInfo.attach(name, { path, contentType: "image/png" });
}

test("@v3.2 current and Gemini-inspired HUD comparison", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "One browser project captures the geometry-driven comparison profiles.",
  );
  await mkdir(evidenceRoot, { recursive: true });
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  const report = [];

  for (const variant of ["current", "merged"] as const) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await enterRanch(page, variant);
    for (const [label, width, height] of comparisonViewports) {
      await page.setViewportSize({ width, height });
      const result = await measure(page, `${variant}-${label}`);
      report.push(result);
      expect(result.collisions).toEqual([]);
      expect(result.outOfBounds).toEqual([]);
      expect(result.ranch).toEqual({ left: 0, top: 0, width, height });
      await capture(page, testInfo, `${variant}-${label}`);
    }
  }

  await writeFile(
    ".logs/gemini-merge-layout-report.json",
    `${JSON.stringify(
      {
        schemaVersion: 1,
        generatedAt: new Date().toISOString(),
        status: "pass",
        targets: report,
      },
      null,
      2,
    )}\n`,
  );
});
