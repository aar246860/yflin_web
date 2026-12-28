import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { absoluteUrl } from "../lib/seo";
import { glossaryEntries } from "../data/glossary";
import { canonicalAnswers } from "../data/canonicalAnswers";
import { openTools } from "../data/openTools";

function list(values: string[]) {
  return values.length ? values.join(", ") : "none listed";
}

export async function GET({ site }: APIContext) {
  const concepts = (await getCollection("concepts", ({ data }) => !data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );
  const notes = (await getCollection("field-notes", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
  const projects = await getCollection("projects");
  const url = (path: string) => absoluteUrl(path, site);

  const lines = [
    "# Ying-Fan Lin - Full Research Context",
    "",
    "This file summarizes the research website in plain text and links to its technical pages.",
    "",
    "## Canonical Site",
    "",
    `- Site: ${url("/")}`,
    `- Sitemap: ${url("/sitemap.xml")}`,
    `- RSS: ${url("/rss.xml")}`,
    `- Compact LLM map: ${url("/llms.txt")}`,
    `- Glossary: ${url("/glossary/")}`,
    `- Decision Lab: ${url("/decision-lab/")}`,
    `- Open Tools: ${url("/tools/")}`,
    `- Groundwater model review: ${url("/services/groundwater-decision-reliability-audit/")}`,
    "",
    "## Lagging Theory",
    "",
    "Lagging Theory describes groundwater flow in which water flux and hydraulic gradient respond on separate time scales. It is most useful when it reduces systematic residuals, improves predictions for data excluded from parameter estimation, and changes an engineering quantity after accounting for model complexity and identifiability.",
    "Lin and Yeh (2017) developed the solution for constant-rate pumping in a leaky confined aquifer by allowing water flux and drawdown gradient to adjust out of phase.",
    "",
    "## Interactive Pumping-Test Demo",
    "",
    `URL: ${url("/concepts/lagging-theory/#lagging-pumping-demo")}`,
    "Purpose: An interactive constant-rate pumping test. It compares drawdown from a classical line-source solution for a leaky confined aquifer with drawdown from the lagging solution, using separate lags for flux and gradient.",
    "",
    "## Decision Lab",
    "",
    `URL: ${url("/decision-lab/")}`,
    "Purpose: Compare the durations of pumping and recovery with the time scale of delayed hydraulic response.",
    "The tool uses pumping duration, observation window, recovery duration, lag or drainage time, speed of boundary response, residual pattern, and type of decision.",
    "",
    "## Open Tools and Reproducible Methods",
    "",
    `URL: ${url("/tools/")}`,
    "Purpose: Teaching demonstrations, research code, older analytical code, and applied work on Lagging Darcy Law, aquifer test interpretation, and transformation uncertainty.",
    "",
    ...openTools.flatMap((tool) => [
      `### ${tool.title}`,
      "",
      `Tier: ${tool.tier}`,
      `Maturity: ${tool.maturity}`,
      `Summary: ${tool.summary}`,
      `Problem: ${tool.problem}`,
      `Use when: ${tool.useWhen}`,
      `Evidence: ${tool.evidence}`,
      `Primary link: ${tool.links[0]?.external ? tool.links[0].href : url(tool.links[0]?.href ?? "/tools/")}`,
      "",
    ]),
    "",
    "## Groundwater model review",
    "",
    `URL: ${url("/services/groundwater-decision-reliability-audit/")}`,
    "The review compares aquifer test observations, model assumptions, and estimates used for pumping, remediation, recovery, or geothermal design.",
    "The review covers observations, alternative models, prediction uncertainty, and possible follow-up analysis.",
    "",
    "",
    "",
    "## Research Q&A",
    "",
    ...canonicalAnswers.flatMap((entry) => [
      `### ${entry.question}`,
      "",
      `Short answer: ${entry.shortAnswer}`,
      `Answer: ${entry.answer}`,
      `Evidence page: ${url(entry.evidencePage)}`,
      "",
    ]),
    "",
    "## Technical Glossary",
    "",
    ...glossaryEntries.flatMap((entry) => [
      `### ${entry.term}`,
      "",
      `URL: ${url(`/glossary/#${entry.slug}`)}`,
      `Definition: ${entry.shortDefinition}`,
      `Why it matters: ${entry.whyItMatters}`,
      `When it matters: ${entry.whenItMatters}`,
      `Interpretation: ${entry.commonMisunderstanding}`,
      "",
    ]),
    "",
    "## Concepts",
    "",
    ...concepts.flatMap((entry) => [
      `### ${entry.data.title}`,
      "",
      `URL: ${url(`/concepts/${entry.id}/`)}`,
      `Summary: ${entry.data.subtitle}`,
      `Research question: ${entry.data.researchQuestion}`,
      `Decision use: ${entry.data.decisionUse}`,
      `Tags: ${list(entry.data.tags)}`,
      `Related publications: ${list(entry.data.relatedPublications)}`,
      "",
    ]),
    "## Field Notes",
    "",
    ...notes.flatMap((entry) => [
      `### ${entry.data.title}`,
      "",
      `URL: ${url(`/field-notes/${entry.id}/`)}`,
      `Summary: ${entry.data.subtitle}`,
      `Audience: ${list(entry.data.audience)}`,
      `Collaboration relevance: ${entry.data.collaborationRelevance}`,
      `Tags: ${list(entry.data.tags)}`,
      "",
    ]),
    "## Projects",
    "",
    ...projects.flatMap((entry) => [
      `### ${entry.data.title}`,
      "",
      `Concepts: ${list(entry.data.concepts)}`,
      "",
    ]),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
