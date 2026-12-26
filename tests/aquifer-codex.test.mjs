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
const { codexNotes, codexUltimates, codexPapers, codexChapters, codexSchools } = await import('../src/data/aquiferCodexNotes.ts');
const media = 'public/media/aquifer-codex';
const words = ['src/data/aquiferCodex.generated.json', 'src/data/aquiferCodexNotes.ts', 'src/lib/codex-model.ts', 'src/lib/aquifer-codex-page.ts', 'src/pages/aquifer-wars-codex/index.astro', ...list('src/components/codex', '.astro')];

test('every unit, building, ultimate, mission and school has its notes, and no note is about anything else', () => {
  assert.equal(codex.units.length, 12);
  assert.equal(codex.buildings.length, 20);
  assert.deepEqual(Object.keys(codexNotes).sort(), [...codex.units, ...codex.buildings].map((x) => x.id).sort());
  assert.deepEqual(Object.keys(codexUltimates).sort(), Object.keys(codex.ultimates).sort());
  assert.deepEqual(Object.keys(codexChapters).sort(), codex.chapters.map((c) => c.id).sort());
  assert.deepEqual(Object.keys(codexSchools).sort(), codex.factions.map((f) => f.id).sort());
  assert.deepEqual(codex.chapters.map((c) => c.title), ['理想邊界', '七成護盾', '未繪製的地下', '九成信心', '叛離公理', '沒有穩態']);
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
  for (const [url] of text.matchAll(/https?:\/\/[^\s"'`)<]+/g)) assert.match(url, /^https:\/\/aar246860\.github\.io\//);
  assert.doesNotMatch(text, /jhenghei|正黑體|starcraft|星海|zerg|protoss|terran/i);
});

test('the page never claims that the game solves a flow equation', () => {
  for (const [id, note] of [...Object.entries(codexNotes), ...Object.entries(codexUltimates)]) {
    assert.ok(note.game.length > 10, `${id} does not say what the game simplifies`);
    assert.doesNotMatch(note.game, /遊戲(會|以|用)[^。]*求解/, id);
  }
  assert.match(read('src/pages/aquifer-wars-codex/index.astro'), /遊戲沒有求解二維地下水流方程式，沒有計算黏土壓密，也沒有求解延遲達西定律。/);
});
