/** The names under which Ying-Fan Lin appears in the publication records. */
export const authorNames = ["Ying-Fan Lin", "Ye-Chen Lin", "Yin-Fang Lin"] as const;
const hyphen = "[-\u2010\u2011]";
const pattern = new RegExp(`(${authorNames.map((name) => name.replaceAll("-", hyphen)).join("|")})`);
export const splitAuthors = (authors: string) =>
  authors.split(pattern).map((text) => ({ text, self: pattern.test(text) }));
