const photoDuration = 10_000;

export function mountAtlasGallery(atlas: HTMLElement) {
  const viewer = atlas.querySelector<HTMLElement>(".atlas-plates")!;
  const plates = [...viewer.querySelectorAll<HTMLElement>("[data-plate]")];
  const pinGroup = atlas.querySelector<HTMLElement>(".atlas-pins")!;
  const pins = [...pinGroup.querySelectorAll<HTMLButtonElement>("[data-pin]")];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let visible = false;
  let timer: number | undefined;
  let activePin = pins[0];
  let tabStop = pins[0];

  function loadPhoto(index: number) {
    const image = plates[index].querySelector("img")!;
    if (!image.hasAttribute("src")) image.src = image.dataset.src!;
    image.loading = "eager";
  }

  function setTabStop(pin: HTMLButtonElement) {
    tabStop.tabIndex = -1;
    pin.tabIndex = 0;
    tabStop = pin;
  }

  function select(index: number, pin?: HTMLButtonElement) {
    const next = plates[index];
    if (current !== index) {
      loadPhoto(index);
      plates[current].hidden = true;
      next.hidden = false;
      current = index;
    }

    activePin.setAttribute("aria-pressed", "false");
    activePin = pin ?? pins.find((candidate) => candidate.dataset.state === next.dataset.plate)!;
    activePin.setAttribute("aria-pressed", "true");
    if (pin || !pinGroup.contains(document.activeElement)) setTabStop(activePin);
  }

  function schedule() {
    window.clearTimeout(timer);
    const focused = viewer.matches(":focus-within") || pinGroup.querySelector(":focus-visible");
    const running = visible && !document.hidden && !reduceMotion.matches && !focused;
    atlas.dataset.playing = String(running);
    if (!running) return;

    const next = (current + 1) % plates.length;
    loadPhoto(next);
    timer = window.setTimeout(() => {
      select(next);
      schedule();
    }, photoDuration);
  }

  for (const [index, pin] of pins.entries()) {
    pin.addEventListener("click", () => {
      select(plates.findIndex((plate) => plate.dataset.plate === pin.dataset.state), pin);
      schedule();
    });
    pin.addEventListener("keydown", (event) => {
      const offsets: Record<string, number> = {
        ArrowRight: index + 1,
        ArrowDown: index + 1,
        ArrowLeft: index - 1,
        ArrowUp: index - 1,
        Home: 0,
        End: pins.length - 1,
      };
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      const next = pins[(offsets[event.key] + pins.length) % pins.length];
      setTabStop(next);
      next.focus({ preventScroll: true });
    });
  }

  atlas.addEventListener("focusin", schedule);
  atlas.addEventListener("focusout", () => window.setTimeout(schedule, 0));
  document.addEventListener("visibilitychange", schedule);
  reduceMotion.addEventListener("change", schedule);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.25 });
  observer.observe(viewer);
}
