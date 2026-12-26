// Behaviour of the AQUIFER WARS showcase: a background loop and a film window.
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

  const poster = root.querySelector<HTMLImageElement>("[data-aw-poster]")!;
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    if (!poster.src) { poster.srcset = poster.dataset.srcset!; poster.src = poster.dataset.src!; }
  }, { rootMargin: "60% 0px" });
  near.observe(root);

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
    sync();
  }, { signal });

  dispose = () => {
    controller.abort();
    watch.disconnect();
    near.disconnect();
    if (cinema.open) cinema.close();
    stop();
    release(loop);
    dispose = undefined;
  };
}
document.addEventListener("astro:before-swap", () => dispose?.());
