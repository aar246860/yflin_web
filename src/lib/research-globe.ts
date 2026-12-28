import { ui } from "./ui-text";
import type { Plate } from "../data/publicationPlates";
import { globeLight } from "./globe-light";
import { isPilot } from "./sci/catalog";
import { beat, settle } from "../utils/juice.js";

interface Cover extends Plate {
  kind: string;
  ratio: number;
  companion?: NonNullable<Plate["companion"]> & { image: string; ratio: number };
}

interface Paper {
  id: string;
  topic: string;
  label: string;
  title: string;
  venue: string;
  year: number;
  image?: string;
  url: string;
  video?: { src: string; poster: string; captions?: string; cc: boolean };
  figure?: Cover;
  titleBlock?: Cover;
}

// Latitude bands with more seats at the equator, following the C++ 3D Styles
// gallery (petergpt/cpp-3d-styles). Each publication has exactly one seat.
function seats(count: number) {
  const bands = Math.max(1, 2 * Math.round(Math.sqrt(count * 1.4) / 2) + 1);
  const step = Math.PI / bands;
  const weights = Array.from({ length: bands }, (_, i) =>
    Math.sin((i + 0.5) * step),
  );
  const total = weights.reduce((sum, n) => sum + n, 0);
  let sum = 0;
  const spots = [];
  for (let row = 0; row < bands; row++) {
    sum += weights[row];
    const n: number = Math.round((sum * count) / total) - spots.length;
    const offset = row - (bands - 1) / 2;
    const lat = offset * step;
    const arc = (Math.PI * 2) / n;
    for (let col = 0; col < n; col++) {
      const lon = (col + (offset % 2) * 0.46) * arc;
      const width = Math.min(
        0.68,
        Math.cos(lat) * arc * 0.88,
        (Math.PI / 2 - Math.abs(lat)) * 0.92,
      );
      spots.push({
        lat,
        lon,
        width,
        height: step * 0.9,
        z: Math.cos(lat) * Math.cos(lon),
      });
    }
  }
  // Place the opening figures along the central rows.
  return spots.sort(
    (a, b) => b.z - Math.abs(b.lat) * 0.18 - (a.z - Math.abs(a.lat) * 0.18),
  );
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (a: number) => Math.max(-Math.PI / 2, Math.min(Math.PI / 2, a));

// Clip only at panel margins. Coordinates in the island figure are relative
// to the right-hand panel of the original 2714 × 1066 JPEG (x = 1290).
function makeCover(sheet: HTMLElement, paper: Paper) {
  sheet.replaceChildren();
  const figure = paper.figure ?? paper.titleBlock;
  const kind = figure?.kind ?? (paper.image ? "poster" : "text");
  sheet.dataset.kind = kind;
  if (!paper.image) return;
  const other = figure?.companion;
  sheet.setAttribute(
    "aria-label",
    figure
      ? [figure.alt, other?.alt].filter(Boolean).join(". ")
      : ui("posterFor") + paper.title,
  );
  const primary = kind === "island" ? 1424 / 1066 : (figure?.ratio ?? 16 / 9);
  // Keep both complete diagrams visible. Fit long landscape pairs vertically.
  const stacked = other && primary + other.ratio > 3.35;
  const ratio = !other
    ? primary
    : stacked
      ? (1 / (1 / primary + 1 / other.ratio)) * 0.94
      : (primary + other.ratio) / 0.94;
  sheet.style.aspectRatio = String(ratio);
  sheet.style.width = "min(92%, " + ratio * 89 + "cqh)";
  sheet.style.height = "auto";
  function plane(clip: string, height: number, second = false) {
    const layer = document.createElement("div");
    layer.className = "plane";
    layer.dataset.depth = String(height);
    const crop = document.createElement("div");
    crop.className = "crop";
    if (clip !== "none") crop.style.clipPath = clip;
    const img = new Image();
    img.width = Math.round(480 * ratio);
    img.height = 480;
    img.alt =
      second && other
        ? other.alt
        : sheet.childElementCount
          ? ""
          : (figure?.alt ?? ui("posterFor") + paper.title);
    img.src = second && other ? other.image : paper.image!;
    crop.append(img);
    layer.append(crop);
    sheet.append(layer);
    return layer;
  }
  if (other) {
    const front = plane("none", 1),
      back = plane("none", 0, true);
    const share = (stacked ? other.ratio : primary) / (primary + other.ratio);
    const edge = stacked ? "bottom" : "right";
    front.style[edge] = 100 - share * 94 + "%";
    back.style[stacked ? "top" : "left"] = 6 + share * 94 + "%";
  } else if (figure?.cuts) {
    // Flat mode uses a single copy, avoiding antialias seams between panels.
    plane("none", 0);
    const edges = [0, ...figure.cuts, 100];
    for (const [i, start] of edges.slice(0, -1).entries()) {
      const end = 100 - edges[i + 1];
      const offset = (i - figure.cuts.length / 2) * 3.6;
      const x = figure.axis === "x";
      const gutter = figure.columns?.[i];
      const cols = gutter ? [0, gutter, 100] : [0, 100];
      for (let j = 0; j < cols.length - 1; j++) {
        const left = x ? start : cols[j], right = x ? end : 100 - cols[j + 1];
        const top = x ? 0 : start, bottom = x ? 0 : end;
        const z = gutter ? (i + j) / 2 : i % 2;
        const panel = plane(`inset(${top}% ${right}% ${bottom}% ${left}%)`, z);
        const dx = x ? offset : gutter ? (j - .5) * 3.6 : 0;
        panel.style.transformOrigin = `${(100 + left - right) / 2}% ${(100 + top - bottom) / 2}%`;
        panel.style.transform = `translate3d(${dx}%, ${x ? 0 : offset}%, ${z * 5.6}cqw)`;
      }
    }
  } else if (kind === "island") {
    plane("none", 0);
    // The original lower-left key and axes sit on blank paper. Reveal that
    // paper behind their raised copies so the lettering never doubles.
    sheet.style.setProperty("--page-image", 'url("' + paper.image + '")');
    plane("inset(30.35% 64.18% 47.75% 27.5%)", 1);
    plane("inset(64.35% 48.5% 22.1% 39.15%)", 1);
    plane("inset(55% 80.5% 17.1% 0)", 0.65);
    plane("inset(83% 69% 0 0)", 0.8);
  } else if (kind === "wave" || kind === "tomography") {
    const split = kind === "wave" ? 47 : 44;
    plane("inset(0 " + (100 - split) + "% 0 0)", 0);
    plane("inset(0 0 0 " + split + "%)", 0.75);
  } else if (kind === "lens") {
    plane("inset(0 67% 0 0)", 0.15);
    plane("inset(0 33% 0 33%)", 0.9);
    plane("inset(0 0 0 67%)", 0.35);
  } else if (kind === "slug") {
    plane("inset(0 0 13% 0)", 0);
    plane("inset(87% 0 0 0)", 0.9);
  } else plane("none", 0);
}

export function mountGlobe(root: HTMLElement, signal: AbortSignal) {
  const target = root.querySelector<HTMLElement>("[data-globe]");
  if (!target) return;
  const wall = target;
  const items: Paper[] = JSON.parse(wall.dataset.globe!);
  if (!items.length) return;
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    wall.querySelector<T>(s)!;
  const sphere = get(".sphere"),
    ball = get(".ball"),
    sheet = get(".sheet");
  const art = get(".art"),
    view = get<HTMLButtonElement>(".view");
  const tiles = [...wall.querySelectorAll<HTMLElement>(".tile")];
  let mounts: ReturnType<typeof globeLight>;
  const seatsByDepth = seats(items.length);
  const illustrated = items.filter((p) => p.figure);
  const figureSlots = seats(illustrated.length);
  let slots = seatsByDepth;
  const pause=get<HTMLButtonElement>("[data-globe-pause]");
  const paused=()=>root.hasAttribute("data-preview-paused");
  pause.addEventListener("click",()=>root.querySelector<HTMLButtonElement>("[data-preview-toggle]")?.click(),{signal});
  root.addEventListener("previews-change",()=>{
    pause.textContent=ui(paused()?"resumeGlobe":"pauseGlobe");
    if(paused()){
      activeUntil=0;
      yaw=goalYaw;pitch=goalPitch;draw();
      cancelAnimationFrame(frame);frame=0;
    }else wake();
  },{signal});
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const picker = get<HTMLSelectElement>(".choose select");
  const topics = [
    ...wall.querySelectorAll<HTMLButtonElement>("button[data-topic]"),
  ];
  const dialog = root.querySelector<HTMLDialogElement>(".cinema-dialog")!;
  const reader = get<HTMLDialogElement>(".reader");
  const expand = get<HTMLButtonElement>(".expand");
  let pool = items.slice(),
    current = items[0],
    topic = "all";
  let yaw = 0,
    pitch = 0,
    goalYaw = 0,
    goalPitch = 0;
  // Published figures open flat, as printed.
  let flat = true,
    seen = false,
    frame = 0,
    last = 0,
    clock = 0;
  let drag:
    | {
        x: number;
        y: number;
        startYaw: number;
        startPitch: number;
        id: number;
        moved: boolean;
        vx: number;
        vy: number;
        time: number;
      }
    | undefined;
  let pointerX = 0,
    pointerY = 0;
  let fromYaw = 0, fromPitch = 0, lockedAt = 0;
  let activeUntil = 0;
  let coverWidth = 0;

  function relief() {
    const cover = current.figure ?? current.titleBlock;
    const enabled = !flat && cover;
    const x = enabled ? -0.55 + pointerX + Math.sin(clock) * 0.42 : 0;
    const y = enabled ? 0.4 + pointerY + Math.cos(clock) * 0.28 : 0;
    const size = coverWidth;
    sheet.classList.toggle("raised", Boolean(enabled));
    sheet.style.transform =
      "rotateX(" +
      y * 9 +
      "deg) rotateY(" +
      x * 12 +
      "deg) rotateZ(" +
      x * 2 +
      "deg)";
    [...sheet.children].forEach((el, i) => {
      const layer = el as HTMLElement;
      const z = enabled ? Number(layer.dataset.depth) : 0;
      if (cover?.cuts) {
        layer.hidden = enabled ? i === 0 : i > 0;
      } else if (cover?.companion) {
        const angle = enabled ? (i ? -7 : 5) : 0;
        layer.style.transform =
          "translateZ(" + size * 0.075 * z + "px) rotateY(" + angle + "deg)";
      } else if (sheet.dataset.kind === "island" && i > 0 && i < 3) {
        layer.hidden = !z;
        layer.style.transformOrigin = i === 1 ? "35.8% 41%" : "45% 64.5%";
        layer.style.transform =
          i === 1
            ? "translateZ(2px) rotateY(" + (16 + x * 3) + "deg) scaleX(1.1)"
            : "translateZ(4px) rotateX(" + (15 + y * 4) + "deg) scaleY(1.1)";
      } else {
        layer.hidden = !z && i > 0 && sheet.dataset.kind === "island";
        layer.style.transform = "translateZ(" + size * 0.052 * z + "px)";
      }
    });
  }

  function updateDetail() {
    get(".count").textContent = pool.indexOf(current) + 1 + " / " + pool.length;
    get("h2").textContent = current.title;
    get(".journal").textContent = current.venue + " · " + current.year;
    get<HTMLAnchorElement>(".detail").href = current.url;
    const video = get<HTMLAnchorElement>("[data-video-tile]");
    const study = get<HTMLAnchorElement>(".study-link");
    const experiment = document.querySelector<HTMLAnchorElement>(`[data-study-link="${current.id}"]`);
    study.hidden = !isPilot(current.id)&&!experiment;
    if (study.hidden) study.removeAttribute("href");
    else study.href = experiment?.href ?? "#study-" + current.id;
    if (experiment) study.textContent = experiment.textContent;
    video.textContent = ui("playVideo");
    video.hidden = !current.video;
    if (current.video) {
      video.href = current.video.src;
      video.dataset.poster = current.video.poster;
      if (current.video.captions)
        video.dataset.captions = current.video.captions;
      else delete video.dataset.captions;
      video.toggleAttribute("data-captions-on", current.video.cc);
    } else video.removeAttribute("href");
    makeCover(sheet, current);
    coverWidth = sheet.offsetWidth;
    const f = current.figure ?? current.titleBlock,
      credit = get(".credit");
    view.hidden = expand.hidden = !f;
    credit.replaceChildren();
    if (f) {
      const source = (fig: { src: string; number: string }) => {
        const link = document.createElement("a");
        link.href = fig.src;
        link.textContent = fig.number === "title" ? ui("titleAndByline") : ui("figure") + fig.number;
        return link;
      };
      credit.append(source(f));
      if (f.companion) credit.append(" + ", source(f.companion));
      credit.append(" · " + f.credit);
      if (f.manuscript) credit.append(" · " + ui("authorManuscript"));
      if (f.license) {
        const license = document.createElement("a");
        license.href =
          "https://creativecommons.org/licenses/" +
          f.license.toLowerCase() +
          "/4.0/";
        license.textContent = "CC " + f.license + " 4.0";
        credit.append(f.kind === "plate" ? " · " : " · " + ui("adapted") + " · ", license);
      }
    } else {
      credit.textContent = current.image ? ui("videoPoster") : current.label;
    }
    wall.dataset.selected = current.id;
    updateView();
  }

  function updateView() {
    view.textContent = ui(flat ? "layeredView" : "flatView");
    view.setAttribute("aria-pressed", String(flat));
    relief();
    if (!motion.matches && !paused()) {
      activeUntil = performance.now() + 2200;
      sheet.animate([{opacity:.78,scale:".97"},{opacity:1,scale:"1"}],
        { duration: 330, easing:"cubic-bezier(.16,1,.3,1)" });
    }
  }

  function layout() {
    const radius = sphere.clientWidth * 0.459;
    slots.forEach(({ width, height, lon, lat }, i) => {
      const el = tiles[i];
      el.style.width = width * radius + "px";
      el.style.height = height * radius + "px";
      el.style.transform =
        "translate(-50%,-50%) rotateY(" +
        lon +
        "rad) rotateX(" +
        lat +
        "rad) translateZ(" +
        radius +
        "px)";
    });
    mounts?.layout(slots, tiles, sphere.clientWidth);
    coverWidth = sheet.offsetWidth;
    draw();
    relief();
  }
  function facing(i: number) {
    const s = slots[i];
    return (
      Math.cos(s.lat) * Math.cos(yaw + s.lon) * Math.cos(pitch) -
      Math.sin(pitch) * Math.sin(s.lat)
    );
  }
  function draw() {
    if (seen && !document.hidden) mounts?.draw(yaw, pitch, items.indexOf(current));
    ball.style.transform = "rotateX(" + pitch + "rad) rotateY(" + yaw + "rad)";
    tiles.forEach((tile, i) => {
      const z = Math.max(0, facing(i));
      const match =
        topic === "figures" || topic === "all" || items[i].topic === topic;
      const attenuation = Math.pow(z * z * (3 - 2 * z), 1.3);
      tile.style.opacity = String((.052 + .948 * attenuation) * (match ? 1 : .32));
      tile.style.setProperty("--rim", String(.08 + .86 * (1 - z) ** 5));
      tile.toggleAttribute("data-selected", items[i] === current);
    });
  }
  function wake() {
    if (seen && !signal.aborted && !document.hidden && !dialog.open && !reader.open && !frame)
      frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    frame = 0;
    last = now;
    if (signal.aborted || document.hidden || !seen || dialog.open || reader.open) return;
    const moving =
      !drag && Math.abs(goalYaw - yaw) + Math.abs(goalPitch - pitch) > 0.0005;
    if (moving) {
      const age = Math.max(0, now - lockedAt - beat.hold);
      const mix = motion.matches || paused() || age >= 640 ? 1 : settle(age / 1000);
      yaw = fromYaw + (goalYaw - fromYaw) * mix;
      pitch = fromPitch + (goalPitch - fromPitch) * mix;
      draw();
    }
    if (!flat && (current.figure || current.titleBlock) && !motion.matches && !paused() && now < activeUntil) {
      clock += dt * 0.75;
      relief();
      wake();
    } else if (moving) wake();
  }
  function choose(paper: Paper) {
    const s = slots[items.indexOf(paper)];
    goalYaw = yaw + wrap(-s.lon - yaw);
    goalPitch = -s.lat;
    fromYaw = yaw;
    fromPitch = pitch;
    lockedAt = performance.now();
    if (motion.matches || paused()) {
      yaw = goalYaw;
      pitch = goalPitch;
    }
    current = paper;
    updateDetail();
    if (seen && !motion.matches && !paused()) art.dispatchEvent(new Event("instrument-lock", { bubbles: true }));
    draw();
    wake();
  }
  function filter(key: string, paper?: Paper) {
    topic = key;
    pool =
      key === "figures"
        ? illustrated
        : items.filter((p) => topic === "all" || p.topic === topic);
    picker.value = key;
    const order = [...pool, ...items.filter((p) => !pool.includes(p))];
    slots = items.map((p, i) => {
      const pos = order.indexOf(p);
      tiles[i].hidden = key === "figures" && !p.figure;
      return key === "figures" && p.figure
        ? figureSlots[pos]
        : seatsByDepth[pos];
    });
    layout();
    for (const b of topics)
      b.setAttribute("aria-pressed", String(b.dataset.topic === key));
    choose(paper ?? pool[0]);
  }
  function step(delta: number) {
    choose(pool[(pool.indexOf(current) + delta + pool.length) % pool.length]);
  }
  picker.addEventListener("change", () => filter(picker.value), { signal });
  for (const b of topics)
    b.addEventListener("click", () => filter(b.dataset.topic!), { signal });
  for (const b of wall.querySelectorAll<HTMLElement>("[data-step]"))
    b.addEventListener("click", () => step(Number(b.dataset.step)), { signal });
  sphere.addEventListener(
    "keydown",
    (e) => {
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      e.preventDefault();
      step(e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1);
    },
    { signal },
  );
  sphere.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      drag = {
        x: e.clientX,
        y: e.clientY,
        startYaw: yaw,
        startPitch: pitch,
        id: e.pointerId,
        moved: false,
        vx: 0, vy: 0, time: e.timeStamp,
      };
      sphere.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  sphere.addEventListener(
    "pointermove",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
      drag.moved = true;
      const delta = Math.max(8, e.timeStamp - drag.time);
      const nextYaw = drag.startYaw + (dx * 3.5) / sphere.clientWidth;
      const nextPitch = clamp(drag.startPitch - (dy * 3.5) / sphere.clientHeight);
      drag.vx = .4 * drag.vx + .6 * (nextYaw - yaw) / delta;
      drag.vy = .4 * drag.vy + .6 * (nextPitch - pitch) / delta;
      drag.time = e.timeStamp;
      yaw = nextYaw;
      pitch = nextPitch;
      draw();
    },
    { signal },
  );
  sphere.addEventListener(
    "pointerup",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const tile = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>(".tile");
      const pick = !drag.moved && tile && items[tiles.indexOf(tile)];
      const release = { yaw, pitch };
      if (drag.moved && !motion.matches && !paused()) {
        const coast = 94 * Math.exp(-(e.timeStamp - drag.time) / 64);
        yaw += Math.max(-.78, Math.min(.78, drag.vx * coast));
        pitch = clamp(pitch + Math.max(-.45, Math.min(.45, drag.vy * coast)));
      }
      drag = undefined;
      if (pick) return pool.includes(pick) ? choose(pick) : filter("all", pick);
      const nearest = pool.reduce((a, b) =>
        facing(items.indexOf(a)) > facing(items.indexOf(b)) ? a : b,
      );
      yaw = release.yaw;
      pitch = release.pitch;
      choose(nearest);
    },
    { signal },
  );
  sphere.addEventListener(
    "lostpointercapture",
    () => {
      if (drag) {
        drag = undefined;
        choose(current);
      }
    },
    { signal },
  );
  art.addEventListener(
    "pointermove",
    (e) => {
      if (motion.matches || paused() || e.pointerType === "touch") return;
      const r = art.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / r.width - 0.5;
      pointerY = 0.5 - (e.clientY - r.top) / r.height;
      activeUntil = performance.now() + 800;
      wake();
    },
    { signal },
  );
  art.addEventListener(
    "pointerleave",
    () => {
      pointerX = pointerY = 0;
      activeUntil = performance.now() + 600;
      wake();
    },
    { signal },
  );
  function enlarge() {
    const cover = current.figure ?? current.titleBlock;
    if (!cover || !current.image) return;
    const pages = get(".pages");
    pages.replaceChildren();
    get("#artwork-title").textContent = current.title;
    const image = (src: string, alt: string) => {
      const img = new Image();
      img.src = src;
      img.alt = alt;
      pages.append(img);
    };
    image(current.image, cover.kind === "island" ? ui("islandPanels") : cover.alt);
    if (cover.companion) image(cover.companion.image, cover.companion.alt);
    reader.showModal();
    reader.scrollTop = 0;
  }
  expand.addEventListener("click", enlarge, { signal });
  art.addEventListener("click", enlarge, { signal });
  reader.addEventListener("close", wake, { signal });
  view.addEventListener(
    "click",
    () => {
      flat = !flat;
      updateView();
      wake();
    },
    { signal },
  );
  motion.addEventListener(
    "change",
    () => {
      flat = true;
      choose(current);
    },
    { signal },
  );
  document.addEventListener("visibilitychange", wake, { signal });
  dialog.addEventListener("close", wake, { signal });
  const resize = new ResizeObserver(layout);
  const visibility = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) {
      mounts ??= globeLight(get<HTMLCanvasElement>(".mounts"), signal);
      layout();
    }
    wake();
  });
  signal.addEventListener(
    "abort",
    () => {
      resize.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
  resize.observe(sphere);
  visibility.observe(wall);
  // A topic may have been chosen before this script was ready.
  filter(picker.value === "figures" && !illustrated.length ? "all" : picker.value);
}
