export type GroupLink = {
  label: string;
  href: string;
};

export type GroupProject = {
  id: string;
  title: string;
  tagline: string;
  problem: string;
  method: string;
  output: string;
  people: string[];
  links: GroupLink[];
  accent: "teal" | "blue" | "gold" | "brick";
};

export type TrainingModule = {
  title: string;
  audience: string;
  outcome: string;
  format: string;
  link: string;
};

export type ActivityPhoto = {
  width: number;
  height: number;
  zh: { label: string; alt: string };
  src: string;
  alt: string;
  label: string;
};

export const groupProjects: GroupProject[] = [
  {
    id: "lagging-theory",
    title: "Lagging Theory and Flux-Gradient Asynchrony",
    tagline: "When drawdown, recovery, or hydraulic gradients evolve out of phase.",
    problem:
      "Classical aquifer test interpretation assumes that flux responds to the hydraulic gradient at once.",
    method:
      "Develop lagging analytical models and compare them with classical solutions in well hydraulics.",
    output:
      "Criteria for deciding when a pumping test calls for a lagging model.",
    people: ["Ying-Fan Lin", "Barret L. Kurylyk", "student projects"],
    links: [
      { label: "Concept", href: "/concepts/lagging-theory/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
    accent: "teal",
  },
  {
    id: "transformation-uncertainty",
    title: "Transformation Uncertainty in Aquifer Test Interpretation",
    tagline: "How the choice of interpretation model affects estimates of hydraulic parameters.",
    problem:
      "Different analytical models can yield different hydraulic parameters and design limits from the same drawdown data.",
    method:
      "Quantify the uncertainty in model structure, compare parameter estimates, and propagate the differences into engineering design.",
    output:
      "Uncertainty ranges for pumping limits, recovery time, and thermal design margins.",
    people: ["Ying-Fan Lin"],
    links: [
      { label: "Concept", href: "/concepts/transformation-uncertainty/" },
      { label: "Open tools", href: "/tools/" },
    ],
    accent: "gold",
  },
  {
    id: "groundwater-memory",
    title: "Groundwater Memory and Delayed Response",
    tagline: "Earlier pumping and recharge can still affect the head measured today.",
    problem:
      "Pumping, recharge, boundary movement, and aquitard exchange can affect head long after they occur, an effect that a single set of static parameters misses.",
    method:
      "Use response time, recovery, and model residuals to identify delayed response in field observations.",
    output:
      "Guidance for recognizing memory effects that would otherwise be counted as model error.",
    people: ["Ying-Fan Lin", "student projects"],
    links: [{ label: "Concept", href: "/concepts/groundwater-memory/" }],
    accent: "blue",
  },
  {
    id: "thermal-response-energy",
    title: "Groundwater Flow, Thermal Response, and Subsurface Energy",
    tagline: "Groundwater flow affects thermal response tests and the systems designed from them.",
    problem:
      "Groundwater flow and uncertain lithology can bias thermal response tests and the design of shallow geothermal systems and underground thermal batteries.",
    method:
      "Combine analytical solutions for heat transport with thermal response tests, groundwater flux, and transformation uncertainty.",
    output:
      "Estimates of ground thermal conductivity and recovery time for assessing system performance as thermal loads increase.",
    people: ["Hsiang-Wen Wang", "Ying-Fan Lin", "external collaborators"],
    links: [
      { label: "Concept", href: "/concepts/subsurface-energy-intelligence/" },
      { label: "Collaborate", href: "/collaborate/" },
    ],
    accent: "brick",
  },
  {
    id: "open-tools",
    title: "Open Tools and Decision Lab",
    tagline: "Public tools for exploring model assumptions.",
    problem:
      "Collaborators often want to see how the choice of model matters before sharing project data.",
    method:
      "Publish teaching demonstrations, research code, and documentation.",
    output:
      "A starting point for technical discussion, student training, and research collaboration.",
    people: ["Ying-Fan Lin", "students"],
    links: [
      { label: "Tools", href: "/tools/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
    accent: "blue",
  },
];

export const trainingModules: TrainingModule[] = [
  {
    title: "Aquifer Test Interpretation Bootcamp",
    audience: "New students and collaborators",
    outcome: "Learn how the choice of model affects the interpretation of drawdown and recovery data.",
    format: "Short lessons, worked examples, and model assessment",
    link: "/concepts/lagging-theory/",
  },
  {
    title: "Practice in Transformation Uncertainty",
    audience: "Students working on pumping tests or thermal response tests",
    outcome: "Follow how measured drawdown, the analytical model, and estimated parameters lead to a design decision.",
    format: "Decision checklist and short case studies",
    link: "/concepts/transformation-uncertainty/",
  },
  {
    title: "Research Writing",
    audience: "Students preparing manuscripts, posters, and technical briefs",
    outcome: "Explain results with equations, observations, figures, and numerical examples.",
    format: "Manuscript drafting, figure review, and citation",
    link: "/field-notes/",
  },
  {
    title: "Research with AI Tools",
    audience: "Students learning AI-assisted research and academic writing",
    outcome: "Use AI tools to review drafts while protecting confidential material and verifying every claim and figure.",
    format: "Draft review and version control",
    link: "/tools/",
  },
];

export const conferenceTeamPhoto: ActivityPhoto = {
  src: "/media/team-life/jpgu-2026/jpgu-2026-team-selfie.jpg",
  width: 1477,
  height: 1108,
  alt: "Groundwater research team selfie outside the JpGU 2026 venue.",
  label: "Conference team",
  zh: { label: "團隊合影", alt: "研究團隊在日本地球行星科學聯合會年會會場外自拍。" },
};

export const activityPhotos: ActivityPhoto[] = [
  conferenceTeamPhoto,
  {
    src: "/media/team-life/jpgu-2026/jpgu-2026-poster-presentation.jpg",
    width: 961,
    height: 1280,
    alt: "Poster discussion at JpGU 2026.",
    label: "Poster exchange",
    zh: { label: "海報交流", alt: "與會者在年會海報前討論研究。" },
  },
  {
    src: "/media/team-life/jpgu-2026/jpgu-2026-poster-group.jpg",
    width: 961,
    height: 1280,
    alt: "Research poster group at JpGU 2026.",
    label: "Student presentations",
    zh: { label: "學生海報發表", alt: "學生與研究海報合影。" },
  },
  {
    src: "/media/team-life/jpgu-2026/jpgu-2026-team-dinner.jpg",
    width: 1477,
    height: 1108,
    alt: "Research team dinner during the JpGU 2026 trip.",
    label: "Group dinner",
    zh: { label: "團隊聚餐", alt: "研究團隊在年會期間聚餐。" },
  },
];

export const studentPublicationIds = ["2026-01-2"];
