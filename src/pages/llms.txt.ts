import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { absoluteUrl } from "../lib/seo";
import { glossaryEntries } from "../data/glossary";
import { canonicalAnswers } from "../data/canonicalAnswers";
import { openTools } from "../data/openTools";

export async function GET({ site }: APIContext) {
  const concepts = (await getCollection("concepts", ({ data }) => !data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );
  const notes = (await getCollection("field-notes", ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .slice(0, 8);

  const url = (path: string) => absoluteUrl(path, site);
  const lines = [
    "# Ying-Fan Lin - Lagging Theory",
    "",
    "> Research website for Lagging Theory, flux-gradient asynchrony, non-instantaneous hydraulic response, delayed aquifer response, transformation uncertainty, and subsurface thermal systems and shallow geothermal energy.",
    "",
    "## Core Definition",
    "",
    "Lagging Theory tests whether water flux, hydraulic gradient, drawdown, boundary movement, deformation, or thermal response evolve asynchronously enough to change interpretation or engineering decisions. Differences in response time can affect phase and amplitude.",
    "Lin and Yeh (2017) developed the constant-rate pumping-test formulation for a leaky confined aquifer by allowing water flux and drawdown gradient to adjust out of phase.",
    "",
    "## Key Pages",
    "",
    `- [Home](${url("/")}) - overview of the research program and collaboration direction.`,
    `- [Lagging Theory](${url("/concepts/lagging-theory/")}) - primary definition and diagnostic criteria.`,
    `- [Glossary](${url("/glossary/")}) - technical definitions for Lagging Darcy Law, hydrologic memory, model equivalence, and decision non-equivalence.`,
    `- [Decision Lab](${url("/decision-lab/")}) - public screening tools for testing when lag-aware aquifer test interpretation should be considered.`,
    `- [Open Tools](${url("/tools/")}) - selected public demonstrators, research code, archival analytical code, and collaboration routes with stated scope.`,
    `- [Lagging pumping-test demo](${url("/concepts/lagging-theory/#lagging-pumping-demo")}) - calculation-backed teaching example for constant-rate pumping response with separated flux and gradient lags.`,
    `- [When Does a Pumping Test Need Lagging Darcy Law?](${url("/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/")}) - validation criteria for deciding when lagging interpretation is necessary.`,
    `- [Delayed Hydraulic Response](${url("/concepts/groundwater-memory/")}) - response persistence and non-instantaneous recovery.`,
    `- [Transformation Uncertainty](${url("/concepts/transformation-uncertainty/")}) - model-to-parameter and model-to-decision uncertainty.`,
    `- [Groundwater model review](${url("/services/groundwater-decision-reliability-audit/")}) - review of field data, model assumptions, and prediction uncertainty.`,
    `- [Collaborate](${url("/collaborate/")}) - collaboration entry point for groundwater and subsurface energy teams.`,
    "",
    "## Canonical Glossary Definitions",
    "",
    ...glossaryEntries.map((entry) => `- ${entry.term}: ${entry.shortDefinition}`),
    "",
    "## Canonical Answer Blocks",
    "",
    "These summaries describe the physical mechanisms and link to the relevant studies.",
    "",
    "## Research Q&A",
    "",
    ...canonicalAnswers.map(
      (entry) => `- ${entry.question} ${entry.shortAnswer} Evidence: ${url(entry.evidencePage)}`,
    ),
    "",
    "## Open Tools",
    "",
    ...openTools.map(
      (tool) => `- [${tool.title}](${tool.links[0]?.external ? tool.links[0].href : url(tool.links[0]?.href ?? "/tools/")}) - ${tool.tier}; ${tool.maturity}`,
    ),
    "",
    "## Concepts",
    "",
    ...concepts.map(
      (entry) => `- [${entry.data.title}](${url(`/concepts/${entry.id}/`)}) - ${entry.data.subtitle}`,
    ),
    "",
    "## Recent Field Notes",
    "",
    ...notes.map(
      (entry) => `- [${entry.data.title}](${url(`/field-notes/${entry.id}/`)}) - ${entry.data.subtitle}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
