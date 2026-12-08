// Ported from slide_promote/src/utils/juice.js at CYCU_promotion PR #30.
export const beat = { hold: 45, flash: 92, ring: 260 };
export const unit = (x: number) => Math.max(0, Math.min(1, x));
export const snap = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : ((1 - 2 ** (-7 * x)) * 128) / 127;

export function lock(x: number) {
  if (x <= 0 || x >= 1) return unit(x);
  return x < 0.68 ? 1.07 * snap(x / 0.68) : 1 + 0.07 * ((1 - x) / 0.32) ** 2;
}

// Only the local animation clock stops. Scrolling and input remain responsive.
export function hitstop(ms: number, at: number) {
  return ms - Math.min(beat.hold, Math.max(0, ms - at));
}

export function impactGlint(age: number) {
  return age < 0 ? 0 : 1 - snap(age / beat.flash);
}
