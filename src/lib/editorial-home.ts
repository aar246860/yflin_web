import Lenis from "lenis";
import "lenis/dist/lenis.css";

let dispose: (() => void) | undefined;

export function mountEditorialHome() {
  const root = document.querySelector<HTMLElement>(".research-home");
  if (!root || dispose) return;
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  let lenis: Lenis | undefined;
  const updateMotion = () => {
    lenis?.destroy();
    lenis = undefined;
    if (!reduced.matches && pointer.matches) {
      lenis = new Lenis({ autoRaf: true, lerp: 0.16, anchors: { offset: -24 } });
    }
  };
  reduced.addEventListener("change", updateMotion, { signal });
  pointer.addEventListener("change", updateMotion, { signal });
  updateMotion();

  const posters = root.querySelectorAll<HTMLVideoElement>("video[data-deferred-poster]");
  const posterObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const video = target as HTMLVideoElement;
      video.poster = video.dataset.deferredPoster ?? "";
      observer.unobserve(video);
    }
  }, { rootMargin: "480px" });
  posters.forEach((video) => posterObserver.observe(video));
  root.querySelectorAll<HTMLVideoElement>(".home-cinema video").forEach((video) => {
    const player = video.parentElement!;
    video.addEventListener("play", () => player.classList.add("is-playing"), { signal });
    video.addEventListener("pause", () => player.classList.remove("is-playing"), { signal });
    player.addEventListener("pointermove", (event) => {
      player.style.setProperty("--play-x", `${event.offsetX}px`);
      player.style.setProperty("--play-y", `${event.offsetY}px`);
    }, { passive: true, signal });
  });

  const study = root.querySelector<HTMLElement>("[data-aquifer-study]");
  const steps = Array.from(study?.querySelectorAll<HTMLElement>("[data-aquifer-step]") ?? []);
  const figure = study?.querySelector(".aquifer-plot");
  let scrollFrame = 0;
  const updateStudy = () => {
    scrollFrame = 0;
    const line = innerHeight * 0.48;
    const active = Math.max(0, steps.findLastIndex((step) => step.getBoundingClientRect().top < line));
    steps.forEach((step, index) => step.toggleAttribute("data-active", index === active));
    figure?.setAttribute("data-stage", String(active));
    figure?.querySelectorAll("[data-plot-layer]").forEach((layer, index) => {
      layer.toggleAttribute("data-visible", index <= active);
    });
  };
  const queueStudy = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateStudy);
  };
  addEventListener("scroll", queueStudy, { passive: true, signal });
  addEventListener("resize", queueStudy, { signal });
  updateStudy();

  const stopField = mountHeadField(root, reduced, signal);
  dispose = () => {
    controller.abort();
    posterObserver.disconnect();
    lenis?.destroy();
    cancelAnimationFrame(scrollFrame);
    stopField();
    dispose = undefined;
  };
}

document.addEventListener("astro:before-swap", () => dispose?.());

function mountHeadField(root: HTMLElement, reduced: MediaQueryList, signal: AbortSignal) {
  const canvas = root.querySelector<HTMLCanvasElement>(".research-hero__field");
  const context = canvas?.getContext("2d");
  const hero = canvas?.parentElement;
  if (!canvas || !context || !hero) return () => {};

  let width = 0;
  let height = 0;
  let targetX = 0;
  let targetY = 0;
  let displacementX = 0;
  let displacementY = 0;
  let frame = 0;
  let previous = 0;
  let visible = true;
  const points = Array.from({ length: 81 }, (_, index) => {
    const angle = (index / 80) * Math.PI * 2;
    return [Math.cos(angle), Math.sin(angle), Math.cos(angle * 3), Math.sin(angle * 2)];
  });

  function draw(time: number) {
    if (!context) return;
    const elapsed = Math.min(time - previous, 50);
    previous = time;
    const relaxation = 1 - Math.exp(-elapsed / 460);
    displacementX += (targetX - displacementX) * relaxation;
    displacementY += (targetY - displacementY) * relaxation;
    const drift = reduced.matches ? 0 : Math.sin(time / 2400);
    const x = width * 0.67 + displacementX;
    const y = height * 0.51 + displacementY;
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    context.strokeStyle = "rgba(29, 91, 121, .16)";
    for (let ring = 1; ring <= 22; ring++) {
      const radius = (ring * Math.max(width, height) / 28 + 13) * (1 + drift * 0.012);
      context.beginPath();
      points.forEach(([cos, sin, third, second], index) => {
        const r = radius * (1 + 0.13 * third + 0.07 * second);
        const px = x + r * cos + radius * .12;
        const py = y + r * sin * .67 + radius * .12;
        if (index === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      });
      context.stroke();
    }
    context.strokeStyle = "rgba(29, 91, 121, .095)";
    const reach = Math.max(width, height);
    for (let ray = 0; ray < 12; ray++) {
      const a = ray * Math.PI / 6;
      context.beginPath();
      context.moveTo(x + 13 * Math.cos(a), y + 9 * Math.sin(a));
      context.quadraticCurveTo(x + reach * .47 * Math.cos(a + .13), y + reach * .37 * Math.sin(a + .13), x + reach * Math.cos(a), y + reach * Math.sin(a));
      context.stroke();
    }
  }

  const tick = (time: number) => {
    draw(time);
    frame = visible && !reduced.matches ? requestAnimationFrame(tick) : 0;
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = performance.now();
    if (visible) tick(previous);
  };
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    sync();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  resize.observe(canvas);
  observer.observe(hero);
  hero.addEventListener("pointermove", (event) => {
    if (reduced.matches || event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    targetX = (event.clientX - rect.left - width * .5) * .12;
    targetY = (event.clientY - rect.top - height * .5) * .14;
  }, { passive: true, signal });
  hero.addEventListener("pointerleave", () => { targetX = targetY = 0; }, { signal });
  reduced.addEventListener("change", () => {
    if (reduced.matches) targetX = targetY = displacementX = displacementY = 0;
    sync();
  }, { signal });
  return () => {
    resize.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
