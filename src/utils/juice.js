// Adapted from CYCU_promotion, fbc51ab.
// Pure curves shared by the renderer, charts and camera. Time is in milliseconds.
export const beat = Object.freeze({
  hold: 34,
  flash: 92,
  ring: 260,
  formation: 120,
});

// Local, underdamped pose. Clamp the tail to its resting pose.
export function settle(t, frequency = 17, damping = 0.76) {
  const w = frequency * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-frequency * damping * t) *
    (Math.cos(w * t) + damping * frequency / w * Math.sin(w * t));
}
export const quartOut = (t) => 1 - (1 - unit(t)) ** 4;
export function pauseAt(ms, at, duration = beat.hold) {
  return ms - Math.min(duration, Math.max(0, ms - at));
}
export const unit = (x) => Math.max(0, Math.min(1, x));
export const snap = (x) =>
  x <= 0 ? 0 : x >= 1 ? 1 : ((1 - 2 ** (-7 * x)) * 128) / 127;
export const ramp = (a, b, x) => snap((x - a) / (b - a));
export function lock(x) {
  if (x <= 0 || x >= 1) return unit(x);
  return x < 0.68 ? 1.07 * snap(x / 0.68) : 1 + 0.07 * ((1 - x) / 0.32) ** 2;
}

// Never block RAF. A hold consumes only the local simulation's time budget.
export function holdClock() {
  let until = 0,
    generation = -1;
  return {
    clear() {
      until = 0;
    },
    hit(now, ms, id) {
      generation = id;
      until = now + ms;
    },
    delta(now, last, id) {
      if (id !== generation) until = 0;
      return Math.max(0, now - Math.max(last, until));
    },
  };
}

export function ring(el, age, radius = 16) {
  const span = beat.ring;
  if (!el) return;
  const live = age >= 0 && age < span;
  if (!live && el.getAttribute("opacity") === "0") return;
  el.setAttribute("opacity", live ? 1 - age / span : 0);
  if (live) {
    el.setAttribute("r", radius * (1 + 1.15 * snap(age / span)));
    el.style.strokeWidth = age < beat.flash ? "3" : "1.6";
    el.style.stroke = age < beat.flash ? "#ffffff" : "#65dfff";
  }
}

// The logical cursor commits on input. In the last 120 ms only the camera
// handover waits for the next paint. A burst coalesces poses, never commands.
export function createTransport() {
  let transitionId = 0,
    pending = null;
  return {
    get id() {
      return transitionId;
    },
    cancel() {
      pending = null;
      return ++transitionId;
    },
    move(remaining, launch) {
      const id = this.cancel();
      if (remaining > 0 && remaining <= beat.formation)
        pending = { id, launch };
      else launch();
    },
    flush() {
      const job = pending;
      pending = null;
      if (job?.id === transitionId) job.launch();
    },
  };
}
