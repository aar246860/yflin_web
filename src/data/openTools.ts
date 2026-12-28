export type ToolTier =
  | "Public demonstrator"
  | "Research code"
  | "Archival code"
  | "Collaboration route";

export type ToolMaturity =
  | "teaching demo"
  | "research release"
  | "prototype"
  | "archival artifact"
  | "service route";

export type ToolLink = {
  label: string;
  href: string;
  kind: "demo" | "github" | "paper" | "service" | "docs";
  external?: boolean;
};

export type OpenTool = {
  id: string;
  title: string;
  tier: ToolTier;
  maturity: ToolMaturity;
  summary: string;
  problem: string;
  useWhen: string;
  claimBoundary: string;
  evidence: string;
  language?: string;
  license?: string;
  links: ToolLink[];
  tags: string[];
};

export const tierFilters = [
  "All",
  "Public demonstrator",
  "Research code",
  "Archival code",
  "Collaboration route",
] as const;

// Public-facing selection only.
// Intentionally held back from the website until their release boundary is clearer:
// TRUST-K, 3D Lagging Darcy research release, PyLaggingPump, WRRlag,
// and WellTestAI agent skill template.
export const openTools: OpenTool[] = [
  {
    id: "normalized-ldl-response",
    title: "Normalized drawdown animation",
    tier: "Public demonstrator",
    maturity: "teaching demo",
    summary:
      "A normalized drawdown curve, computed in the browser, that becomes S-shaped when the lag of the drawdown gradient (τ_s) exceeds the flux lag (τ_q).",
    problem:
      "Shows how a lag between flux and gradient changes the shape of a drawdown curve as well as its timing.",
    useWhen:
      "A first introduction to Lagging Darcy Law for students and collaborators.",
    claimBoundary:
      "Line-source solution without wellbore storage or skin.",
    evidence:
      "A normalized special case of the Lin and Yeh (2017) solution.",
    links: [
      {
        label: "Open demo",
        href: "/concepts/transformation-uncertainty/#normalized-ldl-demo",
        kind: "demo",
      },
      {
        label: "Concept page",
        href: "/concepts/transformation-uncertainty/",
        kind: "docs",
      },
    ],
    tags: ["Lagging Darcy Law", "normalized response", "teaching calculation"],
  },
  {
    id: "lagging-pumping-test-demo",
    title: "Lagging pumping test demo",
    tier: "Public demonstrator",
    maturity: "teaching demo",
    summary:
      "An interactive constant-rate pumping test that compares classical and lagging drawdown.",
    problem:
      "Shows how separate lags in flux and gradient change early drawdown and its timing.",
    useWhen:
      "Useful before discussing whether a pumping test calls for a lagging model.",
    claimBoundary:
      "Line-source solution; wellbore storage and finite well radius are omitted.",
    evidence:
      "Available on the Lagging Theory page.",
    links: [
      { label: "Open demo", href: "/concepts/lagging-theory/#lagging-pumping-demo", kind: "demo" },
      {
        label: "Validation note",
        href: "/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/",
        kind: "docs",
      },
    ],
    tags: ["pumping test", "early residual", "assessment of model structure"],
  },
  {
    id: "ldl-necessity-checker",
    title: "Lagging Darcy Law Assessment",
    tier: "Public demonstrator",
    maturity: "teaching demo",
    summary:
      "A qualitative tool that compares the duration of a pumping test with the expected time scale of delayed response.",
    problem:
      "Combines pumping, observation, and recovery durations with the lag time, boundary response, residual pattern, and type of decision.",
    useWhen:
      "Useful for judging whether a conventional interpretation is a good starting point.",
    claimBoundary:
      "Qualitative assessment based on time scales and boundary conditions.",
    evidence:
      "Available on the Decision Lab page.",
    links: [
      { label: "Open tool", href: "/decision-lab/#ldl-necessity-checker", kind: "demo" },
      { label: "Decision Lab", href: "/decision-lab/", kind: "docs" },
    ],
    tags: ["screening", "decision variable", "lagging model"],
  },
  {
    id: "trust-tc",
    title: "TRUST-TC",
    tier: "Research code",
    maturity: "research release",
    summary:
      "A Python tool, under the MIT license, that estimates transformation uncertainty in the interpretation of thermal response tests.",
    problem:
      "Converts apparent estimates from thermal response tests into uncertainty intervals, reliability classes, and reference factors for geothermal design.",
    useWhen:
      "For thermal response tests used in the design of shallow geothermal systems.",
    claimBoundary:
      "The repository contains software, documentation, tests, a calibration table, and small examples.",
    evidence:
      "Repository documentation is current as of 2026-06-20.",
    language: "Python",
    license: "MIT",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/aar246860/trust-tc",
        kind: "github",
        external: true,
      },
      {
        label: "Energy concept",
        href: "/concepts/subsurface-energy-intelligence/",
        kind: "docs",
      },
    ],
    tags: ["TRT", "thermal conductivity", "transformation uncertainty"],
  },
  {
    id: "mathematica-sdr",
    title: "Mathematica stream-depletion code",
    tier: "Archival code",
    maturity: "archival artifact",
    summary:
      "Mathematica notebook for evaluating drawdown in a solution for stream depletion.",
    problem:
      "Makes the code of an earlier analytical solution available.",
    useWhen:
      "For readers who want to evaluate or inspect the solution in Mathematica.",
    claimBoundary:
      "Archived notebook.",
    evidence:
      "Repository documentation is current as of 2026-06-20.",
    language: "Mathematica",
    license: "No license asserted in GitHub metadata",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/aar246860/Mathematica-Code-SDR",
        kind: "github",
        external: true,
      },
    ],
    tags: ["stream depletion", "Mathematica", "analytical solution"],
  },
  {
    id: "approximate-ana-flow",
    title: "ApproximateAnaFlow",
    tier: "Archival code",
    maturity: "archival artifact",
    summary:
      "Python scripts for approximate Zech solutions under constant-rate and constant-head pumping in confined aquifers.",
    problem:
      "Evaluates analytical solutions for pumping in confined aquifers.",
    useWhen:
      "For readers interested in earlier approximate solutions.",
    claimBoundary:
      "Archived standalone scripts.",
    evidence:
      "Repository documentation is current as of 2026-06-20.",
    language: "Python",
    license: "No license asserted in GitHub metadata",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/aar246860/ApproximateAnaFlow",
        kind: "github",
        external: true,
      },
    ],
    tags: ["confined aquifer", "Zech solution", "Python scripts"],
  },
  {
    id: "decision-reliability-audit",
    title: "Groundwater model review",
    tier: "Collaboration route",
    maturity: "service route",
    summary:
      "A structured review of the data, interpretation models, and uncertainty behind a groundwater decision.",
    problem:
      "Applies these methods to project data in confidence.",
    useWhen:
      "For consultants, industrial teams, or agencies planning a larger groundwater or subsurface energy study.",
    claimBoundary:
      "Applied collaboration, arranged by project.",
    evidence:
      "Described on the review page.",
    links: [
      {
        label: "Open page",
        href: "/services/groundwater-decision-reliability-audit/",
        kind: "service",
      },
      { label: "Collaborate", href: "/collaborate/", kind: "service" },
    ],
    tags: ["model assumptions", "audit", "pilot analysis"],
  },
];
