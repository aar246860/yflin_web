/**
 * Curves for the schematic drawdown figure on the home page.
 * Drawdown grows downwards. The lagging curve sets in later and then approaches the classical one.
 */
const top = 152, depth = 118, start = 130, end = 540;
const classical = (x: number) => top + depth * Math.log(1 + (x - start) / 22) / Math.log(1 + (end - start) / 22);
const lagging = (x: number) => top + (classical(x) - top) * (1 - Math.exp(-(x - start) / 85));
const half = (x: number) => 3 + 13 * (1 - Math.exp(-(x - start) / 90));
const round = (n: number) => Math.round(n * 10) / 10;
const xs = Array.from({ length: 83 }, (_, i) => start + (i * (end - start)) / 82);
const line = (f: (x: number) => number, points = xs) => points.map((x) => `${round(x)} ${round(f(x))}`).join("L");

export function drawdownFigure() {
  const wobble = [0, 1.6, -2, 2.4, -1.5, 2, -2.2, 1.4, -1.2, 1.8, -1];
  const at = [144, 160, 180, 204, 232, 266, 304, 346, 394, 446, 502];
  return {
    start,
    classical: `M20 ${top}H${start}L${line(classical)}`,
    lagging: `M20 ${top}H${start}L${line(lagging)}`,
    band: `M${line((x) => lagging(x) - half(x))}L${line((x) => lagging(x) + half(x), [...xs].reverse())}Z`,
    points: [[50, top], [95, top], ...at.map((x, i) => [x, round(lagging(x) + wobble[i])])],
    /** Where the marker lands at each step. Each point lies on what the step adds. */
    labels: {
      observed: round(lagging(500) - 24),
      classicalX: 176, classical: round(classical(176) + 34),
      laggingX: 262, lagging: round(lagging(262) - 18),
      band: 293,
    },
  };
}
