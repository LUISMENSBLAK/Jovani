import {
  AmbientLight,
  Box2,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Shape,
  Vector2,
  Vector3,
  WebGLRenderer,
  BufferGeometry,
} from "three";
import geometry from "../data/mexico-states.json";

const mapUnit = 0.02;
const depth = 0.4;
const fullMapCenter = new Vector2(0, 0);
const initialPose = { pitch: -0.61, yaw: 0.08, roll: -0.1, zoom: 1 };

function readRings(data: string) {
  return data
    .split("Z")
    .filter(Boolean)
    .map((ring) =>
      ring
        .slice(1)
        .split("L")
        .map((pair) => {
          const [x, y] = pair.split(",").map(Number);
          return new Vector2((x - 378) * mapUnit, (232.5 - y) * mapUnit);
        }),
    );
}

export function mountTerrain(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const links = [...stage.querySelectorAll<SVGAElement>("[data-map-state]")];
  const flat = stage.querySelector<HTMLElement>("[data-terrain-flat]")!;
  const tools = stage.querySelector<HTMLElement>("[data-terrain-tools]")!;
  const help = stage.querySelector<HTMLElement>("[data-terrain-help]")!;
  const status = stage.querySelector<HTMLElement>("[data-terrain-status]")!;
  const detail = stage.querySelector<HTMLAnchorElement>("[data-terrain-link]")!;
  const viewButton = tools.querySelector<HTMLButtonElement>(
    '[data-command="flat"]',
  )!;
  const selectedState = stage.dataset.state;
  const es = document.documentElement.lang === "es";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 90);
  const pivot = new Group();
  const terrain = new Group();
  pivot.add(terrain);
  scene.add(pivot);
  const keyLight = new DirectionalLight(0xffe6cd, 2.45);
  keyLight.position.set(-5, 6, 12);
  const rim = new DirectionalLight(0xa6d7f0, 0.72);
  rim.position.set(6, -6, 2);
  scene.add(
    keyLight,
    rim,
    new AmbientLight(0xc9dce6, 0.22),
    new HemisphereLight(0xece8d9, 0x346378, 0.52),
  );

  const neutral = new Color("#467581");
  const warm = new Color("#dcaa7d");
  const side = new MeshStandardMaterial({ color: "#2b4751", roughness: 0.81 });
  const hotSide = new MeshStandardMaterial({
    color: "#824e3f",
    roughness: 0.68,
  });
  const stroke = new LineBasicMaterial({
    color: "#9fc2c3",
    transparent: true,
    opacity: 0.75,
  });
  const hotStroke = new LineBasicMaterial({ color: "#ffe0a9" });
  const boxes = new Map<string, Box2>();
  const pieces = new Map<
    string,
    {
      mesh: Mesh<ExtrudeGeometry, MeshStandardMaterial[]>;
      top: MeshStandardMaterial;
      rims: LineLoop[];
    }
  >();

  for (const [id, data] of Object.entries(geometry)) {
    const rings = readRings(data);
    boxes.set(id, new Box2().setFromPoints(rings.flat()));
    const shapes = rings.map((ring) => new Shape(ring));
    const material = new MeshStandardMaterial({
      color: neutral,
      roughness: 0.79,
      metalness: 0.16,
    });
    const object = new ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: false,
      curveSegments: 1,
    });
    const mesh = new Mesh(object, [material, side]);
    mesh.userData.state = id;
    const rims = rings.map(
      (ring) =>
        new LineLoop(
          new BufferGeometry().setFromPoints(
            ring.map((point) => new Vector3(point.x, point.y, depth + 0.009)),
          ),
          stroke,
        ),
    );
    mesh.add(...rims);
    terrain.add(mesh);
    pieces.set(id, { mesh, top: material, rims });
  }

  let focus = selectedState;
  let highlighted = selectedState;
  let committed = selectedState;
  let flatMode = false;
  let frame = 0;
  let distance = 28;
  let down:
    | { x: number; y: number; pitch: number; yaw: number; moved: boolean }
    | undefined;
  const pose = { ...initialPose };
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const meshes = [...pieces.values()].map(({ mesh }) => mesh);

  function render() {
    frame = 0;
    if (flatMode) return;
    pivot.rotation.set(pose.pitch, pose.yaw, pose.roll);
    camera.position.set(0, 0, distance / pose.zoom);
    renderer.render(scene, camera);
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function fit() {
    const viewport = canvas.parentElement!.getBoundingClientRect();
    if (!viewport.width || !viewport.height || flatMode) return;
    camera.aspect = viewport.width / viewport.height;
    camera.updateProjectionMatrix();
    renderer.setSize(viewport.width, viewport.height, false);
    const box = focus ? boxes.get(focus) : undefined;
    const size = box ? box.getSize(new Vector2()) : new Vector2(15.15, 9.3);
    const center = box ? box.getCenter(new Vector2()) : fullMapCenter;
    const scale = focus ? 8 / Math.max(size.x, size.y) : 1;
    terrain.scale.set(scale, scale, focus ? 1.18 : 1);
    terrain.position.set(-center.x * scale, -center.y * scale, 0);
    size.multiplyScalar(scale);
    const framing =
      Math.max(size.y * 0.89, size.x / camera.aspect) / (focus ? 0.75 : 0.88);
    distance = Math.max(
      framing / (2 * Math.tan((camera.fov * Math.PI) / 360)),
      6,
    );
    for (const [id, { mesh }] of pieces) mesh.visible = !focus || id === focus;
    queue();
  }

  function highlight(id: string | undefined) {
    highlighted = id;
    for (const [key, { mesh, top, rims }] of pieces) {
      const chosen = key === highlighted;
      top.color.copy(chosen ? warm : neutral);
      mesh.material[1] = chosen ? hotSide : side;
      mesh.position.z = chosen ? 0.14 : 0;
      for (const rim of rims) rim.material = chosen ? hotStroke : stroke;
    }
    queue();
  }

  function stateName(id?: string) {
    return (
      links
        .find((item) => item.dataset.mapState === id)
        ?.getAttribute("aria-label") ??
      stage.dataset.context ??
      ""
    );
  }

  function select(id: string) {
    committed = id;
    highlight(id);
    const href = links
      .find((item) => item.dataset.mapState === id)
      ?.getAttribute("href");
    status.textContent = stateName(id);
    if (href && id !== selectedState) detail.href = href;
    detail.hidden = !href || id === selectedState;
    stage.dataset.selection = id;
  }

  function preview(id?: string) {
    const next = id ?? committed;
    if (highlighted === next) return;
    highlight(next);
    if (!stage.dataset.selection) status.textContent = stateName(next);
  }

  function changeZoom(delta: number) {
    pose.zoom = Math.max(0.7, Math.min(1.65, pose.zoom + delta));
    stage.dataset.zoom = pose.zoom.toFixed(2);
    queue();
  }

  function switchFlat(value: boolean) {
    flatMode = value;
    stage.dataset.terrainMode = value ? "flat" : "3d";
    viewButton.setAttribute("aria-pressed", String(value));
    viewButton.textContent = value
      ? es
        ? "Vista 3D"
        : "3D view"
      : es
        ? "Vista plana"
        : "Flat view";
    canvas.hidden = value;
    flat.hidden = !value;
    help.hidden = value;
    for (const button of tools.querySelectorAll<HTMLButtonElement>(
      '[data-command]:not([data-command="flat"])',
    )) {
      button.disabled = value;
    }
    if (!value) fit();
  }

  function pick(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(
      meshes.filter((mesh) => mesh.visible),
      false,
    )[0]?.object.userData.state as string | undefined;
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    down = {
      x: event.clientX,
      y: event.clientY,
      pitch: pose.pitch,
      yaw: pose.yaw,
      moved: false,
    };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!down) {
      if (!focus && event.pointerType === "mouse" && !motion.matches)
        preview(pick(event));
      return;
    }
    const dx = event.clientX - down.x;
    const dy = event.clientY - down.y;
    if (!down.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    down.moved = true;
    canvas.classList.add("dragging");
    pose.yaw = Math.max(-1.03, Math.min(1.03, down.yaw + dx / 180));
    pose.pitch = Math.max(-1.1, Math.min(0.33, down.pitch + dy / 230));
    stage.dataset.pose = pose.yaw.toFixed(2) + "," + pose.pitch.toFixed(2);
    queue();
  });
  canvas.addEventListener("pointerleave", () => preview());
  canvas.addEventListener("pointerup", (event) => {
    if (down && !down.moved) {
      const id = pick(event);
      if (id) select(id);
    }
    down = undefined;
    canvas.classList.remove("dragging");
  });
  canvas.addEventListener("lostpointercapture", () => {
    down = undefined;
    canvas.classList.remove("dragging");
  });
  canvas.addEventListener("keydown", (event) => {
    const limits = {
      ArrowLeft: ["yaw", -0.12],
      ArrowRight: ["yaw", 0.12],
      ArrowUp: ["pitch", -0.12],
      ArrowDown: ["pitch", 0.12],
    } as const;
    const action = limits[event.key as keyof typeof limits];
    if (action) {
      const [axis, delta] = action;
      pose[axis] = Math.max(
        -1.1,
        Math.min(axis === "yaw" ? 1.1 : 0.33, pose[axis] + delta),
      );
      stage.dataset.pose = pose.yaw.toFixed(2) + "," + pose.pitch.toFixed(2);
    } else if (event.key === "+" || event.key === "=") changeZoom(0.16);
    else if (event.key === "-") changeZoom(-0.16);
    else return;
    event.preventDefault();
    queue();
  });
  tools.addEventListener("click", (event) => {
    const key = (event.target as Element).closest<HTMLElement>("[data-command]")
      ?.dataset.command;
    if (key === "flat") switchFlat(!flatMode);
    else if (key === "zoom-in") changeZoom(0.16);
    else if (key === "zoom-out") changeZoom(-0.16);
    else if (key === "reset") {
      Object.assign(pose, initialPose);
      stage.dataset.pose = pose.yaw.toFixed(2) + "," + pose.pitch.toFixed(2);
      stage.dataset.zoom = "1.00";
      focus = selectedState;
      committed = selectedState;
      updateCountryLabel();
      highlight(selectedState);
      status.textContent = stage.dataset.context ?? "";
      detail.hidden = true;
      delete stage.dataset.selection;
      fit();
    } else if (key === "country") {
      focus = focus ? undefined : selectedState;
      updateCountryLabel();
      highlight(committed);
      fit();
    }
  });

  // Automatic motion is avoided; the scene redraws only when its view changes.
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    switchFlat(true);
    tools.hidden = true;
  });
  stage.dataset.terrainReady = "true";
  tools.hidden = false;
  function updateCountryLabel() {
    const button = tools.querySelector<HTMLButtonElement>(
      '[data-command="country"]',
    );
    if (button)
      button.textContent = focus
        ? es
          ? "Ver México"
          : "Show Mexico"
        : es
          ? "Ver el estado"
          : "Show state";
  }
  if (selectedState) {
    const swap = document.createElement("button");
    swap.type = "button";
    swap.dataset.command = "country";
    tools.prepend(swap);
    updateCountryLabel();
  }
  stage.dataset.zoom = "1.00";
  switchFlat(false);
  highlight(selectedState);
  new ResizeObserver(fit).observe(canvas.parentElement!);
  window.addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) renderer.dispose();
    },
    { once: true },
  );
}
