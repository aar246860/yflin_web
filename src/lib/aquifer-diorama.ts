import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { beat, hitstop, impactGlint, lock, snap, unit } from "./motion";

const start = 1.72;
const arc = 2 * Math.PI - 1.66;
const radius = 1.77;
const bore = 0.16;

// A sector with an open bore and two sawn vertical faces.
function coreSlice(height: number) {
  const vertices: number[] = [],
    indices: number[] = [];
  const point = (r: number, a: number, top: number) => {
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    const fold =
      0.054 * Math.sin(2.6 * x + 0.8 * z) +
      0.032 * Math.cos(3.4 * z - 0.85 * x) +
      0.012 * Math.cos(6 * x + 4 * z);
    return [x, (top - 0.5) * height + fold, z];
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
  patch(24, 1, (u, v) => point(radial(u), start, v));
  patch(24, 1, (u, v) => point(radial(1 - u), start + arc, v));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// The two traveling studio reflections and cubic Fresnel term come from
// CYCU_promotion/slide_promote/src/three/mineral.js (9335652).
function strata(
  color: number,
  roughness: number,
  height: number,
  frequency: number,
) {
  const material = new T.MeshPhysicalMaterial({
    side: T.DoubleSide,
    color,
    roughness,
    metalness: 0.035,
    clearcoat: 0.55,
    clearcoatRoughness: 0.115,
    ior: 1.46,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.halfHeight = { value: height / 2 };
    shader.uniforms.beds = { value: frequency };
    shader.vertexShader =
      "varying vec3 rock;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nrock=position;",
      );
    shader.fragmentShader =
      "varying vec3 rock; uniform float halfHeight, beds;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 cut = normalize(cross(dFdx(rock),dFdy(rock)));
      float side = 1.0 - smoothstep(.04,.95,abs(cut.y));
      float level=rock.y-.054*sin(2.6*rock.x+.8*rock.z)-.032*cos(3.4*rock.z-.85*rock.x)-.012*cos(6.*rock.x+4.*rock.z);
      float depth = smoothstep(-halfHeight, halfHeight, level);
      float bed = level*beds + 1.65*sin(rock.x*2.2 + rock.z*1.6) + .48*sin(rock.z*5.7-rock.x);
      float grain = fract(sin(dot(floor(rock.xz*150.+rock.y*300.),vec2(12.9898,78.233)))*43758.5453);
      outgoingLight *= mix(.93,.58+.16*sin(bed)+.08*sin(2.72*bed)+.28*depth,side) * (.88+.16*grain);
      vec3 V = normalize(vViewPosition);
      float fresnel = pow(1.-clamp(abs(dot(V,normal)),0.,1.),3.);
      float across = dot(rock,vec3(.73,.27,-.46))+2.*(V.x-V.z);
      float strip = exp(-pow(abs(across+2.9)*1.3,2.))+.46*exp(-pow(abs(across-1.9)*3.,2.));
      outgoingLight += vec3(.63,.81,1.)*strip*(.044+.20*side);
      outgoingLight += vec3(.44,.63,.86)*fresnel*.24;
      outgoingLight += vec3(.42,.63,.97)*side*(1.-smoothstep(.004,.021,halfHeight-abs(level)))*.45;
      #include <opaque_fragment>`,
      );
  };
  return material;
}

function headSurface() {
  const positions: number[] = [],
    indices: number[] = [];
  const columns = 88,
    rows = 34;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const r = bore + ((radius - bore) * j) / rows,
        a = start + (arc * i) / columns;
      positions.push(r * Math.cos(a), 0, r * Math.sin(a));
      if (i < columns && j < rows) {
        const k = positions.length / 3 - 1;
        indices.push(
          k,
          k + 1,
          k + columns + 1,
          k + 1,
          k + columns + 2,
          k + columns + 1,
        );
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const uniforms = { pulse: { value: 0 }, front: { value: -1 } };
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float pulse,front; varying float elevation,r;
    void main() {
      r=length(position.xz);
      float cone=exp(-r*r/.62);
      float travel=smoothstep(-.22,.22,front-r);
      elevation=.90-(.32+pulse*travel*.43)*cone;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,elevation,position.z,1.);
    }`,
    fragmentShader: `uniform float pulse,front; varying float elevation,r;
    void main() {
      float iso=elevation*49.;
      float line=1.-smoothstep(0.,max(fwidth(iso),.024),abs(fract(iso+.5)-.5));
      vec3 face=normalize(cross(dFdx(vec3(r,elevation,gl_FragCoord.z)),dFdy(vec3(r,elevation,gl_FragCoord.z))));
      vec3 c=mix(vec3(.14,.23,.28),vec3(.52,.66,.70),smoothstep(.23,.90,elevation));
      c+=line*vec3(.24,.27,.28)+.015*abs(face.z);
      c=mix(c,vec3(.18,.49,.61),pulse*exp(-pow((r-front)*8.,2.)));
      gl_FragColor=vec4(c,.59+line*.27);
      #include <colorspace_fragment>
    }`,
  });
  return { surface: new T.Mesh(geometry, material), uniforms };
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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new T.Scene(),
    model = new T.Group();
  const reflections = studioReflections(renderer);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.29;
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 35);
  const key = new T.DirectionalLight(0xdceaff, 2.35);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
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
  const edge = new T.DirectionalLight(0xe4efff, 2.1);
  edge.position.set(4, 4, -3);
  scene.add(model, key, edge, new T.HemisphereLight(0xbedfff, 0x465173, 1.4));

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
  const pedestal = metal(0x566888);
  mesh(new RoundedBoxGeometry(4.36, 0.17, 4.05, 3, 0.027), pedestal, -1.42);
  mesh(
    new RoundedBoxGeometry(4.15, 0.09, 3.85, 2, 0.02),
    metal(0x111e28),
    -1.54,
  );
  mesh(
    new RoundedBoxGeometry(4.43, 0.045, 4.12, 2, 0.015),
    metal(0x80919d),
    -1.61,
  );
  const marks: number[] = [];
  for (let i = -18; i <= 18; i++) {
    const x = i * 0.11,
      d = i % 5 === 0 ? 0.14 : 0.065;
    marks.push(x, -1.329, 1.97, x, -1.329, 1.97 - d);
    marks.push(2.12, -1.329, x * 0.91, 2.12 - d, -1.329, x * 0.91);
  }
  const rule = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(marks, 3),
  );
  model.add(
    new T.LineSegments(rule, new T.LineBasicMaterial({ color: 0xafc2ce })),
  );
  let floor = -1.31;
  for (const [h, tint, rough, frequency] of [
    [0.28, 0x53616b, 0.26, 82],
    [0.1, 0xa6a398, 0.21, 140],
    [0.56, 0x74858a, 0.15, 52],
    [0.22, 0x354650, 0.26, 102],
    [0.18, 0xb6b6ad, 0.21, 93],
    [0.18, 0x77858a, 0.26, 140],
  ]) {
    mesh(coreSlice(h), strata(tint, rough, h, frequency), floor + h / 2);
    floor += h + 0.006;
  }
  const { surface, uniforms } = headSurface();
  model.add(surface);
  const steel = metal(0xbac6ca, 0.48, 0.22),
    steelDark = metal(0x263642);
  const pipe = (
    r: number,
    h: number,
    y: number,
    material: T.Material,
    group = model,
  ) => mesh(new T.CylinderGeometry(r, r, h, 48), material, y, group);
  pipe(0.1, 2.48, 0.03, steel);
  // Recessed screen openings across the aquifer interval.
  for (let i = 0; i < 8; i++) pipe(0.102, 0.026, -0.93 + i * 0.061, steelDark);
  const head = new T.Group();
  model.add(head);
  head.position.y = 1.2;
  pipe(0.18, 0.065, 0.025, steel, head);
  pipe(0.115, 0.18, 0.14, steelDark, head);
  pipe(0.16, 0.06, 0.25, steel, head);
  for (let i = 0; i < 6; i++) {
    const bolt = pipe(0.018, 0.025, 0.068, steelDark, head);
    bolt.position.x = 0.144 * Math.cos((i * Math.PI) / 3);
    bolt.position.z = 0.144 * Math.sin((i * Math.PI) / 3);
  }
  // Horizontal discharge elbow, bolted outlet and pressure dial above the casing.
  const elbow = new T.CurvePath<T.Vector3>();
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  elbow.add(new T.LineCurve3(v(0, 0.25, 0), v(0, 0.46, 0)));
  elbow.add(
    new T.QuadraticBezierCurve3(
      v(0, 0.46, 0),
      v(0, 0.67, 0),
      v(-0.23, 0.67, 0),
    ),
  );
  elbow.add(new T.LineCurve3(v(-0.23, 0.67, 0), v(-0.62, 0.67, 0)));
  mesh(new T.TubeGeometry(elbow, 32, 0.073, 20, false), steel, 0, head);
  const flange = pipe(0.121, 0.06, 0.67, steel, head);
  flange.rotation.z = Math.PI / 2;
  flange.position.x = -0.61;
  const outlet = pipe(0.058, 0.004, 0.67, steelDark, head);
  outlet.rotation.z = Math.PI / 2;
  outlet.position.x = -0.643;
  const dial = pipe(0.105, 0.042, 0.49, steelDark, head);
  dial.rotation.x = Math.PI / 2;
  dial.position.z = 0.09;
  const face = pipe(0.088, 0.044, 0.49, metal(0xd5d8d0, 0.1), head);
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.094;
  const needle = mesh(
    new T.BoxGeometry(0.009, 0.07, 0.006),
    steelDark,
    0.51,
    head,
  );
  needle.rotation.z = 0.7;
  needle.position.set(-0.023, 0.51, 0.119);
  const rim = new T.MeshBasicMaterial({
    color: 0xc85a32,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const ring = mesh(new T.TorusGeometry(0.19, 0.012, 8, 64), rim, 1.23);
  ring.rotation.x = -Math.PI / 2;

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
    if (!visible || lost || signal.aborted || document.hidden) return;
    const elapsed = now - started,
      ms = hitstop(elapsed, 80),
      age = elapsed - 80;
    const hold = age >= 0 && age < beat.hold;
    const relax = hold ? 0 : 1 - Math.exp(-Math.min(64, now - previous) / 140);
    previous = now;
    px += (tx - px) * relax;
    py += (ty - py) * relax;
    camera.position.set(
      6.1 * Math.sin(0.73 + px),
      3.5 + py,
      6.1 * Math.cos(0.73 + px),
    );
    camera.lookAt(0, -0.55, 0);
    const compression = ms <= 80 ? snap(ms / 80) : 1 - lock((ms - 80) / 460);
    head.position.y = 1.2 - 0.18 * compression;
    head.scale.y = 1 - 0.26 * compression;
    const recovery = unit((ms - 580) / 900);
    uniforms.pulse.value =
      ms < 80 ? 0 : lock((ms - 80) / 470) * (1 - recovery) ** 2;
    uniforms.front.value = ms < 80 ? -1 : 2.4 * unit((ms - 80) / 560);
    rim.opacity =
      age < 0
        ? 0
        : 0.46 * (1 - unit(age / beat.ring)) + 0.52 * impactGlint(age);
    ring.scale.setScalar(1 + 0.55 * snap(age / beat.ring));
    renderer.render(scene, camera);
    stage.dataset.ready = "";
    if (elapsed < 1570 || Math.abs(px - tx) + Math.abs(py - ty) > 0.00015)
      wake();
  }
  function wake() {
    if (visible && !lost && !document.hidden && !signal.aborted && !frame)
      frame = requestAnimationFrame(draw);
  }
  function pulse() {
    started = performance.now();
    wake();
  }
  const hero = stage.closest("section")!;
  hero.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      const box = hero.getBoundingClientRect();
      tx = ((e.clientX - box.left) / box.width - 0.5) * 0.44;
      ty = (0.5 - (e.clientY - box.top) / box.height) * 0.72;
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
    const half = Math.max(2.57, (3.48 * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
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
      if (object instanceof T.Mesh || object instanceof T.LineSegments) {
        object.geometry.dispose();
        materials.add(object.material);
      }
    });
    materials.forEach((m) => m.dispose());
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
