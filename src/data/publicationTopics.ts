import type { Lang, Text } from "../lib/i18n";

/** One set of topic names for the index, the globe and the paper pages. */
const names: Record<string, Text> = {
  "well-hydraulics": { en: "Well hydraulics", zh: "井水力學" },
  "lagging-theory": { en: "Lagging Theory", zh: "延遲理論" },
  "transformation-uncertainty": { en: "Transformation uncertainty", zh: "轉換不確定性" },
  "subsurface-energy": { en: "Subsurface energy", zh: "地下熱能" },
  "data-ai": { en: "Data and AI", zh: "資料與 AI" },
};
const aliases: Record<string, string> = { "analytical-well-hydraulics": "well-hydraulics" };

export const topicKey = (theme: string) => aliases[theme] ?? theme;
export const topicName = (theme: string, lang: Lang = "en") => {
  const name = names[topicKey(theme)];
  return name ? (lang === "zh-Hant" ? name.zh : name.en) : theme.replaceAll("-", " ");
};
export const topicOrder = Object.keys(names);
