import { test, expect } from "@playwright/test";

test("Relieve WebGL de Sonora: giro, escala, México y vista plana", async ({
  page,
}) => {
  await page.goto("/estados/sonora/");
  const stage = page.locator("[data-terrain]");
  const canvas = stage.locator("canvas");
  await expect(stage).toHaveAttribute("data-terrain-ready", "true");
  await expect(canvas).toBeVisible();
  expect(
    await canvas.evaluate(
      (el: HTMLCanvasElement) =>
        (el.getContext("webgl2")?.drawingBufferWidth ?? 0) > 200,
    ),
  ).toBe(true);
  const center = (await canvas.boundingBox())!;
  await canvas.click({
    position: { x: center.width / 2, y: center.height / 2 },
  });
  await expect(stage).toHaveAttribute("data-selection", "sonora");
  await canvas.focus();
  await page.keyboard.press("ArrowRight");
  await expect(stage).toHaveAttribute("data-pose", "0.20,-0.61");
  await stage.getByRole("button", { name: "Acercar" }).click();
  await expect(stage).toHaveAttribute("data-zoom", "1.16");
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 60,
    box.y + box.height / 2 - 25,
    { steps: 4 },
  );
  await page.mouse.up();
  await expect(stage).not.toHaveAttribute("data-pose", "0.20,-0.61");
  await stage.getByRole("button", { name: "Ver México" }).click();
  await expect(
    stage.getByRole("button", { name: "Ver el estado" }),
  ).toBeVisible();
  await stage.getByRole("button", { name: "Vista plana" }).click();
  await expect(canvas).toBeHidden();
  await expect(stage.getByRole("link", { name: "Sonora" })).toBeVisible();
});

test("La ficha de actividad conserva selección y foco", async ({
  page,
}) => {
  await page.goto("/estados/sonora/");
  const add = page.locator('[data-offer="congreso"] [data-pick]');
  const opener = page.locator('[data-offer="congreso"] [data-offer-open]');
  await opener.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveText("Congreso o convención");
  await dialog.getByRole("button", { name: "Añadir a mi selección" }).click();
  await expect(
    dialog.getByRole("button", { name: "Quitar de mi selección" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect(add).toHaveAttribute("aria-pressed", "true");
});

test("Portada fija y cinco servicios recorridos en orden vertical", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [width, height] of [[1440, 900], [510, 710], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const cover = page.locator(".cover-photo");
    const scene = page.locator(".cover-scene");
    await expect(scene).toHaveCSS("animation-name", "none");
    await expect(scene).toHaveCSS("transform", "none");
    await expect(cover).toHaveAttribute("src", "/fotos/cdmx-960.webp");
    await expect(scene).toHaveCSS("background-image", "none");
    expect(await scene.evaluate((element) => getComputedStyle(element, "::after").backgroundImage)).toContain("linear-gradient");
    await page.mouse.move(width * 0.75, height * 0.55);
    await page.evaluate(() => window.scrollTo({ top: 135, behavior: "instant" }));
    await expect(cover).toHaveCSS("transform", "none");

    const section = page.locator("#coleccion");
    const rows = section.locator("article");
    await expect(rows).toHaveCount(5);
    await expect(rows.locator("h3")).toHaveText([
      "Eventos para empresas", "Viajes privados", "Celebraciones", "Transportación", "Gastronomía",
    ]);
    const positions = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const { top, bottom } = row.getBoundingClientRect();
        return { top, bottom };
      }),
    );
    for (let index = 1; index < positions.length; index++) {
      expect(positions[index].top).toBeGreaterThanOrEqual(positions[index - 1].bottom);
    }
    await rows.first().hover();
    await expect(rows.first().locator("img")).toHaveCSS("transform", "none");
    await expect(rows.first().getByRole("link")).toHaveAttribute("href", "/empresas/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole("link", { name: "Ver celebraciones" }).click();
  await expect(page).toHaveURL(/\/eventos\/$/);
});

test("Movimiento reducido difiere WebGL y conserva el mapa navegable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/estados/");
  const stage = page.locator("[data-terrain]");
  await expect(
    stage.getByRole("button", { name: "Activar vista 3D" }),
  ).toBeVisible();
  await expect(stage.locator("canvas")).toBeHidden();
  await stage.getByRole("link", { name: "Sonora" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Sonora", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Bahía de Kino", exact: true }).click();
  await expect(page.locator("[data-offer-search]")).toHaveValue(
    "Bahía de Kino",
  );
  await expect(page.locator("[data-offer]:visible")).toHaveCount(2);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
