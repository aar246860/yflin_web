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
      "Classical aquifer test interpretation often assumes the flux-gradient relation is instantaneous at the scale of analysis.",
    method:
      "Develop lag-aware analytical models and compare them with classical well-hydraulic interpretations.",
    output:
      "Criteria for deciding when a lag-aware analytical model should be tested before parameter transfer.",
    people: ["Ying-Fan Lin", "Barret L. Kurylyk", "student project lines"],
    links: [
      { label: "Concept", href: "/concepts/lagging-theory/" },
      { label: "Decision demo", href: "/decision-lab/" },
    ],
    accent: "teal",
  },
  {
    id: "transformation-uncertainty",
    title: "Transformation Uncertainty in Aquifer test interpretation",
    tagline: "Drawdown is observed; hydraulic parameters are estimated with an interpretation model.",
    problem:
      "Different analytical models can translate the same field response into different hydraulic parameters and decision limits.",
    method:
      "Assess model-form uncertainty, compare parameter transformations, and propagate differences to engineering decision variables.",
    output:
      "Model-dependent uncertainty ranges for pumping limits, recovery time, thermal margins, and risk buffers.",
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
    tagline: "Past forcing can remain visible in present hydraulic signals.",
    problem:
      "Pumping, recharge, boundary movement, and aquitard exchange can leave timing structure that is lost in static parameter summaries.",
    method:
      "Use response timing, recovery behavior, and analytical-model residuals to separate observations from interpreted parameters.",
    output:
      "A practical basis for examining memory effects before they enter model error without being identified.",
    people: ["Ying-Fan Lin", "student exploratory projects"],
    links: [{ label: "Concept", href: "/concepts/groundwater-memory/" }],
    accent: "blue",
  },
  {
    id: "thermal-response-energy",
    title: "Groundwater-Informed Thermal Response and Subsurface Energy",
    tagline: "Thermal response tests require groundwater context before scale-up.",
    problem:
      "TRT interpretation, shallow geothermal design, and underground thermal batteries can be distorted by groundwater movement and lithologic uncertainty.",
    method:
      "Connect analytical heat transport, TRT interpretation, groundwater flux, and transformation uncertainty.",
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
    tagline: "Public tools for examining assumptions before confidential analysis begins.",
    problem:
      "Collaborators often need to see why an interpretation choice matters before sharing full project data.",
    method:
      "Publish bounded teaching demonstrations, assessment of model assumptions, and documentation that states each tool's scope.",
    output:
      "A safer entry point for technical briefs, student training, and research collaboration.",
    people: ["Ying-Fan Lin", "student training line"],
    links: [
      { label: "Tools", href: "/tools/" },
      { label: "Decision Lab", href: "/decision-lab/" },
    ],
    accent: "blue",
  },
];

export const trainingModules: TrainingModule[] = [
  {
    title: "Aquifer test interpretation Bootcamp",
    audience: "New students and collaborators",
    outcome: "Read drawdown and recovery data as model-dependent evidence rather than fitted curves alone.",
    format: "Short lessons, worked examples, and model assessment",
    link: "/concepts/lagging-theory/",
  },
  {
    title: "Transformation-Uncertainty Practice",
    audience: "Students working on pumping tests, TRT, or decision propagation",
    outcome: "Separate measured response, choice of analytical model, inferred parameters, and decision variables.",
    format: "Decision checklist and reproducible mini-cases",
    link: "/concepts/transformation-uncertainty/",
  },
  {
    title: "Research Writing and Evidence Discipline",
    audience: "Students preparing manuscripts, posters, and technical briefs",
    outcome: "Explain results with equations, observations, figures, and numerical examples.",
    format: "Manuscript drafting, figure review, and source tracing",
    link: "/field-notes/",
  },
  {
    title: "AI-Supported Research Practice",
    audience: "Students learning AI-assisted research and academic writing",
    outcome: "Use AI tools to examine drafts while keeping confidential material, unsupported claims, and unchecked figures out of manuscripts.",
    format: "Draft review, repository hygiene, and handoff notes",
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
