import { test, expect } from "@playwright/test";
import { offersFor } from "../src/data/offers";
import { states } from "../src/data/states";

test("32 entidades con 48 opciones identificables en cada catálogo", async ({
  request,
}) => {
  expect(new Set(states.map((state) => state.code)).size).toBe(32);
  for (const state of states) {
    const offers = offersFor(state);
    expect(new Set(offers.map((offer) => offer.id)).size).toBe(48);
    expect(offers.filter((offer) => offer.local)).toHaveLength(16);
    for (const lang of ["es", "en"] as const) {
      expect(new Set(offers.map((offer) => offer.title[lang])).size).toBe(48);
      const root = lang === "en" ? "/en/states/" : "/estados/";
      const page = await request.get(root + state.id + "/");
      expect(page.ok()).toBe(true);
      expect((await page.text()).match(/ data-offer="/g)).toHaveLength(48);
    }
  }
});

test("Buscador sin acentos, mapa y filtros regionales", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#find-state").fill("Monte Alban");
  await page.getByRole("button", { name: "Buscar destino" }).click();
  await expect(page.locator("[data-state-row]:visible")).toHaveCount(1);
  await expect(page.locator("[data-state-status]")).toHaveText("1 entidad encontrada");
  await expect(page.locator("[data-state-row]:visible h3")).toHaveText(
    "Oaxaca",
  );
  await page.locator("[data-state-search]").clear();
  await page.locator("[data-region-filter]").selectOption("peninsula");
  await expect(page.locator("[data-state-row]:visible")).toHaveCount(3);
  await expect(page.locator("[data-map-state]")).toHaveCount(32);
  await page.locator('[data-map-state="quintana-roo"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("Quintana Roo");
  await page.locator("[data-local-only]").check();
  await expect(page.locator("[data-offer]:visible")).toHaveCount(16);
  await page.locator("[data-offer-search]").fill("Sian Ka'an");
  await expect(page.locator("[data-offer]:visible")).toHaveCount(2);
});

test("Selección entre estados, transferencia al cotizador e idioma", async ({
  page,
}) => {
  await page.goto("/estados/oaxaca/");
  await page.locator("[data-offer-category]").selectOption("movilidad");
  await expect(page.locator("[data-offer]:visible")).toHaveCount(6);
  await page.locator('[data-offer="ejecutivo"] [data-pick]').click();
  await expect(page.locator("[data-brief-items] li")).toHaveCount(1);
  await page.goto("/estados/nuevo-leon/");
  await page.locator("[data-offer-category]").selectOption("reuniones");
  await page.locator('[data-offer="congreso"] [data-pick]').click();
  await expect(page.locator("[data-brief-items] li")).toHaveCount(2);
  await page.locator("[data-brief-next]").click();
  await expect(page.locator("[name=destination]")).toHaveValue(
    "state:nuevo-leon",
  );
  await expect(page.getByLabel("Tipo de proyecto")).toHaveValue("transportacion");
  await page.locator("[data-planner-brief] summary").click();
  await expect(page.locator("[data-planner-brief] li")).toHaveCount(2);
  await page.locator(".language summary").click();
  await page.locator(".language a[hreflang=en]").click();
  await page.locator("[data-planner-brief] summary").click();
  await expect(page.locator("[data-planner-brief] li").first()).toHaveText(
    "Oaxaca — Chauffeured vehicles",
  );
  await expect(page.locator("[data-planner-brief] li").last()).toHaveText(
    "Nuevo León — Congress or convention",
  );
});

test("Formatos corporativos y agenda móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/empresas/");
  const chooser = page.locator("#formatos");
  await expect(chooser.locator("[data-format] img")).toHaveCount(4);
  const incentive = chooser.getByRole("button", { name: "Viajes de incentivo" });
  await incentive.click();
  await expect(incentive).toHaveAttribute("aria-pressed", "true");
  const panel = page.locator("[data-format-panel]:visible");
  await page.keyboard.press("ArrowRight");
  await expect(panel.locator("h3")).toHaveText("Retiros y encuentros ejecutivos");
  await page.keyboard.press("ArrowLeft");
  await expect(incentive).toBeFocused();
  await expect(panel.locator("h3")).toHaveText("Viajes de incentivo");
  await panel.getByRole("link", { name: "Cotizar este formato" }).click();
  await expect(page.getByLabel("Tipo de proyecto")).toHaveValue("corporativo");
  await expect(page.locator("[name=notes]")).toHaveValue("Viajes de incentivo");
  await page.goto("/estados/ciudad-de-mexico/");
  await page.locator('[data-offer="local-1-1"] [data-pick]').click();
  await expect(page.locator("[data-brief-dock]")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.locator("[data-brief-dock]").click();
  await expect(page.locator("[data-brief-next]")).toBeFocused();
});
