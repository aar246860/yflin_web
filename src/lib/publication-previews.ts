import { mountCinema } from "./home-cinema";
import { ui } from "./ui-text";

export function mountPublicationHub(root: HTMLElement, signal: AbortSignal) {
  mountCinema(root, signal);
  const videos = [...root.querySelectorAll<HTMLVideoElement>("video[data-preview]")];
  if (!videos.length && !root.querySelector("[data-sci]")) return;
  const centered = new Set<Element>();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(pointer: coarse)");
  const hover = matchMedia("(hover: hover)");
  const toggle = root.querySelector<HTMLButtonElement>("[data-preview-toggle]")!;
  const dialogs = [...root.querySelectorAll("dialog")];
  let paused = false;
  let active: HTMLVideoElement | undefined;
  let focused: HTMLVideoElement | undefined;
  let pointed: HTMLVideoElement | undefined;

  function stop(video: HTMLVideoElement) {
    video.pause();
    // Reset the media element to its poster, including after a failed load.
    video.removeAttribute("src");
    video.load();
  }

  function select(next?: HTMLVideoElement) {
    if (active === next) return;
    if (active) stop(active);
    active = next;
    if (!next) return;
    next.muted = true;
    next.src = next.dataset.preview!;
    void next.play().catch(() => {
      if (active === next && !signal.aborted && next.paused) select();
    });
  }

  function sync() {
    toggle.hidden = reduce.matches && !root.querySelector("[data-sci]");
    if (paused || signal.aborted || reduce.matches || document.hidden || root.hasAttribute("data-science-active") || dialogs.some(d => d.open)) return select();
    if (touch.matches) {
      return select(videos.find(video => centered.has(video)));
    }
    const target = pointed ?? focused;
    const box = target?.getBoundingClientRect();
    select(box && box.top < innerHeight && box.bottom > 0 ? target : undefined);
  }

  // Root margins use pixels because percentage margins resolve against width.
  let observer: IntersectionObserver;
  function observe() {
    observer?.disconnect();
    const edge = Math.max(0, Math.floor(innerHeight / 2) - 1);
    centered.clear();
    observer = new IntersectionObserver((entries, source) => {
      if (source !== observer) return;
      for (const entry of entries) {
        if (entry.isIntersecting) centered.add(entry.target);
        else centered.delete(entry.target);
      }
      sync();
    }, {
      rootMargin: touch.matches ? `-${edge}px 0px` : "0px",
      threshold: [0, .5, 1],
    });
    videos.forEach(video => observer.observe(video));
    sync();
  }

  for (const video of videos) {
    const card = video.closest<HTMLElement>("[data-film-card]")!;
    card.addEventListener("pointerenter", () => {
      if (hover.matches) { pointed = video; sync(); }
    }, { signal });
    card.addEventListener("pointerleave", () => {
      if (pointed === video) pointed = undefined;
      sync();
    }, { signal });
    card.addEventListener("focusin", () => {
      focused = video;
      pointed = undefined;
      sync();
    }, { signal });
    card.addEventListener("focusout", event => {
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
      focused = undefined;
      sync();
    }, { signal });
    video.addEventListener("error", () => {
      if (active === video) select();
    }, { signal });
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.textContent = ui(paused ? "resumePreviews" : "pausePreviews");
    root.toggleAttribute("data-preview-paused", paused);
    root.dispatchEvent(new Event("previews-change"));
    sync();
  }, { signal });
  root.addEventListener("click", sync, { signal });
  root.addEventListener("science-playback", sync, {signal});
  for (const dialog of dialogs) dialog.addEventListener("close", sync, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  reduce.addEventListener("change", sync, { signal });
  touch.addEventListener("change", observe, { signal });
  window.addEventListener("resize", observe, { signal });
  signal.addEventListener("abort", () => { observer.disconnect(); select(); }, { once: true });
  observe();
}
