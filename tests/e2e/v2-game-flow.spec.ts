import { expect, test, type Page, type TestInfo } from "@playwright/test";

const screenshotPath = (name: string) => `.logs/screenshots/v2-${name}.png`;

async function capture(page: Page, testInfo: TestInfo, name: string) {
  const path = screenshotPath(name);
  await page.screenshot({ path, fullPage: false });
  await testInfo.attach(name, { path, contentType: "image/png" });
}

async function freshDemo(page: Page) {
  await page.addInitScript(() => window.localStorage.clear());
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
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await expect(
    page.getByTestId("r3f-ranch-canvas").locator("canvas"),
  ).toBeVisible();
  await page.waitForTimeout(900);
}

async function quickSelect(page: Page, name: string) {
  const button = page
    .locator('[aria-label="Alternativa de teclado al mapa"]')
    .getByRole("button", { name, exact: true });
  await button.focus();
  await button.click();
}

async function pause(page: Page) {
  await page
    .getByRole("button", { name: "Pausar simulación", exact: true })
    .click();
}

test("@v2 desktop ranch completes the visual acceptance journey", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "Desktop acceptance runs only in the desktop project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page);
  await capture(page, testInfo, "desktop-first-playable");

  const canvas = page.getByTestId("r3f-ranch-canvas").locator("canvas");
  await canvas.hover();
  await page.mouse.wheel(0, -280);
  await page.getByRole("button", { name: "Girar cámara a la derecha" }).click();
  await page
    .getByRole("button", { name: "Girar cámara a la izquierda" })
    .click();
  await page.getByRole("button", { name: "Centrar cámara" }).click();

  await quickSelect(page, "Canela");
  await expect(
    page.getByRole("heading", { name: "Canela", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "desktop-animal-selection");

  const sidebar = page.locator(".sidebar");
  await sidebar.getByRole("button", { name: /^Tareas/ }).click();
  await page
    .getByLabel("Asignar Rellenar comedero norte", { exact: true })
    .selectOption("worker-ranch-hand");
  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await page.getByRole("button", { name: "Velocidad 1×", exact: true }).click();
  await page.waitForTimeout(1_250);
  await capture(page, testInfo, "desktop-worker-task");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await sidebar.getByRole("button", { name: /^Tareas/ }).click();
  await expect(
    page.getByText("160 kg transferidos al comedero."),
  ).toBeVisible();
  await pause(page);

  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await quickSelect(page, "Puerta Sur");
  await page.getByRole("button", { name: "Abrir puerta", exact: true }).click();
  await quickSelect(page, "Canela");
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await page
    .getByLabel("Asignar Mover 1 animal", { exact: true })
    .selectOption("worker-ranch-hand");
  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await page.getByRole("button", { name: "Velocidad 1×", exact: true }).click();
  await page.waitForTimeout(1_250);
  await capture(page, testInfo, "desktop-cattle-movement");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await sidebar.getByRole("button", { name: /^Tareas/ }).click();
  await expect(page.getByText("1 animal trasladado.")).toBeVisible();
  await pause(page);

  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await quickSelect(page, "Canela");
  await page.getByRole("button", { name: "Vender", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "¿Confirmar venta?", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sí, vender", exact: true }).click();
  await expect(page.getByText("Venta registrada en Finanzas.")).toBeVisible();

  await quickSelect(page, "Parcela 2-2");
  await page
    .getByRole("button", { name: "Comprar parcela", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Terreno propio" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Construir", exact: true }).click();
  const buildCell = page.getByLabel("Celda de construcción", { exact: true });
  const buildValidation = page.locator(".build-validation");
  await buildCell.selectOption("parcel-2-3");
  await expect(buildValidation).toContainText("La celda ya está ocupada.");
  await capture(page, testInfo, "desktop-invalid-placement");
  await buildCell.selectOption("parcel-1-2");
  await expect(buildValidation).toContainText(
    "Ubicación válida para construir.",
  );
  await page
    .getByRole("button", {
      name: "Girar construcción noventa grados",
      exact: true,
    })
    .click();
  await capture(page, testInfo, "desktop-valid-placement");
  await page.getByRole("button", { name: "Confirmar obra" }).click();
  await expect(page.getByText("Mejora construida y registrada.")).toBeVisible();

  const routeTour = [
    ["Ganado", "Ganado"],
    ["Recursos", "Recursos"],
    ["Tareas", "Tareas"],
    ["Personal", "Personal"],
    ["Maquinaria", "Maquinaria"],
    ["Finanzas", "Finanzas"],
    ["Escenarios", "Primeros 30 días"],
    ["Configuración", "Configuración"],
  ] as const;
  for (const [destination, heading] of routeTour) {
    await sidebar
      .getByRole("button", {
        name: new RegExp(`^${destination}(?:\\s|$)`),
      })
      .click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }
  const quality = page.getByRole("combobox", {
    name: "Perfil",
    exact: true,
  });
  await quality.selectOption("high");
  await quality.selectOption("low");
  await quality.selectOption("auto");
  await capture(page, testInfo, "desktop-management");

  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await page.waitForTimeout(5_800);
  await pause(page);
  await capture(page, testInfo, "desktop-evening");

  await page
    .getByRole("button", { name: "Cambiar a datos reales", exact: true })
    .click();
  await expect(page.getByTestId("real-map-empty")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Velocidad 12×", exact: true }),
  ).toBeDisabled();
  await capture(page, testInfo, "desktop-real-mode");

  expect(errors).toEqual([]);
});

test("@v2 mobile ranch preserves the playable scene and contextual UI", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  test.skip(
    testInfo.project.name !== "mobile-chrome",
    "Mobile acceptance runs only in the mobile project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await freshDemo(page);
  await capture(page, testInfo, "mobile-first-playable");

  await quickSelect(page, "Canela");
  await expect(
    page.getByRole("heading", { name: "Canela", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mover", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "mobile-inspector");
  await page.getByRole("button", { name: "Cerrar inspector" }).click();

  await page.getByRole("button", { name: "Girar cámara a la derecha" }).click();
  await page.getByRole("button", { name: "Construir", exact: true }).click();
  await page
    .getByLabel("Celda de construcción", { exact: true })
    .selectOption("parcel-1-2");
  await expect(page.getByTestId("v2-build-mode")).toBeVisible();
  await capture(page, testInfo, "mobile-build-mode");
  await page
    .getByRole("button", { name: "Salir de construcción", exact: true })
    .click();

  const mobileNav = page.locator('[aria-label="Navegación móvil"]');
  await mobileNav.getByRole("button", { name: "Más", exact: true }).click();
  await page
    .locator(".mobile-drawer")
    .getByRole("button", { name: "Configuración", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Configuración", exact: true }),
  ).toBeVisible();
  await capture(page, testInfo, "mobile-management");

  await mobileNav.getByRole("button", { name: "Rancho", exact: true }).click();
  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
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
  expect(layout.sceneHeight).toBeGreaterThan(420);
  expect(errors).toEqual([]);
});
