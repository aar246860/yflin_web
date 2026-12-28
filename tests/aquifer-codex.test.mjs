import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { create } from 'fontkitten';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const list = (folder, end) => fs.readdirSync(path.join(root, folder)).filter((f) => f.endsWith(end)).map((f) => `${folder}/${f}`);
const codex = JSON.parse(read('src/data/aquiferCodex.generated.json'));
const { codexNotes, codexUltimates, codexPapers, codexChapters, codexSchools, codexSources } = await import('../src/data/aquiferCodexNotes.ts');
const en = await import('../src/data/aquiferCodexNotes.en.ts');
const media = 'public/media/aquifer-codex';
/** Every file with text of the Chinese page. */
const words = ['src/data/aquiferCodex.generated.json', 'src/data/aquiferCodexNotes.ts', 'src/lib/codex-model.ts', 'src/lib/aquifer-codex-page.ts', ...list('src/components/codex', '.astro')];

test('every unit, building, ultimate, mission and school has its notes, and no note is about anything else', () => {
  assert.equal(codex.units.length, 16);
  for (const f of codex.factions) assert.equal(codex.units.filter((u) => u.faction === f.id).length, 4, f.id);
  assert.equal(codex.buildings.length, 20);
  assert.deepEqual(Object.keys(codexNotes).sort(), [...codex.units, ...codex.buildings].map((x) => x.id).sort());
  assert.deepEqual(Object.keys(codexUltimates).sort(), Object.keys(codex.ultimates).sort());
  assert.deepEqual(Object.keys(codexChapters).sort(), codex.chapters.map((c) => c.id).sort());
  assert.deepEqual(Object.keys(codexSchools).sort(), codex.factions.map((f) => f.id).sort());
  assert.deepEqual(codex.chapters.map((c) => c.title), ['理想邊界', '七成護盾', '未繪製的地下', '九成信心', '叛離公理', '沒有穩態']);
});

test('every note, paper and quoted sentence has its English', () => {
  const shape = (x) => (x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'papers' && k !== 'paper').map(([k, v]) => [k, shape(v)])) : x.length > 0);
  assert.deepEqual(shape(en.codexNotesEn), shape(codexNotes));
  assert.deepEqual(shape(en.codexUltimatesEn), shape(codexUltimates));
  assert.deepEqual(shape(en.codexPapersEn), shape(codexPapers));
  assert.deepEqual(shape(en.codexSchoolsEn), shape(codexSchools));
  for (const [id, { title, ...note }] of Object.entries(en.codexChaptersEn)) { assert.ok(title); assert.deepEqual(shape(note), shape(codexChapters[id]), id); }
  const said = new Set();
  JSON.stringify(codex.chapters.map(({ title, place, ...c }) => c), (key, value) => { if (typeof value === 'string' && /[\p{Script=Han}\u3000]/u.test(value)) said.add(value); return value; });
  assert.deepEqual([...said].filter((x) => !en.codexStory[x]), []);
  assert.deepEqual(Object.keys(en.codexStory).filter((x) => !said.has(x)), [], 'no longer quoted');
});

test('each file links one or two papers of the archive', () => {
  const known = read('src/data/publications.generated.json') + read('src/data/publicationPresentation.ts') + list('src/data', '.ts').map(read).join('');
  const used = new Set();
  for (const [id, note] of [...Object.entries(codexNotes), ...Object.entries(codexUltimates)]) {
    assert.ok(note.papers.length === 1 || note.papers.length === 2, `${id} has ${note.papers.length} papers`);
    note.papers.forEach((p) => used.add(p));
  }
  for (const c of Object.values(codexChapters)) used.add(c.paper);
  for (const p of used) {
    assert.ok(codexPapers[p], `no sentence about ${p}`);
    assert.match(known, new RegExp(`['"]${p}['"]`));
  }
});

test('a paper that the game names is one of the archive or has its title here', () => {
  const papers = JSON.parse(read('src/data/publications.generated.json')), named = codex.units.filter((u) => u.research);
  assert.deepEqual(named.map((u) => u.id).sort(), ['braid', 'graph', 'karst', 'mirror', 'tide']);
  for (const u of named) {
    const own = papers.find((p) => p.doi.toLowerCase() === u.research.doi.toLowerCase());
    if (own) assert.ok(codexNotes[u.id].papers.includes(own.id), `${u.id} leaves out ${own.id}`);
    else assert.ok(codexSources[u.research.doi]?.title, `${u.id}: no title for ${u.research.doi}`);
  }
});

test('the notes of the units with a skill quote the values of the game', () => {
  const { TIDE, KARST, AIRBORNE, GRAPH, BRAID, REFLECT } = codex.rules, unit = (id) => codex.units.find((u) => u.id === id), tenths = '零一二三四五六七八九';
  const says = {
    tide: [`${TIDE.lag} 秒後再全部吸回`, `加 ${TIDE.perHead} 點，最多計 ${TIDE.most} 名`, `${unit('tide').skill.radius + TIDE.grab} 格`],
    karst: [`升空 ${AIRBORNE.time} 秒`, `增加 ${(AIRBORNE.bonus - 1) * 100}%`, `隆起 ${KARST.swell} 秒`, `${unit('karst').weapon.range} 格`],
    graph: [`${unit('graph').weapon.chain.reach} 格`, `命中 ${unit('graph').weapon.chain.shares.length} 次`, `最多 ${GRAPH.links} 名`, `${GRAPH.lasts} 秒`],
    braid: [`${BRAID.warn} 秒`, `${tenths[BRAID.share * 10]}成傷害`],
    mirror: [`${tenths[REFLECT * 10]}成反射`, `${unit('mirror').wall.hp}`, `${unit('mirror').wall.energy} 點能量`],
  };
  for (const [id, parts] of Object.entries(says)) for (const part of parts) assert.ok((codexNotes[id].best + codexNotes[id].fails).includes(part), `${id}: ${part}`);
});

test('the pictures and recordings are there and light', () => {
  const need = [...codex.units, ...codex.buildings].flatMap(({ id }) => [`plate/${id}.webp`, `plate/${id}-640.webp`, `draft/${id}.svg`, `draft/${id}-side.svg`, `draft/${id}-front.svg`, `draft/${id}-plan.svg`]);
  need.push(...codex.units.flatMap(({ id }) => [`bust/${id}.webp`, `bust/${id}-480.webp`]), ...Object.keys(codex.maps).map((m) => `map/${m}.svg`));
  JSON.stringify(codex.lines, (key, value) => { if (key === 'voice' && value) need.push(`voice/${value}`); return value; });
  for (const file of need) assert.ok(fs.existsSync(path.join(root, media, file)), `missing ${file}`);
  for (const file of fs.readdirSync(path.join(root, media), { recursive: true })) {
    const { size } = fs.statSync(path.join(root, media, file));
    assert.ok(size < 320_000, `${file} is ${Math.round(size / 1024)} KB`);
  }
});

test('the fonts hold every character of the page and of the showcase', () => {
  const cut = (file) => create(fs.readFileSync(path.join(root, file)));
  const missing = (font, text) => [...new Set(text)].filter((c) => c.codePointAt(0) > 0x7e && !font.hasGlyphForCodePoint(c.codePointAt(0))).join('');
  const text = words.map(read).join('');
  for (const f of ['codex-ming', 'codex-tc']) assert.equal(missing(cut(`${media}/fonts/${f}.woff2`), text), '', f);
  const home = read('src/components/GameShowcase.astro').replace(/[^　-鿿]/g, '');
  for (const w of [500, 700]) assert.equal(missing(cut(`public/media/aquifer-wars/fonts/showcase-tc-${w}.woff2`), home), '', `showcase ${w}`);
});

test('no outside files, no JhengHei, no trademarks of other games', () => {
  const text = [...words, 'src/styles/aquifer-codex.css', 'src/lib/codex-textures.ts', 'src/components/GameShowcase.astro', 'src/styles/game-showcase.css'].map(read).join('\n');
  for (const [url] of text.matchAll(/https?:\/\/[^\s"'`)<]+/g)) assert.match(url, /^https:\/\/(aar246860\.github\.io|doi\.org)\//);
  assert.doesNotMatch(text, /jhenghei|正黑體|starcraft|星海|zerg|protoss|terran/i);
});

test('each entry says what it does in the game, with the numbers of the game', () => {
  const zh = { ...codexNotes, ...codexUltimates, ...codexChapters }, english = { ...en.codexNotesEn, ...en.codexUltimatesEn, ...en.codexChaptersEn };
  for (const [id, { game }] of Object.entries(zh)) {
    assert.ok(game.length > 10 && english[id].game.length > 10, id);
    assert.doesNotMatch(game, /沒有(計算|求解|使用)|無關|簡化|不是|求解/, id);
    assert.doesNotMatch(english[id].game, /simplif|does not (compute|calculate|solve)|solves? /i, id);
  }
  const { AQUIFER, OOD, CFL } = codex.rules, unit = (id) => codex.units.find((u) => u.id === id), building = (id) => codex.buildings.find((b) => b.id === id);
  const says = {
    probe: [AQUIFER.recharge, AQUIFER.pumping, AQUIFER.influence], theis: [unit('theis').weapon.damage, unit('theis').weapon.cooldown, unit('theis').shield],
    mesh: [unit('mesh').siege.weapon.heat, CFL.coolRate], blackbox: [OOD.gain, OOD.cool], pinn: [OOD.cool],
    datalake: [building('datalake').calibration], tokenCache: [building('tokenCache').calibration], server: [building('server').bandwidth], variogram: [building('variogram').field],
    darcy: ['theis', 'tide', 'mirror'].map((id) => unit(id).buildTime), fvm: ['upwind', 'karst', 'mesh'].map((id) => unit(id).buildTime), proxyPrinter: ['blackbox', 'graph', 'pinn'].map((id) => unit(id).buildTime), spawner: ['swarm', 'braid', 'lurker'].map((id) => unit(id).buildTime),
  };
  for (const [id, numbers] of Object.entries(says)) for (const n of numbers) for (const { game } of [codexNotes[id], en.codexNotesEn[id]]) {
    assert.ok(n !== undefined && game.match(/\d+(\.\d+)?/g).includes(String(Number(Number(n).toFixed(1)))), `${id}: ${n} is not in "${game}"`);
  }
});

// The rest reads the built pages.
const built = ['dist/aquifer-wars-codex/index.html', 'dist/aquifer-wars-codex/en/index.html'], pages = built.every((f) => fs.existsSync(path.join(root, f)));
const [zhPage, enPage] = pages ? built.map(read) : [];
const inside = (html) => html.slice(html.indexOf('<div class="cx"'), html.indexOf('</main>'));
const visible = (html) => html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');

test('both languages have the same sections, cards, pictures, links and numbers', { skip: !pages && 'needs npm run build' }, () => {
  const [a, b] = [zhPage, enPage].map(inside), all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
  for (const [what, re] of Object.entries({
    ids: /\sid="([^"]+)"/g, classes: /\sclass="(cx-[^"]+)"/g, files: /data-cx-file="([^"]+)"/g, cards: /data-cx-open="([^"]+)"/g, pictures: /<img[^>]*\ssrc="([^"]+)"/g, links: /<a[^>]*\shref="([^"]+)"/g, recordings: /data-cx-voice="([^"]+)"/g, drawn: /\sd="([^"]+)"/g,
  })) assert.deepEqual(all(b, re).filter((x) => !/^cx-pin/.test(x)), all(a, re).filter((x) => !/^cx-pin/.test(x)), what);
  assert.equal(all(a, /data-cx-file="([^"]+)"/g).length, 40);
  const numbers = (html, tag) => all(html, new RegExp(`<${tag}[^>]*>([^<]*)</`, 'g')).map((x) => x.replace(/&#\d+;/g, '').match(/\d+(\.\d+)?/g)?.join(' ') ?? '');
  for (const tag of ['b', 'dd', 'text', 'tspan']) assert.deepEqual(numbers(b, tag), numbers(a, tag), tag);
});

test('the English page is in English', { skip: !pages && 'needs npm run build' }, () => {
  assert.match(enPage, /<html lang="en"/);
  assert.match(enPage, /"inLanguage":\s*"en"/);
  assert.match(zhPage, /hreflang="en" href="[^"]*\/aquifer-wars-codex\/en\/"/);
  assert.match(enPage, /hreflang="zh-Hant" href="[^"]*\/aquifer-wars-codex\/"/);
  // The switch to the Chinese page is the one place with Chinese.
  assert.deepEqual([...new Set(enPage.match(/[\p{Script=Han}\u3000-\u303f\uff00-\uffef]+/gu))], ['中文']);
  assert.doesNotMatch(enPage, /codex-(ming|tc)/);
  assert.doesNotMatch(visible(inside(enPage)), /—| – |\b(crucial|pivotal|robust|delve|notably|landscape|tapestry|underscores?)\b/i);
  // The game has its campaign in both languages.
  assert.doesNotMatch(visible(enPage), /campaign (itself )?is in Chinese/);
});

test('the scope sentence stands once on each page', { skip: !pages && 'needs npm run build' }, () => {
  assert.equal(zhPage.split('本作品用於呈現地下水物理概念與不同建模方法的取捨；實際工程評估仍應依據現地水文地質調查進行。').length, 2);
  assert.equal(enPage.split('This simulation illustrates groundwater concepts and trade-offs among modeling approaches; site-specific engineering design relies on field hydrogeological investigations.').length, 2);
});
