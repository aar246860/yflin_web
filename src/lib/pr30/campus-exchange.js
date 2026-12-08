// Campus exchange exhibit from CYCU_promotion, fbc51ab.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import vertexShader from "./campus.vert.glsl?raw";
import photoShader from "./campus.frag.glsl?raw";
import { beat, unit, snap } from "../../utils/juice.js";

const V = T.Vector3;
const scanMs = 200,
  shotMs = 310,
  arrival = scanMs + shotMs;
const plain = (color, params = {}) =>
  new T.MeshBasicMaterial({ color, toneMapped: false, ...params });
function mesh(root, geometry, material, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geometry, material);
  obj.position.set(x, y, z);
  root.add(obj);
  return obj;
}

function nameplate(parent, code, y) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 128;
  const ctx = sheet.getContext("2d");
  ctx.font = '600 74px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "8px";
  ctx.fillStyle = "#dceaff";
  ctx.fillText(code, 256, 64);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const tag = new T.Sprite(
    new T.SpriteMaterial({ map, toneMapped: false, depthWrite: false }),
  );
  tag.scale.set(1.56, 0.39, 1);
  tag.position.y = y;
  parent.add(tag);
}

function station(root, photo, sill, code, aspect, height, position) {
  const node = new T.Group(),
    base = new T.Group();
  node.position.copy(position);
  node.add(base);
  root.add(node);
  const width = height * aspect,
    isTower = code === "LSU";
  const uniforms = {
    photo: { value: photo },
    sill: { value: sill },
    opacity: { value: 1 },
    focus: { value: 1 },
    exposure: { value: isTower ? 1.48 : 1.28 },
    drift: { value: new T.Vector2() },
    pixel: {
      value: new T.Vector2(
        1.7 / (isTower ? 573 : 285),
        1.7 / (isTower ? 1000 : 559),
      ),
    },
    ink: { value: new T.Color(0x050969) },
    paper: { value: new T.Color(0xf0f1fa) },
    blue: { value: new T.Color(0x1a2ffb) },
  };
  const image = mesh(
    node,
    new T.PlaneGeometry(width, height),
    new T.ShaderMaterial({
      defines: { NIGHT_EXHIBIT: 1 },
      uniforms,
      vertexShader,
      fragmentShader: photoShader,
      transparent: true,
      depthWrite: false,
    }),
    0,
    height / 2,
  );
  image.renderOrder = 3;
  base.rotation.set(0.305, isTower ? -0.24 : -0.2, 0, "XYZ");
  const w = width + 0.25,
    depth = 0.91;
  mesh(
    base,
    new RoundedBoxGeometry(w, 0.13, depth, 3, 0.027),
    new T.MeshStandardMaterial({
      color: 0x566888,
      metalness: 0.26,
      roughness: 0.39,
    }),
    0,
    -0.075,
  );
  // A single continuous survey stroke follows the rim, then reveals the ticks.
  const x = w / 2 - 0.022,
    z = depth / 2 - 0.022,
    y = 0.003;
  const corners = [
    [-x, -z],
    [x, -z],
    [x, z],
    [-x, z],
    [-x, -z],
  ];
  const vertices = [];
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[i + 1];
    for (let j = 0; j < 32; j++)
      for (const u of [j / 32, (j + 1) / 32])
        vertices.push(
          new V(
            T.MathUtils.lerp(a[0], b[0], u),
            y,
            T.MathUtils.lerp(a[1], b[1], u),
          ),
        );
  }
  for (let i = -7; i <= 7; i++) {
    const xi = (x * i) / 8;
    vertices.push(
      new V(xi, y, z),
      new V(xi, y, z - (i % 4 === 0 ? 0.115 : 0.045)),
    );
  }
  const wire = new T.BufferGeometry().setFromPoints(vertices);
  const frame = new T.LineSegments(
    wire,
    new T.LineBasicMaterial({ color: 0x8eeaff, toneMapped: false }),
  );
  base.add(frame);
  mesh(
    base,
    new T.BoxGeometry(w - 0.07, 0.016, 0.01),
    plain(0x314cff),
    0,
    -0.087,
    z + 0.024,
  );
  const shadow = mesh(
    base,
    new T.PlaneGeometry(width + 0.13, 0.43),
    new T.ShaderMaterial({
      vertexShader,
      transparent: true,
      depthWrite: false,
      fragmentShader: `
      varying vec2 coords;
      void main(){vec2 d=abs(coords*2.-1.);
      gl_FragColor=vec4(.018,.03,.065,.82*(1.-smoothstep(.58,1.,d.x))*(1.-smoothstep(.05,1.,d.y)));}`,
    }),
    0,
    0.008,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 1;
  nameplate(node, code, -0.52);
  const pin = new V(
    (isTower ? -0.073 : -0.38) * width,
    height + 0.12,
    0.01,
  ).add(position);
  return {
    pin,
    update(scan, pan, tilt) {
      wire.setDrawRange(0, 2 * Math.floor(vertices.length * 0.5 * scan));
      uniforms.drift.value.set(pan * 0.05, tilt * 0.025);
      image.visible = !!photo.image;
    },
  };
}

function sparkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d"),
    light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.15, "#9aeaffc0");
  light.addColorStop(0.5, "#275dff43");
  light.addColorStop(1, "#1a2ffb00");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

function createCampusExchange(renderer, gate, tower) {
  const scene = new T.Scene(),
    root = new T.Group();
  const camera = new T.OrthographicCamera(-9, 9, 5, -5, 0.1, 60);
  camera.position.z = 20;
  scene.background = new T.Color("#0f1119");
  const key = new T.DirectionalLight(0xdceaff, 2.35);
  key.position.set(-3, 6, 4);
  scene.add(root, key, new T.HemisphereLight(0xbedfff, 0x465173, 1.4));
  tower.colorSpace = T.SRGBColorSpace;
  tower.anisotropy = 4;
  const cy = station(
    root,
    gate.texture,
    gate.sill,
    "CYCU",
    285 / 559,
    2.78,
    new V(-0.89, -2.14, 0.55),
  );
  const ls = station(
    root,
    tower,
    [
      0.002, 0.002, 0.003, 0.004, 0.005, 0.005, 0.006, 0.007, 0.008, 0.009,
      0.01, 0.011, 0.012,
    ],
    "LSU",
    573 / 1000,
    3.12,
    new V(0.99, -0.89, -0.51),
  );
  const a = cy.pin,
    b = ls.pin;
  const path = new T.CubicBezierCurve3(
    a,
    a.clone().add(new V(0.45, 1.95, 0.15)),
    b.clone().add(new V(-0.71, 1.06, 0.1)),
    b,
  );
  const segments = 144;
  const arc = mesh(
    root,
    new T.TubeGeometry(path, segments, 0.012, 8, false),
    plain(0xffffff, { vertexColors: true }),
  );
  const uv = arc.geometry.attributes.uv,
    colors = [],
    tint = new T.Color(),
    ice = new T.Color(0x94eeff);
  for (let j = 0; j < uv.count; j++)
    colors.push(...tint.setHex(0x405aff).lerp(ice, uv.getX(j)).toArray());
  arc.geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const halo = mesh(
    root,
    new T.TubeGeometry(path, segments, 0.034, 8, false),
    plain(0x1a2ffb, {
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  const ends = [a, b].map((point) => {
    const anchor = new T.Group();
    root.add(anchor);
    anchor.position.copy(point);
    mesh(anchor, new T.SphereGeometry(0.044, 20, 12), plain(0xe6fcff));
    mesh(anchor, new T.RingGeometry(0.077, 0.089, 64), plain(0x61cbff));
    return anchor;
  });
  const hit = mesh(
    ends[1],
    new T.RingGeometry(0.157, 0.173, 72),
    plain(0x88eeff, { transparent: true, depthWrite: false }),
  );
  const bead = mesh(root, new T.SphereGeometry(0.048, 24, 16), plain(0xffffff));
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: sparkTexture(),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  );
  glow.scale.setScalar(0.59);
  bead.add(glow);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let lockedYaw = 0,
    lockedPitch = 0;
  function draw(state) {
    const aspect = renderer.domElement.width / renderer.domElement.height;
    const h = Math.max(6.9, 5.5 / aspect),
      width = h * aspect;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const ms = reduced.matches ? Infinity : state.motionMs;
    const age = ms - arrival;
    if (age < 0 || age >= beat.hold || reduced.matches) {
      lockedYaw = T.MathUtils.clamp(state.pan || 0, -0.12, 0.12);
      lockedPitch = T.MathUtils.clamp(state.tilt || 0, -0.09, 0.09);
    }
    root.rotation.set(lockedPitch * 0.34, lockedYaw * 0.65, 0);
    root.position.set(-0.12, -0.22, 0);

    const scan = unit(ms / scanMs);
    cy.update(scan, lockedYaw, lockedPitch);
    ls.update(scan, lockedYaw, lockedPitch);
    const u = unit((ms - scanMs) / shotMs);
    const head = 1 - (1 - u) ** 1.8;
    const length = Math.floor(segments * head) * 8 * 6;
    arc.geometry.setDrawRange(0, length);
    halo.geometry.setDrawRange(0, length);
    ends[0].visible = ms >= scanMs;
    ends[1].visible = age >= 0;
    hit.visible = age >= 0 && age < beat.ring;
    if (hit.visible) {
      hit.scale.setScalar(1 + 1.15 * snap(age / beat.ring));
      hit.material.opacity = 1 - age / beat.ring;
      hit.material.color.setHex(age < beat.flash ? 0xffffff : 0x65dfff);
    }
    const loop = Number.isFinite(age) ? Math.max(0, age - beat.hold) : 0;
    const progress =
      age < 0 ? head : 0.5 + 0.5 * Math.cos((loop * Math.PI) / 3750);
    path.getPointAt(progress, bead.position);
    bead.visible = ms >= scanMs;
    bead.scale.setScalar(
      age < 0
        ? 1.1
        : age < beat.hold
          ? 1.5
          : 0.82 + 0.12 * Math.cos(loop * 0.0025),
    );
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      const materials = new Set(),
        textures = new Set([gate.texture, tower]);
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        if (obj.material) materials.add(obj.material);
      });
      for (const material of materials) {
        if (material.map) textures.add(material.map);
        material.dispose();
      }
      for (const texture of textures) texture.dispose();
    },
  };
}

export async function mountExchange(stage, signal) {
  const loader = new T.TextureLoader();
  const settled = await Promise.allSettled(
    [stage.dataset.gate, stage.dataset.tower].map((url) =>
      loader.loadAsync(url),
    ),
  );
  const photos = settled.flatMap((item) =>
    item.status === "fulfilled" ? [item.value] : [],
  );
  if (signal.aborted || photos.length !== 2) {
    photos.forEach((p) => p.dispose());
    return;
  }
  photos.forEach((p) => {
    p.colorSpace = T.SRGBColorSpace;
    p.anisotropy = 4;
  });
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: stage.querySelector("canvas"),
      antialias: true,
    });
  } catch (error) {
    photos.forEach((p) => p.dispose());
    throw error;
  }
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const exhibit = createCampusExchange(
    renderer,
    {
      texture: photos[0],
      sill: [
        0, 0, 0.002, 0.022, 0.023, 0.024, 0.025, 0.025, 0.026, 0.026, 0.027,
        0.029, 0.03,
      ],
    },
    photos[1],
  );
  let visible = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    pan = 0,
    tilt = 0,
    mx = 0,
    my = 0;
  function step(now) {
    frame = 0;
    if (!visible || document.hidden || signal.aborted) return;
    const dt = last ? Math.min(64, now - last) : 0;
    last = now;
    elapsed += dt;
    pan = T.MathUtils.damp(pan, mx, 24, dt / 1000);
    tilt = T.MathUtils.damp(tilt, my, 24, dt / 1000);
    exhibit.draw({ pan, tilt, motionMs: elapsed });
    stage.dataset.ready = "";
    frame = requestAnimationFrame(step);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(step);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(stage);
  const resize = new ResizeObserver(() => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  });
  resize.observe(stage);
  stage.addEventListener(
    "pointermove",
    (e) => {
      const box = stage.getBoundingClientRect();
      mx = ((e.clientX - box.left) / box.width - 0.5) * 0.24;
      my = (0.5 - (e.clientY - box.top) / box.height) * 0.18;
    },
    { signal, passive: true },
  );
  stage.addEventListener(
    "pointerleave",
    () => {
      mx = my = 0;
    },
    { signal },
  );
  document.addEventListener("visibilitychange", sync, { signal });
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      exhibit.dispose();
      renderer.dispose();
      delete stage.dataset.ready;
    },
    { once: true },
  );
}
