import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";
import { states } from "../src/data/states";
import { offersFor } from "../src/data/offers";
import { imagesForOffer } from "../src/data/offer-photos";
import photography from "../src/data/offer-photos.json" with { type: "json" };

test("Cada elemento del catálogo bilingüe dispone de fotografías acreditadas", async ({ request }) => {
  const checked = new Set<string>();
  for (const state of states) {
    for (const offer of offersFor(state)) {
      const photos = imagesForOffer(state, offer);
      expect(photos.length, state.id + ":" + offer.id).toBeGreaterThanOrEqual(2);
      for (const photo of photos) {
        if (checked.has(photo.id)) continue;
        checked.add(photo.id);
        expect(photo.author).not.toBe("");
        expect(photo.alt.es).not.toBe("");
        expect(photo.alt.en).not.toBe("");
        expect(photo.licenseURL).toMatch(/^https:\/\//);
        for (const path of [photo.thumbnail, photo.preview, photo.high]) expect(existsSync("dist" + path), path).toBe(true);
      }
    }
    for (const base of ["/estados/", "/en/states/"]) {
      const result = await request.get(base + state.id + "/");
      expect(result.ok()).toBe(true);
      expect((await result.text()).match(/data-offer-picture/g)).toHaveLength(48);
    }
  }
  expect(Object.values(photography.files).every(photo => Math.max(photo.width, photo.height) >= 1450)).toBe(true);
});

test("Ruta privada: miniatura, galería, alta resolución y selección en móvil", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/estados/sonora/?buscar=Ruta+privada+entre+ciudades#opciones");
  await expect(page.locator("[data-offer-search]")).toHaveValue("Ruta privada entre ciudades");
  await expect(page.locator("[data-offer-status]")).toHaveText("1 opción");
  const thumbnail = page.locator('[data-offer="ruta"] [data-offer-picture]');
  await thumbnail.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveText("Ruta privada entre ciudades");
  const photo = dialog.locator("[data-offer-photo]");
  await expect(photo).toHaveAttribute("alt", /Baja California Sur/);
  const original = dialog.getByRole("link", { name: "Archivo de origen" });
  await expect(original).toHaveAttribute("href", /^https:\/\//);
  const full = dialog.getByRole("link", { name: "Ampliar foto" });
  const result = await request.get((await full.getAttribute("href"))!);
  expect(result.ok()).toBe(true);
  expect(result.headers()["content-type"]).toMatch(/^image\//);
  const thumbnails = dialog.locator("[data-offer-photo-nav] button");
  await expect(thumbnails).toHaveCount(3);
  await thumbnails.nth(1).click();
  await expect(photo).toHaveAttribute("alt", /Acapulco/);
  await page.keyboard.press("ArrowRight");
  await expect(thumbnails.nth(2)).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Añadir a mi selección" }).click();
  await page.keyboard.press("Escape");
  await expect(thumbnail).toBeFocused();
  await expect(page.locator('[data-offer="ruta"] [data-pick]')).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("La ficha de Álamos muestra la galería y la selección en escritorio y panel estrecho", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[1440, 900], [510, 710], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/estados/sonora/?buscar=Escapada+a+%C3%81lamos#opciones");
    const opener = page.getByRole("button", { name: "Escapada a Álamos", exact: true });
    await opener.click();
    const dialog = page.getByRole("dialog");
    const gallery = dialog.locator(".offer-photo-viewer");
    const controls = dialog.locator(".offer-sheet-body");
    await expect(dialog.getByRole("heading")).toHaveText("Escapada a Álamos");
    await expect(dialog.locator("[data-offer-dialog-place]")).toHaveText("Álamos");
    await expect(dialog.getByRole("button", { name: "Añadir a mi selección" })).toBeInViewport({ ratio: 1 });
    const [image, info] = await Promise.all([gallery.boundingBox(), controls.boundingBox()]);
    const frame = await gallery.locator(".offer-photo-frame").boundingBox();
    expect(frame!.width).toBeCloseTo(image!.width, 0);
    if (width >= 800) {
      expect(image!.x + image!.width).toBeLessThanOrEqual(info!.x);
    } else {
      expect(image!.y + image!.height).toBeLessThanOrEqual(info!.y);
    }
    await dialog.getByRole("button", { name: "Cerrar detalle" }).click();
    await expect(opener).toBeFocused();
  }
});

test("Fotos, texto y controles de las 48 fichas de cada estado conservan su propio espacio", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const prefix of ["/estados/", "/en/states/"]) {
    for (const state of states) {
      await page.goto(prefix + state.id + "/", { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 510, 700, 768, 801, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const layout = await page.locator(".offer-card").evaluateAll((rows) => ({
          count: rows.length,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          clashes: rows.filter((row) => {
            const box = row.getBoundingClientRect();
            const thumbnail = row.querySelector(".offer-thumb")!.getBoundingClientRect();
            const copy = row.querySelector(".offer-copy")!.getBoundingClientRect();
            const add = row.querySelector(".offer-add")!.getBoundingClientRect();
            const text = row.querySelector(".offer-copy")!;
            return thumbnail.width === 0 || thumbnail.right >= copy.left
              || copy.right >= add.left || add.right > box.right
              || (text as HTMLElement).scrollWidth > text.clientWidth + 1;
          }).map((row) => row.getAttribute("data-offer")),
        }));
        expect(layout, prefix + state.id + " @" + width).toEqual({ count: 48, overflow: false, clashes: [] });
      }
    }
  }
});

test("El catálogo permite filtrar por eventos y pasar una selección al cotizador", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 510, height: 840 });
  await page.goto("/estados/sonora/");
  const corporate = page.getByRole("button", { name: "Eventos corporativos" });
  await corporate.click();
  await expect(corporate).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-offer]:visible:not([data-category="reuniones"])')).toHaveCount(0);
  await corporate.click();
  await expect(page.locator("[data-offer]:visible")).toHaveCount(48);
  await corporate.click();
  await page.locator('[data-offer="congreso"] [data-pick]').click();
  await page.locator("[data-brief-next]").click();
  await expect(page.getByLabel("Tipo de proyecto")).toHaveValue("corporativo");
  await expect(page.locator("[name=destination]")).toHaveValue("state:sonora");
  await page.locator("[data-planner-brief] summary").click();
  await expect(page.locator("[data-planner-brief] li")).toHaveCount(1);
});
