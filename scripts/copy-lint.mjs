// Reads the sentences a visitor can see and reports what docs/COPY_STYLE_LINT.md asks to avoid.
//   npm run lint:copy              ERROR lines make it fail; WARNING lines are for a person to judge
//   npm run lint:copy -- --quiet   only the counts and the errors
// The same file serves the website and the game; SITES below says what each one reads.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const quiet = process.argv.includes("--quiet");
const HAN = /[㐀-鿿]/;

const SCOPE = {
  zh: "本作品用於呈現地下水物理概念與不同建模方法的取捨；實際工程評估仍應依據現地水文地質調查進行。",
  en: "This simulation illustrates groundwater concepts and trade-offs among modeling approaches; site-specific engineering design relies on field hydrogeological investigations.",
};

const SITES = {
  "aquifer-wars": {
    read: ["index.html", "README.md", "src/ui", "src/i18n", "src/campaign/ui", "src/campaign/progress.ts", "src/render"],
    // Rules and data of the simulation, the voices of the units and the story.
    skip: [/^src\/(engine|data|ai|map)\//, /^src\/i18n\/en\.lines\.ts$/, /PortraitPreview/],
    tables: ["src/i18n/en.ts", "src/i18n/en.story.ts"],
    // Where t() is called besides the files above.
    calls: ["src/campaign"],
    scope: ["src/i18n/en.ts"],
  },
  default: {
    read: ["README.md", "src/pages", "src/components", "src/layouts", "src/data", "src/content", "src/lib"],
    // Generated data and publication metadata, the resident pages and their publishers, the hosted game.
    skip: [/xiaolin/i, /resident/i, /arena/i, /counterclaw/i, /collective/i, /game-?room/i, /\/room/i, /\.generated\./, /publications\.source/, /^src\/pages\/games\//, /^src\/lib\/(pr\d|pumping|game)/, /^src\/data\/cv\.ts$/, /^src\/content\/projects\//,
      // Components that no page uses.
      /(DecisionImpactLab|FluxGradientAsynchronyRive|GroundwaterThreeHero|LaggingSignatureVisual|ModelToDecisionPath|LDLDecisionXRayHero|HomepageTeamPresence|KnowledgePanel|FieldNoteCard|components\/research\/ResearchHero)\.astro$/],
    dist: "dist",
    scopePages: { zh: "aquifer-wars-codex/index.html", en: "aquifer-wars-codex/en/index.html" },
  },
};
const name = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name;
const site = SITES[name] ?? SITES.default;

// Names in the game that sound like machine learning or computing and are meant to.
const LORE = /OOD 校[準正]區|校[準正]區[內外]?|OOD calibration zone|calibration (zone|field|station|grid|post)s?|CFL 熱度|數值發散|神經算子零樣本編排|幻覺值|蒸餾|現地數據|Token 快取站|Field Data|calibration (ring|core)|loss of calibration/gi;

// A justified exception: [part of the path, part of the sentence, reason].
const ALLOW = [
  ["PapersRereviewed", "", "first-person commentary that matches the wording of the films"],
  ["aquiferCodexNotes", "calibrat", "the calibration zones of the game, and the calibration of a numerical model"],
  ["lint", "", "the rules themselves"],
];

const E = "ERROR", W = "WARNING";
const RULES = [
  // disclaimers
  [E, "disclaimer", /\b(evidence|claim|source|public record) boundar(y|ies)\b|source-bounded|bounded demonstration|no unsupported ranking|no priority claim|not a claim that|remains a testable direction/i],
  [E, "disclaimer", /\b(does|do|can) ?not (establish|prove|represent field)|\bcannot establish\b|not (a )?universal|not an? (engineering recommendation|field dataset|site-specific|replacement)|hand-drawn concept|(validation|release) boundary|teaching record|for illustration only|conceptual only|not field data|only at the level of|site-specific design remains/i],
  [E, "disclaimer", /僅供(概念|參考|說明)|非實際現場|不代表真實|未完整模擬|未單獨計算|原稿未列|僅適用本合成|不構成現地|證據邊界|待驗證方向|核心判斷：|工作解讀/],
  [E, "internal label", /\bSHA-?256\b|\bGate [0-3]\b|prototype in development|working experiment|explicitly linked records|use full screen for figure labels|captions included|\\\*/i],
  // English
  [E, "stock word", /\b(delv(e|es|ing)|underscor(e|es|ed|ing)|pivotal|crucial(ly)?|tapestry|nuanced|robust(ly|ness)?|straightforward|importantly|notably|remarkably|seamless(ly)?|masquerad\w+)\b/i],
  [E, "stock phrase", /it is important to note|not only\b.{3,80}\bbut also|\bserves as\b|plays an? (vital|key|important|central) role|highlights the importance|sheds? light on|\bbut honestly\b|\bhonest(ly)?\b|earn(s|ed)? (its|their) (keep|place)/i],
  [E, "field term", /\b(field|drawdown|pumping[- ]test|recovery|head) records?\b|full-record|\b(pumping|forcing) histor(y|ies)\b|\bheld[- ]out\b|\bwithheld\b|\b(un)?seen wells?\b|\blag-aware\b|\bbenchmark(s|ed|ing)?\b|numerical experiments?|cosmetic time shift|model-order|decision-focused|model-conditioned|tabulated drawdown/i],
  [E, "spelling", /\b(programmes?|modell(ed|ing)|centre[sd]?|(centi|kilo|milli)?metres?|behaviour|colour(s|ed)?|analys(e|ed|ing)\b|grey)/i],
  [W, "dash aside", /\s?—\s?|\w – \w/],
  [W, "field term", /\bfitt(ed|ing)\b|\bcalibrat(e|ed|ion|ing)\b|\blimiting case\b|\btraces?\b|\banchored\b|\bscreening\b|\bsigned (drawdown|difference|residual|value|flux)|\bnon-instantaneous\b|\baudit(s|ed|ing)?\b/i],
  [W, "contrast", /\bnot (just|merely|simply)\b|\brather than\b|\bis not an?\b[^.]{3,80}[;,.] (it|this) is\b/i],
  // Chinese
  [E, "套語", /不僅[^。]{1,40}更|值得注意的是|扮演著?[^。]{0,8}角色|這意味著|老實說|誠實地說|的脈絡下|透過[^。，]{1,30}來達成/],
  [E, "用詞", /現場紀錄|洩降紀錄|抽水紀錄|實測數據|觀測數據|現場數據|試驗數據/],
  [W, "破折號或箭頭", /——|[一-鿿]\s*→\s*[一-鿿]/],
  [W, "不是而是", /(並非|不是)[^。；]{1,30}而是/],
];

const found = [];
const report = (level, rule, file, line, text) => {
  if (ALLOW.some(([f, t]) => file.includes(f) && text.includes(t))) return;
  found.push({ level, rule, file, line, text: text.replace(/\s+/g, " ").trim().slice(0, 170) });
};

// ---- what a visitor reads ------------------------------------------------------------------------------------------
const prose = (s) => (HAN.test(s) ? s.replace(/[^㐀-鿿]/g, "").length >= 2 : /[A-Za-z]{2,}[ ,]+[A-Za-z(]{2,}/.test(s)) && !/^[\w\-./:#[\]]+( [\w\-./:#[\]]*[-:/[][\w\-./:#[\]]*)+$/.test(s) && !/^[Mm] ?-?\d/.test(s) && !/[{;]\s*$|=>|^\s*(import|const|return)\b|^@|\b(uniform|precision) |\*\/|\/\*/.test(s);

/** The string literals and the text between tags of a script, with the place of each. Comments are left out. */
function literals(src, at = 0) {
  const out = [];
  let i = 0;
  const last = () => { let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j -= 1; return src[j] ?? ""; };
  while (i < src.length) {
    const c = src[i];
    if (c === "/" && src[i + 1] === "/" && src[i - 1] !== ":") { while (i < src.length && src[i] !== "\n") i += 1; continue; }
    if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i + 2); if (i < 0) break; i += 2; continue; }
    if (c === "/" && /[(,=:[!&|?{};\n]/.test(last())) { // a regular expression
      let j = i + 1, set = false;
      while (j < src.length && src[j] !== "\n" && (set || src[j] !== "/")) { if (src[j] === "\\") j += 1; else if (src[j] === "[") set = true; else if (src[j] === "]") set = false; j += 1; }
      if (src[j] === "/") { i = j + 1; continue; }
    }
    if (c === '"' || c === "'" || c === "`") {
      if (c === "'" && /\w/.test(src[i - 1] ?? "")) { i += 1; continue; } // an apostrophe in the text between tags
      let j = i + 1, text = "";
      while (j < src.length && src[j] !== c && (c === "`" || src[j] !== "\n")) { if (src[j] === "\\") { text += src[j + 1]; j += 2; continue; } text += src[j]; j += 1; }
      out.push({ text: text.replace(/\$\{[^}]*\}/g, "0"), at: at + i });
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return out;
}
const blank = (s) => s.replace(/[^\n]/g, " ");
/** The text between tags. Expressions in braces are read as script by literals(). */
function between(src, at = 0) {
  const out = [];
  let t = src.replace(/<(style|script|svg|math)\b[\s\S]*?<\/\1>/g, blank).replace(/<!--[\s\S]*?-->/g, blank);
  for (let k = 0; k < 6; k += 1) t = t.replace(/\{[^{}]*\}/g, blank);
  t = t.replace(/<\/?(a|b|strong|em|i|span|sub|sup|br|code|abbr|time)\b[^<>]*>/g, (m) => (m.includes("\n") ? blank(m) : " ".repeat(m.length)));
  for (const m of t.matchAll(/>([^<>]+)</g)) if (m[1].trim()) out.push({ text: m[1], at: at + m.index + 1 });
  return out;
}

function sentences(file, src) {
  if (/\.(ts|tsx|mjs|js)$/.test(file)) return [...literals(src), ...(file.endsWith("x") ? between(src) : [])];
  if (file.endsWith(".html")) return [...between(src), ...[...src.matchAll(/\b(?:content|alt|title|aria-label)="([^"]+)"/g)].map((m) => ({ text: m[1], at: m.index }))];
  if (file.endsWith(".astro")) {
    const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/), head = m ? m[0].length : 0;
    const body = src.slice(head).replace(/<style\b[\s\S]*?<\/style>/g, blank);
    return [...(m ? literals(m[1], 4) : []), ...literals(body, head), ...between(body, head)];
  }
  if (/\.mdx?$/.test(file)) {
    const text = src.replace(/```[\s\S]*?```/g, blank).replace(/`[^`\n]*`/g, blank).replace(/\]\([^)]*\)/g, (s) => "]" + " ".repeat(s.length - 1));
    const m = text.match(/^---\r?\n[\s\S]*?\r?\n---/), out = [];
    let at = 0;
    for (const line of text.split("\n")) {
      const front = m && at < m[0].length, shown = !front || /^(title|subtitle|metaDescription|collaborationRelevance|summaryZh|researchQuestion|decisionUse):/.test(line);
      if (shown && line.trim()) out.push({ text: line, at });
      at += line.length + 1;
    }
    return out;
  }
  return [];
}

const walk = (p) => (!fs.existsSync(p) ? [] : fs.statSync(p).isFile() ? [p] : fs.readdirSync(p).flatMap((n) => walk(path.join(p, n))));
const rel = (p) => path.relative(root, p).replace(/\\/g, "/");
let count = 0, files = 0;
for (const full of site.read.flatMap((p) => walk(path.join(root, p)))) {
  const file = rel(full);
  if (!/\.(ts|tsx|astro|md|mdx|html)$/.test(file) || site.skip.some((s) => s.test(file))) continue;
  files += 1;
  const src = fs.readFileSync(full, "utf8"), seen = new Set();
  if (/^draft: true\r?$/m.test(src) && /\.mdx?$/.test(file)) continue; // read once it is to be published
  for (const { text, at } of sentences(file, src)) {
    if (!prose(text)) continue;
    const line = src.slice(0, at).split("\n").length, key = `${line}:${text.trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    count += 1;
    const plain = text.replace(LORE, " ").replace(/https?:\S+/g, " ");
    for (const [level, rule, pattern] of RULES) if (pattern.test(plain)) report(level, rule, file, line, text);
  }
}

// ---- the two languages ---------------------------------------------------------------------------------------------
const ZH_DIGIT = { 一: 1, 兩: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
const numbers = (s) => (s.replace(/\{\w+\}/g, " ").match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,(?=\d{3})/g, "")).sort();
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const said = (s, n) => new RegExp(`\\b(${["zero", "one|single|once", "two|both|twice|pair", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? "-"})`, "i").test(s) || Object.entries(ZH_DIGIT).some(([z, v]) => v === n && s.includes(z));
/** Numbers of one side that the other neither writes nor spells out. */
const unmatched = (a, b) => { const left = [...numbers(b)]; return numbers(a).filter((n) => { const k = left.indexOf(n); if (k >= 0) { left.splice(k, 1); return false; } return !said(b, Number(n)); }); };
const parity = { missing: 0, orphaned: 0, leaks: 0, numbers: 0, pages: 0, structure: 0, scope: {} };

if (site.tables) {
  const pairs = site.tables.flatMap((table) => { const src = fs.readFileSync(path.join(root, table), "utf8"); return [...src.matchAll(/'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => ({ zh: m[1], en: m[2], table, line: src.slice(0, m.index).split("\n").length })); });
  const keys = new Set(pairs.map((p) => p.zh));
  const code = [...new Set([...site.read, ...site.calls])].flatMap((p) => walk(path.join(root, p))).map(rel).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("src/i18n/")).map((f) => [f, fs.readFileSync(path.join(root, f), "utf8")]);
  const all = walk(path.join(root, "src")).map(rel).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("src/i18n/en")).map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
  for (const [file, text] of code) for (const m of text.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) if (!keys.has(m[1])) { parity.missing += 1; report(E, "no English", file, text.slice(0, m.index).split("\n").length, m[1]); }
  for (const { zh, en, table, line } of pairs) {
    if (!all.includes(`'${zh}'`)) { parity.orphaned += 1; report(E, "unused key", table, line, zh); }
    if (HAN.test(en)) { parity.leaks += 1; report(E, "Chinese in English", table, line, en); }
    const odd = [...unmatched(zh, en), ...unmatched(en, zh)];
    if (odd.length) { parity.numbers += 1; report(W, `numbers differ (${odd.join(", ")})`, table, line, `${zh} | ${en}`); }
  }
}

const strip = (html) => html.replace(/<(script|style|svg|math|noscript|template)\b[\s\S]*?<\/\1>/g, " ").replace(/<\/?\w(?:"[^"]*"|'[^']*'|[^'">])*>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/&[a-z]+;|&#\d+;/g, " ").replace(/\s+/g, " ").trim();
const mainOf = (html) => html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? html;
/** Text marked with another language, titles above all, is meant to be in it. */
const unmarked = (html, lang) => { let t = html; for (let k = 0; k < 4; k += 1) t = t.replace(new RegExp(`<(\\w+)\\b[^>]*\\blang="${lang}[^"]*"[^>]*>(?:(?!<\\1\\b)[\\s\\S])*?</\\1>`, "g"), " "); return t; };
if (site.dist && fs.existsSync(path.join(root, site.dist))) {
  const pages = walk(path.join(root, site.dist)).filter((f) => f.endsWith("index.html"));
  const byUrl = new Map(pages.map((f) => { const html = fs.readFileSync(f, "utf8"); return [html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], { file: rel(f), html }]; }));
  for (const [url, page] of byUrl) {
    if (!url || !/<html lang="en"/.test(page.html)) continue;
    const link = page.html.match(/<link rel="alternate" hreflang="zh-Hant" href="([^"]+)"/)?.[1];
    if (!link) continue;
    parity.pages += 1;
    const twin = byUrl.get(link);
    if (!twin || !twin.html.includes(`hreflang="en" href="${url}"`)) { parity.missing += 1; report(E, "twin page missing or not linked back", page.file, 1, link); continue; }
    const en = mainOf(page.html), zh = mainOf(twin.html);
    for (const tag of ["section", "article", "h1", "h2", "h3", "h4", "img", "video", "figure", "figcaption", "li", "button"]) {
      const a = (en.match(new RegExp(`<${tag}\\b`, "g")) ?? []).length, b = (zh.match(new RegExp(`<${tag}\\b`, "g")) ?? []).length;
      if (a !== b) { parity.structure += 1; report(E, "sections differ", twin.file, 1, `<${tag}>: ${a} in English, ${b} in Chinese`); }
    }
    const leak = strip(unmarked(en, "zh")).match(/[^\s]{0,12}[㐀-鿿]{2,}[^\s]{0,12}/g) ?? [];
    for (const text of leak) { parity.leaks += 1; report(E, "Chinese in English", page.file, 1, text); }
    const stray = strip(unmarked(zh, "en")).match(/(?:\b[A-Za-z][a-z',-]* ){7,}[A-Za-z]+\./g) ?? [];
    for (const text of stray) { parity.leaks += 1; report(E, "English sentence in Chinese", twin.file, 1, text); }
    const a = strip(en), b = strip(zh), odd = [...new Set([...unmatched(a, b), ...unmatched(b, a)])].filter((n) => !/^(0?[1-9]|[12]\d|3[01])$/.test(n) || true);
    if (odd.length) { parity.numbers += 1; report(W, "numbers differ", twin.file, 1, odd.join(", ")); }
  }
}

// ---- one scope statement for each language --------------------------------------------------------------------------
for (const lang of ["zh", "en"]) {
  let text = "", where = "";
  if (site.scope) { where = site.scope.join(", "); text = site.scope.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n"); }
  else if (fs.existsSync(path.join(root, site.dist, site.scopePages[lang]))) { where = site.scopePages[lang]; text = strip(mainOf(fs.readFileSync(path.join(root, site.dist, where), "utf8"))); }
  else continue;
  const times = text.split(SCOPE[lang]).length - 1;
  parity.scope[lang] = times;
  if (times !== 1) report(E, "scope statement", where, 1, `appears ${times} times in ${lang}, expected once`);
}

const errors = found.filter((f) => f.level === E), warnings = found.filter((f) => f.level === W);
for (const f of quiet ? errors : [...errors, ...warnings]) console.log(`${f.level}  ${f.file}:${f.line}  [${f.rule}]  ${f.text}`);
console.log(`\n${files} files, ${count} sentences: ${errors.length} errors, ${warnings.length} warnings`);
console.log(`Two languages: ${parity.pages ? `${parity.pages} pairs of pages, ` : ""}${parity.missing} missing, ${parity.orphaned} unused, ${parity.structure} differences in structure, ${parity.leaks} in the wrong language, ${parity.numbers} with different numbers; scope statement zh ${parity.scope.zh ?? "not built"}, en ${parity.scope.en ?? "not built"}`);
process.exitCode = errors.length ? 1 : 0;
