// Shapes the values of the game for the codex page, in Chinese or in English. Every number comes from aquiferCodex.generated.json.
import source from "../data/aquiferCodex.generated.json";
import english from "../data/aquiferCodex.en.generated.json";
import * as zh from "../data/aquiferCodexNotes";
import * as en from "../data/aquiferCodexNotes.en";
import type { ChapterNote, CodexNote, Lang, SchoolNote } from "../data/aquiferCodexNotes";

export type { Lang };
/** The text in the language of the page. */
export const speaker = (lang: Lang) => (chinese: string, inEnglish: string) => (lang === "en" ? inEnglish : chinese);

export type FactionId = "analyticals" | "numerics" | "agents" | "stochastics";
export type Point = [number, number];
export interface Drawing { size: number[]; scale: number; views: Record<"side" | "front" | "plan", number[]>; corners?: Point[]; ring?: Point[]; out?: Point }
export interface VoicedLine { text: string; voice?: string }
export interface Speech { who: keyof typeof source.cast; text: string; named?: boolean }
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

type Unit = (typeof source.units)[number] & {
  siege?: { transformTime: number; weapon: { damage: number; range: number; cooldown: number; heat: number } };
  implicit?: { speedFactor: number; damageFactor: number };
  wall?: { tiles: number; duration: number; cooldown: number; hp: number; castRange: number };
  skill?: { kind: "karst" | "graph" | "tide" | "braid"; name: string; text: string; cooldown: number; range: number; radius: number; damage: number };
  research?: Research;
  weapon: { chain?: { reach: number; shares: number[] } };
  detect?: number; calibration?: number; kriging?: number; siphon?: number; batch?: number; splashTaken?: number;
};
type Building = (typeof source.buildings)[number] & { shield?: number; field?: number; calibration?: number };

const drawings = source.drawings as unknown as Record<string, Drawing>;
export const BUSTS = new Set(["probe", "theis", "mirror", "axiom", "rover", "upwind", "mesh", "command", "crawler", "blackbox", "pinn", "datalake", "seed", "swarm", "lurker", "prior", "tide", "karst", "graph", "braid"]);

type Codex = typeof source;
type Words = Record<string, { name: string; blurb: string; skill?: object; research?: object }>;
/** The campaign in English. A sentence that has none stops the build. */
const story = <T,>(x: T): T => {
  if (typeof x === "string") { if (!/[\p{Script=Han}\u3000]/u.test(x)) return x; const found = en.codexStory[x]; if (!found) throw new Error(`Codex: no English for "${x}"`); return found as T; }
  if (Array.isArray(x)) return x.map(story) as T;
  return x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, story(v)])) as T : x;
};
/** Keeps a number and its unit on one line. */
const tight = <T,>(x: T): T => (typeof x === "string" ? x.replace(/(\d) (s|tiles)\b/g, "$1\u00a0$2") as T : Array.isArray(x) ? x.map(tight) as T : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tight(v)])) as T : x);
/** The values and texts of the game. Its own English has the names, descriptions and lines; the campaign is translated in the notes. */
function codexIn(lang: Lang): Codex {
  if (lang === "zh") return source;
  const game = tight(english);
  const named = <T extends { id: string; skill?: object; research?: object }>(list: T[], words: Words) => list.map((x) => ({ ...x, ...words[x.id], ...(x.skill ? { skill: { ...x.skill, ...words[x.id].skill } } : {}), ...(x.research ? { research: { ...x.research, ...words[x.id].research } } : {}) }));
  // The English lines lie under the same keys as the Chinese ones, which know the recordings.
  const spoken = (from: unknown, words: unknown): unknown => (typeof words === "string" ? { ...(from as VoicedLine), text: words }
    : Array.isArray(words) ? words.map((w, i) => spoken((from as unknown[])[i], w))
    : Object.fromEntries(Object.entries(words as object).map(([k, w]) => [k, spoken((from as Record<string, unknown>)[k], w)])));
  const cast = { ...english.cast, lin: en.codexPeopleEn.lin };
  return {
    ...source,
    factions: source.factions.map((f) => ({ ...f, name: en.codexSchoolNamesEn[f.id as FactionId] })),
    units: named(source.units as never[], game.units) as unknown as Codex["units"],
    buildings: named(source.buildings, game.buildings) as unknown as Codex["buildings"],
    ultimates: Object.fromEntries(Object.entries(source.ultimates).map(([f, u]) => [f, { ...u, ...game.ultimates[f as FactionId] }])) as Codex["ultimates"],
    lines: spoken(source.lines, english.lines) as Codex["lines"],
    cast: Object.fromEntries(Object.entries(source.cast).map(([k, c]) => [k, { ...c, ...cast[k as keyof typeof cast] }])) as Codex["cast"],
    named: en.codexPeopleEn.named,
    chapters: source.chapters.map((c) => { const { title } = en.codexChaptersEn[c.id as keyof typeof en.codexChaptersEn]; return { ...story({ ...c, title: "", place: "" }), title, place: en.codexPlacesEn[c.place as keyof typeof en.codexPlacesEn] }; }) as Codex["chapters"],
  };
}
/** An entry in the language of the page. The papers are listed once, with the Chinese. */
function notesIn(lang: Lang) {
  const other = tight(en);
  const both = <K extends string>(own: Record<K, CodexNote>, theirs: Record<K, Omit<CodexNote, "papers">>) => (lang === "zh" ? own : Object.fromEntries((Object.keys(own) as K[]).map((k) => [k, { ...theirs[k], papers: own[k].papers }]))) as Record<string, CodexNote>;
  return {
    units: both(zh.codexNotes, other.codexNotesEn), ultimates: both(zh.codexUltimates, other.codexUltimatesEn),
    chapters: (lang === "zh" ? zh.codexChapters : Object.fromEntries(Object.entries(other.codexChaptersEn).map(([k, c]) => [k, { ...c, paper: zh.codexChapters[k as keyof typeof zh.codexChapters].paper }]))) as Record<string, ChapterNote>,
    schools: (lang === "zh" ? zh.codexSchools : en.codexSchoolsEn) as Record<FactionId, SchoolNote>,
    papers: (lang === "zh" ? zh.codexPapers : en.codexPapersEn) as Record<string, string>,
  };
}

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

export interface Faction { id: FactionId; name: string; units: Dossier[]; buildings: Dossier[]; ultimate: Dossier; motto: VoicedLine; commander: string }

function build(lang: Lang) {
  const t = speaker(lang), codex = codexIn(lang), notes = notesIn(lang), { units: codexNotes, ultimates: codexUltimates } = notes;
  const units = codex.units as unknown as Unit[], buildings = codex.buildings as unknown as Building[];
  const sec = (n: number | string) => t(`${n} 秒`, `${n}\u00a0s`), tiles = (n: number | string) => t(`${n} 格`, `${n}\u00a0tiles`), and = t("、", ", ");
  const unitScale = {
    hull: scaled(units, (u) => u.hp + (u.shield ?? 0)), dps: scaled(units, dps), range: scaled(units, (u) => arms(u).range),
    speed: scaled(units, (u) => u.speed), sight: scaled(units, (u) => u.sight), cost: scaled(units, (u) => u.data + (u.compute ?? 0)),
  };
  const buildingScale = {
    hull: scaled(buildings, (b) => b.hp + (b.shield ?? 0)), cost: scaled(buildings, (b) => b.data + (b.compute ?? 0)),
    time: scaled(buildings, (b) => b.buildTime), sight: scaled(buildings, (b) => b.sight),
  };
  const hull = (x: { hp: number; shield?: number }) => (x.shield ? t(`${x.hp}＋${x.shield} 護盾`, `${x.hp} + ${x.shield} shield`) : `${x.hp}`);
  const cost = (x: { data: number; compute?: number }) => (x.compute ? t(`${x.data} 數據＋${x.compute} 算力`, `${x.data} Data + ${x.compute} Compute`) : t(`${x.data} 數據`, `${x.data} Data`));

  const ROLE: Record<string, string> = { worker: t("工兵", "Worker"), line: t("主力", "Front line"), tactical: t("戰術", "Tactical"), siege: t("攻城", "Siege"), hall: t("主堡", "Headquarters"), supply: t("頻寬供應", "Bandwidth"), extractor: t("算力採集", "Compute"), barracks: t("兵營", "Barracks"), ultimate: t("終極建築", "Ultimate building") };
  const ARMOR: Record<string, string> = { light: t("輕甲", "Light armor"), heavy: t("重甲", "Heavy armor") };
  const DELIVERY: Record<string, string> = { tool: t("近身", "Melee"), beam: t("光束", "Beam"), bullet: t("槍彈", "Bullets"), shell: t("砲彈", "Shells"), spike: t("地刺", "Ground spikes"), arc: t("電弧", "Arc") };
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
      { label: t("技能冷卻", "Skill cooldown"), value: sec(s.cooldown) }, { label: t("施放距離", "Cast range"), value: tiles(s.range) }, { label: t("技能傷害", "Skill damage"), value: String(s.damage) },
      ...{
        tide: [{ label: t("作用半徑", "Radius"), value: tiles(s.radius) }, { label: t("每多一名敵軍", "Per extra enemy"), value: t(`+${TIDE.perHead}，最多計 ${TIDE.most} 名`, `+${TIDE.perHead}, up to ${TIDE.most}`) }, { label: t("推開後吸回", "Pull after push"), value: sec(TIDE.lag) }],
        karst: [{ label: t("作用半徑", "Radius"), value: tiles(s.radius) }, { label: t("升空時間", "Time in the air"), value: sec(AIRBORNE.time) }, { label: t("升空時受傷", "Damage in the air"), value: `×${AIRBORNE.bonus}` }, { label: t("湧出前隆起", "Swelling before burst"), value: sec(KARST.swell) }],
        graph: [{ label: t("波及半徑", "Discharge radius"), value: tiles(s.radius) }, { label: t("標記時間", "Mark lasts"), value: sec(GRAPH.lasts) }, { label: t("波及敵軍", "Enemies hit"), value: t(`最多 ${GRAPH.links} 名`, `up to ${GRAPH.links}`) }, { label: t("標記延續", "Mark passes on"), value: t(`${GRAPH.heirs} 名，最多 ${GRAPH.depth} 次`, `to ${GRAPH.heirs}, up to ${GRAPH.depth} times`) }],
        braid: [{ label: t("路徑預告", "Path warning"), value: sec(BRAID.warn) }, { label: t("路徑末端追加", "Extra at path ends"), value: num(s.damage * BRAID.share) }, { label: t("再分一次機率", "Chance of extra fork"), value: pct(BRAID.rare) }],
      }[s.kind],
    ];
  }
  function unitFacts(u: Unit): Fact[] {
    const f: Fact[] = [];
    const add = (label: string, value: string) => f.push({ label, value });
    add(t("單次傷害", "Damage per hit"), u.siege ? t(`${u.weapon.damage}，架設後 ${u.siege.weapon.damage}`, `${u.weapon.damage}; ${u.siege.weapon.damage} in siege mode`) : num(u.weapon.damage));
    add(t("攻擊間隔", "Attack interval"), u.siege ? t(`${u.weapon.cooldown} 秒，架設後 ${u.siege.weapon.cooldown} 秒`, `${u.weapon.cooldown} s; ${u.siege.weapon.cooldown} s in siege mode`) : sec(u.weapon.cooldown));
    if (u.siege) { add(t("架設時間", "Setup time"), sec(u.siege.transformTime)); add(t("架設後每發熱度", "Heat per siege shot"), `${u.siege.weapon.heat} CFL`); }
    if (u.wall) { add(t("力場牆", "Wall"), t(`${u.wall.tiles} 格，耐久 ${u.wall.hp}`, `${u.wall.tiles} tiles, durability ${u.wall.hp}`)); add(t("持續／冷卻", "Duration / cooldown"), t(`${u.wall.duration} 秒／${u.wall.cooldown} 秒`, `${u.wall.duration} s / ${u.wall.cooldown} s`)); add(t("反射傷害", "Reflected damage"), pct(codex.rules.REFLECT)); }
    if (u.weapon.chain) { add(t("電弧各段傷害", "Damage per arc"), u.weapon.chain.shares.map((s) => num(s * u.weapon.damage)).join(t("／", " / "))); add(t("電弧跳躍距離", "Arc reach"), tiles(u.weapon.chain.reach)); }
    if (u.skill) f.push(...skillFacts(u.skill));
    if (u.implicit) add(t("穩定模式", "Implicit mode"), t(`移速 ×${u.implicit.speedFactor}，受傷 ×${u.implicit.damageFactor}`, `speed ×${u.implicit.speedFactor}, damage taken ×${u.implicit.damageFactor}`));
    if (u.calibration) add(t("校正環半徑", "Calibration ring radius"), tiles(u.calibration));
    if (u.siphon) add(t("竊取算力距離", "Compute siphon range"), tiles(u.siphon));
    if (u.batch) add(t("每次孵化", "Hatched at a time"), t(`${u.batch} 隻`, String(u.batch)));
    if (u.splashTaken) add(t("受濺射傷害", "Splash damage taken"), `×${u.splashTaken}`);
    if (u.kriging) add(t("視野外熱區", "Hot spots beyond sight"), tiles(u.kriging));
    if (u.detect) add(t("偵測潛地", "Detects burrowed units"), tiles(u.detect));
    add(t("生產時間", "Training time"), sec(num(u.buildTime)));
    return f;
  }
  function buildingFacts(b: Building): Fact[] {
    const f: Fact[] = [{ label: t("占地", "Footprint"), value: tiles(`${b.w} × ${b.h}`) }];
    if (b.bandwidth) f.push({ label: t("供給頻寬", "Bandwidth"), value: String(b.bandwidth) });
    if (b.field) f.push({ label: b.faction === "analyticals" ? t("建造力場半徑", "Building field radius") : t("空間相關場半徑", "Correlation field radius"), value: tiles(b.field) });
    if (b.calibration) f.push({ label: t("校正場半徑", "Calibration zone radius"), value: tiles(b.calibration) });
    if (b.produces.length) f.push({ label: t("生產", "Trains"), value: b.produces.map(nameOf).join(and) });
    if (b.requires.length) f.push({ label: t("前置建築", "Requires"), value: b.requires.map(nameOf).join(and) });
    if (b.role === "ultimate") f.push({ label: t("解鎖王牌", "Unlocks"), value: codex.ultimates[b.faction as FactionId].name });
    return f;
  }

  const unitDossier = (u: Unit): Dossier => ({
    id: u.id, faction: u.faction as FactionId, kind: "unit", name: u.name, text: u.blurb, bust: true,
    tags: [ROLE[u.role], ARMOR[u.armor], DELIVERY[u.weapon.delivery]],
    bars: [
      unitScale.hull(u, t("結構", "Structure"), hull(u)),
      unitScale.dps(u, u.siege ? t("每秒傷害（架設）", "Damage per second (siege)") : t("每秒傷害", "Damage per second"), num(dps(u))),
      unitScale.range(u, u.siege ? t("射程（架設）", "Range (siege)") : t("射程", "Range"), tiles(num(arms(u).range))),
      unitScale.speed(u, t("移速", "Speed"), num(u.speed)),
      unitScale.sight(u, t("視野", "Sight"), tiles(u.sight)),
      unitScale.cost(u, t("造價", "Cost"), cost(u)),
    ],
    facts: unitFacts(u),
    lines: linesOf(u.faction as FactionId, u.role === "siege" ? "tactical" : (u.role as "worker" | "line" | "tactical")), sharedLines: u.role === "tactical" || u.role === "siege",
    note: codexNotes[u.id], drawing: drawings[u.id], radius: u.radius / codex.tile,
    ...(u.skill ? { skill: { name: u.skill.name, text: u.skill.text } } : {}), ...(u.research ? { research: u.research } : {}),
  });
  const buildingDossier = (b: Building): Dossier => ({
    id: b.id, faction: b.faction as FactionId, kind: "building", name: b.name, text: b.blurb, bust: BUSTS.has(b.id),
    tags: [ROLE[b.role], tiles(`${b.w} × ${b.h}`)],
    bars: [
      buildingScale.hull(b, t("結構", "Structure"), hull(b)),
      buildingScale.time(b, t("建造時間", "Build time"), sec(b.buildTime)),
      buildingScale.sight(b, t("視野", "Sight"), tiles(b.sight)),
      buildingScale.cost(b, t("造價", "Cost"), cost(b)),
    ],
    facts: buildingFacts(b),
    lines: b.role === "hall" ? linesOf(b.faction as FactionId, "command") : [],
    note: codexNotes[b.id], drawing: drawings[b.id], tiles: [b.w, b.h],
  });
  /** Cast, effect and aftermath, from the rules of the game. */
  function phasesOf(faction: FactionId): Fact[] {
    const u = codex.ultimates[faction], { DARCY, THM, SQUAD, ENKF } = codex.rules;
    const cast = u.charge ? t(`耗用 ${u.charge} 點蒸餾充能`, `Uses ${u.charge} points of distillation charge`) : t(`耗用 ${u.compute} 算力`, `Uses ${u.compute} Compute`);
    return {
      analyticals: [
        { label: t("施放", "Cast"), value: t(`${cast}，展開半徑 ${u.radius} 格的共鳴場。`, `${cast} and opens a resonance field ${u.radius} tiles in radius.`) },
        { label: t(`${DARCY.duration} 秒內`, `For ${DARCY.duration} s`), value: t(`場中我軍受到的傷害有 ${pct(DARCY.stored)} 延後結算（中心落在斷層上時為 ${pct(DARCY.storedOnFault)}）。`, `${pct(DARCY.stored)} of the damage to friendly units in the field settles later (${pct(DARCY.storedOnFault)} if the center is on a fault).`) },
        { label: t("結束", "Afterwards"), value: t(`累積傷害的 ${pct(DARCY.released)} 化為波前反震敵軍，上限 ${DARCY.waveCap} 點；我軍再承受其中的 ${pct(DARCY.settled)}。`, `${pct(DARCY.released)} of the stored damage strikes the enemy as a wave, up to ${DARCY.waveCap} points; friendly units take ${pct(DARCY.settled)}.`) },
      ],
      numerics: [
        { label: t("施放", "Cast"), value: t(`${cast}，選定半徑 ${u.radius} 格的目標區。`, `${cast} on a target area ${u.radius} tiles in radius.`) },
        { label: t(`${THM.duration} 秒內`, `For ${THM.duration} s`), value: t(`全軍不積 CFL 熱度，攻城車射速提高 ${pct(THM.rate - 1)}；目標區敵方建築每秒損失 ${THM.damage} 點結構，敵軍減速 ${pct(1 - THM.speedFactor)}。`, `No CFL heat, and rams fire ${pct(THM.rate - 1)} faster. In the target area, enemy buildings lose ${THM.damage} structure per second and enemies slow by ${pct(1 - THM.speedFactor)}.`) },
        { label: t("結束", "Afterwards"), value: t(`受過加速的攻城車停火 ${THM.recompile} 秒，重新編譯。`, `Rams that were sped up stop firing for ${THM.recompile} s and recompile.`) },
      ],
      agents: [
        { label: t("施放", "Cast"), value: t(`${cast}，${SQUAD.telegraph} 秒後空投抵達。`, `${cast}; the airdrop lands ${SQUAD.telegraph} s later.`) },
        { label: t(`${SQUAD.lifetime} 秒內`, `For ${SQUAD.lifetime} s`), value: t(`${SQUAD.boxes} 台蒸餾體與 1 台校正核心作戰，免疫幻覺，蒸餾回饋加倍。`, `${SQUAD.boxes} distilled agents and 1 calibration core fight. They never hallucinate and distill twice as much.`) },
        { label: t("結束", "Afterwards"), value: t("空投部隊全數解散，離開戰場。", "The whole squad disbands and leaves the battlefield.") },
      ],
      stochastics: [
        { label: t("施放", "Cast"), value: t(`${cast}，影響全場。`, `${cast} and acts on the whole battlefield.`) },
        { label: t(`${ENKF.duration} 秒內`, `For ${ENKF.duration} s`), value: t(`全軍傷害固定為 ${ENKF.damage} 倍、移速提高 ${pct(ENKF.speed - 1)}，受到的濺射傷害也增加 ${pct(ENKF.splash - 1)}。`, `Damage is fixed at ${ENKF.damage} times, speed rises by ${pct(ENKF.speed - 1)}, and splash damage taken by ${pct(ENKF.splash - 1)}.`) },
        { label: t("結束", "Afterwards"), value: t(`湧群減速 ${ENKF.reset} 秒。`, `Swarms slow down for ${ENKF.reset} s.`) },
      ],
    }[faction];
  }
  function ultimateDossier(faction: FactionId): Dossier {
    const u = codex.ultimates[faction];
    return {
      id: `ultimate-${faction}`, faction, kind: "ultimate", name: u.name, text: u.text, bust: false, tags: [t("王牌", "Ultimate"), nameOf(u.building)], bars: [],
      facts: [
        { label: t("冷卻", "Cooldown"), value: sec(u.cooldown) },
        u.charge ? { label: t("所需充能", "Charge needed"), value: t(`${u.charge} 點`, `${u.charge} points`) } : { label: t("施放費用", "Cost to cast"), value: t(`${u.compute} 算力`, `${u.compute} Compute`) },
        { label: t("作用半徑", "Radius"), value: u.radius ? tiles(u.radius) : t("全場", "Whole battlefield") },
        { label: t("所需建築", "Required building"), value: nameOf(u.building) },
      ],
      lines: [codex.lines[faction].launch as VoicedLine], note: codexUltimates[faction], phases: phasesOf(faction),
    };
  }

  const factions: Faction[] = codex.factions.map(({ id, name }) => {
    const f = id as FactionId;
    const halls = buildings.filter((b) => b.faction === f).map(buildingDossier);
    return { id: f, name, units: units.filter((u) => u.faction === f).map(unitDossier), buildings: halls, ultimate: ultimateDossier(f), motto: (codex.lines[f].command.annoyed as VoicedLine[])[0], commander: halls[0].id };
  });
  const dossiers = factions.flatMap((f) => [...f.units, f.ultimate, ...f.buildings]);
  return { t, codex, notes, factions, dossiers };
}

export type Model = ReturnType<typeof build>;
const built: Partial<Record<Lang, Model>> = {};
/** Everything that the page shows, in one language. */
export const modelOf = (lang: Lang): Model => (built[lang] ??= build(lang));
