import { ui } from "./ui-text";

const time = (s: number) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

export function mountCinema(root: HTMLElement, signal: AbortSignal) {
  const dialog = root.querySelector<HTMLDialogElement>(".cinema-dialog")!;
  const stage = dialog.querySelector<HTMLElement>(".cinema-stage")!;
  const video = dialog.querySelector("video")!;
  const seek = dialog.querySelector("input")!;
  const title = dialog.querySelector("h2")!;
  const clock = dialog.querySelector("output")!;
  const button = (selector: string) =>
    dialog.querySelector<HTMLButtonElement>(selector)!;
  const toggle = button("[data-toggle]"),
    cc = button("[data-cc]"),
    mute = button("[data-mute]");
  const play = () => {
    void video.play().catch(() => {});
  };
  const updatePlay = () => {
    toggle.setAttribute("aria-label", ui(video.paused ? "play" : "pause"));
    toggle.toggleAttribute("data-playing", !video.paused);
  };
  const syncTime = () => {
    if (!Number.isFinite(video.duration)) return;
    clock.value = time(video.currentTime) + " / " + time(video.duration);
    seek.max = String(video.duration);
    seek.value = String(video.currentTime);
    seek.setAttribute(
      "aria-valuetext",
      time(video.currentTime) + " / " + time(video.duration),
    );
  };
  const clearMedia = () => {
    if (document.fullscreenElement === stage) void document.exitFullscreen().catch(() => {});
    video.pause();
    video.removeAttribute("src");
    video.replaceChildren();
    video.load();
    seek.value = "0";
    clock.value = "0:00";
  };
  dialog.addEventListener(
    "close",
    () => {
      if (!dialog.open) clearMedia();
    },
    { signal },
  );
  dialog.addEventListener(
    "click",
    (e) => {
      if (e.target === dialog) dialog.close();
    },
    { signal },
  );
  button("[data-close]").addEventListener("click", () => dialog.close(), {
    signal,
  });
  toggle.addEventListener(
    "click",
    () => (video.paused ? play() : video.pause()),
    { signal },
  );
  video.addEventListener(
    "click",
    () => (video.paused ? play() : video.pause()),
    { signal },
  );
  for (const event of ["play", "pause", "ended"])
    video.addEventListener(event, updatePlay, { signal });
  for (const event of ["timeupdate", "loadedmetadata", "durationchange"])
    video.addEventListener(event, syncTime, { signal });
  seek.addEventListener(
    "input",
    () => {
      if (Number.isFinite(video.duration))
        video.currentTime = Number(seek.value);
    },
    { signal },
  );
  mute.addEventListener(
    "click",
    () => {
      video.muted = !video.muted;
    },
    { signal },
  );
  video.addEventListener(
    "volumechange",
    () => {
      mute.setAttribute("aria-pressed", String(video.muted));
      mute.setAttribute("aria-label", ui(video.muted ? "unmute" : "mute"));
    },
    { signal },
  );
  cc.addEventListener(
    "click",
    () => {
      const track = video.textTracks[0];
      if (!track) return;
      track.mode = track.mode === "showing" ? "hidden" : "showing";
      cc.setAttribute("aria-pressed", String(track.mode === "showing"));
    },
    { signal },
  );
  const full = button("[data-full]");
  full.hidden = !document.fullscreenEnabled;
  full.addEventListener(
    "click",
    () => {
      const request = document.fullscreenElement
        ? document.exitFullscreen()
        : stage.requestFullscreen();
      void request.catch(() => {});
    },
    { signal },
  );
  root
    .querySelectorAll<HTMLAnchorElement>("[data-video-tile]")
    .forEach((tile) => {
      tile.addEventListener(
        "click",
        (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          title.textContent =
            tile.closest("article,section")?.querySelector("h3,h2")
              ?.textContent ?? tile.ariaLabel;
          dialog.toggleAttribute("data-tall", tile.hasAttribute("data-tall"));
          video.replaceChildren();
          video.poster = tile.dataset.poster!;
          video.src = tile.href;
          cc.hidden = !tile.dataset.captions;
          if (tile.dataset.captions) {
            const track = document.createElement("track");
            track.kind = "captions";
            track.label = ui("englishCaptions");
            track.srclang = "en";
            track.src = tile.dataset.captions;
            track.default = tile.hasAttribute("data-captions-on");
            video.append(track);
            track.track.mode = track.default ? "showing" : "hidden";
            cc.setAttribute("aria-pressed", String(track.default));
          }
          dialog.showModal();
          play();
        },
        { signal },
      );
      tile.addEventListener(
        "pointermove",
        (e) => {
          if (
            e.pointerType !== "mouse" ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const box = tile.getBoundingClientRect();
          const x = (e.clientX - box.left) / box.width - 0.5,
            y = (e.clientY - box.top) / box.height - 0.5;
          tile.style.setProperty("--yaw", x * 4 + "deg");
          tile.style.setProperty("--pitch", -y * 3 + "deg");
          tile.style.setProperty("--rim", (x + 0.5) * 100 + "%");
        },
        { passive: true, signal },
      );
      tile.addEventListener(
        "pointerleave",
        () => {
          tile.style.removeProperty("--yaw");
          tile.style.removeProperty("--pitch");
        },
        { signal },
      );
    });
  signal.addEventListener(
    "abort",
    () => {
      if (dialog.open) dialog.close();
      clearMedia();
    },
    { once: true },
  );
}
