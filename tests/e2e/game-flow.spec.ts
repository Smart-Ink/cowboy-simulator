import { expect, test, type Page } from "@playwright/test";

async function freshDemo(page: Page) {
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/");
  await expect(page.getByTestId("game-shell")).toBeVisible();
  const start = page.getByRole("button", {
    name: "Entrar a Rancho La Frontera",
    exact: true,
  });
  await expect(start).toBeVisible();
  await start.click();
}

test("desktop primary ranch flow has no uncaught console errors", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chrome",
    "Desktop gameplay flow runs only in the desktop project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await freshDemo(page);

  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  await expect(page.getByTestId("r3f-ranch-canvas")).toBeVisible();

  const sidebar = page.locator(".sidebar");
  const clock = page.getByTestId("simulation-time");
  const initialClock = await clock.innerText();
  await page.getByRole("button", { name: "Velocidad 1×" }).click();
  await expect(clock).not.toHaveText(initialClock, { timeout: 2_500 });
  await page.getByRole("button", { name: "Pausar simulación" }).click();
  const oneSpeedClock = await clock.innerText();
  await page.getByRole("button", { name: "Velocidad 4×" }).click();
  await expect(clock).not.toHaveText(oneSpeedClock, { timeout: 2_500 });
  await page.getByRole("button", { name: "Pausar simulación" }).click();

  const routeTour: Array<[string, string]> = [
    ["Ganado", "Ganado"],
    ["Recursos", "Recursos"],
    ["Tareas", "Tareas"],
    ["Personal", "Personal"],
    ["Maquinaria", "Maquinaria"],
    ["Finanzas", "Finanzas"],
    ["Escenarios", "Primeros 30 días"],
    ["Configuración", "Configuración"],
  ];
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

  await sidebar.getByRole("button", { name: /Tareas/ }).click();
  await page
    .getByLabel("Asignar Rellenar comedero norte", { exact: true })
    .selectOption("worker-ranch-hand");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await expect(
    page.getByText("160 kg transferidos al comedero."),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Pausar simulación", exact: true })
    .click();

  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  const quick = page.locator('[aria-label="Alternativa de teclado al mapa"]');
  const southGate = quick.getByRole("button", {
    name: "Puerta Sur",
    exact: true,
  });
  await southGate.focus();
  await southGate.click();
  await page.getByRole("button", { name: "Abrir puerta", exact: true }).click();
  const canela = quick.getByRole("button", { name: "Canela", exact: true });
  await canela.focus();
  await canela.click();
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await page
    .getByLabel("Asignar Mover 1 animal", { exact: true })
    .selectOption("worker-ranch-hand");
  await page
    .getByRole("button", { name: "Velocidad 12×", exact: true })
    .click();
  await expect(page.getByText("1 animal trasladado.")).toBeVisible();
  await page
    .getByRole("button", { name: "Pausar simulación", exact: true })
    .click();

  await sidebar.getByRole("button", { name: "Rancho", exact: true }).click();
  await canela.focus();
  await canela.click();
  await page.getByRole("button", { name: "Vender", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "¿Confirmar venta?", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sí, vender", exact: true }).click();
  await expect(page.getByText("Venta registrada en Finanzas.")).toBeVisible();

  const adjacentParcel = quick.getByRole("button", {
    name: "Parcela 2-2",
    exact: true,
  });
  await adjacentParcel.focus();
  await adjacentParcel.click();
  await page
    .getByRole("button", { name: "Comprar parcela", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Terreno propio" }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Cambiar a datos reales", exact: true })
    .click();
  await expect(
    page.getByText("Registros reales", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Velocidad 12×", exact: true }),
  ).toBeDisabled();
  await expect(page.getByTestId("real-map-empty")).toBeVisible();

  await page.screenshot({
    path: ".logs/screenshots/playwright-desktop.png",
    fullPage: false,
  });
  expect(errors).toEqual([]);
  await testInfo.attach("desktop-ranch", {
    path: ".logs/screenshots/playwright-desktop.png",
    contentType: "image/png",
  });
});

test("mobile navigation, tables, settings, and map stay within the viewport", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile-chrome",
    "Mobile responsive flow runs only in the mobile project.",
  );
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await freshDemo(page);

  await expect(page.getByTestId("v2-ranch-scene")).toBeVisible();
  const mobileNav = page.locator('[aria-label="Navegación móvil"]');
  await mobileNav.getByRole("button", { name: "Ganado", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ganado", exact: true }),
  ).toBeVisible();
  const layout = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    tableScrollWidth:
      document.querySelector(".data-table-shell")?.scrollWidth ?? 0,
    tableClientWidth:
      document.querySelector(".data-table-shell")?.clientWidth ?? 0,
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth);
  expect(layout.tableScrollWidth).toBeGreaterThan(layout.tableClientWidth);

  await mobileNav.getByRole("button", { name: "Más", exact: true }).click();
  const drawer = page.locator(".mobile-drawer");
  await drawer
    .getByRole("button", { name: "Configuración", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Configuración", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Exportar JSON" }),
  ).toBeVisible();

  await page.screenshot({
    path: ".logs/screenshots/playwright-mobile.png",
    fullPage: false,
  });
  expect(errors).toEqual([]);
  await testInfo.attach("mobile-ranch", {
    path: ".logs/screenshots/playwright-mobile.png",
    contentType: "image/png",
  });
});
