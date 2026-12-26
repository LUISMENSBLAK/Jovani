export function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/['’‘ʼ]/g, "")
    .toLowerCase();
}

import { briefStorageKey, decodeBrief, maxBriefItems } from "../data/offers";
import { mountOfferPhotos } from "./offer-photo-viewer";

export function mountOffers(root: HTMLElement) {
  const language = document.documentElement.lang === "en" ? "en" : "es";
  const t = (es: string, en: string) => (language === "es" ? es : en);
  const search = root.querySelector<HTMLInputElement>("[data-offer-search]")!;
  const category = root.querySelector<HTMLSelectElement>(
    "[data-offer-category]",
  )!;
  const local = root.querySelector<HTMLInputElement>("[data-local-only]")!;
  const status = root.querySelector<HTMLElement>("[data-offer-status]")!;
  const records = [...root.querySelectorAll<HTMLElement>("[data-offer]")];
  const shortcuts = [...root.querySelectorAll<HTMLButtonElement>("[data-offer-shortcut]")];
  const picks = [...root.querySelectorAll<HTMLButtonElement>("[data-pick]")];
  const items = root.querySelector<HTMLElement>("[data-brief-items]")!;
  const empty = root.querySelector<HTMLElement>("[data-brief-empty]")!;
  const briefStatus = root.querySelector<HTMLElement>("[data-brief-status]")!;
  const next = root.querySelector<HTMLAnchorElement>("[data-brief-next]")!;
  const dialog = root.querySelector<HTMLDialogElement>("[data-offer-dialog]")!;
  const dialogPick =
    dialog.querySelector<HTMLButtonElement>("[data-dialog-pick]")!;
  const dialogPickIcon = dialogPick.querySelector("[data-dialog-pick-icon]")!;
  const dialogPickLabel = dialogPick.querySelector("[data-dialog-pick-label]")!;
  const showPhotos = mountOfferPhotos(dialog, language === "es");
  let activeOffer: HTMLButtonElement | null = null;
  let openButton: HTMLButtonElement | null = null;
  const base = new URL(next.href);
  const dock = root.querySelector<HTMLAnchorElement>("[data-brief-dock]")!;
  let selected = new Set<string>();
  try {
    selected = new Set(
      decodeBrief(localStorage.getItem(briefStorageKey)).map(({ key }) => key),
    );
  } catch {
    /* The selection still works in this page when storage is disabled. */
  }

  function filter() {
    const query = normalizeSearch(search.value.trim());
    let visible = 0;
    for (const record of records) {
      record.hidden = !(
        normalizeSearch(record.dataset.search!).includes(query) &&
        (!category.value || record.dataset.category === category.value) &&
        (!local.checked || record.dataset.local === "true")
      );
      if (!record.hidden) visible++;
    }
    for (const shortcut of shortcuts) {
      shortcut.setAttribute("aria-pressed", String(shortcut.dataset.offerShortcut === category.value));
    }
    status.textContent = visible
      ? visible === 1 ? t("1 opción", "1 option") : t(visible + " opciones", visible + " options")
      : t(
          "Sin coincidencias. Cambia la búsqueda o los filtros.",
          "No matches. Change the search or filters.",
        );
  }

  function renderDialogPick() {
    if (!activeOffer) return;
    const saved = selected.has(activeOffer.dataset.pick!);
    dialogPick.setAttribute("aria-pressed", String(saved));
    dialogPickIcon.textContent = saved ? "✓" : "+";
    dialogPickLabel.textContent = saved
      ? t("Quitar de mi selección", "Remove from my selection")
      : t("Añadir a mi selección", "Add to my selection");
  }

  function render() {
    for (const pick of picks) {
      const active = selected.has(pick.dataset.pick!);
      pick.setAttribute("aria-pressed", String(active));
      const verb = active
        ? t("Quitar de mi selección: ", "Remove from my selection: ")
        : t("Añadir a mi selección: ", "Add to my selection: ");
      pick.setAttribute("aria-label", verb + pick.dataset.title);
      pick.querySelector("[data-pick-icon]")!.textContent = active ? "✓" : "+";
      pick.querySelector("[data-pick-label]")!.textContent = active
        ? t("Añadido", "Added")
        : t("Añadir", "Add");
    }
    renderDialogPick();
    empty.hidden = selected.size > 0;
    dock.hidden = selected.size === 0;
    dock.querySelector("span")!.textContent = String(selected.size);
    items.replaceChildren();
    for (const { key, state, offer } of decodeBrief([...selected].join(","))) {
      const row = document.createElement("li");
      const content = document.createElement("span");
      const place = document.createElement("small");
      place.textContent = state.name[language];
      content.textContent = offer.title[language];
      content.append(place);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute(
        "aria-label",
        t("Quitar ", "Remove ") + offer.title[language],
      );
      remove.addEventListener("click", () => {
        update(key);
        const first = items.querySelector("button");
        (first ?? next).focus();
      });
      row.append(content, remove);
      items.append(row);
    }
    const destination = new URL(base);
    if (selected.size)
      destination.searchParams.set("brief", [...selected].join(","));
    next.href = destination.href;
  }

  function update(key: string) {
    if (selected.has(key)) {
      selected.delete(key);
      briefStatus.textContent = t("Opción retirada.", "Option removed.");
    } else if (selected.size >= maxBriefItems) {
      briefStatus.textContent = t(
        "Puedes reunir hasta 12 opciones en este resumen.",
        "You can add up to 12 options to this brief.",
      );
      return;
    } else {
      selected.add(key);
      briefStatus.textContent = t("Opción añadida.", "Option added.");
    }
    try {
      localStorage.setItem(briefStorageKey, [...selected].join(","));
    } catch {
      /* The current selection is already available in memory. */
    }
    render();
  }

  const panel = root.querySelector(".brief-panel")!;
  new IntersectionObserver(
    ([entry]) => {
      dock.classList.toggle("at-brief", entry.isIntersecting);
    },
    { threshold: 0.15 },
  ).observe(panel);
  dock.addEventListener("click", (event) => {
    event.preventDefault();
    panel.scrollIntoView({ block: "start" });
    next.focus({ preventScroll: true });
  });
  for (const record of records) {
    const opener =
      record.querySelector<HTMLButtonElement>("[data-offer-open]")!;
    const picture = record.querySelector<HTMLButtonElement>("[data-offer-picture]")!;
    function openDetails(control: HTMLButtonElement) {
      openButton = control;
      activeOffer = record.querySelector<HTMLButtonElement>("[data-pick]")!;
      dialog.querySelector("#offer-dialog-title")!.textContent =
        opener.textContent?.trim() ?? "";
      dialog.querySelector("[data-offer-dialog-description]")!.textContent =
        record.querySelector("p")!.textContent;
      dialog.querySelector("[data-offer-dialog-category]")!.textContent =
        record.querySelector(".offer-category")!.textContent?.trim() ?? "";
      dialog.querySelector("[data-offer-dialog-place]")!.textContent =
        record.dataset.place ?? "";
      renderDialogPick();
      showPhotos(record);
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    opener.addEventListener("click", () => openDetails(opener));
    picture.addEventListener("click", () => openDetails(picture));
  }
  dialog
    .querySelector("[data-dialog-close]")!
    .addEventListener("click", () => dialog.close());
  dialogPick.addEventListener("click", () => {
    if (activeOffer) update(activeOffer.dataset.pick!);
  });
  dialog.addEventListener("close", () => {
    activeOffer = null;
    openButton?.focus();
  });
  for (const pick of picks)
    pick.addEventListener("click", () => update(pick.dataset.pick!));
  for (const shortcut of shortcuts) {
    shortcut.addEventListener("click", () => {
      const preset = shortcut.dataset.offerShortcut!;
      category.value = category.value === preset ? "" : preset;
      search.value = "";
      local.checked = false;
      filter();
    });
  }
  for (const link of root.querySelectorAll<HTMLElement>(
    "[data-place-search]",
  )) {
    link.addEventListener("click", () => {
      search.value = link.dataset.placeSearch ?? "";
      category.value = "";
      local.checked = false;
      filter();
    });
  }
  search.addEventListener("input", filter);
  category.addEventListener("change", filter);
  local.addEventListener("change", filter);
  const startQuery = new URLSearchParams(location.search).get("buscar");
  if (startQuery !== null) search.value = startQuery;
  filter();
  render();
}
