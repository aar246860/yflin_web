import type { PublicationRecordLike } from "../data/publicationPresentation";

type Article = PublicationRecordLike & { pages?: string | null };

export function citationAuthors(authors: string) {
  return authors.split(",").map(name => name.trim().replace(/[*∗]+$/u, "").trim());
}

function escapeText(value: string) {
  const special: Record<string, string> = {
    "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}",
  };
  return value.replace(/[\\&%$#_{}~^]/g, char => special[char] ?? "\\" + char);
}

export function toBibTeX(paper: Article): string {
  if (!/^[a-z0-9_-]+$/i.test(paper.id)) throw new Error("Invalid citation key " + paper.id);
  const fields = {
    author: citationAuthors(paper.authors).map(escapeText).join(" and "),
    title: "{" + escapeText(paper.title.en) + "}",
    journal: escapeText(paper.venue),
    year: paper.year,
    volume: paper.volume,
    number: paper.issue,
    pages: paper.pages?.replace(/(\d)\s*[-–—]+\s*(?=\d)/g, "$1--"),
    eid: paper.articleNumber,
    doi: paper.doi,
    url: paper.publicRecord,
  };
  const lines = Object.entries(fields)
    .filter(([, value]) => value != null && String(value).trim() !== "")
    .map(([name, value]) => `  ${name} = {${value}}`);
  return `@article{${paper.id},\n${lines.join(",\n")}\n}`;
}
