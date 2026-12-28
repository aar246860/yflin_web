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
    "> Research website on Lagging Theory, delayed aquifer response, transformation uncertainty, subsurface heat transport, and shallow geothermal energy.",
    "",
    "## Core Definition",
    "",
    "Lagging Theory describes groundwater flow in which water flux and hydraulic gradient respond on separate time scales. The difference in response time affects both the phase and the amplitude of drawdown and recovery.",
    "Lin and Yeh (2017) developed the solution for constant-rate pumping in a leaky confined aquifer by allowing water flux and drawdown gradient to adjust out of phase.",
    "",
    "## Key Pages",
    "",
    `- [Home](${url("/")}) - overview of the research program and collaboration direction.`,
    `- [Lagging Theory](${url("/concepts/lagging-theory/")}) - definition, published cases, and criteria for use.`,
    `- [Glossary](${url("/glossary/")}) - technical definitions for Lagging Darcy Law, hydrologic memory, model equivalence, and decision non-equivalence.`,
    `- [Decision Lab](${url("/decision-lab/")}) - interactive comparison of pumping, recovery, and delayed response.`,
    `- [Open Tools](${url("/tools/")}) - teaching demonstrations, research code, and older analytical code.`,
    `- [Lagging pumping-test demo](${url("/concepts/lagging-theory/#lagging-pumping-demo")}) - interactive constant-rate pumping test with separate lags for flux and gradient.`,
    `- [When Does a Pumping Test Need Lagging Darcy Law?](${url("/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/")}) - criteria for choosing a lagging interpretation.`,
    `- [Delayed Hydraulic Response](${url("/concepts/groundwater-memory/")}) - effects of earlier pumping and recharge on head and recovery.`,
    `- [Transformation Uncertainty](${url("/concepts/transformation-uncertainty/")}) - effect of model choice on estimated parameters and design.`,
    `- [Groundwater model review](${url("/services/groundwater-decision-reliability-audit/")}) - review of field data, model assumptions, and prediction uncertainty.`,
    `- [Collaborate](${url("/collaborate/")}) - information for groundwater and subsurface energy teams.`,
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
