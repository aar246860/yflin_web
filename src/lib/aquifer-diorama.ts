import * as T from "three";
import { flowPath, sparkTexture } from "./pr30/flow-path.js";
import { beat, pauseAt, holdClock, lock, snap, unit } from "../utils/juice.js";
import { crystalMap, mineral } from "./pr30/mineral.js";
import { stageInView } from "./utils/stage-visibility";
import { stagePixelRatioCap } from "./utils/stage-quality";
import { postFX } from "./pr30/post-fx";

const start = 1.72;
const arc = 2 * Math.PI - 1.66;
const radius = 1.77;
const bore = 0.16;

// A sector with an open bore and two sawn vertical faces.
function coreSlice(height: number, cap = false) {
  const vertices: number[] = [],
    indices: number[] = [];
  const point = (r: number, a: number, top: number) => {
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    const fold =
      0.054 * Math.sin(2.6 * x + 0.8 * z) +
      0.032 * Math.cos(3.4 * z - 0.85 * x) +
      0.012 * Math.cos(6 * x + 4 * z);
    return [x, (top - 0.5) * height + fold * (1 - (cap ? top : 0)), z];
  };
  const patch = (
    nx: number,
    ny: number,
    position: (u: number, v: number) => number[],
  ) => {
    const first = vertices.length / 3;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        vertices.push(...position(i / nx, j / ny));
        if (i < nx && j < ny) {
          const k = first + j * (nx + 1) + i;
          indices.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
        }
      }
  };
  const angle = (u: number) => start + u * arc,
    radial = (u: number) => bore + u * (radius - bore);
  patch(84, 18, (u, v) => point(radial(v), angle(u), 1));
  patch(84, 18, (u, v) => point(radial(1 - v), angle(u), 0));
  patch(84, 1, (u, v) => point(radius, angle(1 - u), v));
  patch(84, 1, (u, v) => point(bore, angle(u), v));
  patch(24, 1, (u, v) => point(radial(1 - u), start, v));
  patch(24, 1, (u, v) => point(radial(u), start + arc, v));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  const uv = [];
  for (let i = 0; i < vertices.length; i += 3)
    uv.push(
      vertices[i] + vertices[i + 2],
      vertices[i + 1] + vertices[i + 2] * 0.15,
    );
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Displace the mineral's own upper face. The bore and the two exposed cut
// faces meet the same hydraulic head contours even during a pumping impulse.
function drawdownCap(stone: T.MeshPhysicalMaterial, height: number) {
  const pulse = { value: 0 },
    front = { value: 0 };
  const mineralShader = stone.onBeforeCompile;
  stone.onBeforeCompile = function (shader, renderer) {
    mineralShader.call(this, shader, renderer);
    Object.assign(shader.uniforms, { pump: pulse, travel: front });
    shader.vertexShader =
      "uniform float pump,travel; varying vec3 capCoords;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      float radius=length(position.xz);
      float lid=smoothstep(-${height * 0.32},${height * 0.48},position.y);
      float cone=exp(-radius*radius/.68);
      transformed.y-=lid*cone*(.38+.22*pump*smoothstep(-.20,.20,travel-radius));
      capCoords=vec3(position.xz,position.y);`,
      );
    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `#include <beginnormal_vertex>
      if(normal.y>.95 && position.y>${height * 0.46}) {
        float r=length(position.xz);
        float slope=exp(-r*r/.68)*(.38+.22*pump*smoothstep(-.20,.20,travel-r))*2./.68;
        objectNormal=normalize(vec3(-slope*position.x,1.,-slope*position.z));
      }`,
    );
    shader.fragmentShader =
      "varying vec3 capCoords;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float r=length(capCoords.xy);
      float phase=log(1.+2.1*r)*12.;
      float edge=abs(fract(phase+.5)-.5);
      float contour=1.-smoothstep(0.,max(.019,fwidth(phase)*.85),edge);
      float lid=smoothstep(${height * 0.49},${height * 0.5},capCoords.z);
      vec3 line=mix(vec3(.052,.10,1.0),vec3(.38,1.22,1.68),1.-smoothstep(.18,1.76,r));
      outgoingLight+=lid*line*contour*1.65;
      #include <opaque_fragment>`,
      );
  };
  return { pulse, front };
}

// Bake the presentation's light cards once into a small reflection map.
function studioReflections(renderer: T.WebGLRenderer) {
  const studio = new T.Scene();
  studio.background = new T.Color("#141724");
  const panels: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = [];
  for (const [x, y, z, w, h, color, power] of [
    [-6, 5, 4, 5, 7, 0xf2f5ff, 4.5],
    [1, 8, -1, 7, 2.2, 0xe0e7ff, 2.8],
    [7, 2, -4, 0.8, 8, 0xb3c6ff, 5],
    [-4, -2, -6, 7, 0.24, 0x819bff, 5],
    [2, 4, -7, 8, 0.28, 0xffffff, 4],
    [1, 1, 8, 0.65, 9, 0xffffff, 2],
    [5, 0, 3, 3, 7, 0x02030c, 1],
    [-3, 0, -5, 3, 6, 0x00010a, 1],
  ]) {
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(power),
        side: T.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
    panels.push(panel);
  }
  const generator = new T.PMREMGenerator(renderer);
  const texture = generator.fromScene(studio, 0.025, 0.1, 50, { size: 64 });
  panels.forEach((p) => {
    p.geometry.dispose();
    p.material.dispose();
  });
  generator.dispose();
  return texture;
}

export function mountDiorama(stage: HTMLElement, signal: AbortSignal) {
  const canvas = stage.querySelector("canvas")!;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.99;
  renderer.transmissionResolutionScale = 0.45;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    model = new T.Group();
  scene.background = new T.Color("#091621");
  scene.fog = new T.Fog(0x0e202b, 7.25, 11.85);
  const crystal = crystalMap();
  const reflections = studioReflections(renderer);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.19;
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 35);
  let film: ReturnType<typeof postFX> | undefined;
  const key = new T.DirectionalLight(0xe3edf1, 1.0);
  key.position.set(4.05, 6.35, 1.95);
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -3.2,
    right: 3.2,
    top: 3.2,
    bottom: -3.2,
    near: 1,
    far: 14,
  });
  key.shadow.normalBias = 0.012;
  key.shadow.bias = -0.00035;
  const edge = new T.DirectionalLight(0xc5dbe4, 1.32);
  edge.position.set(-3.05, 4.15, -7.1);
  scene.add(model, key, edge, new T.HemisphereLight(0xe2f5ff, 0x486582, 0.078));

  function mesh(
    geometry: T.BufferGeometry,
    material: T.Material,
    y: number,
    group = model,
  ) {
    const object = new T.Mesh(geometry, material);
    object.position.y = y;
    object.castShadow = true;
    object.receiveShadow = true;
    group.add(object);
    return object;
  }
  const metal = (color: number, metalness = 0.26, roughness = 0.39) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const plinthY = -1.31,
    side = 1.83,
    corner = 0.95;
  const outline = [
    [-corner, -side],
    [corner, -side],
    [side, -corner],
    [side, corner],
    [corner, side],
    [-corner, side],
    [-side, corner],
    [-side, -corner],
  ];
  const plinthShape = new T.Shape(
    outline.map(([x, z]) => new T.Vector2(x, -z)),
  );
  plinthShape.closePath();
  function slab(depth: number, y: number, color: number, scale: number) {
    const geometry = new T.ExtrudeGeometry(plinthShape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    geometry.rotateX(-Math.PI / 2);
    const block = mesh(geometry, metal(color), y);
    block.scale.set(scale, 1, scale);
  }
  slab(0.11, plinthY - 0.13, 0x566888, 1);
  slab(0.07, plinthY - 0.214, 0x1b273d, 0.963);
  const shadow = mesh(
    new T.PlaneGeometry(5.9, 5.9),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 p;void main(){gl_FragColor=vec4(.001,.002,.005,.80*(1.-smoothstep(.15,.46,length(p))));}",
    }),
    plinthY - 0.25,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.castShadow = false;
  const marks: number[] = [];
  for (let edge = 0; edge < outline.length; edge++) {
    const a = outline[edge],
      b = outline[(edge + 1) % outline.length];
    for (let i = 0; i < 16; i++)
      for (const t of [i / 16, (i + 1) / 16])
        marks.push(
          0.994 * T.MathUtils.lerp(a[0], b[0], t),
          plinthY + 0.002,
          0.994 * T.MathUtils.lerp(a[1], b[1], t),
        );
  }
  for (let i = -7; i <= 7; i++) {
    const x = (i * corner) / 8;
    marks.push(
      x,
      plinthY + 0.002,
      side * 0.994,
      x,
      plinthY + 0.002,
      side * 0.994 - (i % 4 === 0 ? 0.115 : 0.055),
    );
  }
  const rule = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(marks, 3),
  );
  model.add(
    new T.LineSegments(
      rule,
      new T.LineBasicMaterial({ color: 0x8eeaff, toneMapped: false }),
    ),
  );

  let floor = plinthY + 0.025;
  const layers = [
    { h: 0.39, tint: 0x283958, finish: 2 },
    { h: 0.62, tint: 0x48618a, finish: 1 },
    { h: 0.32, tint: 0x354b72, finish: 2 },
    { h: 0.83, tint: 0x719fb9, finish: 0 },
  ];
  const top = layers[layers.length - 1];
  let cap!: ReturnType<typeof drawdownCap>;
  for (const layer of layers) {
    const upper = layer === top;
    const stone = mineral(
      layer.tint,
      layer.finish,
      layer.h,
      crystal,
      bore - 0.002,
    );
    if (upper) cap = drawdownCap(stone, layer.h);
    mesh(coreSlice(layer.h, upper), stone, floor + layer.h / 2);
    floor += layer.h;
  }
  const mouth = floor - 0.38 * Math.exp((-bore * bore) / 0.68) + 0.018;
  const screenY = -0.69;
  const steel = metal(0x60788e, 0.72, 0.19);
  const head = new T.Group();
  model.add(head);
  function torus(
    r: number,
    tube: number,
    mat: T.Material,
    y: number,
    group = model,
  ) {
    const obj = mesh(new T.TorusGeometry(r, tube, 10, 80), mat, y, group);
    obj.rotation.x = -Math.PI / 2;
    return obj;
  }
  function casing(r: number, h: number, y: number) {
    return mesh(new T.CylinderGeometry(r, r, h, 48, 1, true), steel, y);
  }
  casing(0.112, mouth - screenY - 0.22, (mouth + screenY + 0.22) / 2);
  casing(0.112, 0.31, screenY - 0.35);
  // Open slots interrupt the cylinder around the screened interval.
  for (let i = 0; i < 8; i++)
    torus(0.105, 0.011, steel, screenY - 0.18 + i * 0.052);
  for (let i = 0; i < 4; i++) {
    const spine = mesh(
      new T.BoxGeometry(0.015, 0.42, 0.015),
      steel,
      screenY + 0.002,
    );
    spine.position.x = 0.105 * Math.cos((i * Math.PI) / 2);
    spine.position.z = 0.105 * Math.sin((i * Math.PI) / 2);
  }
  const light = new T.MeshBasicMaterial({
    color: new T.Color(0xc5e3ea).multiplyScalar(1.1),
    toneMapped: false,
  });
  torus(bore, 0.033, steel, 0, head);
  torus(bore, 0.009, light, 0.033, head);
  const rim = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const ring = torus(0.24, 0.009, rim, mouth + 0.04);
  const flux = torus(0.113, 0.021, light, mouth);
  const spark = sparkTexture();
  const paths = Array.from({ length: 5 }, (_, i) => {
    const theta = 0.12 + (i * 2 * Math.PI) / 5;
    const point = (r: number, y: number, a: number) =>
      new T.Vector3(r * Math.cos(a), y, r * Math.sin(a));
    // From the exterior toward open slots, through the transmitting formation.
    const path = new T.CubicBezierCurve3(
      point(1.78, -0.07 + 0.27 * Math.sin(theta), theta),
      point(1.34, -0.19 + 0.12 * Math.sin(theta), theta + 0.14),
      point(0.59, screenY, theta + 0.07),
      point(0.111, screenY + 0.06 * Math.sin(theta), theta),
    );
    return flowPath(model, path, spark, 0.01, 0.021);
  });
  const clock = holdClock();
  const arrival = 200;
  let held = false;
  const button = stage.querySelector<HTMLButtonElement>("button")!;
  let frame = 0,
    visible = false,
    previous = 0,
    started = -Infinity;
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0;
  let lost = false;
  function draw(now: number) {
    frame = 0;
    if (!visible || lost || signal.aborted || !stageInView(stage)) return;
    const elapsed = now - started,
      age = elapsed - arrival,
      ms = pauseAt(elapsed, arrival);
    if (!held && age >= 0) {
      clock.hit(started + arrival, beat.hold, started);
      held = true;
    }
    const delta = Math.min(0.064, clock.delta(now, previous, started) / 1000);
    previous = now;
    px = T.MathUtils.damp(px, tx, 24, delta);
    py = T.MathUtils.damp(py, ty, 24, delta);
    const pitch = 0.45 + py,
      distance = 7.72;
    camera.position.set(
      distance * Math.cos(pitch) * Math.sin(0.73 + px),
      -0.31 + distance * Math.sin(pitch),
      distance * Math.cos(pitch) * Math.cos(0.73 + px),
    );
    camera.lookAt(0, -0.31, 0);
    const compression = ms <= 80 ? snap(ms / 80) : 1 - lock((ms - 80) / 460);
    head.position.y = mouth - 0.036 * compression;
    head.scale.y = 1 - 0.26 * compression;
    const recovery = unit((ms - 580) / 900);
    cap.pulse.value =
      ms < arrival ? 0 : lock((ms - arrival) / 470) * (1 - recovery) ** 2;
    cap.front.value = ms < arrival ? -1 : 2.4 * unit((ms - arrival) / 560);
    rule.setDrawRange(
      0,
      2 * Math.floor((marks.length / 6) * unit(elapsed / 200)),
    );
    flux.visible = age < 0;
    flux.position.y = T.MathUtils.lerp(
      mouth,
      screenY,
      unit(elapsed / arrival) ** 1.8,
    );
    rim.opacity = age < 0 ? 0 : 1 - unit(age / beat.ring);
    rim.color.setHex(age < beat.flash ? 0xffffff : 0xa7ccd8);
    ring.scale.setScalar(1 + 1.15 * snap(age / beat.ring));
    const lagged = unit((ms - arrival - 95) / 820);
    paths.forEach((path, i) =>
      path.move((0.17 + i * 0.176 + lock(lagged) * 0.92) % 1),
    );
    if (film) film.draw();
    else renderer.render(scene, camera);
    stage.dataset.ready = "";
    if (elapsed < 1570 || Math.abs(px - tx) + Math.abs(py - ty) > 0.00015)
      wake();
  }
  function wake() {
    if (visible && !lost && !document.hidden && !signal.aborted && !frame)
      frame = requestAnimationFrame(draw);
  }
  function pulse() {
    held = false;
    clock.clear();
    started = performance.now();
    wake();
  }
  const hero = stage.closest("section")!;
  hero.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      const box = hero.getBoundingClientRect();
      tx = ((e.clientX - box.left) / box.width - 0.5) * 0.0628;
      ty = (0.5 - (e.clientY - box.top) / box.height) * 0.0628;
      wake();
    },
    { passive: true, signal },
  );
  hero.addEventListener(
    "pointerleave",
    () => {
      tx = ty = 0;
      wake();
    },
    { signal },
  );
  hero
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("pointerenter", pulse, { signal }));
  button.addEventListener("click", pulse, { signal });
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    // Crop along the formation, with the active well rising behind the title.
    const half = w < h ? 1.42 : 1.29;
    const centre = w < h ? 0 : -.39 * half * w / h;
    camera.top = half;
    camera.bottom = -half;
    camera.right = centre+(half*w)/h;
    camera.left = centre-(half*w)/h;
    camera.updateProjectionMatrix();
    const cap = stagePixelRatioCap();
    const ratio = Math.min(devicePixelRatio, cap);
    const fullEffects = cap === 2;
    renderer.shadowMap.enabled = fullEffects;
    key.castShadow = fullEffects;
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    if (fullEffects) {
      film ??= postFX(renderer, scene, camera);
      film.resize(w, h);
    } else if (film) {
      film.dispose();
      film = undefined;
    }
    wake();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      if (started === -Infinity) pulse();
      wake();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  observer.observe(stage);
  document.addEventListener("visibilitychange", wake, { signal });
  const dispose = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    const materials = new Set<T.Material>();
    model.traverse((object) => {
      if (object instanceof T.Sprite) materials.add(object.material);
      else if (object instanceof T.Mesh || object instanceof T.LineSegments) {
        object.geometry.dispose();
        materials.add(object.material);
      }
    });
    materials.forEach((m) => m.dispose());
    film?.dispose();
    crystal.dispose();
    spark.dispose();
    key.shadow.dispose();
    reflections.dispose();
    renderer.dispose();
    delete stage.dataset.ready;
  };
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      delete stage.dataset.ready;
      lost = true;
      cancelAnimationFrame(frame);
      frame = 0;
    },
    { signal },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      wake();
    },
    { signal },
  );
  signal.addEventListener("abort", dispose, { once: true });
}
