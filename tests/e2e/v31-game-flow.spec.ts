import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const evidenceRoot = ".logs/screenshots/v3.1";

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
  await expect(page.getByTestId("v31-orientation-gate")).toHaveCount(0);
  await expect(page.getByTestId("v3-persistent-ranch")).toBeVisible();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await page.waitForTimeout(900);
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
}

async function quickSelect(page: Page, name: string) {
  const button = page
    .locator('[aria-label="Alternativa de teclado al mapa"]')
    .getByRole("button", { name, exact: true });
  await button.focus();
  await button.click();
  await button.evaluate((element) => element.blur());
}

async function assertFullViewport(page: Page) {
  const dimensions = await page.evaluate(() => {
    const viewport = document.querySelector<HTMLElement>(
      '[data-testid="v3-persistent-ranch"]',
    );
    const scene = document.querySelector<HTMLElement>(
      '[data-testid="v2-ranch-scene"]',
    );
    const viewportRect = viewport?.getBoundingClientRect();
    const sceneRect = scene?.getBoundingClientRect();
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      viewport: viewportRect
        ? {
            x: Math.round(viewportRect.x),
            y: Math.round(viewportRect.y),
            width: Math.round(viewportRect.width),
            height: Math.round(viewportRect.height),
          }
        : null,
      scene: sceneRect
        ? {
            x: Math.round(sceneRect.x),
            y: Math.round(sceneRect.y),
            width: Math.round(sceneRect.width),
            height: Math.round(sceneRect.height),
          }
        : null,
    };
  });
  expect(dimensions.viewport).toEqual({
    x: 0,
    y: 0,
    width: dimensions.innerWidth,
    height: dimensions.innerHeight,
  });
  expect(dimensions.scene).toEqual(dimensions.viewport);
}

async function assertHudClustersDoNotOverlap(page: Page) {
  const boxes = await page.evaluate(() => {
    const rect = (selector: string) => {
      const bounds = document.querySelector(selector)?.getBoundingClientRect();
      return bounds ? { left: bounds.left, right: bounds.right } : null;
    };
    return {
      identity: rect(".v31-identity-cluster"),
      resources: rect(".v31-resource-ribbon"),
      controls: rect(".v31-control-cluster"),
    };
  });
  expect(boxes.identity).not.toBeNull();
  expect(boxes.resources).not.toBeNull();
  expect(boxes.controls).not.toBeNull();
  expect(boxes.identity!.right).toBeLessThanOrEqual(boxes.resources!.left);
  expect(boxes.resources!.right).toBeLessThanOrEqual(boxes.controls!.left);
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

test("@v3.1 desktop full-screen HUD, environment, and overlay acceptance", async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000);
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "Desktop V3.1 evidence runs only in the desktop project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page, { width: 1440, height: 900 });
  await assertFullViewport(page);
  await assertHudClustersDoNotOverlap(page);
  const performance = await sampleAnimationPerformance(page);
  expect(performance.sampleCount).toBeGreaterThan(0);
  await writeFile(
    ".logs/v3-performance-desktop.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright V3.1 desktop Chrome",
        target: "60 FPS desktop; 30 FPS representative mobile",
        desktop: performance,
        note: "A short headless-browser rAF sample is a regression signal, not hardware certification.",
      },
      null,
      2,
    )}\n`,
  );
  const scene = page.getByTestId("v2-ranch-scene");
  await scene.evaluate((node) => {
    node.dataset.v31MountIdentity = "original";
  });
  await capture(page, testInfo, "desktop-fullscreen-ranch");
  await capture(page, testInfo, "desktop-illustrated-terrain");
  await capture(page, testInfo, "desktop-sprite-grounding");

  const launcher = await openLauncher(page);
  await expect(
    launcher.getByRole("button", { name: "Ganado", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-management-launcher");
  await launcher.getByRole("button", { name: "Ganado", exact: true }).click();
  await expect(page.getByTestId("v3-management-window")).toHaveAttribute(
    "data-blocking",
    "false",
  );
  await expect(scene).toHaveAttribute("data-input-locked", "false");
  await expect(scene).toHaveAttribute("data-v31-mount-identity", "original");
  await capture(page, testInfo, "desktop-cattle-overlay");
  await page.getByRole("button", { name: "Cerrar Ganado" }).click();

  await quickSelect(page, "Sofía Reyes");
  await expect(page.getByTestId("v31-context-dock")).toBeVisible();
  await capture(page, testInfo, "desktop-worker-context");
  await capture(page, testInfo, "desktop-right-inspector");

  await quickSelect(page, "Bebedero Sur");
  await capture(page, testInfo, "desktop-corral-mud");

  const availableParcel = page
    .locator('[aria-label="Alternativa de teclado al mapa"]')
    .getByRole("button", { name: /^Parcela / })
    .first();
  await availableParcel.focus();
  await availableParcel.press("Enter");
  await capture(page, testInfo, "desktop-unowned-terrain");
  await capture(page, testInfo, "desktop-parcel-selection");

  await navigate(page, "Construir");
  await expect(page.getByTestId("v2-build-mode")).toBeVisible();
  const buildCell = page.getByLabel("Celda de construcción", { exact: true });
  await buildCell.selectOption("parcel-1-2");
  await expect(page.locator(".build-validation")).toContainText(
    "Ubicación válida para construir.",
  );
  await capture(page, testInfo, "desktop-valid-build");
  await buildCell.selectOption("parcel-2-3");
  await expect(page.locator(".build-validation")).toContainText(
    "La celda ya está ocupada.",
  );
  await capture(page, testInfo, "desktop-invalid-build");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await quickSelect(page, "Canela");
  await page
    .getByTestId("v31-context-dock")
    .getByRole("button", { name: "Vender", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "¿Confirmar venta?" }),
  ).toBeVisible();
  await expect(scene).toHaveAttribute("data-input-locked", "true");
  await capture(page, testInfo, "desktop-blocking-confirmation");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await page.waitForTimeout(5_500);
  const pauseButton = page.getByRole("button", {
    name: "Pausar simulación",
    exact: true,
  });
  if ((await pauseButton.count()) > 0) await pauseButton.click();
  await capture(page, testInfo, "desktop-evening");

  await expect(scene).toHaveAttribute("data-v31-mount-identity", "original");
  expect(errors).toEqual([]);
});

test("@v3.1 landscape phone, tablet, and portrait orientation gate", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  test.skip(
    testInfo.project.name !== "mobile-chrome",
    "Mobile V3.1 evidence runs only in the mobile project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page, { width: 844, height: 390 });
  await assertFullViewport(page);
  await assertHudClustersDoNotOverlap(page);
  const performance = await sampleAnimationPerformance(page);
  expect(performance.sampleCount).toBeGreaterThan(0);
  await writeFile(
    ".logs/v3-performance-mobile.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright V3.1 landscape mobile Chrome emulation",
        target: "stable 30 FPS or better on representative mid-range mobile",
        mobile: performance,
        note: "Touch/mobile emulation checks landscape layout and frame pacing but does not reproduce a physical mobile GPU.",
      },
      null,
      2,
    )}\n`,
  );
  const scene = page.getByTestId("v2-ranch-scene");
  await scene.evaluate((node) => {
    node.dataset.v31MountIdentity = "landscape-original";
  });
  const compactPauseButton = page.getByRole("button", {
    name: "Pausar simulación",
    exact: true,
  });
  if ((await compactPauseButton.count()) > 0) {
    await compactPauseButton.click();
  }
  await capture(page, testInfo, "mobile-844-initial");

  await quickSelect(page, "Canela");
  await expect(page.getByTestId("v31-context-dock")).toBeVisible();
  await capture(page, testInfo, "mobile-844-selected-animal");
  await capture(page, testInfo, "mobile-844-context-dock");
  await capture(page, testInfo, "mobile-844-inspector");
  await page.getByRole("button", { name: "Cerrar inspector" }).click();

  const launcher = await openLauncher(page);
  await expect(
    launcher.getByRole("button", { name: "Ganado", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "mobile-844-launcher");
  await launcher.getByRole("button", { name: "Ganado", exact: true }).click();
  await expect(page.getByTestId("v3-management-window")).toBeVisible();
  await expect(scene).toHaveAttribute("data-input-locked", "false");
  await capture(page, testInfo, "mobile-844-overlay");
  await page.getByRole("button", { name: "Cerrar Ganado" }).click();

  await navigate(page, "Construir");
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await capture(page, testInfo, "mobile-844-build");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await page.setViewportSize({ width: 800, height: 360 });
  await expect(page.getByTestId("v31-orientation-gate")).toHaveCount(0);
  await assertFullViewport(page);
  await assertHudClustersDoNotOverlap(page);
  await capture(page, testInfo, "mobile-800-compact");

  const saveBeforePortrait = await page.evaluate(() =>
    window.localStorage.getItem("cowboy-simulator:save:v2"),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId("v31-orientation-gate")).toBeVisible();
  await expect(scene).toHaveAttribute("data-input-locked", "true");
  await expect(scene).toHaveAttribute(
    "data-v31-mount-identity",
    "landscape-original",
  );
  await capture(page, testInfo, "portrait-rotate-gate");

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByTestId("v31-orientation-gate")).toHaveCount(0);
  await expect(scene).toHaveAttribute("data-input-locked", "false");
  await expect(scene).toHaveAttribute(
    "data-v31-mount-identity",
    "landscape-original",
  );
  const saveAfterPortrait = await page.evaluate(() =>
    window.localStorage.getItem("cowboy-simulator:save:v2"),
  );
  expect(saveAfterPortrait).toBe(saveBeforePortrait);

  await page.setViewportSize({ width: 1024, height: 768 });
  await assertFullViewport(page);
  await assertHudClustersDoNotOverlap(page);
  await capture(page, testInfo, "tablet-1024-landscape");
  expect(errors).toEqual([]);
});
