// The figures behind the four schools, computed while the site is built and written into the page as plain SVG paths.

const f1 = (n: number) => n.toFixed(1);
const line = (p: number[][]) => `M${p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}`;
/** Small repeatable random numbers. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Theis well function, exponential integral E1(u). */
export function W(u: number): number {
  if (u < 1) {
    let sum = -0.5772156649 - Math.log(u), term = 1;
    for (let k = 1; k < 30; k++) { term *= -u / k; sum -= term / k; }
    return sum;
  }
  let b = u + 1, c = 1e30, d = 1 / b, h = d;
  for (let i = 1; i < 60; i++) { const a = -i * i; b += 2; d = 1 / (a * d + b); c = b + a / c; h *= c * d; }
  return h * Math.exp(-u);
}

export const WIDTH = 1600, HEIGHT = 1000;

/** Drawdown against the logarithm of time, at distances that double. */
export function theis() {
  const curves: string[] = [], x0 = 60, x1 = WIDTH + 40, y0 = 60, scale = 92;
  for (let i = 0; i < 11; i++) {
    const r2 = 4 ** (i * 0.62), p: number[][] = [];
    for (let x = x0; x <= x1; x += 10) { const t = 10 ** (-1.2 + ((x - x0) / (x1 - x0)) * 6.4); p.push([x, y0 + scale * W(r2 / (4 * t))]); }
    curves.push(line(p.filter(([, y]) => y < HEIGHT + 60)));
  }
  let grid = "";
  for (let d = 0; d < 6.4; d++) for (const m of [1, 2, 3, 5]) { const x = x0 + ((d + Math.log10(m)) / 6.4) * (x1 - x0); if (x < WIDTH) grid += `M${f1(x)} 0V${HEIGHT}`; }
  for (let y = y0; y < HEIGHT; y += scale) grid += `M0 ${f1(y)}H${WIDTH}`;
  return { curves, grid };
}

type P = [number, number];
/** Delaunay triangles by Bowyer and Watson. */
function triangulate(points: P[]): [number, number, number][] {
  const n = points.length, all: P[] = [...points, [-9000, -9000], [11000, -9000], [800, 14000]];
  const circle = (a: number, b: number, c: number) => {
    const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const x = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
    const y = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
    return { t: [a, b, c] as [number, number, number], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let tris = [circle(n, n + 1, n + 2)];
  for (let i = 0; i < n; i++) {
    const [x, y] = all[i], edges = new Map<string, P>(), keep: typeof tris = [];
    for (const t of tris) {
      if ((x - t.x) ** 2 + (y - t.y) ** 2 >= t.r) { keep.push(t); continue; }
      for (const [a, b] of [[t.t[0], t.t[1]], [t.t[1], t.t[2]], [t.t[2], t.t[0]]]) { const k = a < b ? `${a},${b}` : `${b},${a}`; if (edges.has(k)) edges.delete(k); else edges.set(k, [a, b]); }
    }
    tris = [...keep, ...[...edges.values()].map(([a, b]) => circle(a, b, i))];
  }
  return tris.map((t) => t.t).filter((t) => t.every((v) => v < n));
}

/** A triangular mesh that is refined around two wells, and the lines of equal drawdown of both. */
export function mesh() {
  const rnd = random(11), wells: P[] = [[1130, 360], [520, 760]], points: P[] = [...wells];
  for (const [i, [x, y]] of wells.entries()) for (let k = 1, r = 13; k <= 9; k++, r *= 1.42) {
    const m = 9 + k, turn = k * 0.37 + i;
    for (let j = 0; j < m; j++) { const a = (j / m) * Math.PI * 2 + turn; points.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  }
  for (let y = -80; y <= HEIGHT + 80; y += 82) for (let x = -80 + ((y / 82) & 1) * 45; x <= WIDTH + 90; x += 92) {
    const p: P = [x + (rnd() - 0.5) * 36, y + (rnd() - 0.5) * 34];
    if (wells.every(([a, b]) => Math.hypot(p[0] - a, p[1] - b) > 300) && points.every(([a, b]) => Math.hypot(p[0] - a, p[1] - b) > 34)) points.push(p);
  }
  const seen = new Set<string>();
  let edges = "";
  for (const t of triangulate(points)) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
    const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (seen.has(k)) continue;
    seen.add(k);
    edges += `M${f1(points[a][0])} ${f1(points[a][1])}L${f1(points[b][0])} ${f1(points[b][1])}`;
  }
  const field = (x: number, y: number) => wells.reduce((s, [a, b], i) => s + (i ? 0.72 : 1) * W(Math.max(((x - a) ** 2 + (y - b) ** 2) / 900000, 1e-6)), 0);
  const contours = [0.7, 1.05, 1.5, 2.1, 2.9, 3.9, 5.1].map((level) => {
    const g = 20; let d = "";
    for (let y = -g; y < HEIGHT + g; y += g) for (let x = -g; x < WIDTH + g; x += g) {
      const v = [field(x, y), field(x + g, y), field(x + g, y + g), field(x, y + g)], c = [[x, y], [x + g, y], [x + g, y + g], [x, y + g]], cut: number[][] = [];
      for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a > level === b > level) continue; const k = (level - a) / (b - a), q = c[(e + 1) % 4]; cut.push([c[e][0] + (q[0] - c[e][0]) * k, c[e][1] + (q[1] - c[e][1]) * k]); }
      for (let i = 0; i + 1 < cut.length; i += 2) d += `M${f1(cut[i][0])} ${f1(cut[i][1])}L${f1(cut[i + 1][0])} ${f1(cut[i + 1][1])}`;
    }
    return d;
  });
  return { edges, contours, wells };
}

/** Rings with graduation marks, and a reliability diagram on its diagonal. */
export function rings() {
  const cx = 1120, cy = 440, circles = [90, 150, 210, 290, 370, 470, 590, 730];
  let ticks = "";
  circles.forEach((r, i) => {
    if (i % 2) return;
    const n = 36 + i * 18;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, l = k % 6 ? 7 : 18; ticks += `M${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}L${f1(cx + Math.cos(a) * (r + l))} ${f1(cy + Math.sin(a) * (r + l))}`; }
  });
  // A model that is too sure of itself: what comes true stays below what it claims.
  const x0 = 90, y0 = 910, s = 560, bins = Array.from({ length: 10 }, (_, i) => { const c = (i + 0.5) / 10; return { c, hit: c - 0.52 * c ** 2 * (1 - 0.35 * c) }; });
  const bars = bins.map(({ c, hit }) => `M${f1(x0 + (c - 0.04) * s)} ${y0}V${f1(y0 - hit * s)}H${f1(x0 + (c + 0.04) * s)}V${y0}Z`).join("");
  const gap = bins.map(({ c, hit }) => `M${f1(x0 + c * s)} ${f1(y0 - hit * s)}V${f1(y0 - c * s)}`).join("");
  return { cx, cy, circles, ticks, bars, gap, diagonal: `M${x0} ${y0}L${x0 + s} ${y0 - s}`, frame: `M${x0} ${y0 - s}V${y0}H${x0 + s}` };
}

/** Variogram: half squared differences of a computed random field, and the spherical model it follows. */
export function variogram() {
  const rnd = random(5), n = 72, range = 11, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  // Average of white noise over a disc: its variogram rises to a sill and stays there.
  const m = n + range, noise = Array.from({ length: m * m }, gauss), disc: number[][] = [];
  for (let y = 0; y < range; y++) for (let x = 0; x < range; x++) if (Math.hypot(x - 5, y - 5) <= 5.2) disc.push([x, y]);
  const z = (x: number, y: number) => disc.reduce((s, [a, b]) => s + noise[(y + b) * m + x + a], 0) / Math.sqrt(disc.length);
  const field = Array.from({ length: n * n }, (_, i) => z(i % n, Math.floor(i / n)));
  const x0 = 120, y0 = 880, sx = 62, sy = 560;
  const points = Array.from({ length: 22 }, (_, i) => i + 1).map((h) => {
    let s = 0, k = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x + h < n; x++) { s += (field[y * n + x] - field[y * n + x + h]) ** 2 + (field[x * n + y] - field[(x + h) * n + y]) ** 2; k += 2; }
    return [x0 + h * sx, y0 - (s / (2 * k)) * sy];
  });
  const model = (h: number) => (h >= range ? 1 : 1.5 * (h / range) - 0.5 * (h / range) ** 3);
  const curve = line(Array.from({ length: 100 }, (_, i) => { const h = i * 0.24; return [x0 + h * sx, y0 - model(h) * sy]; }));
  // Other realisations of the same model, as a fan of thin lines
  const fan = Array.from({ length: 16 }, () => { const a = range * (0.72 + rnd() * 0.62), c = 0.72 + rnd() * 0.6; return line(Array.from({ length: 50 }, (_, i) => { const h = i * 0.49, v = h >= a ? 1 : 1.5 * (h / a) - 0.5 * (h / a) ** 3; return [x0 + h * sx, y0 - v * c * sy]; })); });
  const cloud = Array.from({ length: 240 }, () => { const h = rnd() * 23, g = model(h) * gauss() ** 2; return [x0 + h * sx, y0 - g * sy]; }).filter(([, y]) => y > 20);
  return { points, curve, fan, cloud, frame: `M${x0} 40V${y0}H${WIDTH - 20}`, range: `M${x0 + range * sx} ${y0}V${y0 - sy}`, sill: `M${x0} ${y0 - sy}H${WIDTH - 20}` };
}
