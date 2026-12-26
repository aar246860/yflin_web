// Behaviour of the AQUIFER WARS showcase. The scroll reveal and the tilt follow ideas from
// award-winning-website and vanilla-tilt.js; no code, media or fonts of theirs are used.
// GSAP is fetched only when the section is near the viewport.
let dispose: (() => void) | undefined;

const source = (el: HTMLElement) =>
  document.createElement("video").canPlayType('video/webm; codecs="vp9"') ? el.dataset.src! : el.dataset.mp4!;

function release(video: HTMLVideoElement) {
  video.pause();
  video.removeAttribute("src");
  video.replaceChildren();
  video.load();
}

export function mountGameShowcase() {
  const root = document.querySelector<HTMLElement>("[data-aw]");
  if (!root || dispose) return;
  const controller = new AbortController(), { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const frame = root.querySelector<HTMLElement>("[data-aw-frame]")!;
  const loop = root.querySelector<HTMLVideoElement>("[data-aw-loop]")!;
  const pause = root.querySelector<HTMLButtonElement>("[data-aw-pause]")!;
  const cinema = root.querySelector<HTMLDialogElement>("[data-aw-cinema]")!;

  // Background loop: plays only while it is on the screen.
  let seen = false, stopped = saving;
  const label = () => { pause.textContent = stopped ? pause.dataset.resume! : pause.dataset.pause!; };
  const sync = () => {
    pause.hidden = reduced.matches;
    if (seen && !stopped && !reduced.matches && !document.hidden && !cinema.open) {
      if (!loop.getAttribute("src")) loop.src = source(loop);
      void loop.play().catch(() => {});
    } else loop.pause();
    if (reduced.matches) delete loop.dataset.playing;
  };
  loop.addEventListener("playing", () => { loop.dataset.playing = ""; }, { signal });
  pause.addEventListener("click", () => { stopped = !stopped; label(); sync(); }, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  label();
  const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; sync(); }, { threshold: 0.05 });
  watch.observe(frame);

  // The window opens with the scroll position.
  let undoReveal: (() => void) | undefined, wanted = false;
  const reveal = async () => {
    if (wanted || reduced.matches) return;
    wanted = true;
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
    if (signal.aborted || reduced.matches) { wanted = false; return; }
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add({ wide: "(min-width: 741px)", narrow: "(max-width: 740px)" }, (c) => {
        const from = c.conditions!.wide
          ? "polygon(34% 20%, 66% 14%, 71% 20%, 67% 64%, 34% 70%, 29% 63%)"
          : "polygon(20% 14%, 78% 10%, 86% 14%, 82% 46%, 22% 50%, 14% 46%)";
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: "[data-aw-reveal]", start: "top 65%", end: "bottom bottom+=190", scrub: 0.4, invalidateOnRefresh: true },
        })
          .fromTo(frame, { clipPath: from }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 100%)", ease: "power1.inOut" }, 0)
          .fromTo(frame.querySelectorAll("img, video"), { scale: 1.22 }, { scale: 1, ease: "power1.out" }, 0);
      });
    }, root);
    undoReveal = () => { context.revert(); undoReveal = undefined; wanted = false; };
  };
  const poster = root.querySelector<HTMLImageElement>("[data-aw-poster]")!;
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    if (!poster.src) { poster.srcset = poster.dataset.srcset!; poster.src = poster.dataset.src!; }
    void reveal();
  }, { rootMargin: "60% 0px" });
  near.observe(root);

  // Cards: tilt, reflection and a silent preview for a mouse; a still picture for touch and reduced motion.
  const stops: (() => void)[] = [];
  for (const card of root.querySelectorAll<HTMLElement>("[data-aw-card]")) {
    const body = card.firstElementChild as HTMLElement;
    let film: HTMLVideoElement | undefined;
    const leave = () => {
      delete card.dataset.on;
      for (const name of ["--rx", "--ry"]) body.style.removeProperty(name);
      if (film) { film.pause(); delete film.dataset.playing; }
    };
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || !fine.matches || reduced.matches) return;
      card.dataset.on = "";
      if (saving) return;
      if (!film) {
        film = document.createElement("video");
        Object.assign(film, { muted: true, loop: true, playsInline: true, preload: "auto", tabIndex: -1, src: source(card) });
        film.ariaHidden = "true";
        const shown = film;
        film.addEventListener("playing", () => { if ("on" in card.dataset) shown.dataset.playing = ""; });
        body.querySelector("img")!.after(film);
      }
      film.currentTime = 0;
      void film.play().catch(() => {});
    }, { signal });
    card.addEventListener("pointermove", (event) => {
      if (!("on" in card.dataset)) return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
      body.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
      body.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
      body.style.setProperty("--px", `${(x * 100).toFixed(1)}%`);
      body.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
    }, { signal, passive: true });
    card.addEventListener("pointerleave", leave, { signal });
    const out = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) leave(); });
    out.observe(card);
    stops.push(() => { out.disconnect(); leave(); if (film) { release(film); film.remove(); } });
  }

  // Films: the player exists only while the window is open.
  const screen = root.querySelector<HTMLElement>("[data-aw-screen]")!;
  const error = root.querySelector<HTMLElement>("[data-aw-error]")!;
  const films = [...root.querySelectorAll<HTMLButtonElement>("[data-aw-film]")];
  let player: HTMLVideoElement | undefined;
  const stop = () => {
    error.textContent = "";
    if (!player) return;
    release(player);
    player.remove();
    player = undefined;
  };
  const show = (film: HTMLButtonElement) => {
    stop();
    for (const button of films) button.setAttribute("aria-pressed", String(button === film));
    const video = document.createElement("video");
    Object.assign(video, { controls: true, playsInline: true, preload: "auto" });
    video.ariaLabel = film.firstChild!.textContent;
    const sources = film.dataset.awFilm!.split(" ").map((src) => {
      const el = document.createElement("source");
      el.src = src;
      el.type = src.endsWith(".webm") ? "video/webm" : "video/mp4";
      return el;
    });
    sources.at(-1)!.addEventListener("error", () => { if (player === video) error.textContent = error.dataset.message!; });
    video.append(...sources);
    player = video;
    screen.append(video);
    void video.play().catch(() => {});
  };
  for (const film of films) film.addEventListener("click", () => show(film), { signal });
  root.querySelector("[data-aw-open]")!.addEventListener("click", () => {
    cinema.showModal();
    show(films[0]);
    sync();
  }, { signal });
  root.querySelector("[data-aw-close]")!.addEventListener("click", () => cinema.close(), { signal });
  cinema.addEventListener("close", () => { stop(); sync(); }, { signal });

  reduced.addEventListener("change", () => {
    if (reduced.matches) undoReveal?.();
    else void reveal();
    sync();
  }, { signal });

  dispose = () => {
    controller.abort();
    watch.disconnect();
    near.disconnect();
    undoReveal?.();
    for (const end of stops) end();
    if (cinema.open) cinema.close();
    stop();
    release(loop);
    dispose = undefined;
  };
}
document.addEventListener("astro:before-swap", () => dispose?.());
