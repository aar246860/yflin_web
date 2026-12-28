// Compares the built English and Chinese pages: `npm run build && node --experimental-strip-types --test tests/bilingual-pages.test.mjs`.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "parse5";
import { pagePairs } from "../src/lib/seo.ts";

const base = "/yflin_web";
const han = /[㐀-鿿]/;
const papers = JSON.parse(readFileSync("src/data/publications.generated.json", "utf8"));
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const hasClass = (node, name) => (attr(node, "class") ?? "").split(/\s+/).includes(name);
const count = (list) => list.reduce((all, key) => all.set(key, (all.get(key) ?? 0) + 1), new Map());
/** Items of a that b has fewer times. */
const extra = (a, b) => { const left = count(b); return a.filter((key) => { const n = left.get(key) ?? 0; left.set(key, n - 1); return n <= 0; }); };

/** Every element and text in document order, each with the language it is written in. */
function read(route) {
  const nodes = [];
  (function walk(node, lang, area, up) {
    const own = attr(node, "lang") ?? lang;
    const place = ["header", "main", "footer"].includes(node.tagName) && !area ? node.tagName : area;
    nodes.push({ node, lang: own, area: place, up });
    if (["script", "style", "svg", "math", "template"].includes(node.tagName)) return;
    for (const child of node.childNodes ?? []) walk(child, own, place, [node, ...up]);
  })(parse(readFileSync(`dist${route}index.html`, "utf8")), undefined, undefined, []);
  return nodes;
}
const elements = (page, ...tags) => page.filter(({ node }) => tags.includes(node.tagName));
const texts = (page) => page.filter(({ node, up }) => node.nodeName === "#text" && node.value.trim() && up.some((p) => p.tagName === "body"));
const wordsOf = (node) => node.nodeName === "#text" ? node.value : (node.childNodes ?? []).map(wordsOf).join("");

// The codex pages are compared in aquifer-codex.test.mjs.
const pairs = Object.entries(pagePairs).filter(([name]) => name !== "codex");
const twins = new Map(Object.values(pagePairs).map((pair) => [pair["zh-Hant"], pair.en]));
/** The same address for both languages. The game opens in the language of the reader; the subject of a mail is a text. */
function target(href) {
  if (href.startsWith("mailto:")) return href.split("?")[0];
  const [, path, rest] = href.match(/^([^?#]*)(.*)$/);
  return path.startsWith(base) ? (twins.get(path.slice(base.length)) ?? path.slice(base.length)) + rest.replace(/lang=(en|zh)/, "lang=") : href.replace(/lang=(en|zh)/, "lang=");
}

// Names that are the same in both languages, with the page text around them.
const chineseInEnglish = ["中文", "林穎凡"];
const institution = "Lyceum of the Philippines University Cavite";
const months = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec";
/** The numbers of the visible text. A month is a word in English and a number in Chinese, so months are left out. */
const numbers = (text) => (text
  .replace(new RegExp(`\\b(?:${months})\\b`, "g"), " ")
  .replace(/\d+\s*月/g, " ")
  .replace(/\b((?:19|20)\d\d)\.\d\d\b/g, "$1")
  .replace(/(\d+(?:\.\d+)?)\s*(?:至|–|-|~)\s*(\d+(?:\.\d+)?)\s*億/g, (_, a, b) => ` ${(a / 10).toFixed(2)} ${(b / 10).toFixed(2)} `)
  .replace(/(\d),(?=\d{3})/g, "$1")
  .match(/\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n)));
/** Numbers that one language writes as a word. */
const spelled = { en: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], zh: ["一", "兩|二", "三", "四", "五", "六", "七", "八", "九", "十"] };

for (const [name, pair] of pairs) {
  test(`${name}: the two languages have the same content and layout`, () => {
    const en = read(pair.en), zh = read(pair["zh-Hant"]);

    // Structure
    for (const tag of ["section", "article", "h1", "h2", "h3", "h4", "li", "dt", "img", "video", "source", "figure", "figcaption", "button", "select", "option", "details", "canvas", "time", "p", "a"]) {
      assert.equal(elements(zh, tag).length, elements(en, tag).length, `${tag} elements`);
    }
    for (const media of ["src", "srcset", "poster", "data-preview", "data-captions", "id", "class", "datetime", "data-topic"]) {
      // Phrase.astro keeps Chinese words and clauses together at line ends; these spans have no English counterpart.
      const list = (page) => page.filter(({ node }) => !["phrase", "clause", "word"].some((name) => hasClass(node, name)))
        .map(({ node }) => attr(node, media)?.replace(/astro-\w+/g, "").trim()).filter(Boolean);
      assert.deepEqual(list(zh), list(en), media);
    }

    // Links lead to the same place, in the reader's language where the page exists.
    const links = (page) => elements(page, "a").filter(({ node }) => attr(node, "href") && !attr(node, "hreflang"));
    assert.deepEqual(links(zh).map(({ node }) => target(attr(node, "href"))), links(en).map(({ node }) => target(attr(node, "href"))));
    for (const [page, other] of [[en, "zh-Hant"], [zh, "en"]]) {
      for (const { node } of links(page)) {
        const path = attr(node, "href").split(/[?#]/)[0].slice(base.length);
        assert.ok(!Object.values(pagePairs).some((p) => p[other] === path), `${attr(node, "href")} leaves the language of the page`);
      }
      const [change] = elements(page, "a").filter(({ node }) => hasClass(node, "nav-language"));
      assert.equal(attr(change.node, "href"), base + pair[other]);
    }

    // A link to a page that exists only in English says so. The title of a paper or note is English itself.
    for (const { node, up } of links(zh)) {
      const href = attr(node, "href");
      if (!href.startsWith(`${base}/`)) continue;
      const path = href.slice(base.length).split(/[?#]/)[0];
      if (!/\/$/.test(path) || twins.has(path) || /^\/game/.test(path)) continue;
      const english = attr(node, "lang") === "en" || up.some((p) => attr(p, "lang") === "en") || papers.some((p) => p.title.en === (attr(node, "aria-label") ?? wordsOf(node)));
      assert.ok(english || /英文/.test(wordsOf(node) + (attr(node, "aria-label") ?? "")), `${href} “${wordsOf(node).trim()}” lacks （英文）`);
    }

    // Language of the head
    const head = (page, tag, key, value, read) => page.filter(({ node }) => node.tagName === tag && attr(node, key) === value).map(({ node }) => attr(node, read));
    for (const [page, lang, locale] of [[en, "en", "en_US"], [zh, "zh-Hant", "zh_TW"]]) {
      assert.equal(attr(elements(page, "html")[0].node, "lang"), lang);
      for (const code of ["en", "zh-Hant"]) assert.ok(head(page, "link", "hreflang", code, "href")[0].endsWith(base + pair[code]), `hreflang ${code}`);
      assert.ok(head(page, "link", "rel", "canonical", "href")[0].endsWith(base + pair[lang]), "canonical");
      assert.deepEqual(head(page, "meta", "property", "og:locale", "content"), [locale]);
      const words = [wordsOf(elements(page, "title")[0].node), ...head(page, "meta", "name", "description", "content"), ...head(page, "meta", "property", "og:title", "content"), ...head(page, "meta", "property", "og:description", "content")];
      assert.equal(words.length, 4);
      for (const text of words) assert.equal(han.test(text), lang === "zh-Hant", text);
      const json = elements(page, "script").filter(({ node }) => attr(node, "type") === "application/ld+json").map(({ node }) => wordsOf(node)).join("");
      assert.ok(json.includes(`"inLanguage":"${lang}"`), "language of the structured data");
    }

    // No text in the wrong language. An element in the other language carries its own lang.
    for (const { node, lang } of texts(en)) if (lang === "en") assert.ok(!han.test(chineseInEnglish.reduce((t, w) => t.replaceAll(w, ""), node.value)), node.value.trim());
    for (const { node, lang } of texts(zh)) if (lang === "zh-Hant") assert.doesNotMatch(node.value.replace(institution, ""), /(?:[A-Za-z][A-Za-z’'-]*[ ,]+){4}[A-Za-z]/, node.value.trim());
    for (const { node, lang } of zh) for (const key of ["aria-label", "alt", "title", "placeholder"]) {
      const text = attr(node, key);
      if (!text || lang !== "zh-Hant" || papers.some((p) => p.title.en === text)) continue;
      assert.ok(han.test(text) || !/[a-z]{3}/.test(text), `${key}: ${text}`);
    }
    for (const { node } of en) for (const key of ["aria-label", "alt", "title", "placeholder"]) assert.ok(!han.test(chineseInEnglish.reduce((t, w) => t.replaceAll(w, ""), attr(node, key) ?? "")), attr(node, key));

    // The same numbers
    const say = (page) => texts(page).filter(({ area }) => area === "main").map(({ node }) => node.value).join(" ");
    const a = say(en), b = say(zh);
    const written = (n, text, lang) => { const words = spelled[lang][n - 1]; return words && new RegExp(lang === "en" ? `\\b(?:${words})\\b` : words, "i").test(text); };
    assert.deepEqual(extra(numbers(a), numbers(b)).filter((n) => !written(n, b, "zh")), [], "numbers missing in Chinese");
    assert.deepEqual(extra(numbers(b), numbers(a)).filter((n) => !written(n, a, "en")), [], "numbers missing in English");
  });
}

test("every paper with a figure has a Chinese description in the globe", () => {
  const globe = (route) => JSON.parse(attr(read(route).find(({ node }) => attr(node, "data-globe")).node, "data-globe"));
  const en = globe(pagePairs.publications.en), zh = globe(pagePairs.publications["zh-Hant"]);
  assert.equal(zh.length, en.length);
  zh.forEach((paper, i) => {
    assert.equal(paper.id, en[i].id);
    for (const side of ["figure", "titleBlock"]) for (const [mine, theirs] of [[paper[side], en[i][side]], [paper[side]?.companion, en[i][side]?.companion]]) {
      assert.equal(Boolean(mine), Boolean(theirs), paper.id);
      if (mine) assert.match(mine.alt, han, paper.id);
    }
  });
});

test("the sitemap lists both languages of every pair, each with its alternates", () => {
  const entries = readFileSync("dist/sitemap.xml", "utf8").split("<url>").slice(1);
  for (const pair of Object.values(pagePairs)) for (const path of Object.values(pair)) {
    const entry = entries.find((text) => text.includes(`${base}${path}</loc>`));
    assert.ok(entry, path);
    for (const other of Object.values(pair)) assert.ok(entry.includes(`${base}${other}"`), `${path} → ${other}`);
    assert.ok(existsSync(`dist${path}index.html`), path);
  }
});
