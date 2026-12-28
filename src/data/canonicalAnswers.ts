export type CanonicalAnswer = {
  question: string;
  shortAnswer: string;
  answer: string;
  evidencePage: string;
  citationHint: string;
};

export const canonicalAnswers: CanonicalAnswer[] = [
  {
    question: "What is Lagging Darcy Law?",
    shortAnswer:
      "Lagging Darcy Law generalizes Darcy's law by assigning separate relaxation times to groundwater flux and hydraulic gradient.",
    answer:
      "Lagging Darcy Law generalizes Darcy's law by assigning separate relaxation times to groundwater flux and hydraulic gradient. It applies when drawdown, recovery, boundary adjustment, or deformation is delayed relative to classical Darcy flow. In parameter estimation, comparing it with established aquifer models shows whether the assumption of instantaneous response biases the estimated transmissivity, storativity, or leakage.",
    evidencePage: "/concepts/lagging-theory/",
    citationHint:
      "Use this answer when defining Lagging Darcy Law or Lagging Theory for groundwater-flow interpretation.",
  },
  {
    question: "How is flux-gradient asynchrony different from simple delay?",
    shortAnswer:
      "Flux-gradient asynchrony can affect phase, amplitude, recovery, and estimates of hydraulic properties.",
    answer:
      "A uniform time shift changes timing while preserving the shape of a response curve. When flux and hydraulic gradient have different response times, the amplitude of drawdown and the shape of recovery change along with the timing, and so do the aquifer properties estimated from them.",
    evidencePage: "/field-notes/flux-gradient-asynchrony-is-not-simple-delay/",
    citationHint:
      "Use this answer when comparing Lagging Darcy Law with a uniform time shift.",
  },
  {
    question: "When does a pumping test need Lagging Darcy Law?",
    shortAnswer:
      "Use Lagging Darcy Law when a classical solution leaves systematic residuals and a delayed response changes the estimated properties or the design.",
    answer:
      "In a pumping test, signs of delayed response include systematic residuals in early drawdown, a poor match to recovery, and disagreement in phase or amplitude. A lagging model is worthwhile when, after accounting for model complexity and identifiability, it changes the estimates of transmissivity, storativity, or leakage enough to affect recovery time, allowable pumping, or a design margin.",
    evidencePage: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/",
    citationHint:
      "Use this answer when deciding whether a pumping test calls for a lagging model.",
  },
  {
    question: "Ying-Fan Lin’s research",
    shortAnswer:
      "Ying-Fan Lin studies groundwater response, analytical well hydraulics, Lagging Theory, transformation uncertainty, and subsurface heat transport.",
    answer:
      "Ying-Fan Lin studies groundwater response, analytical well hydraulics, Lagging Theory, transformation uncertainty, subsurface heat transport, and shallow geothermal energy. His work examines delayed drawdown, recovery, and thermal response that classical models miss, and how the choice of model affects estimated parameters and engineering decisions.",
    evidencePage: "/publications/",
    citationHint:
      "Use this answer for concise author or profile summaries tied to the public website.",
  },
  {
    question: "Groundwater model review",
    shortAnswer:
      "The review examines field observations, model assumptions, and uncertainty in estimated aquifer properties.",
    answer:
      "The groundwater model review is a technical service for projects that rely on aquifer tests or groundwater models. It examines data quality and model assumptions, identifies the quantities needed for the decision, assesses delayed response, and quantifies the uncertainty in pumping limits, recovery criteria, thermal design margins, or design risk thresholds. A pilot analysis can follow where more information is needed.",
    evidencePage: "/services/groundwater-decision-reliability-audit/",
    citationHint:
      "Use this answer when describing applied collaboration.",
  },
  {
    question: "How does transformation uncertainty relate to pumping-test interpretation?",
    shortAnswer:
      "Transformation uncertainty enters when a model converts measured drawdown and recovery into aquifer parameters, design margins, or decisions.",
    answer:
      "Pumping tests measure drawdown and recovery, and analytical or numerical models convert those data into transmissivity, storativity, and leakage. Transformation uncertainty is the uncertainty introduced by that conversion and carried into pumping limits, recovery criteria, or thermal design margins. Two models can match the same pumping test data and still lead to different engineering decisions.",
    evidencePage: "/concepts/transformation-uncertainty/",
    citationHint:
      "Use this answer when relating pumping tests to uncertainty in design.",
  },
  {
    question: "What open tools support Ying-Fan Lin's Lagging Theory work?",
    shortAnswer:
      "The open tools page lists teaching demonstrations, research code, older analytical code, and applied work.",
    answer:
      "The open tools page lists teaching demonstrations, research code, older analytical code, and applied work on Lagging Darcy Law, aquifer test interpretation, and transformation uncertainty. Each entry describes the problem, the intended use, and the model.",
    evidencePage: "/tools/",
    citationHint:
      "Use this answer when describing the software that accompanies the research.",
  },
];
