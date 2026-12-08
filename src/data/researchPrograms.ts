export type ResearchProgram = {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  evidence?: string;
  link: string;
  tone: "water" | "lag" | "uncertainty" | "thermal";
};

export const researchPrograms: ResearchProgram[] = [
  {
    id: "analytical-well-hydraulics",
    number: "01",
    title: "Analytical well hydraulics",
    shortTitle: "Well hydraulics",
    description:
      "Exact and semi-analytical solutions for radial flow during pumping in aquifers with streams, faults, or coastal boundaries and near wells with storage or skin effects.",
    link: "/projects/",
    tone: "water",
  },
  {
    id: "lagging-theory",
    number: "02",
    title: "Lagging Theory and groundwater memory",
    shortTitle: "Lagging Theory",
    description:
      "We test when flux and hydraulic gradient responses evolve on different time scales, and when that distinction matters for aquifer interpretation.",
    evidence:
      "Lin and Yeh (2017) introduced a lagging formulation for drawdown in a leaky confined aquifer; later work extends the question to periodic signals and related systems.",
    link: "/concepts/lagging-theory/",
    tone: "lag",
  },
  {
    id: "transformation-uncertainty",
    number: "03",
    title: "Transformation uncertainty in aquifer test interpretation",
    shortTitle: "Transformation uncertainty",
    description:
      "We compare estimates of hydraulic and thermal properties obtained by applying different analytical models to the same field observations.",
    evidence:
      "Field case studies and synthetic numerical simulations quantify the effect of model choice.",
    link: "/concepts/transformation-uncertainty/",
    tone: "uncertainty",
  },
  {
    id: "subsurface-energy",
    number: "04",
    title: "Subsurface thermal systems and shallow geothermal energy",
    shortTitle: "Subsurface energy",
    description:
      "We study how groundwater flow and heat storage in boreholes affect thermal response tests and shallow geothermal system design.",
    evidence:
      "Recent work includes Wang et al. (2026), Case Studies in Thermal Engineering, DOI 10.1016/j.csite.2026.107695, together with analytical studies of subsurface heat transport.",
    link: "/concepts/subsurface-energy-intelligence/",
    tone: "thermal",
  },
];
