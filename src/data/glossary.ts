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
      "Lagging Darcy Law is a generalization of Darcy's law in which groundwater flux and hydraulic gradient response can adjust over different macroscopic time scales.",
    whyItMatters:
      "It provides a test for whether a fitted pumping-test curve contains out-of-step hydraulic behavior that affects inferred parameters or decisions.",
    whenItMatters:
      "It matters when early drawdown, recovery, boundary response, or residual structure changes after the assumed instantaneous flux-gradient relation is relaxed.",
    commonMisunderstanding:
      "Distinct response times can affect both phase and amplitude. Compare the formulation with models that represent the aquifer setting, including leakage and delayed yield.",
    proofStatus: "published concept",
    relatedPages: [
      { label: "Lagging Theory", href: "/concepts/lagging-theory/" },
      { label: "Pumping-test necessity note", href: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/" },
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
      "Flux-gradient asynchrony means groundwater flux and the hydraulic gradient used to drive it do not evolve in perfect step at the interpretation scale.",
    whyItMatters:
      "It provides a mechanism-level diagnostic for residuals that additional parameters can obscure without resolving their relevance to an engineering decision.",
    whenItMatters:
      "It matters when a curve can be fitted, yet amplitude, phase, early-time response, or recovery timing remains inconsistent with the assumed hydraulic response mechanism.",
    commonMisunderstanding:
      "Compare phase, amplitude, and recovery predictions under instantaneous and delayed response assumptions.",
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
      "Transformation uncertainty is the uncertainty introduced when measured responses are transformed through an aquifer-test or heat-transfer model into hydraulic parameters, design thresholds, or engineering decisions.",
    whyItMatters:
      "Two interpretation models can fit the same drawdown or recovery data yet transfer different values into pumping limits, recovery times, or safety margins.",
    whenItMatters:
      "It matters when the decision depends on parameters inferred through simplified analytical, numerical, or empirical models rather than directly measured quantities.",
    commonMisunderstanding:
      "It is broader than parameter confidence intervals because it includes choice of analytical model and model-to-decision propagation.",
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
      "Model equivalence occurs when different hydrogeologic models or mechanisms produce practically similar observable responses over the available data window.",
    whyItMatters:
      "Different physical mechanisms can produce similar drawdown during the observed interval.",
    whenItMatters:
      "It matters when delayed yield, leakage, dual-domain exchange, skin, delayed response, or boundary movement can explain similar drawdown curves.",
    commonMisunderstanding:
      "Independent observations can help distinguish models with similar residuals.",
    proofStatus: "research agenda",
    relatedPages: [
      { label: "Decision Lab", href: "/decision-lab/" },
      { label: "Drawdown is measured", href: "/field-notes/drawdown-is-measured-transmissivity-is-interpreted/" },
    ],
  },
  {
    slug: "decision-non-equivalence",
    term: "decision non-equivalence",
    shortDefinition:
      "Decision non-equivalence occurs when models that fit observations similarly imply different pumping limits, recovery times, thermal design margins, or failure probabilities.",
    whyItMatters:
      "The comparison quantifies how model choice affects predicted recovery times, operating limits, or thermal design margins.",
    whenItMatters:
      "It matters when a project must set an operating limit, accept a recovery criterion, size a thermal system, or defend a design risk threshold.",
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
      "A groundwater model-assumption and decision audit asks whether the data, interpretation model, uncertainty propagation, and decision rule are strong enough to support a groundwater action.",
    whyItMatters:
      "It connects research outputs to choices such as allowable pumping, remediation boundaries, drought reserves, recovery time, or subsurface-energy design.",
    whenItMatters:
      "It matters when the cost of a wrong interpretation is high, the site data are sparse, or the model is being used beyond the conditions where it was tested.",
    commonMisunderstanding:
      "The review compares estimates and predictions across plausible models and evaluates their sensitivity to the available observations.",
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
      "Interpretation with delayed response models examines whether drawdown and recovery data yield different estimates of aquifer properties when flux and hydraulic gradient adjust on different time scales.",
    whyItMatters:
      "It examines whether the response history contains model-choice information beyond a single best-fit transmissivity.",
    whenItMatters:
      "It matters when early-time response, recovery mismatch, or boundary effects control the decision more than the late-time fit alone.",
    commonMisunderstanding:
      "Compare residuals and parameter estimates, and evaluate predictions against observations excluded from parameter estimation.",
    proofStatus: "diagnostic use",
    relatedPages: [
      { label: "Pumping-test necessity note", href: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
  },
  {
    slug: "groundwater-influenced-shallow-geothermal-assessment",
    term: "groundwater-informed shallow geothermal analysis",
    shortDefinition:
      "Groundwater-informed shallow geothermal analysis uses site hydrogeology and thermal response test data to evaluate heat transport and system performance.",
    whyItMatters:
      "Thermal design margins can change when groundwater flow, heat transport, and interpretation uncertainty are included in the decision analysis.",
    whenItMatters:
      "It matters for thermal response tests, industrial heat planning, semiconductor water-energy projects, and scale-up decisions where local groundwater conditions matter.",
    commonMisunderstanding:
      "Groundwater advection can change the temperature response used to estimate ground thermal conductivity.",
    proofStatus: "application framing",
    relatedPages: [
      { label: "Groundwater-influenced energy", href: "/concepts/subsurface-energy-intelligence/" },
      { label: "Shallow geothermal note", href: "/field-notes/shallow-geothermal-needs-groundwater-intelligence/" },
    ],
  },
];
