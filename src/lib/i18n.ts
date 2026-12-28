import { cleanBasePath, pagePairs } from "./seo";

export type Lang = "en" | "zh-Hant";
/** A text in both languages. Leaving one out fails the typecheck. */
export type Text = { en: string; zh: string };

/** Picks the text of the page language. */
export const say = (lang: Lang) => (text: Text) => lang === "zh-Hant" ? text.zh : text.en;

const pairs = Object.values(pagePairs);

/** Address of a page in the reader's language, or the path as it is when the page has no twin. Keeps ? and #. */
export function localPath(path: string, lang: Lang): string {
  const [, route, rest] = path.match(/^([^?#]*)(.*)$/)!;
  const pair = pairs.find((p) => p.en === route || p["zh-Hant"] === route);
  return pair ? pair[lang] + rest : path;
}

/** The other language of a page, or undefined when the page exists in one language only. */
export function twinPath(path: string, lang: Lang): string | undefined {
  return pairs.find((p) => p[lang] === path)?.[lang === "en" ? "zh-Hant" : "en"];
}

/** Links of a page: `href("/projects/")` leads to /projects/ or /zh/projects/ below the site base. */
export const linker = (lang: Lang) => (path: string) => cleanBasePath() + localPath(path.startsWith("/") ? path : `/${path}`, lang);
