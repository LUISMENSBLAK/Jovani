import { test, expect } from "@playwright/test";
import { pages, path } from "../src/data/pages";
import photos from "../src/data/photos.json" with { type: "json" };
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
const allPaths = new Set(
  ["es", "en"].flatMap((l) => pages.map((p) => path(l as "es" | "en", p.id))),
);
test("Todas las rutas, enlaces, fotos y consola", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const route of allPaths) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) =>
        els.map(
          (el) => new URL(el.getAttribute("href")!, location.origin).pathname,
        ),
      );
    for (const l of links)
      expect(allPaths.has(l), route + " → " + l).toBeTruthy();
    for (const src of await page
      .locator("img[src]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("src")!)))
      expect(existsSync("public" + src), src).toBeTruthy();
  }
  for (const p of photos) {
    for (const f of p.files) expect(existsSync("dist" + f)).toBeTruthy();
  }
  expect(errors).toEqual([]);
});
test("Navegación de escritorio, idioma y filtros de galería con teclado", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".desktop summary").click();
  await page.locator('.desktop .drop-list a[href="/eventos/"]').click();
  await expect(page).toHaveURL(/eventos/);
  await page.locator(".language summary").click();
  await page.locator(".language a[hreflang=en]").click();
  await expect(page.locator("h1")).toHaveText("Event planning");
  await page.locator('.desktop a[href="/en/destinations/"]').click();
  await page.locator(".dest-grid a").first().click();
  await expect(page.locator("h1")).toHaveText("Tulum");
  await page.locator('.foot a[href="/en/gallery/"]').click();
  await page.locator("[data-filter=destinos]").click();
  const btn = page.locator("[data-photo]:visible").first();
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog")).toBeVisible();
  const first = await page.locator("[data-large]").getAttribute("alt");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-large]")).not.toHaveAttribute("alt", first!);
  await page.keyboard.press("Escape");
  await expect(btn).toBeFocused();
});
test("Solicitud en una vista, validación, cambio de idioma y borrador", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("click", (event) => {
      if ((event.target as Element).closest('a[href^="mailto:"]')) event.preventDefault();
    }, true);
  });
  await page.goto("/disena/?service=transportacion&destination=tulum");
  const form = page.locator("#planner");
  const submit = form.locator("[type=submit]");
  await expect(form.locator("input, select, textarea")).toHaveCount(6);
  await expect(form.getByLabel("Tipo de proyecto")).toHaveValue("transportacion");
  await expect(form.getByLabel("Destino")).toHaveValue("tulum");
  await expect(submit).toHaveAttribute("data-ready", "false");
  await submit.click();
  await expect(form.getByRole("alert")).toHaveText("Escribe tu nombre completo.");
  await expect(form.getByLabel("Nombre completo")).toBeFocused();
  await form.getByLabel("Nombre completo").fill("Cliente de prueba");
  await form.getByLabel("Correo electrónico").fill("incorrecto");
  await form.getByLabel("Cuéntanos qué necesitas").fill("Traslado para ocho personas en Tulum.");
  await submit.click();
  await expect(form.getByRole("alert")).toHaveText("Escribe un correo electrónico válido.");
  await form.getByLabel("Correo electrónico").fill("test@example.invalid");
  await form.getByRole("checkbox").check();
  await expect(submit).toHaveAttribute("data-ready", "true");
  await page.locator(".language summary").click();
  await page.locator(".language a[hreflang=en]").click();
  await expect(page).toHaveURL(/en\/plan/);
  await expect(form.getByLabel("Full name")).toHaveValue("Cliente de prueba");
  await expect(form.getByLabel("Project type")).toHaveValue("transportacion");
  await expect(form.getByLabel("Destination")).toHaveValue("tulum");
  await expect(submit).toHaveAttribute("data-ready", "true");
  await submit.click();
  await expect(form.getByRole("status")).toHaveText("Your draft is ready.");
  const recipient = await form.getAttribute("data-email");
  if (recipient) {
    const href = await form.getByRole("link", { name: "Reopen email draft" }).getAttribute("href");
    const draft = new URL(href!);
    expect(draft.pathname).toBe(recipient);
    expect(draft.searchParams.get("body")).toContain("Traslado para ocho personas en Tulum.");
    expect(draft.searchParams.get("body")).toContain("Transportation");
  }
  const download = page.waitForEvent("download");
  await form.getByRole("button", { name: "Download draft" }).click();
  const file = await download;
  expect(await readFile((await file.path())!, "utf8")).toContain("test@example.invalid");
  await form.getByRole("button", { name: "New enquiry" }).click();
  await expect(form.getByLabel("Full name")).toHaveValue("");
  await expect(submit).toHaveAttribute("data-ready", "false");
});

test("El buzón de portada prepara la consulta con los datos del proyecto", async ({ page }) => {
  await page.addInitScript(() => document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="mailto:"]');
    if (!link) return;
    event.preventDefault();
    document.documentElement.dataset.mailDraft = link.href;
  }, true));
  await page.goto("/#buzon");
  const form = page.locator("#buzon form");
  const recipient = await form.getAttribute("data-email");
  await expect(form.locator("input,select,textarea")).toHaveCount(10);
  await form.locator("#mailbox-name").fill("Cliente");
  await form.getByLabel("Apellidos").fill("de prueba");
  await form.getByLabel("Correo electrónico").fill("prueba@example.invalid");
  await form.getByLabel("Empresa", { exact: true }).fill("Ejemplo");
  await form.getByLabel("Tipo de proyecto").selectOption("corporativo");
  await form.getByLabel("Cuéntanos qué necesitas").fill("Quiero más información sobre un congreso.");
  await form.getByRole("checkbox").check();
  if (recipient) {
    await expect(page.locator("#buzon").getByRole("link", { name: recipient })).toHaveAttribute("href", "mailto:" + recipient);
    await form.getByRole("button", { name: "Abrir en mi correo" }).click();
    await expect(form.getByRole("status")).toContainText("Revisa tu aplicación de correo");
    const link = new URL((await page.locator("html").getAttribute("data-mail-draft"))!);
    expect(link.pathname).toBe(recipient);
    expect(link.searchParams.get("body")).toContain("Evento corporativo");
    expect(link.searchParams.get("body")).toContain("Cliente de prueba");
    return;
  }
  const download = page.waitForEvent("download");
  await form.getByRole("button", { name: "Descargar consulta" }).click();
  const file = await download;
  const draft = await readFile((await file.path())!, "utf8");
  expect(draft).toContain("Quiero más información sobre un congreso.");
  expect(draft).toContain("Evento corporativo");
  expect(draft).toContain("Cliente de prueba");
  await expect(form.getByRole("status")).toHaveText("Borrador descargado.");
});
test("Navegación móvil y movimiento reducido", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toggle = page.locator(".mobile-toggle");
  await toggle.click();
  await expect(page.locator("#mobile-nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator('#mobile-nav a[href="/servicios/"]').click();
  await expect(page.locator("h1")).toHaveText("Nuestra colección");
  await page.locator(".service-list").getByRole("link", { name: "Experiencias turísticas", exact: true }).click();
  await page.locator(".editorial-grid .ink-link").first().click();
  await expect(page.locator("h1")).toHaveText("Entre cenotes");
});
test("El menú móvil se abre por encima del encabezado del cotizador", async ({ page }) => {
  await page.setViewportSize({ width: 639, height: 710 });
  await page.goto("/disena/");
  const menu = page.getByRole("navigation", { name: "Menú móvil" });
  const toggle = page.locator(".mobile-toggle");
  await toggle.click();
  const link = menu.getByRole("link", { name: "Experiencias" });

  await expect.poll(() => link.evaluate((item) => {
    const { x, y, width, height } = item.getBoundingClientRect();
    return item.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  })).toBe(true);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await page.getByLabel("Cuéntanos qué necesitas").click();
  await expect(menu).toBeHidden();

  await toggle.click();
  await link.click();
  await expect(page).toHaveURL(/servicios/);
});

test("Nueve anchos y orientación horizontal sin desbordamientos", async ({
  page,
}) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 844]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 850 });
    for (const p of [
      "/",
      "/en/",
      "/disena/",
      "/destinos/",
      "/galeria/",
      "/transportacion/",
    ]) {
      await page.goto(p);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
        p + " @" + width,
      ).toBeLessThanOrEqual(1);
    }
  }
});

test("La colección ofrece siete tarjetas con fotos y enlaces en todos los anchos", async ({
  page,
}) => {
  for (const width of [320, 390, 598, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/servicios/");
    const cards = page.locator(".service-list article");
    await expect(cards).toHaveCount(7);
    await expect(cards.locator("img")).toHaveCount(7);
    const [first, second] = await Promise.all([cards.nth(0).boundingBox(), cards.nth(1).boundingBox()]);
    if (width <= 700) {
      expect(second!.y).toBeGreaterThan(first!.y + first!.height);
    } else {
      expect(second!.x).toBeGreaterThan(first!.x + first!.width);
    }
    const photo = await cards.first().locator("img").boundingBox();
    expect(photo!.width).toBeGreaterThanOrEqual(first!.width - 3);
    await expect(cards.last().getByRole("link", { name: "Servicios personalizados" })).toHaveAttribute("href", "/a-medida/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  }
});

test("Atlas en relieve, selección de destinos y navegación con teclado", async ({
  page,
}) => {
  await page.goto("/");
  const map = page.locator(".atlas-map");
  await map.scrollIntoViewIfNeeded();
  await expect(map).toHaveClass(/is-drawn/);
  const marker = page.locator('[data-pin="los-cabos"]');
  const initialPosition = await marker.getAttribute("style");
  await map.hover({ position: { x: 10, y: 10 } });
  await expect(marker).not.toHaveAttribute("style", initialPosition!);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(map.locator("[data-pin]")).toHaveCount(96);
  const tulum = map.locator('[data-pin="tulum"]');
  await tulum.click();
  await expect(tulum).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#plate-quintana-roo")).toBeVisible();

  await tulum.focus();
  await page.keyboard.press("Home");
  await expect(marker).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  const monteAlban = map.locator('[data-pin="monte-alban"]');
  await expect(monteAlban).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(monteAlban).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#plate-baja-california-sur")).toBeHidden();
  await expect(page.locator("#plate-oaxaca img")).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Descubrir Oaxaca" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/estados\/oaxaca/);
  await expect(page.locator("h1")).toHaveText("Oaxaca");
});

test("El mapa del Atlas llena su columna y la foto conserva su espacio", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 574, 732, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/#atlas");
    const map = page.locator(".atlas-map");
    await map.scrollIntoViewIfNeeded();
    await expect(map).toHaveClass(/is-drawn/);
    const panel = await page.locator(".atlas-plates").boundingBox();
    const box = await map.boundingBox();
    expect(box).not.toBeNull();
    expect(panel).not.toBeNull();
    if (width <= 700) {
      expect(Math.abs(box!.width - panel!.width)).toBeLessThan(2);
      expect(box!.y + box!.height).toBeLessThan(panel!.y);
    } else {
      expect(box!.x + box!.width).toBeLessThan(panel!.x);
    }
    const pinXs = await map.locator("[data-pin]").evaluateAll((pins) =>
      pins.map((pin) => parseFloat((pin as HTMLElement).style.left)),
    );
    expect(Math.max(...pinXs) - Math.min(...pinXs)).toBeGreaterThan(box!.width * 0.79);
    expect(Math.min(...pinXs)).toBeGreaterThan(0);
    expect(Math.max(...pinXs)).toBeLessThan(box!.width);
  }
});

test("El Atlas rota las fotos cada diez segundos y conserva el enlace enfocado", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#atlas");
  const atlas = page.locator("#atlas");
  const viewer = atlas.locator(".atlas-plates");
  const current = viewer.locator(".atlas-plate:visible");
  await viewer.scrollIntoViewIfNeeded();
  await expect(viewer.locator("[data-plate]")).toHaveCount(32);
  await expect(atlas.locator("select, details")).toHaveCount(0);
  await expect(viewer.locator("button")).toHaveCount(0);
  await expect(current.locator("a")).toHaveCount(1);

  await expect(atlas).toHaveAttribute("data-playing", "true");
  await expect(current.locator("h3")).toHaveText("Los Cabos");
  await page.clock.fastForward(8_500);
  await expect(current.locator("h3")).toHaveText("Los Cabos");
  await page.clock.fastForward(1_700);
  await expect(current.locator("h3")).toHaveText("Oaxaca de Juárez");
  const link = current.getByRole("link", { name: "Descubrir Oaxaca" });
  await link.focus();
  await expect(atlas).toHaveAttribute("data-playing", "false");
  await page.clock.fastForward(20_000);
  await expect(link).toBeFocused();
  await link.blur();
  await expect(atlas).toHaveAttribute("data-playing", "true");
  await page.clock.fastForward(10_200);
  await expect(current.locator("h3")).toHaveText("Tulum");
});
