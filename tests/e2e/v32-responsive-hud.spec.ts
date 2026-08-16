import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const evidenceRoot = ".logs/screenshots/v3.2";

const requiredViewports = [
  ["desktop-1920x1080", 1920, 1080],
  ["desktop-1600x900", 1600, 900],
  ["desktop-1440x900", 1440, 900],
  ["desktop-1366x768", 1366, 768],
  ["desktop-1180x820", 1180, 820],
  ["tablet-1024x768", 1024, 768],
  ["tablet-1180x820", 1180, 820],
  ["tablet-1366x1024", 1366, 1024],
  ["phone-932x430", 932, 430],
  ["phone-896x414", 896, 414],
  ["phone-844x390", 844, 390],
  ["phone-800x360", 800, 360],
] as const;

async function capture(page: Page, testInfo: TestInfo, name: string) {
  await mkdir(evidenceRoot, { recursive: true });
  const path = `${evidenceRoot}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  await testInfo.attach(name, { path, contentType: "image/png" });
}

async function freshDemo(
  page: Page,
  viewport: { width: number; height: number },
) {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto("/");
  await expect(page.getByTestId("game-shell")).toBeVisible();
  await page
    .getByRole("button", {
      name: "Entrar a Rancho La Frontera",
      exact: true,
    })
    .click();
  await expect(page.getByTestId("v3-persistent-ranch")).toBeVisible();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await page.waitForTimeout(500);
}

async function openLauncher(page: Page) {
  const launcher = page.locator(".v31-management-launcher");
  await launcher.getByRole("button", { name: "Gestión", exact: true }).click();
  await expect(launcher).toHaveAttribute("data-open", "true");
  return launcher;
}

async function navigate(page: Page, name: string | RegExp) {
  const launcher = await openLauncher(page);
  await launcher.getByRole("button", { name }).click();
  await expect(launcher).toHaveAttribute("data-open", "false");
}

async function quickSelect(page: Page, name: string) {
  const button = page
    .locator('[aria-label="Alternativa de teclado al mapa"]')
    .getByRole("button", { name, exact: true });
  await button.focus();
  await button.click();
  await button.evaluate((element) => element.blur());
}

async function expectNoVisualOverlap(
  page: Page,
  leftSelector: string,
  rightSelector: string,
) {
  const overlaps = await page.evaluate(
    ([leftTarget, rightTarget]) => {
      const left = document.querySelector<HTMLElement>(leftTarget);
      const right = document.querySelector<HTMLElement>(rightTarget);
      if (!left || !right) return false;
      const leftBounds = left.getBoundingClientRect();
      const rightBounds = right.getBoundingClientRect();
      return !(
        leftBounds.right <= rightBounds.left ||
        leftBounds.left >= rightBounds.right ||
        leftBounds.bottom <= rightBounds.top ||
        leftBounds.top >= rightBounds.bottom
      );
    },
    [leftSelector, rightSelector] as const,
  );
  expect(overlaps).toBe(false);
}

async function sampleAnimationPerformance(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{
        averageFps: number;
        p95FrameMs: number;
        maxFrameMs: number;
        sampleCount: number;
        devicePixelRatio: number;
        viewport: { width: number; height: number };
      }>((resolve) => {
        const samples: number[] = [];
        const startedAt = performance.now();
        let previous = startedAt;
        const frame = (now: number) => {
          samples.push(now - previous);
          previous = now;
          if (now - startedAt < 1_800) {
            requestAnimationFrame(frame);
            return;
          }
          const sorted = [...samples].sort((left, right) => left - right);
          const averageMs =
            samples.reduce((total, value) => total + value, 0) / samples.length;
          resolve({
            averageFps: Number((1_000 / averageMs).toFixed(1)),
            p95FrameMs: Number(
              sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
            ),
            maxFrameMs: Number(Math.max(...samples).toFixed(2)),
            sampleCount: samples.length,
            devicePixelRatio: window.devicePixelRatio,
            viewport: {
              width: window.innerWidth,
              height: window.innerHeight,
            },
          });
        };
        requestAnimationFrame(frame);
      }),
  );
}

async function collectLayout(page: Page, label: string) {
  await page.waitForTimeout(180);
  return page.evaluate((targetLabel) => {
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
    const pairs = [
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
    const resourceValues = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".v31-resource-ribbon .v3-resource-badge strong",
      ),
    )
      .filter(visible)
      .map((element) => ({
        text: element.textContent,
        clipped: element.scrollWidth > element.clientWidth + 1,
        wrapped: element.getClientRects().length > 1,
      }));
    return {
      label: targetLabel,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      density:
        document.querySelector<HTMLElement>(".v31-game-shell")?.dataset
          .hudDensity ?? "unknown",
      bounds,
      collisions,
      outOfBounds,
      resourceValues,
      ranch: ranch
        ? {
            left: Math.round(ranch.left),
            top: Math.round(ranch.top),
            width: Math.round(ranch.width),
            height: Math.round(ranch.height),
          }
        : null,
    };
  }, label);
}

test("@v3.2 required viewport layout report and desktop/tablet evidence", async ({
  page,
}, testInfo) => {
  test.setTimeout(210_000);
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "Desktop/tablet V3.2 evidence runs in the desktop project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page, { width: 1920, height: 1080 });
  const scene = page.getByTestId("v2-ranch-scene");
  await scene.evaluate((element) => {
    element.dataset.v32MountIdentity = "desktop-original";
  });
  const desktopPerformance = await sampleAnimationPerformance(page);
  await writeFile(
    ".logs/v3-performance-desktop.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright V3.2 desktop Chrome",
        target: "60 FPS desktop; 30 FPS representative mobile",
        desktop: desktopPerformance,
        note: "A short headless-browser rAF sample is a regression signal, not hardware certification.",
      },
      null,
      2,
    )}\n`,
  );

  const targets = [];
  for (const [label, width, height] of requiredViewports) {
    await page.setViewportSize({ width, height });
    targets.push(await collectLayout(page, label));
  }
  const collisions = targets.flatMap((target) =>
    target.collisions.map((collision) => `${target.label}:${collision}`),
  );
  const outOfBounds = targets.flatMap((target) =>
    target.outOfBounds.map((slot) => `${target.label}:${slot}`),
  );
  const clippedValues = targets.flatMap((target) =>
    target.resourceValues
      .filter((value) => value.clipped || value.wrapped)
      .map((value) => `${target.label}:${value.text}`),
  );
  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    status:
      collisions.length || outOfBounds.length || clippedValues.length
        ? "fail"
        : "pass",
    collisions,
    outOfBounds,
    clippedValues,
    targets,
  };
  await mkdir(".logs", { recursive: true });
  await writeFile(
    ".logs/v3-2-layout-report.json",
    `${JSON.stringify(report, null, 2)}\n`,
  );
  expect(collisions).toEqual([]);
  expect(outOfBounds).toEqual([]);
  expect(clippedValues).toEqual([]);
  for (const target of targets) {
    expect(target.ranch).toEqual({
      left: 0,
      top: 0,
      width: target.viewport.width,
      height: target.viewport.height,
    });
  }

  await page.setViewportSize({ width: 1920, height: 1080 });
  await capture(page, testInfo, "desktop-normal-ranch-hud");
  await quickSelect(page, "Bebedero Sur");
  await expect(page.locator(".inspector")).toBeVisible();
  await capture(page, testInfo, "desktop-selected-structure-inspector");
  await page.getByRole("button", { name: "Cerrar inspector" }).click();

  const desktopLauncher = await openLauncher(page);
  await capture(page, testInfo, "desktop-management-launcher-expanded");
  await desktopLauncher
    .getByRole("button", { name: "Ganado", exact: true })
    .click();
  await expect(page.locator(".inspector")).toHaveCount(0);
  await capture(page, testInfo, "desktop-cattle-roster-overlay");
  await page.getByRole("button", { name: "Cerrar Ganado" }).click();

  await quickSelect(page, "Canela");
  await page
    .getByTestId("v31-context-dock")
    .getByRole("button", { name: "Vender", exact: true })
    .click();
  await capture(page, testInfo, "desktop-confirmation-modal");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await navigate(page, "Construir");
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await capture(page, testInfo, "desktop-build-mode");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await page.setViewportSize({ width: 1366, height: 768 });
  await capture(page, testInfo, "desktop-compact-1366x768");

  await page.setViewportSize({ width: 1024, height: 768 });
  await capture(page, testInfo, "tablet-normal-hud");
  await navigate(page, "Ganado");
  await capture(page, testInfo, "tablet-roster-overlay");
  await page.getByRole("button", { name: "Cerrar Ganado" }).click();
  await quickSelect(page, "Bebedero Sur");
  await capture(page, testInfo, "tablet-inspector");
  await page.getByRole("button", { name: "Cerrar inspector" }).click();
  const tabletLauncher = await openLauncher(page);
  await expectNoVisualOverlap(
    page,
    ".merged-objectives",
    ".v31-management-launcher nav",
  );
  await tabletLauncher.getByRole("button", { name: "Construir" }).click();
  await expect(tabletLauncher).toHaveAttribute("data-open", "false");
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await capture(page, testInfo, "tablet-build-mode");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await expect(scene).toHaveAttribute(
    "data-v32-mount-identity",
    "desktop-original",
  );
  await expect(page.getByRole("button", { name: /Girar cámara/i })).toHaveCount(
    0,
  );
  expect(errors).toEqual([]);
});

test("@v3.2 phone disclosure, overlay composition, and portrait evidence", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  test.skip(
    testInfo.project.name !== "mobile-chrome",
    "Phone V3.2 evidence runs in the touch/mobile project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page, { width: 844, height: 390 });
  const scene = page.getByTestId("v2-ranch-scene");
  await scene.evaluate((element) => {
    element.dataset.v32MountIdentity = "phone-original";
  });
  const mobilePerformance = await sampleAnimationPerformance(page);
  await writeFile(
    ".logs/v3-performance-mobile.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright V3.2 touch/mobile Chrome emulation",
        target: "stable 30 FPS or better on representative mid-range mobile",
        mobile: mobilePerformance,
        note: "Touch/mobile emulation checks landscape layout and frame pacing but does not reproduce a physical mobile GPU.",
      },
      null,
      2,
    )}\n`,
  );
  await capture(page, testInfo, "phone-normal-844x390");
  await expect(
    page.locator(".v31-resource-ribbon .v3-resource-badge:visible"),
  ).toHaveCount(4);

  await page.setViewportSize({ width: 800, height: 360 });
  await expect(page.getByTestId("game-shell")).toHaveAttribute(
    "data-hud-density",
    "phone-landscape-compact",
  );
  await capture(page, testInfo, "phone-compact-800x360");
  await quickSelect(page, "Canela");
  await expect(page.locator(".v32-action-overflow")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar inspector" }).click();

  await page.setViewportSize({ width: 844, height: 390 });
  const launcher = await openLauncher(page);
  await capture(page, testInfo, "phone-management-launcher");
  await launcher.getByRole("button", { name: "Ganado", exact: true }).click();
  await expect(launcher).toHaveAttribute("data-open", "false");
  const managementWindow = page.getByTestId("v3-management-window");
  const compactRatio = await managementWindow.evaluate(
    (element) => element.getBoundingClientRect().width / window.innerWidth,
  );
  expect(compactRatio).toBeGreaterThanOrEqual(0.42);
  expect(compactRatio).toBeLessThanOrEqual(0.48);
  await capture(page, testInfo, "phone-cattle-roster-compact");
  await page.getByRole("button", { name: "Ampliar Ganado" }).click();
  const expandedRatio = await managementWindow.evaluate(
    (element) => element.getBoundingClientRect().width / window.innerWidth,
  );
  expect(expandedRatio).toBeGreaterThanOrEqual(0.55);
  expect(expandedRatio).toBeLessThanOrEqual(0.65);
  await capture(page, testInfo, "phone-cattle-roster-expanded");
  await page.getByText("Filtros del hato", { exact: true }).click();
  await capture(page, testInfo, "phone-filter-popover");
  await page.getByRole("button", { name: "Cerrar Ganado" }).click();

  await quickSelect(page, "Canela");
  await capture(page, testInfo, "phone-selected-animal-actions");
  await page.getByRole("button", { name: "Contraer inspector" }).click();
  await capture(page, testInfo, "phone-compact-inspector");
  await page.getByRole("button", { name: "Ampliar inspector" }).click();
  await page
    .getByTestId("v31-context-dock")
    .getByRole("button", { name: "Vender", exact: true })
    .click();
  await capture(page, testInfo, "phone-confirmation-modal");
  await expect(scene).toHaveAttribute("data-input-locked", "true");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await navigate(page, "Construir");
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await capture(page, testInfo, "phone-build-tray");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId("v31-orientation-gate")).toBeVisible();
  await capture(page, testInfo, "portrait-rotate-device-gate");
  await expect(scene).toHaveAttribute(
    "data-v32-mount-identity",
    "phone-original",
  );
  await expect(page.getByRole("button", { name: /Girar cámara/i })).toHaveCount(
    0,
  );
  expect(errors).toEqual([]);
});
