import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const evidenceRoot = ".logs/screenshots/v3";

async function capture(page: Page, testInfo: TestInfo, name: string) {
  await mkdir(evidenceRoot, { recursive: true });
  const path = `${evidenceRoot}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  await testInfo.attach(name, { path, contentType: "image/png" });
}

async function freshDemo(page: Page) {
  await page.addInitScript(() => {
    const testSessionKey = "cowboy-simulator:v3-test-initialized";
    if (window.sessionStorage.getItem(testSessionKey)) return;
    window.localStorage.clear();
    window.sessionStorage.setItem(testSessionKey, "true");
  });
  await page.goto("/");
  await expect(page.getByTestId("game-shell")).toBeVisible();
  await page
    .getByRole("button", {
      name: "Entrar a Rancho La Frontera",
      exact: true,
    })
    .click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const stored = window.localStorage.getItem("cowboy-simulator:save:v2");
        return {
          dialogOpen: Boolean(document.querySelector("#onboarding-title")),
          persisted: stored
            ? Boolean(
                (
                  JSON.parse(stored) as {
                    settings?: { onboardingDismissed?: boolean };
                  }
                ).settings?.onboardingDismissed,
              )
            : false,
        };
      }),
    )
    .toEqual({ dialogOpen: false, persisted: true });
  await expect(page.getByTestId("v3-persistent-ranch")).toBeVisible();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await expect(
    page.getByTestId("r3f-ranch-canvas").locator("canvas"),
  ).toBeVisible();
  await page.waitForTimeout(1_000);
}

async function quickSelect(page: Page, name: string) {
  const button = page
    .locator('[aria-label="Alternativa de teclado al mapa"]')
    .getByRole("button", { name, exact: true });
  await button.focus();
  await button.press("Enter");
  await button.evaluate((element) => element.blur());
}

async function desktopNavigate(page: Page, name: string | RegExp) {
  const launcher = page.locator(".v31-management-launcher");
  const toggle = launcher.getByRole("button", {
    name: "Gestión",
    exact: true,
  });
  if ((await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
  }
  await launcher.getByRole("button", { name }).click();
}

async function pause(page: Page) {
  await page
    .getByRole("button", { name: "Pausar simulación", exact: true })
    .click();
}

async function persistHungryAnimal(page: Page) {
  await page.evaluate(() => {
    const key = "cowboy-simulator:save:v2";
    const stored = window.localStorage.getItem(key);
    if (!stored) throw new Error("Expected a persisted local demo save.");
    const game = JSON.parse(stored) as {
      animals: Array<{ dataMode: string; status: string; hunger: number }>;
    };
    const animal = game.animals.find(
      (candidate) =>
        candidate.dataMode === "simulation" && candidate.status === "active",
    );
    if (!animal) throw new Error("Expected an active simulation animal.");
    animal.hunger = 72;
    window.localStorage.setItem(key, JSON.stringify(game));
  });
  await page.reload();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await page.waitForTimeout(800);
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

test("@v3 desktop illustrated ranch and overlay acceptance", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "Desktop evidence runs only in the desktop project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page);
  await capture(page, testInfo, "desktop-first-ranch");
  await capture(page, testInfo, "desktop-hud");

  const scene = page.getByTestId("v2-ranch-scene");
  await scene.evaluate((node) => {
    node.dataset.v3MountIdentity = "original";
  });

  const performance = await sampleAnimationPerformance(page);
  await writeFile(
    ".logs/v3-performance-desktop.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright desktop Chrome",
        target: "60 FPS desktop; 30 FPS representative mobile",
        desktop: performance,
        note: "A short headless-browser rAF sample is a regression signal, not hardware certification.",
      },
      null,
      2,
    )}\n`,
  );
  expect(performance.sampleCount).toBeGreaterThan(20);

  await quickSelect(page, "Sofía Reyes");
  await expect(
    page.getByRole("heading", { name: "Sofía Reyes", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-worker-selected");

  await persistHungryAnimal(page);
  await scene.evaluate((node) => {
    node.dataset.v3MountIdentity = "original";
  });
  await quickSelect(page, "Canela");
  await capture(page, testInfo, "desktop-cattle-eating");

  await desktopNavigate(page, /^Tareas/);
  await expect(scene).toHaveAttribute("data-v3-mount-identity", "original");
  await page
    .getByLabel("Asignar Rellenar comedero norte", { exact: true })
    .selectOption("worker-ranch-hand");
  await desktopNavigate(page, "Rancho");
  await quickSelect(page, "Sofía Reyes");
  await page.getByRole("button", { name: "Velocidad 1×", exact: true }).click();
  await page.waitForTimeout(450);
  await capture(page, testInfo, "desktop-worker-walking");
  await page.waitForTimeout(900);
  await capture(page, testInfo, "desktop-worker-performing-task");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await desktopNavigate(page, /^Tareas/);
  await expect(
    page
      .getByTestId("v3-management-window")
      .getByText("160 kg transferidos al comedero."),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-tasks");
  await pause(page);

  await desktopNavigate(page, "Rancho");
  await quickSelect(page, "Comedero Norte");
  await expect(
    page.getByRole("heading", { name: "Comedero Norte", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-selected-structure");

  await quickSelect(page, "Puerta Sur");
  await page.getByRole("button", { name: "Abrir puerta", exact: true }).click();
  await quickSelect(page, "Canela");
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await page
    .getByLabel("Asignar Mover 1 animal", { exact: true })
    .selectOption("worker-ranch-hand");
  await desktopNavigate(page, "Rancho");
  await page.getByRole("button", { name: "Velocidad 1×", exact: true }).click();
  await page.waitForTimeout(1_000);
  await capture(page, testInfo, "desktop-cattle-moving");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await desktopNavigate(page, /^Tareas/);
  await expect(
    page.getByTestId("v3-management-window").getByText("1 animal trasladado."),
  ).toBeVisible();
  await pause(page);

  const managementCaptures = [
    ["Ganado", "desktop-cattle-roster"],
    ["Recursos", "desktop-resources"],
    ["Tareas", "desktop-tasks-overlay"],
    ["Finanzas", "desktop-finances"],
  ] as const;
  for (const [destination, screenshot] of managementCaptures) {
    await desktopNavigate(
      page,
      destination === "Tareas" ? /^Tareas/ : destination,
    );
    await expect(page.getByTestId("v3-management-window")).toBeVisible();
    await expect(scene).toHaveAttribute("data-v3-mount-identity", "original");
    await capture(page, testInfo, screenshot);
  }

  await desktopNavigate(page, "Construir");
  await capture(page, testInfo, "desktop-build-catalog");
  const buildCell = page.getByLabel("Celda de construcción", { exact: true });
  await buildCell.selectOption("parcel-2-3");
  await expect(page.locator(".build-validation")).toContainText(
    "La celda ya está ocupada.",
  );
  await capture(page, testInfo, "desktop-invalid-placement");
  await buildCell.selectOption("parcel-1-2");
  await expect(page.locator(".build-validation")).toContainText(
    "Ubicación válida para construir.",
  );
  await capture(page, testInfo, "desktop-valid-placement");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await quickSelect(page, "Canela");
  await page.getByRole("button", { name: "Vender", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "¿Confirmar venta?", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-confirmation-modal");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();

  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await page.waitForTimeout(5_800);
  await pause(page);
  await capture(page, testInfo, "desktop-evening-ranch");

  await page
    .getByRole("button", { name: "Cambiar a datos reales", exact: true })
    .click();
  await expect(page.getByTestId("real-map-empty")).toBeVisible();
  await capture(page, testInfo, "desktop-real-data-warning");

  expect(errors).toEqual([]);
});

test("@v3 mobile ranch, launcher, sheets, and build mode", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  test.skip(
    testInfo.project.name !== "mobile-chrome",
    "Mobile evidence runs only in the mobile project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.setViewportSize({ width: 844, height: 390 });
  await freshDemo(page);
  const performance = await sampleAnimationPerformance(page);
  await writeFile(
    ".logs/v3-performance-mobile.json",
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: "Playwright mobile Chrome emulation",
        target: "30 FPS representative mobile",
        mobile: performance,
        note: "Touch/mobile emulation checks layout and frame pacing but does not reproduce a physical mobile GPU.",
      },
      null,
      2,
    )}\n`,
  );
  expect(performance.sampleCount).toBeGreaterThan(20);
  await capture(page, testInfo, "mobile-initial-ranch");

  const launcher = page.locator(".v31-management-launcher");
  await launcher.getByRole("button", { name: "Gestión", exact: true }).click();
  await expect(launcher.locator("nav")).toBeVisible();
  await capture(page, testInfo, "mobile-management-launcher");
  await launcher.getByRole("button", { name: "Cerrar", exact: true }).click();

  await quickSelect(page, "Canela");
  await expect(
    page.getByRole("heading", { name: "Canela", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "mobile-selected-animal");
  await capture(page, testInfo, "mobile-action-dock");
  await capture(page, testInfo, "mobile-inspector-sheet");
  await page.getByRole("button", { name: "Cerrar inspector" }).click();

  await desktopNavigate(page, "Ganado");
  await expect(page.getByTestId("v3-management-window")).toBeVisible();
  await capture(page, testInfo, "mobile-management-overlay");
  await page
    .getByRole("button", { name: "Cerrar Ganado", exact: true })
    .click();
  await desktopNavigate(page, "Construir");
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await expect(page.getByTestId("v2-build-mode")).toBeVisible();
  await capture(page, testInfo, "mobile-build-mode");

  const layout = await page.evaluate(() => {
    const scene = document.querySelector<HTMLElement>(
      '[data-testid="v2-ranch-scene"]',
    );
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      sceneHeight: scene?.getBoundingClientRect().height ?? 0,
    };
  });
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth);
  expect(layout.sceneHeight).toBeGreaterThan(360);
  expect(errors).toEqual([]);
});
