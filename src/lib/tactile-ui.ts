import { snap } from "../utils/juice.js";

export function mountTactileUI(
  root: HTMLElement,
  reduced: MediaQueryList,
  signal: AbortSignal,
) {

  const strip = root.querySelector<HTMLElement>(".home-team__photos")!;
  const photos = [...strip.querySelectorAll<HTMLElement>(".svc-photo")];
  const reveals = new Map<HTMLElement, Animation>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const photo = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          reveals.get(photo)?.pause();
          continue;
        }
        if (reduced.matches) {
          observer.unobserve(photo);
          continue;
        }
        if (reveals.has(photo)) {
          reveals.get(photo)?.play();
          continue;
        }
        const frames = Array.from({ length: 25 }, (_, i) => {
          const k = 1 - snap(i / 24);
          return {
            clipPath: `inset(${12 * k}% 0 ${30 * k}% 0)`,
            transform: `translateY(${16 * k}px)`,
          };
        });
        const reveal = photo.querySelector("picture")!.animate(frames, { duration: 480 });
        reveals.set(photo, reveal);
        reveal.onfinish = () => {
          reveals.delete(photo);
          observer.unobserve(photo);
        };
      }
    },
    { threshold: 0.08 },
  );
  photos.forEach((photo) => observer.observe(photo));
  function reset() {
    strip.style.setProperty("--mx", "0px");
    strip.style.setProperty("--my", "0px");
  }
  strip.addEventListener(
    "pointermove",
    (e) => {
      if (reduced.matches || e.pointerType !== "mouse") return;
      const box = strip.getBoundingClientRect();
      strip.style.setProperty(
        "--mx",
        ((e.clientX - box.left) / box.width - 0.5) * 14 + "px",
      );
      strip.style.setProperty(
        "--my",
        ((e.clientY - box.top) / box.height - 0.5) * 12 + "px",
      );
    },
    { signal, passive: true },
  );
  strip.addEventListener("pointerleave", reset, { signal });
  const stop = () => {
    for (const animation of reveals.values()) animation.cancel();
    reveals.clear();
    reset();
  };
  reduced.addEventListener("change", stop, { signal });
  signal.addEventListener(
    "abort",
    () => {
      stop();
      observer.disconnect();
    },
    { once: true },
  );
}
