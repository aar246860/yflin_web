// Reads the public game AQUIFER WARS (read only) and writes what the codex page shows of it:
//   src/data/aquiferCodex.generated.json      names, values, lines and scenes, word for word
//   src/data/aquiferCodex.en.generated.json   the English that the game has for its names, descriptions and lines
//   public/media/aquifer-codex/map/*.svg      the three battlefields, drawn from the terrain of the game
//   public/media/aquifer-codex/voice/**       the recordings the game ships
//
//   node scripts/build_aquifer_codex.mjs <folder of the game> [folder with marks.json of the drawings]
//
// Nothing in the generated files is written by hand. What the page adds in its own words is in src/data/aquiferCodexNotes.ts,
// and in English, with the translated campaign, in src/data/aquiferCodexNotes.en.ts.
import { build } from "esbuild";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const game = process.argv[2];
if (!game || !existsSync(join(game, "src/data/index.ts"))) {
  console.error("Usage: node scripts/build_aquifer_codex.mjs <folder of the game> [folder with marks.json]");
  process.exit(1);
}
const media = join(root, "public/media/aquifer-codex");
const load = async (path) => {
  const { outputFiles } = await build({ entryPoints: [join(game, path)], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
};

const data = await load("src/data/index.ts");
const { SCRIPTS, LAUNCH, paged } = await load("src/comms/lines.ts");
const { DATA } = await load("src/i18n/en.data.ts");
const { LINES } = await load("src/i18n/en.lines.ts");
const { EN } = await load("src/i18n/en.ts");
const { CAST, NAMED } = await load("src/campaign/cast.ts");
const { createLayout } = await load("src/map/mapData.ts");
const { MAP_W, MAP_H, Terrain } = await load("src/engine/constants.ts");

// ---- units, buildings, ultimates ----------------------------------------------------------------
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));
const units = Object.values(data.UNITS).map((u) => ({
  ...pick(u, ["id", "faction", "name", "role", "armor", "hp", "shield", "speed", "sight", "data", "compute", "buildTime", "bandwidth", "blurb", "detect", "siege", "implicit", "calibration", "kriging", "siphon", "batch", "splashTaken", "wall", "skill", "research"]),
  weapon: pick(u.weapon, ["damage", "type", "range", "cooldown", "delivery", "chain", "shieldBonus"]),
  radius: u.radius,
}));
const buildings = Object.values(data.BUILDINGS).map((b) => ({
  ...pick(b, ["id", "faction", "name", "role", "w", "h", "hp", "shield", "sight", "data", "compute", "buildTime", "bandwidth", "blurb", "field", "calibration"]),
  produces: b.produces, requires: b.requires,
}));
const ultimates = Object.fromEntries(Object.entries(data.ULTIMATES).map(([f, u]) => [f, pick(u, ["name", "short", "building", "cooldown", "compute", "charge", "radius", "text"])]));
const rules = pick(data, ["SHIELD", "CFL", "OOD", "DISTILL", "VARIANCE", "NOISE", "CORRELATION", "ENKF", "DARCY", "THM", "SQUAD", "CHARGE", "AQUIFER", "SUBSIDENCE", "REFLECT", "AIRBORNE", "KARST", "GRAPH", "TIDE", "BRAID"]);

/** The English of the game for one of its texts. One that it leaves in Chinese stops the generator. */
const english = (text) => {
  const found = DATA[text] ?? LINES[text] ?? EN[text] ?? (/\p{Script=Han}/u.test(text) ? undefined : text);
  if (found === undefined) throw new Error(`The game has no English for "${text}"`);
  return found;
};
const inEnglish = (o, keys) => Object.fromEntries(keys.filter((k) => o[k]).map((k) => [k, english(o[k])]));
/** What is said comes in pages, and so does its English. */
const spoken = (text) => paged(text).pages.map(english).join(" ");
const en = {
  units: Object.fromEntries(units.map((u) => [u.id, { ...inEnglish(u, ["name", "blurb"]), ...(u.skill ? { skill: inEnglish(u.skill, ["name", "text"]) } : {}), ...(u.research ? { research: inEnglish(u.research, ["plain"]) } : {}) }])),
  buildings: Object.fromEntries(buildings.map((b) => [b.id, inEnglish(b, ["name", "blurb"])])),
  ultimates: Object.fromEntries(Object.entries(ultimates).map(([f, u]) => [f, inEnglish(u, ["name", "text"])])),
  lines: {},
};

// ---- lines and recordings -----------------------------------------------------------------------
const plain = (t) => t.replaceAll("|", "");
/** The moods that the page quotes. Every character in the generated file goes into the fonts, so the others stay out. */
const SHOWN = ["ready", "attack", "annoyed"];
const lines = {};
let recordings = 0;
for (const [faction, ranks] of Object.entries(SCRIPTS)) {
  const from = join(game, "assets/voice", faction), to = join(media, "voice", faction);
  const files = new Set(readdirSync(from).filter((f) => f.endsWith(".mp3")));
  mkdirSync(to, { recursive: true });
  for (const f of files) { copyFileSync(join(from, f), join(to, f)); recordings++; }
  const voice = (id) => (files.has(`${id}.mp3`) ? { voice: `${faction}/${id}.mp3` } : {});
  lines[faction] = { launch: { text: plain(LAUNCH[faction]), ...voice("launch") } };
  en.lines[faction] = { launch: spoken(LAUNCH[faction]) };
  for (const [rank, parts] of Object.entries(ranks)) {
    en.lines[faction][rank] = Object.fromEntries(SHOWN.map((part) => [part, parts[part].map(spoken)]));
    lines[faction][rank] = Object.fromEntries(Object.entries(parts).filter(([part]) => SHOWN.includes(part)).map(([part, texts]) => [part, texts.map((t, i) => ({ text: plain(t), ...voice(`${rank}-${part}-${i + 1}`) }))]));
  }
}

// ---- campaign -----------------------------------------------------------------------------------
// Which frames and scenes the page quotes. Everything else about them comes from the scripts.
// brief: [frame, first line, number of lines]; sealed: the name of a scene, or [group, index, first line, number of lines].
const PICKS = {
  ideal: { file: "ideal", brief: [1, 0, 5], marks: [0], sealed: ["pressure", ["turn", 1, 6], ["signal", 1, 1], ["@CAMP", 0, 4]] },
  shield: { file: "shield", brief: [2, 0, 4], marks: [2, 3], sealed: [["capped", 0, 2], "sunk", "order", ["@EVENING", 0, 0, 3]] },
  unmapped: { file: "unmapped", brief: [0, 0, 4], marks: [1], sealed: ["stop", ["lag", 0, 2], ["back", 1, 2], "wake", ["@EVENING", 1, 0, 4]] },
  confidence: { file: "confidence", brief: [0, 0, 4], marks: [1, 2], sealed: ["first", "crash", "town", ["@EVENING", 3, 0, 5]] },
  axiom: { file: "axioms", brief: [0, 0, 4], marks: [1], sealed: ["turn", "hit", ["@EVENING", 0, 0, 4], ["@EVENING", 3, 0, 4]] },
  unsteady: { file: "unsteady", brief: [0, 2, 3], marks: [1, 4], sealed: ["handover", "last", "truce", "shutdown", ["@EVENING", 4, 0, 5], ["@SIGN"]] },
};
const speech = (l) => ({ who: l.who, text: l.text, ...(l.known ? { named: true } : {}) });
const { MISSIONS } = await load("src/campaign/missions/index.ts");
const chapters = [];
for (const { id, title, place } of MISSIONS) {
  const p = PICKS[id], script = await load(`src/campaign/missions/${p.file}.script.ts`);
  const frame = script.BRIEFING[p.brief[0]];
  const scenes = p.sealed.map((s) => {
    const [name, ...rest] = Array.isArray(s) ? s : [s];
    if (name === "@SIGN") return { place: script.SIGN.label, lines: script.SIGN.lines.map(speech) };
    if (name === "@CAMP") return { place: script.CAMP.place, lines: script.CAMP.lines.slice(rest[0], rest[0] + rest[1]).map(speech) };
    if (name === "@EVENING") {
      const f = script.EVENING[rest[0]];
      return { place: f.place, ...(f.note ? { note: f.note } : {}), ...(f.only ? { only: f.only.label } : {}), lines: f.lines.slice(rest[1], rest[1] + rest[2]).map(speech) };
    }
    const found = script.SCENES[name], all = Array.isArray(found) ? found : found.lines;
    return { ...(found.cue ? { cue: found.cue } : {}), lines: (rest.length ? all.slice(rest[0], rest[0] + rest[1]) : all).map(speech) };
  });
  for (const l of [...frame.lines, ...scenes.flatMap((s) => s.lines)]) if (/[{}]/.test(l.text)) throw new Error(`${id}: a line has a gap to fill in: ${l.text}`);
  const seen = new Set();
  chapters.push({
    id, title, place, map: { ideal: "standard", shield: "fault", unmapped: "river", confidence: "river", axiom: "standard", unsteady: "fault" }[id],
    brief: { place: frame.place, ...(frame.note ? { note: frame.note } : {}), lines: frame.lines.slice(p.brief[1], p.brief[1] + p.brief[2]).map(speech) },
    marks: p.marks.flatMap((i) => script.BRIEFING[i].marks ?? []).filter((m) => !seen.has(m.label) && seen.add(m.label)),
    ...(frame.record ? { record: frame.record } : {}),
    scenes,
    open: Object.values(script.DEBTS ?? {}).filter((d) => !/[{}]/.test(d)),
  });
}
const cast = Object.fromEntries(Object.entries(CAST).map(([k, c]) => [k, pick(c, ["name", "title", "callsign", "faction", "bust", "light"])]));
// The titles as the opening film of the game has them. Observer Lin Che appears in the campaign only: his name is in the notes.
en.cast = Object.fromEntries(Object.entries({ eos: "議長", zhou: "工頭", mist: "加密訊號", null: "首席架構師" }).map(([k, title]) => [k, inEnglish({ name: CAST[k].name, title }, ["name", "title"])]));

// ---- maps ---------------------------------------------------------------------------------------
const S = 20, W = MAP_W * S, H = MAP_H * S; // 20 units of the drawing are one tile
/** Smooth outlines of the tiles of one kind: the mask is blurred and cut at a level by marching squares. */
function outline(terrain, kinds, level, blur) {
  level += 1.7e-4; // never exactly the value of a grid point
  const at = (x, y) => (kinds.includes(terrain[Math.min(MAP_H - 1, Math.max(0, y)) * MAP_W + Math.min(MAP_W - 1, Math.max(0, x))]) ? 1 : 0);
  const n = 2, gw = MAP_W * n + 1, gh = MAP_H * n + 1, f = new Float64Array(gw * gh), r = Math.ceil(blur * 2.5);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    let s = 0, t = 0;
    for (let y = Math.floor(j / n) - r; y <= j / n + r; y++) for (let x = Math.floor(i / n) - r; x <= i / n + r; x++) {
      const w = Math.exp(-((x + 0.5 - i / n) ** 2 + (y + 0.5 - j / n) ** 2) / (2 * blur * blur));
      s += w * at(x, y); t += w;
    }
    f[j * gw + i] = s / t;
  }
  const segs = new Map(), key = (p) => `${p[0].toFixed(7)},${p[1].toFixed(7)}`;
  const V = (i, j) => (i < 0 || j < 0 || i >= gw || j >= gh ? 0 : f[j * gw + i]);
  const mix = (i0, j0, i1, j1) => { const a = V(i0, j0), b = V(i1, j1), k = (level - a) / (b - a); return [i0 + (i1 - i0) * k, j0 + (j1 - j0) * k]; };
  const add = (a, b) => segs.set(key(a), { a, b });
  for (let j = -1; j < gh; j++) for (let i = -1; i < gw; i++) {
    const c = (V(i, j) > level ? 8 : 0) | (V(i + 1, j) > level ? 4 : 0) | (V(i + 1, j + 1) > level ? 2 : 0) | (V(i, j + 1) > level ? 1 : 0);
    if (c === 0 || c === 15) continue;
    const T = () => mix(i, j, i + 1, j), R = () => mix(i + 1, j, i + 1, j + 1), B = () => mix(i, j + 1, i + 1, j + 1), L = () => mix(i, j, i, j + 1);
    // The higher side is always on the left of a segment, so that the pieces join up.
    ({ 1: () => add(B(), L()), 2: () => add(R(), B()), 3: () => add(R(), L()), 4: () => add(T(), R()), 5: () => { add(T(), L()); add(B(), R()); }, 6: () => add(T(), B()), 7: () => add(T(), L()), 8: () => add(L(), T()), 9: () => add(B(), T()), 10: () => { add(L(), B()); add(R(), T()); }, 11: () => add(R(), T()), 12: () => add(L(), R()), 13: () => add(B(), R()), 14: () => add(L(), B()) })[c]();
  }
  let d = "";
  while (segs.size) {
    const [k0, first] = segs.entries().next().value, ring = [];
    let s = first, k = k0;
    while (s) { segs.delete(k); ring.push(s.a); k = key(s.b); s = segs.get(k); }
    if (ring.length < 8) continue;
    const P = ring.map(([x, y]) => [Math.min(W + 8, Math.max(-8, (x / n) * S)), Math.min(H + 8, Math.max(-8, (y / n) * S))]);
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    const Q = P.filter((_, i) => i % 2 === 0);
    d += `M${z(m(Q.at(-1), Q[0]))}` + Q.map((p, i) => `Q${z(p)} ${z(m(p, Q[(i + 1) % Q.length]))}`).join("") + "Z";
  }
  return d;
}

const maps = {};
mkdirSync(join(media, "map"), { recursive: true });
for (const id of ["standard", "river", "fault"]) {
  const m = createLayout(id), { CLAY, FAULT, ROCK, WATER, BRIDGE } = Terrain;
  const has = (k) => m.terrain.includes(k);
  const wells = m.resources.filter((r) => r.res === "data"), nodes = m.resources.filter((r) => r.res === "compute");
  const c = (r) => [(r.tx + r.w / 2) * S, (r.ty + r.h / 2) * S];
  // The marks of the briefing are in whole tiles; one that means a well sits on its middle.
  for (const ch of chapters) if (ch.map === id) for (const k of ch.marks) for (const r of wells) { const x = r.tx + r.w / 2, y = r.ty + r.h / 2; if (Math.hypot(x - k.x, y - k.y) < 1.2) Object.assign(k, { x, y }); }
  // Its label stands on the side where it hides fewer wells. Sizes in tiles, as the map is shown on a desktop.
  for (const ch of chapters) if (ch.map === id) for (const k of ch.marks) {
    const far = 2.6 + [...k.label].length * 1.35, hidden = (side) => [...wells, ...nodes, ...ch.marks.filter((o) => o !== k).map((o) => ({ tx: o.x, ty: o.y, w: 0, h: 0 }))].filter((r) => { const x = (r.tx + r.w / 2 - k.x) * side, y = r.ty + r.h / 2 - k.y; return x > 0.8 && x < far && Math.abs(y) < 1.7; }).length + (k.x + side * far > MAP_W || k.x + side * far < 0 ? 9 : 0)
      // On a phone the labels are twice as wide.
      + 1.5 * ch.marks.filter((o) => o !== k && (o.x - k.x) * side > 0.8 && (o.x - k.x) * side < far * 2 && Math.abs(o.y - k.y) < 3).length;
    if (hidden(-1) < hidden(1)) k.left = true;
  }
  let g = "";
  for (let x = 0; x <= MAP_W; x += 8) g += `M${x * S} 0V${H}`;
  for (let y = 0; y <= MAP_H; y += 8) g += `M0 ${y * S}H${W}`;
  const rock = [0.3, 0.5, 0.72, 0.9].map((l, i) => `<path d="${outline(m.terrain, [ROCK], l, 1.05)}" fill="${["#122530", "#1a323e", "#24404d", "#2f505e"][i]}" stroke="#7fa3b1" stroke-opacity="${[0.5, 0.36, 0.3, 0.24][i]}" stroke-width="${i ? 1 : 1.6}"/>`).join("");
  const clay = outline(m.terrain, [CLAY], 0.5, 0.8), fault = has(FAULT) ? outline(m.terrain, [FAULT], 0.5, 0.7) : "";
  const water = has(WATER) ? [0.5, 0.74, 0.93].map((l, i) => `<path d="${outline(m.terrain, [WATER, BRIDGE], l, 1)}" fill="${["#0e4a5e", "#12607a", "#177793"][i]}" fill-opacity="${[0.75, 0.6, 0.55][i]}" stroke="#8fe3f2" stroke-opacity="${[0.75, 0.3, 0.2][i]}" stroke-width="${i ? 1 : 1.8}"/>`).join("") : "";
  const bridges = m.bridges.map(([x, y, w, h]) => `<rect x="${x * S - 4}" y="${y * S}" width="${w * S + 8}" height="${h * S}" fill="#1c2b31" stroke="#cfe3ea" stroke-opacity=".7" stroke-width="1.5"/><path d="${Array.from({ length: w }, (_, i) => `M${(x + i + 0.5) * S} ${y * S + 5}v${h * S - 10}`).join("")}" stroke="#cfe3ea" stroke-opacity=".28"/>`).join("");
  const spots = nodes.map((r) => { const [x, y] = c(r); return `<path d="M${x} ${y - 11}l11 11-11 11-11-11z" fill="#0a161d" stroke="#e8c98a" stroke-width="1.6"/><path d="M${x} ${y - 4}l4 4-4 4-4-4z" fill="#e8c98a"/>`; }).join("")
    + wells.map((r) => { const [x, y] = c(r); return `<circle cx="${x}" cy="${y}" r="${r.rich ? 9 : 7}" fill="#071219" stroke="#a9ecf5" stroke-width="${r.rich ? 2 : 1.4}"/><circle cx="${x}" cy="${y}" r="${r.rich ? 4 : 2.4}" fill="#a9ecf5"/>`; }).join("");
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>`;
  // The fault has a sheet of its own: the published map of the story leaves it out.
  if (fault) writeFileSync(join(media, "map", `${id}-fault.svg`), `${open}<pattern id="f" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="#ff9f6b" stroke-opacity=".8" stroke-width="2.2"/></pattern></defs>`
    + `<path d="${fault}" fill="#ff7d3f" fill-opacity=".1"/><path d="${fault}" fill="url(#f)" stroke="#ffab7d" stroke-opacity=".85" stroke-width="1.6"/>${spots}</svg>`);
  const svg = open
    + `<radialGradient id="b" cx=".5" cy=".46" r=".75"><stop offset="0" stop-color="#0d2029"/><stop offset="1" stop-color="#050d13"/></radialGradient>`
    + `<pattern id="c" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M1 3h6M9 9h6" stroke="#c9b48a" stroke-opacity=".42" stroke-width="1.3"/></pattern></defs>`
    + `<rect width="${W}" height="${H}" fill="url(#b)"/><path d="${g}" stroke="#9fc4d1" stroke-opacity=".09" fill="none"/>`
    + `<path d="${clay}" fill="#c9b48a" fill-opacity=".06"/><path d="${clay}" fill="url(#c)" stroke="#c9b48a" stroke-opacity=".34" stroke-dasharray="2 5"/>`
    + water + rock + bridges + spots
    + "</svg>";
  writeFileSync(join(media, "map", `${id}.svg`), svg);
  maps[id] = { w: MAP_W, h: MAP_H, wells: wells.length, nodes: nodes.length, clay: has(CLAY), fault: has(FAULT), water: has(WATER), rock: has(ROCK), bridges: m.bridges };
}

// ---- drawings -----------------------------------------------------------------------------------
const marksFile = process.argv[3] ? join(process.argv[3], "marks.json") : null;
const out = join(root, "src/data/aquiferCodex.generated.json");
const drawings = marksFile ? JSON.parse(readFileSync(marksFile, "utf8")) : JSON.parse(readFileSync(out, "utf8")).drawings;

const order = ["analyticals", "numerics", "agents", "stochastics"];
writeFileSync(out, `${JSON.stringify({ tile: 32, factions: order.map((id) => ({ id, name: data.FACTION_NAME[id] })), units, buildings, ultimates, rules, lines, cast, named: pick(NAMED, ["name", "title"]), chapters, maps, drawings }, null, 1)}\n`);
writeFileSync(join(root, "src/data/aquiferCodex.en.generated.json"), `${JSON.stringify(en, null, 1)}\n`);
console.log(`${units.length} units, ${buildings.length} buildings, ${chapters.length} chapters, ${recordings} recordings, 3 maps`);
