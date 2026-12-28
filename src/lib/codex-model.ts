// Shapes the values of the game for the codex page. Every number comes from aquiferCodex.generated.json.
import codex from "../data/aquiferCodex.generated.json";
import { codexNotes, codexUltimates, type CodexNote } from "../data/aquiferCodexNotes";

export type FactionId = "analyticals" | "numerics" | "agents" | "stochastics";
export type Point = [number, number];
export interface Drawing { size: number[]; scale: number; views: Record<"side" | "front" | "plan", number[]>; corners?: Point[]; ring?: Point[]; out?: Point }
export interface VoicedLine { text: string; voice?: string }
export interface Speech { who: keyof typeof codex.cast; text: string; named?: boolean }
export interface Bar { label: string; value: string; share: number; median: number }
export interface Research { cite: string; doi: string; plain: string }
export interface Fact { label: string; value: string }
export interface Dossier {
  id: string;
  faction: FactionId;
  kind: "unit" | "building" | "ultimate";
  name: string;
  tags: string[];
  text: string;
  /** Has a sculpted bust. */
  bust: boolean;
  bars: Bar[];
  facts: Fact[];
  lines: VoicedLine[];
  /** The game gives one set of lines to every tactical machine of a school, and they name only one of them. */
  sharedLines?: boolean;
  note: CodexNote;
  /** What an ultimate does, in the order of time. */
  phases?: Fact[];
  drawing?: Drawing;
  /** Footprint in tiles. */
  tiles?: [number, number];
  /** Collision radius in tiles. */
  radius?: number;
  /** The aimed ability of a unit, in the words of the game. */
  skill?: { name: string; text: string };
  /** The paper that the game names as the model of a unit. */
  research?: Research;
}

type Unit = (typeof codex.units)[number] & {
  siege?: { transformTime: number; weapon: { damage: number; range: number; cooldown: number; heat: number } };
  implicit?: { speedFactor: number; damageFactor: number };
  wall?: { tiles: number; duration: number; cooldown: number; hp: number; castRange: number };
  skill?: { kind: "karst" | "graph" | "tide" | "braid"; name: string; text: string; cooldown: number; range: number; radius: number; damage: number };
  research?: Research;
  weapon: { chain?: { reach: number; shares: number[] } };
  detect?: number; calibration?: number; kriging?: number; siphon?: number; batch?: number; splashTaken?: number;
};
type Building = (typeof codex.buildings)[number] & { shield?: number; field?: number; calibration?: number };

const units = codex.units as unknown as Unit[];
const buildings = codex.buildings as unknown as Building[];
const drawings = codex.drawings as unknown as Record<string, Drawing>;
export const BUSTS = new Set(["probe", "theis", "mirror", "axiom", "rover", "upwind", "mesh", "command", "crawler", "blackbox", "pinn", "datalake", "seed", "swarm", "lurker", "prior", "tide", "karst", "graph", "braid"]);

const pct = (n: number) => `${Math.round(n * 100)}%`;
const num = (n: number, digits = 1) => String(Number(n.toFixed(digits)));
const median = (list: number[]) => { const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** Bars run from zero to the largest value of all units, or of all twenty buildings. */
function scaled<T>(all: T[], value: (x: T) => number) {
  const list = all.map(value), top = Math.max(...list), mid = median(list) / top;
  return (x: T, label: string, text: string): Bar => ({ label, value: text, share: value(x) / top, median: mid });
}

// The siege tank is counted as it fights: set up.
const arms = (u: Unit) => u.siege?.weapon ?? u.weapon;
const dps = (u: Unit) => arms(u).damage / arms(u).cooldown;
const unitScale = {
  hull: scaled(units, (u) => u.hp + (u.shield ?? 0)), dps: scaled(units, dps), range: scaled(units, (u) => arms(u).range),
  speed: scaled(units, (u) => u.speed), sight: scaled(units, (u) => u.sight), cost: scaled(units, (u) => u.data + (u.compute ?? 0)),
};
const buildingScale = {
  hull: scaled(buildings, (b) => b.hp + (b.shield ?? 0)), cost: scaled(buildings, (b) => b.data + (b.compute ?? 0)),
  time: scaled(buildings, (b) => b.buildTime), sight: scaled(buildings, (b) => b.sight),
};
const hull = (x: { hp: number; shield?: number }) => (x.shield ? `${x.hp}＋${x.shield} 護盾` : `${x.hp}`);
const cost = (x: { data: number; compute?: number }) => (x.compute ? `${x.data} 數據＋${x.compute} 算力` : `${x.data} 數據`);

const ROLE: Record<string, string> = { worker: "工兵", line: "主力", tactical: "戰術", siege: "攻城", hall: "主堡", supply: "頻寬供應", extractor: "算力採集", barracks: "兵營", ultimate: "終極建築" };
const ARMOR: Record<string, string> = { light: "輕甲", heavy: "重甲" };
const DELIVERY: Record<string, string> = { tool: "近身", beam: "光束", bullet: "槍彈", shell: "砲彈", spike: "地刺", arc: "電弧" };
const nameOf = (id: string) => [...units, ...buildings].find((x) => x.id === id)!.name;

function linesOf(faction: FactionId, rank: "worker" | "line" | "tactical" | "command"): VoicedLine[] {
  const parts = codex.lines[faction][rank] as Record<string, VoicedLine[]>;
  // One line of three moods, those with a recording first.
  return ["ready", "attack", "annoyed"].map((part) => parts[part].find((l) => l.voice) ?? parts[part][0]);
}

/** What the rules of the game say about an aimed ability. */
function skillFacts(s: NonNullable<Unit["skill"]>): Fact[] {
  const { AIRBORNE, KARST, GRAPH, TIDE, BRAID } = codex.rules;
  return [
    { label: "技能冷卻", value: `${s.cooldown} 秒` }, { label: "施放距離", value: `${s.range} 格` }, { label: "技能傷害", value: String(s.damage) },
    ...{
      tide: [{ label: "作用半徑", value: `${s.radius} 格` }, { label: "每多一名敵軍", value: `+${TIDE.perHead}，最多計 ${TIDE.most} 名` }, { label: "推開後吸回", value: `${TIDE.lag} 秒` }],
      karst: [{ label: "作用半徑", value: `${s.radius} 格` }, { label: "升空時間", value: `${AIRBORNE.time} 秒` }, { label: "升空時受傷", value: `×${AIRBORNE.bonus}` }, { label: "湧出前隆起", value: `${KARST.swell} 秒` }],
      graph: [{ label: "波及半徑", value: `${s.radius} 格` }, { label: "標記時間", value: `${GRAPH.lasts} 秒` }, { label: "波及敵軍", value: `最多 ${GRAPH.links} 名` }, { label: "標記延續", value: `${GRAPH.heirs} 名，最多 ${GRAPH.depth} 次` }],
      braid: [{ label: "路徑預告", value: `${BRAID.warn} 秒` }, { label: "路徑末端追加", value: num(s.damage * BRAID.share) }, { label: "再分一次機率", value: pct(BRAID.rare) }],
    }[s.kind],
  ];
}
function unitFacts(u: Unit): Fact[] {
  const f: Fact[] = [];
  const add = (label: string, value: string) => f.push({ label, value });
  add("單次傷害", u.siege ? `${u.weapon.damage}，架設後 ${u.siege.weapon.damage}` : num(u.weapon.damage));
  add("攻擊間隔", u.siege ? `${u.weapon.cooldown} 秒，架設後 ${u.siege.weapon.cooldown} 秒` : `${u.weapon.cooldown} 秒`);
  if (u.siege) { add("架設時間", `${u.siege.transformTime} 秒`); add("架設後每發熱度", `${u.siege.weapon.heat} CFL`); }
  if (u.wall) { add("力場牆", `${u.wall.tiles} 格，耐久 ${u.wall.hp}`); add("持續／冷卻", `${u.wall.duration} 秒／${u.wall.cooldown} 秒`); add("反射傷害", pct(codex.rules.REFLECT)); }
  if (u.weapon.chain) { add("電弧各段傷害", u.weapon.chain.shares.map((s) => num(s * u.weapon.damage)).join("／")); add("電弧跳躍距離", `${u.weapon.chain.reach} 格`); }
  if (u.skill) f.push(...skillFacts(u.skill));
  if (u.implicit) add("穩定模式", `移速 ×${u.implicit.speedFactor}，受傷 ×${u.implicit.damageFactor}`);
  if (u.calibration) add("校正環半徑", `${u.calibration} 格`);
  if (u.siphon) add("竊取算力距離", `${u.siphon} 格`);
  if (u.batch) add("每次孵化", `${u.batch} 隻`);
  if (u.splashTaken) add("受濺射傷害", `×${u.splashTaken}`);
  if (u.kriging) add("視野外熱區", `${u.kriging} 格`);
  if (u.detect) add("偵測潛地", `${u.detect} 格`);
  add("生產時間", `${num(u.buildTime)} 秒`);
  return f;
}
function buildingFacts(b: Building): Fact[] {
  const f: Fact[] = [{ label: "占地", value: `${b.w} × ${b.h} 格` }];
  if (b.bandwidth) f.push({ label: "供給頻寬", value: String(b.bandwidth) });
  if (b.field) f.push({ label: b.faction === "analyticals" ? "建造力場半徑" : "空間相關場半徑", value: `${b.field} 格` });
  if (b.calibration) f.push({ label: "校正場半徑", value: `${b.calibration} 格` });
  if (b.produces.length) f.push({ label: "生產", value: b.produces.map(nameOf).join("、") });
  if (b.requires.length) f.push({ label: "前置建築", value: b.requires.map(nameOf).join("、") });
  if (b.role === "ultimate") f.push({ label: "解鎖王牌", value: codex.ultimates[b.faction as FactionId].name });
  return f;
}

const unitDossier = (u: Unit): Dossier => ({
  id: u.id, faction: u.faction as FactionId, kind: "unit", name: u.name, text: u.blurb, bust: true,
  tags: [ROLE[u.role], ARMOR[u.armor], DELIVERY[u.weapon.delivery]],
  bars: [
    unitScale.hull(u, "結構", hull(u)),
    unitScale.dps(u, u.siege ? "每秒傷害（架設）" : "每秒傷害", num(dps(u))),
    unitScale.range(u, u.siege ? "射程（架設）" : "射程", `${num(arms(u).range)} 格`),
    unitScale.speed(u, "移速", num(u.speed)),
    unitScale.sight(u, "視野", `${u.sight} 格`),
    unitScale.cost(u, "造價", cost(u)),
  ],
  facts: unitFacts(u),
  lines: linesOf(u.faction as FactionId, u.role === "siege" ? "tactical" : (u.role as "worker" | "line" | "tactical")), sharedLines: u.role === "tactical" || u.role === "siege",
  note: codexNotes[u.id], drawing: drawings[u.id], radius: u.radius / codex.tile,
  ...(u.skill ? { skill: { name: u.skill.name, text: u.skill.text } } : {}), ...(u.research ? { research: u.research } : {}),
});
const buildingDossier = (b: Building): Dossier => ({
  id: b.id, faction: b.faction as FactionId, kind: "building", name: b.name, text: b.blurb, bust: BUSTS.has(b.id),
  tags: [ROLE[b.role], `${b.w} × ${b.h} 格`],
  bars: [
    buildingScale.hull(b, "結構", hull(b)),
    buildingScale.time(b, "建造時間", `${b.buildTime} 秒`),
    buildingScale.sight(b, "視野", `${b.sight} 格`),
    buildingScale.cost(b, "造價", cost(b)),
  ],
  facts: buildingFacts(b),
  lines: b.role === "hall" ? linesOf(b.faction as FactionId, "command") : [],
  note: codexNotes[b.id], drawing: drawings[b.id], tiles: [b.w, b.h],
});
/** Cast, effect and aftermath, from the rules of the game. */
function phasesOf(faction: FactionId): Fact[] {
  const u = codex.ultimates[faction], { DARCY, THM, SQUAD, ENKF } = codex.rules;
  const cast = u.charge ? `耗用 ${u.charge} 點蒸餾充能` : `耗用 ${u.compute} 算力`;
  return {
    analyticals: [
      { label: "施放", value: `${cast}，展開半徑 ${u.radius} 格的共鳴場。` },
      { label: `${DARCY.duration} 秒內`, value: `場中我軍受到的傷害有 ${pct(DARCY.stored)} 延後結算，斷層上只有 ${pct(DARCY.storedOnFault)}。` },
      { label: "結束", value: `累積傷害的 ${pct(DARCY.released)} 化為波前反震敵軍，上限 ${DARCY.waveCap} 點；我軍再承受其中的 ${pct(DARCY.settled)}。` },
    ],
    numerics: [
      { label: "施放", value: `${cast}，選定半徑 ${u.radius} 格的目標區。` },
      { label: `${THM.duration} 秒內`, value: `全軍不積 CFL 熱度，攻城車射速提高 ${pct(THM.rate - 1)}；目標區敵方建築每秒損失 ${THM.damage} 點結構，敵軍減速 ${pct(1 - THM.speedFactor)}。` },
      { label: "結束", value: `受過加速的攻城車停火 ${THM.recompile} 秒，重新編譯。` },
    ],
    agents: [
      { label: "施放", value: `${cast}，${SQUAD.telegraph} 秒後空投抵達。` },
      { label: `${SQUAD.lifetime} 秒內`, value: `${SQUAD.boxes} 台蒸餾體與 1 台校正核心作戰，免疫幻覺，蒸餾回饋加倍。` },
      { label: "結束", value: "空投部隊全數解散，不會留在場上。" },
    ],
    stochastics: [
      { label: "施放", value: `${cast}，影響全場。` },
      { label: `${ENKF.duration} 秒內`, value: `全軍傷害固定為 ${ENKF.damage} 倍、移速提高 ${pct(ENKF.speed - 1)}，受到的濺射傷害也增加 ${pct(ENKF.splash - 1)}。` },
      { label: "結束", value: `湧群減速 ${ENKF.reset} 秒。` },
    ],
  }[faction];
}
function ultimateDossier(faction: FactionId): Dossier {
  const u = codex.ultimates[faction];
  return {
    id: `ultimate-${faction}`, faction, kind: "ultimate", name: u.name, text: u.text, bust: false, tags: ["王牌", nameOf(u.building)], bars: [],
    facts: [
      { label: "冷卻", value: `${u.cooldown} 秒` },
      u.charge ? { label: "所需充能", value: `${u.charge} 點` } : { label: "施放費用", value: `${u.compute} 算力` },
      { label: "作用半徑", value: u.radius ? `${u.radius} 格` : "全場" },
      { label: "所需建築", value: nameOf(u.building) },
    ],
    lines: [codex.lines[faction].launch as VoicedLine], note: codexUltimates[faction], phases: phasesOf(faction),
  };
}

export interface Faction { id: FactionId; name: string; units: Dossier[]; buildings: Dossier[]; ultimate: Dossier; motto: VoicedLine; commander: string }
export const factions: Faction[] = codex.factions.map(({ id, name }) => {
  const f = id as FactionId;
  const halls = buildings.filter((b) => b.faction === f).map(buildingDossier);
  return { id: f, name, units: units.filter((u) => u.faction === f).map(unitDossier), buildings: halls, ultimate: ultimateDossier(f), motto: (codex.lines[f].command.annoyed as VoicedLine[])[0], commander: halls[0].id };
});
export const dossiers = factions.flatMap((f) => [...f.units, f.ultimate, ...f.buildings]);
export { codex };
