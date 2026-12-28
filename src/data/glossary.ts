export type GlossaryEntry = {
  slug: string;
  term: string;
  shortDefinition: string;
  whyItMatters: string;
  whenItMatters: string;
  commonMisunderstanding: string;
  proofStatus: "published concept" | "diagnostic use" | "research agenda" | "application framing";
  relatedPages: Array<{ label: string; href: string }>;
};

export const glossaryEntries: GlossaryEntry[] = [
  {
    slug: "lagging-darcy-law",
    term: "Lagging Darcy Law",
    shortDefinition:
      "Lagging Darcy Law generalizes Darcy's law by assigning separate relaxation times to groundwater flux and hydraulic gradient.",
    whyItMatters:
      "It can represent delayed drawdown and recovery that a classical solution misses, and so affects the parameters estimated from a pumping test.",
    whenItMatters:
      "The effect can appear in early drawdown, in recovery, and in the response of aquifer boundaries.",
    commonMisunderstanding:
      "Distinct response times can affect both phase and amplitude. Compare the formulation with models that represent the aquifer setting, including leakage and delayed yield.",
    proofStatus: "published concept",
    relatedPages: [
      { label: "Lagging Theory", href: "/concepts/lagging-theory/" },
      { label: "When a pumping test needs lagging", href: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
  },
  {
    slug: "hydrologic-memory",
    term: "hydrologic memory",
    shortDefinition:
      "Hydrologic memory is the persistence of earlier pumping, recharge, boundary changes, or storage exchange in the current groundwater response.",
    whyItMatters:
      "Earlier pumping or recharge can affect head, flux, recovery, and temperature measured later.",
    whenItMatters:
      "The effect is relevant during prolonged recovery or when periodic head observations show a phase lag.",
    commonMisunderstanding:
      "Hydrologic memory can arise from aquitard drainage, heterogeneous flow paths, domain exchange, capillary effects, or coupled deformation.",
    proofStatus: "diagnostic use",
    relatedPages: [
      { label: "Delayed hydraulic response", href: "/concepts/groundwater-memory/" },
      { label: "Why delayed response matters", href: "/field-notes/why-groundwater-memory-matters/" },
    ],
  },
  {
    slug: "flux-gradient-asynchrony",
    term: "flux-gradient asynchrony",
    shortDefinition:
      "Flux-gradient asynchrony is a difference in response time between groundwater flux and the hydraulic gradient that drives it.",
    whyItMatters:
      "It offers a physical explanation for systematic residuals that additional parameters might otherwise absorb.",
    whenItMatters:
      "It is worth examining when a model reproduces most of a drawdown curve but misses its amplitude, phase, early-time response, or recovery.",
    commonMisunderstanding:
      "Compare predicted phase, amplitude, and recovery with and without delayed response.",
    proofStatus: "published concept",
    relatedPages: [
      { label: "Lagging Theory", href: "/concepts/lagging-theory/" },
      { label: "Flux-gradient note", href: "/field-notes/flux-gradient-asynchrony-is-not-simple-delay/" },
    ],
  },
  {
    slug: "transformation-uncertainty",
    term: "transformation uncertainty",
    shortDefinition:
      "Transformation uncertainty is the uncertainty introduced when a model converts measured drawdown or temperature into hydraulic parameters, design thresholds, or engineering decisions.",
    whyItMatters:
      "Two models can reproduce the same drawdown or recovery data yet lead to different pumping limits, recovery times, or safety margins.",
    whenItMatters:
      "It affects any decision based on parameters estimated with a model, whether analytical, numerical, or empirical.",
    commonMisunderstanding:
      "In addition to parameter confidence intervals, it covers the choice of analytical model and the propagation of parameter estimates into decisions.",
    proofStatus: "diagnostic use",
    relatedPages: [
      { label: "Transformation Uncertainty", href: "/concepts/transformation-uncertainty/" },
      { label: "Model to decision note", href: "/field-notes/from-pumping-tests-to-decision-uncertainty/" },
    ],
  },
  {
    slug: "model-equivalence",
    term: "model equivalence",
    shortDefinition:
      "Model equivalence occurs when different hydrogeologic models or mechanisms produce nearly the same response over the period of observation.",
    whyItMatters:
      "Different physical mechanisms can produce similar drawdown during the observed interval.",
    whenItMatters:
      "Delayed yield, leakage, dual-domain exchange, wellbore skin, lagging, and boundary movement can all produce similar drawdown curves.",
    commonMisunderstanding:
      "Independent observations can help distinguish models with similar residuals.",
    proofStatus: "research agenda",
    relatedPages: [
      { label: "Decision Lab", href: "/decision-lab/" },
      { label: "Estimating transmissivity", href: "/field-notes/drawdown-is-measured-transmissivity-is-interpreted/" },
    ],
  },
  {
    slug: "decision-non-equivalence",
    term: "decision non-equivalence",
    shortDefinition:
      "Decision non-equivalence occurs when models that reproduce the observations equally well imply different pumping limits, recovery times, thermal design margins, or failure probabilities.",
    whyItMatters:
      "The comparison quantifies how model choice affects predicted recovery times, operating limits, or thermal design margins.",
    whenItMatters:
      "It arises when a project sets an operating limit or recovery criterion, sizes a thermal system, or justifies a design risk threshold.",
    commonMisunderstanding:
      "Compare the spread in predictions with the tolerance for the quantity being estimated.",
    proofStatus: "research agenda",
    relatedPages: [
      { label: "Decision Lab", href: "/decision-lab/" },
      { label: "Groundwater model review", href: "/services/groundwater-decision-reliability-audit/" },
    ],
  },
  {
    slug: "groundwater-model-assumption-decision-audit",
    term: "groundwater decision reliability",
    shortDefinition:
      "Groundwater decision reliability describes how well the data, the interpretation model, and the estimated uncertainty support a groundwater management decision.",
    whyItMatters:
      "It bears on choices such as allowable pumping, remediation boundaries, drought reserves, recovery time, and the design of subsurface energy systems.",
    whenItMatters:
      "A review is most useful when errors are costly, site data are sparse, or a model is applied beyond the conditions in which it was tested.",
    commonMisunderstanding:
      "Compare estimates and predictions across plausible models and evaluate their sensitivity to the available observations.",
    proofStatus: "application framing",
    relatedPages: [
      { label: "Decision Lab", href: "/decision-lab/" },
      { label: "Groundwater model review", href: "/services/groundwater-decision-reliability-audit/" },
    ],
  },
  {
    slug: "lag-aware-pumping-test-interpretation",
    term: "pumping test interpretation with delayed response",
    shortDefinition:
      "Interpretation with delayed response estimates aquifer properties from drawdown and recovery data while allowing flux and hydraulic gradient to adjust on different time scales.",
    whyItMatters:
      "Drawdown and recovery together can help distinguish between candidate models, beyond a single estimate of transmissivity.",
    whenItMatters:
      "It is useful when early-time response, recovery, or boundary effects control the design more than late-time drawdown does.",
    commonMisunderstanding:
      "Compare residuals and parameter estimates, and evaluate predictions against observations excluded from parameter estimation.",
    proofStatus: "diagnostic use",
    relatedPages: [
      { label: "When a pumping test needs lagging", href: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
  },
  {
    slug: "groundwater-influenced-shallow-geothermal-assessment",
    term: "shallow geothermal analysis with groundwater flow",
    shortDefinition:
      "Shallow geothermal analysis with groundwater flow uses site hydrogeology and thermal response test data to evaluate heat transport and system performance.",
    whyItMatters:
      "Thermal design margins can change when groundwater flow and the uncertainty of the interpretation are included.",
    whenItMatters:
      "Applications include thermal response tests, industrial heat planning, and semiconductor water and energy projects.",
    commonMisunderstanding:
      "Groundwater advection can change the temperature response used to estimate ground thermal conductivity.",
    proofStatus: "application framing",
    relatedPages: [
      { label: "Groundwater and subsurface energy", href: "/concepts/subsurface-energy-intelligence/" },
      { label: "Shallow geothermal note", href: "/field-notes/shallow-geothermal-needs-groundwater-intelligence/" },
    ],
  },
];
