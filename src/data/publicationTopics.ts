/** One set of topic names for the index, the globe and the paper pages. */
const names: Record<string, string> = {
  "well-hydraulics": "Well hydraulics",
  "lagging-theory": "Lagging Theory",
  "transformation-uncertainty": "Transformation uncertainty",
  "subsurface-energy": "Subsurface energy",
  "data-ai": "Data and AI",
};
const aliases: Record<string, string> = { "analytical-well-hydraulics": "well-hydraulics" };

export const topicKey = (theme: string) => aliases[theme] ?? theme;
export const topicName = (theme: string) => names[topicKey(theme)] ?? theme.replaceAll("-", " ");
export const topicOrder = Object.keys(names);
