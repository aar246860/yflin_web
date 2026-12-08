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
    "This file is a compact machine-readable map of the public research website. It identifies the technical pages and distinguishes Lagging Theory from a generic signal-processing time shift.",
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
    "## Core Research Claim",
    "",
    "Lagging Theory tests whether groundwater flux, hydraulic gradient, drawdown, boundary adjustment, deformation, or thermal response evolve out of phase. It is useful only when the asynchronous interpretation improves residual structure, parameter transfer, prediction with data excluded from calibration, and at least one decision variable after accounting for complexity and identifiability.",
    "Lin and Yeh (2017) developed the constant-rate pumping-test version in a leaky confined aquifer by allowing water flux and drawdown gradient to adjust out of phase.",
    "",
    "## Interactive Pumping-Test Demo",
    "",
    `URL: ${url("/concepts/lagging-theory/#lagging-pumping-demo")}`,
    "Purpose: A calculation-backed teaching example for constant-rate pumping response. It compares a classical line-source leaky confined aquifer curve with a Lagging Darcy curve using separated flux and gradient response lags.",
    "",
    "## Decision Lab",
    "",
    `URL: ${url("/decision-lab/")}`,
    "Purpose: Public screening tools for testing whether lag-aware or Lagging Darcy Law interpretation should be considered before a groundwater decision is made.",
    "The pumping test interpretation tool compares test conditions and hydraulic response times. It evaluates pumping duration, observation window, recovery duration, lag or drainage time scale, boundary response speed, residual-structure severity, and decision type.",
    "",
    "## Open Tools and Reproducible Methods",
    "",
    `URL: ${url("/tools/")}`,
    "Purpose: A selected index of public demonstrators, research code, archival analytical code, and collaboration routes connected to Lagging Darcy Law, aquifer test interpretation, transformation uncertainty, and groundwater model-assumption audits.",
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
