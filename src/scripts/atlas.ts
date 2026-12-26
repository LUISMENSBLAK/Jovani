import mexico from "../data/mexico-outline.json";

type Point = [number, number];
const land = mexico.map((ring) =>
  ring.map(([longitude, latitude]) => toPlane(longitude, latitude)),
);
const depth = 1.65;

function toPlane(longitude: number, latitude: number): Point {
  return [(longitude + 102.5) * 0.92, 24.2 - latitude];
}

export function mountAtlas(atlas: HTMLElement) {
  const map = atlas.querySelector<HTMLElement>(".atlas-map")!;
  const pins = [...map.querySelectorAll<HTMLButtonElement>("[data-pin]")].map(
    (element) => ({
      element,
      point: toPlane(
        Number(element.dataset.longitude),
        Number(element.dataset.latitude),
      ),
    }),
  );
  const canvas = map.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  if (!context) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  let width = 0;
  let height = 0;
  let pitch = 0.62;
  let yaw = -0.13;
  let targetPitch = pitch;
  let targetYaw = yaw;
  let frame = 0;

  function orient([x, y]: Point, z: number): Point {
    const turnX = x * Math.cos(yaw) + y * Math.sin(yaw);
    const turnY = y * Math.cos(yaw) - x * Math.sin(yaw);
    const tiltedY = turnY * Math.cos(pitch) - z * Math.sin(pitch);
    const distance = turnY * Math.sin(pitch) + z * Math.cos(pitch);
    const perspective = 1 + distance / 80;
    return [turnX / perspective, tiltedY / perspective];
  }

  function paint() {
    if (!context || !width || !height) return;
    const ctx = context;
    const bounds = land.flatMap((ring) => ring.flatMap((point) => [
      orient(point, 0),
      orient(point, depth),
    ]));
    bounds.push(...pins.map(({ point }) => orient(point, depth)));
    const left = Math.min(...bounds.map(([x]) => x));
    const right = Math.max(...bounds.map(([x]) => x));
    const top = Math.min(...bounds.map(([, y]) => y));
    const bottom = Math.max(...bounds.map(([, y]) => y));
    const margin = Math.max(12, Math.min(24, width * 0.035));
    const scale = Math.min(
      (width - 2 * margin) / (right - left),
      (height - 2 * margin) / (bottom - top),
    );
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    function project(point: Point, z: number): Point {
      const [x, y] = orient(point, z);
      return [width / 2 + (x - centerX) * scale, height / 2 + (y - centerY) * scale];
    }

    function trace(z: number) {
      ctx.beginPath();
      for (const ring of land) {
        const [start, ...points] = ring;
        ctx.moveTo(...project(start, z));
        for (const point of points) ctx.lineTo(...project(point, z));
        ctx.closePath();
      }
    }
    ctx.clearRect(0, 0, width, height);

    // Repeated contour slices give the silhouette visible walls when it tilts.
    trace(-0.15);
    ctx.shadowColor = "#080d13bb";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#33281f";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
    for (let layer = 0; layer < 24; layer++) {
      trace((layer / 24) * depth);
      const light = 27 + layer * 0.95 + (layer % 4 === 0 ? 6 : 0);
      ctx.fillStyle = "hsl(32 28% " + light + "%)";
      ctx.fill();
    }

    trace(depth);
    const stone = ctx.createLinearGradient(
      0,
      height * 0.2,
      width,
      height * 0.8,
    );
    stone.addColorStop(0, "#eee0bf");
    stone.addColorStop(0.52, "#c7a576");
    stone.addColorStop(1, "#e1c399");
    ctx.fillStyle = stone;
    ctx.fill();
    ctx.strokeStyle = "#e8d1a5";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Engraving is an editorial texture on the top face, independent of elevation.
    ctx.save();
    ctx.clip();
    ctx.lineWidth = 0.65;
    for (let line = -13; line <= 14; line += 0.48) {
      ctx.beginPath();
      for (let x = -17; x <= 17; x += 0.3) {
        const y =
          line +
          Math.sin(x * 0.33 + line * 0.35) * 0.55 +
          Math.cos(x * 0.65 - line * 0.36) * 0.23 +
          x * 0.34;
        const pixel = project([x, y], depth);
        if (x === -17) ctx.moveTo(...pixel);
        else ctx.lineTo(...pixel);
      }
      ctx.strokeStyle = "#76523267";
      ctx.stroke();
    }
    ctx.restore();

    for (const { element, point } of pins) {
      const [x, y] = project(point, depth);
      element.style.left = x + "px";
      element.style.top = y + "px";
      const labelSide = x > width / 2 ? "left" : "right";
      if (element.dataset.labelSide !== labelSide) element.dataset.labelSide = labelSide;
    }
    map.classList.add("is-drawn");
  }

  function settle() {
    frame = 0;
    pitch += (targetPitch - pitch) * 0.19;
    yaw += (targetYaw - yaw) * 0.19;
    paint();
    if (Math.abs(pitch - targetPitch) + Math.abs(yaw - targetYaw) > 0.001) {
      frame = requestAnimationFrame(settle);
    }
  }

  function reset() {
    targetPitch = 0.62;
    targetYaw = -0.13;
    if (!motion.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      pitch = targetPitch;
      yaw = targetYaw;
      paint();
    } else if (!frame) {
      frame = requestAnimationFrame(settle);
    }
  }

  const resize = new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    context.setTransform(density, 0, 0, density, 0, 0);
    paint();
  });
  const appearance = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      resize.observe(map);
      appearance.disconnect();
    },
    { rootMargin: "160px" },
  );
  appearance.observe(map);
  map.addEventListener("pointermove", (event) => {
    if (
      !motion.matches ||
      !hover.matches ||
      (event.target as Element).closest("button")
    )
      return;
    const box = map.getBoundingClientRect();
    targetYaw = -0.13 + ((event.clientX - box.left) / box.width - 0.5) * 0.43;
    targetPitch = 0.62 + ((event.clientY - box.top) / box.height - 0.5) * 0.34;
    if (!frame) frame = requestAnimationFrame(settle);
  });
  map.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
}
