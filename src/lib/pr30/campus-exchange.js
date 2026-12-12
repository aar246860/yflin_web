// Campus exchange exhibit from CYCU_promotion, fbc51ab.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import vertexShader from "./campus.vert.glsl?raw";
import photoShader from "./campus.frag.glsl?raw";
import { stagePixelRatioCap } from "../utils/stage-quality";
import { stageInView } from "../utils/stage-visibility";
import { flowPath, sparkTexture } from "./flow-path.js";
import { beat, unit, snap } from "../../utils/juice.js";

const V = T.Vector3;
const scanMs = 200,
  staggerMs = 90,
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
  const width = height * aspect;
  const uniforms = {
    photo: { value: photo },
    sill: { value: sill },
    opacity: { value: 1 },
    focus: { value: 1 },
    exposure: { value: 1.28 },
    drift: { value: new T.Vector2() },
    pixel: {
      value: new T.Vector2(1.7 / 285, 1.7 / 559),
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
  base.rotation.set(0.305, -0.2, 0, "XYZ");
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
  const pin = new V(-0.417 * width, height * 0.989, 0.01).add(position);
  return {
    pin,
    update(scan, pan, tilt) {
      wire.setDrawRange(0, 2 * Math.floor(vertices.length * 0.5 * scan));
      uniforms.drift.value.set(pan * 0.05, tilt * 0.025);
      image.visible = !!photo.image;
    },
  };
}

function createCampusExchange(renderer, gate) {
  const scene = new T.Scene(),
    root = new T.Group();
  const camera = new T.OrthographicCamera(-9, 9, 5, -5, 0.1, 60);
  camera.position.z = 20;
  scene.background = new T.Color("#091621");
  scene.fog = new T.Fog(0x193342, 19, 31);
  const key = new T.DirectionalLight(0xe3edf1, 2.28);
  key.position.set(-3, 6, 4);
  scene.add(root, key, new T.HemisphereLight(0xc6dce4, 0x42546a, 1.4));
  const cy = station(
    root,
    gate.texture,
    gate.sill,
    "CYCU",
    285 / 559,
    2.57,
    new V(-1.63, -1.38, 0.8),
  );
  const spark = sparkTexture();
  function target(point, index) {
    const anchor = new T.Group();
    anchor.position.copy(point);
    root.add(anchor);
    mesh(anchor, new T.SphereGeometry(0.049, 16, 12), plain(0xe6fcff));
    mesh(anchor, new T.RingGeometry(0.103, 0.115, 56), plain(0x61cbff));
    const hit = mesh(
      anchor,
      new T.RingGeometry(0.138, 0.15, 56),
      plain(0xffffff, { transparent: true, depthWrite: false }),
    );
    const ticks = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      for (const r of [0.15, 0.27])
        ticks.push(new V(r * Math.cos(angle), r * Math.sin(angle), 0));
    }
    const wire = new T.LineBasicMaterial({
      color: 0x8eeaff,
      transparent: true,
      opacity: 0.55,
    });
    anchor.add(
      new T.LineSegments(new T.BufferGeometry().setFromPoints(ticks), wire),
    );
    const base = new T.Group();
    base.position.y = -0.3;
    base.rotation.x = -1.2;
    anchor.add(base);
    mesh(
      base,
      new T.RingGeometry(0.23, 0.241, 48),
      plain(0x526888, { side: T.DoubleSide }),
    );
    mesh(
      base,
      new T.RingGeometry(0.32, 0.326, 48),
      plain(0x405277, { side: T.DoubleSide }),
    );
    base.add(
      new T.LineSegments(
        new T.BufferGeometry().setFromPoints([
          new V(-0.28, 0, 0),
          new V(0.28, 0, 0),
          new V(0, -0.28, 0),
          new V(0, 0.28, 0),
        ]),
        wire,
      ),
    );
    const path = new T.CubicBezierCurve3(
      cy.pin,
      cy.pin
        .clone()
        .add(
          new V([0.46, 0.72, 0.85][index], [0.66, 1.56, 0.19][index], -0.22),
        ),
      point.clone().add(new V(-0.6, 0.54 + index * 0.12, 0.4)),
      point,
    );
    const line = flowPath(root, path, spark);
    return (ms) => {
      const launch = scanMs + index * staggerMs;
      const age = ms - launch - shotMs;
      const head = 1 - (1 - unit((ms - launch) / shotMs)) ** 1.8;
      line.reveal(head);
      anchor.visible = age >= 0;
      hit.visible = age >= 0 && age < beat.ring;
      if (hit.visible) {
        hit.scale.setScalar(1 + 1.15 * snap(age / beat.ring));
        hit.material.opacity = 1 - age / beat.ring;
        hit.material.color.setHex(age < beat.flash ? 0xffffff : 0x65dfff);
      }
      const loop = Math.max(0, age - (index === 0 ? beat.hold : 0));
      line.move(
        age < 0
          ? head
          : 0.5 + 0.5 * Math.cos((loop * 2 * Math.PI) / (7500 + index * 610)),
      );
    };
  }
  const stations = [
    new V(0.04, 0.68, -0.86),
    new V(2.0, 1.48, -1.55),
    new V(1.34, -0.56, -0.32),
  ].map(target);
  mesh(
    root,
    new T.SphereGeometry(0.045, 16, 10),
    plain(0xe6fcff),
  ).position.copy(cy.pin);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let lockedYaw = 0,
    lockedPitch = 0;
  function draw(state) {
    const aspect = renderer.domElement.width / renderer.domElement.height;
    const h = Math.max(4.54, 5.3 / aspect),
      width = h * aspect;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const ms = reduced.matches ? 1600 : state.motionMs;
    const age = ms - arrival;
    if (age < 0 || age >= beat.hold || reduced.matches) {
      lockedYaw = T.MathUtils.clamp(state.pan || 0, -0.12, 0.12);
      lockedPitch = T.MathUtils.clamp(state.tilt || 0, -0.09, 0.09);
    }
    root.rotation.set(lockedPitch * 0.34, lockedYaw * 0.65, 0);
    root.position.set(0.12, -0.06, 0);

    const scan = unit(ms / scanMs);
    cy.update(scan, lockedYaw, lockedPitch);
    stations.forEach((update) => update(ms));
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      const materials = new Set(),
        textures = new Set([gate.texture, spark]);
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
  const photo = await loader.loadAsync(stage.dataset.gate);
  if (signal.aborted) {
    photo.dispose();
    return;
  }
  photo.colorSpace = T.SRGBColorSpace;
  photo.anisotropy = 4;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: stage.querySelector("canvas"),
      antialias: true,
    });
  } catch (error) {
    photo.dispose();
    throw error;
  }
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const exhibit = createCampusExchange(renderer, {
    texture: photo,
    sill: [
      0, 0, 0.002, 0.022, 0.023, 0.024, 0.025, 0.025, 0.026, 0.026, 0.027,
      0.029, 0.03,
    ],
  });
  let visible = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    pan = 0,
    tilt = 0,
    mx = 0,
    my = 0;
  // Finish the last arrival ring before the exhibit goes to sleep.
  const settledAt = arrival + 2 * staggerMs + beat.ring;
  function wake() {
    if (visible && !frame && !signal.aborted && !document.hidden)
      frame = requestAnimationFrame(step);
  }
  function step(now) {
    frame = 0;
    if (!visible || signal.aborted || !stageInView(stage)) return;
    const dt = last ? Math.min(64, now - last) : 0;
    last = now;
    elapsed += dt;
    pan = T.MathUtils.damp(pan, mx, 24, dt / 1000);
    tilt = T.MathUtils.damp(tilt, my, 24, dt / 1000);
    exhibit.draw({ pan, tilt, motionMs: elapsed });
    stage.dataset.ready = "";
    if (elapsed < settledAt || Math.abs(pan - mx) + Math.abs(tilt - my) > 0.00015)
      wake();
    else last = 0;
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    wake();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(stage);
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, stagePixelRatioCap());
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    wake();
  });
  resize.observe(stage);
  stage.addEventListener(
    "pointermove",
    (e) => {
      const box = stage.getBoundingClientRect();
      mx = ((e.clientX - box.left) / box.width - 0.5) * 0.24;
      my = (0.5 - (e.clientY - box.top) / box.height) * 0.18;
      wake();
    },
    { signal, passive: true },
  );
  stage.addEventListener(
    "pointerleave",
    () => {
      mx = my = 0;
      wake();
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
