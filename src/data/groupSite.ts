import type { Text } from "../lib/i18n";

export type GroupLink = {
  label: Text;
  href: string;
};

export type GroupProject = {
  id: string;
  topic: Text;
  title: Text;
  tagline: Text;
  problem: Text;
  method: Text;
  output: Text;
  people: Text[];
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
    topic: { en: "lagging theory", zh: "延遲理論" },
    title: { en: "Lagging Theory and Flux-Gradient Asynchrony", zh: "延遲理論與通量、水力梯度的非同步反應" },
    tagline: { en: "When drawdown, recovery, or hydraulic gradients evolve out of phase.", zh: "洩降、水位回復與水力梯度的變化可能不同步。" },
    problem:
      { en: "Classical aquifer test interpretation assumes that flux responds to the hydraulic gradient at once.", zh: "古典的含水層試驗判釋假設通量隨水力梯度立即反應。" },
    method:
      { en: "Develop lagging analytical models and compare them with classical solutions in well hydraulics.", zh: "推導延遲解析模式，並與井水力學的古典解比較。" },
    output:
      { en: "Criteria for deciding when a pumping test calls for a lagging model.", zh: "判斷抽水試驗何時需要延遲模式的準則。" },
    people: [{ en: "Ying-Fan Lin", zh: "林穎凡" }, { en: "Barret L. Kurylyk", zh: "Barret L. Kurylyk" }, { en: "student projects", zh: "學生研究" }],
    links: [
      { label: { en: "Concept", zh: "概念文章（英文）" }, href: "/concepts/lagging-theory/" },
      { label: { en: "Decision Lab", zh: "決策實驗室（英文）" }, href: "/decision-lab/" },
    ],
    accent: "teal",
  },
  {
    id: "transformation-uncertainty",
    topic: { en: "transformation uncertainty", zh: "轉換不確定性" },
    title: { en: "Transformation Uncertainty in Aquifer Test Interpretation", zh: "含水層試驗判釋的轉換不確定性" },
    tagline: { en: "How the choice of interpretation model affects estimates of hydraulic parameters.", zh: "判釋模式的選擇如何影響水力參數的推估值。" },
    problem:
      { en: "Different analytical models can yield different hydraulic parameters and design limits from the same drawdown data.", zh: "同一組洩降資料以不同解析模式判釋，會得到不同的水力參數與設計限值。" },
    method:
      { en: "Quantify the uncertainty in model structure, compare parameter estimates, and propagate the differences into engineering design.", zh: "量化模式結構的不確定性，比較參數推估值，並將差異傳遞到工程設計。" },
    output:
      { en: "Uncertainty ranges for pumping limits, recovery time, and thermal design margins.", zh: "抽水限值、回復時間與熱設計裕度的不確定範圍。" },
    people: [{ en: "Ying-Fan Lin", zh: "林穎凡" }],
    links: [
      { label: { en: "Concept", zh: "概念文章（英文）" }, href: "/concepts/transformation-uncertainty/" },
      { label: { en: "Open tools", zh: "開放工具（英文）" }, href: "/tools/" },
    ],
    accent: "gold",
  },
  {
    id: "groundwater-memory",
    topic: { en: "groundwater memory", zh: "地下水記憶" },
    title: { en: "Groundwater Memory and Delayed Response", zh: "地下水記憶效應與延遲反應" },
    tagline: { en: "Earlier pumping and recharge can still affect the head measured today.", zh: "過去的抽水與補注，仍可能影響今日量到的水頭。" },
    problem:
      { en: "Pumping, recharge, boundary movement, and aquitard exchange can affect head long after they occur, an effect that a single set of static parameters misses.", zh: "抽水、補注、邊界移動與阻水層的水量交換，發生後仍可能長時間影響水頭，單一組靜態參數無法描述這種效應。" },
    method:
      { en: "Use response time, recovery, and model residuals to identify delayed response in field observations.", zh: "由反應時間、水位回復與模式殘差，辨識現地觀測中的延遲反應。" },
    output:
      { en: "Guidance for recognizing memory effects that would otherwise be counted as model error.", zh: "辨識記憶效應的原則，以免將其歸為模式誤差。" },
    people: [{ en: "Ying-Fan Lin", zh: "林穎凡" }, { en: "student projects", zh: "學生研究" }],
    links: [{ label: { en: "Concept", zh: "概念文章（英文）" }, href: "/concepts/groundwater-memory/" }],
    accent: "blue",
  },
  {
    id: "thermal-response-energy",
    topic: { en: "thermal response energy", zh: "熱響應與熱能" },
    title: { en: "Groundwater Flow, Thermal Response, and Subsurface Energy", zh: "地下水流、熱響應與地下熱能" },
    tagline: { en: "Groundwater flow affects thermal response tests and the systems designed from them.", zh: "地下水流會影響熱響應試驗，以及依試驗結果設計的系統。" },
    problem:
      { en: "Groundwater flow and uncertain lithology can bias thermal response tests and the design of shallow geothermal systems and underground thermal batteries.", zh: "地下水流與不確定的岩性，可能使熱響應試驗以及淺層地熱系統、地下儲熱設施的設計產生偏差。" },
    method:
      { en: "Combine analytical solutions for heat transport with thermal response tests, groundwater flux, and transformation uncertainty.", zh: "結合熱傳解析解、熱響應試驗、地下水通量與轉換不確定性。" },
    output:
      { en: "Estimates of ground thermal conductivity and recovery time for assessing system performance as thermal loads increase.", zh: "推估地層熱傳導係數與回復時間，用以評估熱負載增加時的系統效能。" },
    people: [{ en: "Hsiang-Wen Wang", zh: "王湘雯" }, { en: "Ying-Fan Lin", zh: "林穎凡" }, { en: "external collaborators", zh: "校外合作者" }],
    links: [
      { label: { en: "Concept", zh: "概念文章（英文）" }, href: "/concepts/subsurface-energy-intelligence/" },
      { label: { en: "Collaborate", zh: "合作洽詢" }, href: "/collaborate/" },
    ],
    accent: "brick",
  },
  {
    id: "open-tools",
    topic: { en: "open tools", zh: "開放工具" },
    title: { en: "Open Tools and Decision Lab", zh: "開放工具與決策實驗室" },
    tagline: { en: "Public tools for exploring model assumptions.", zh: "用來探索模式假設的公開工具。" },
    problem:
      { en: "Collaborators often want to see how the choice of model matters before sharing project data.", zh: "合作單位在提供計畫資料之前，常希望先了解模式選擇的影響。" },
    method:
      { en: "Publish teaching demonstrations, research code, and documentation.", zh: "公開教學示範、研究程式與說明文件。" },
    output:
      { en: "A starting point for technical discussion, student training, and research collaboration.", zh: "作為技術討論、學生訓練與研究合作的起點。" },
    people: [{ en: "Ying-Fan Lin", zh: "林穎凡" }, { en: "students", zh: "學生" }],
    links: [
      { label: { en: "Tools", zh: "研究工具（英文）" }, href: "/tools/" },
      { label: { en: "Decision Lab", zh: "決策實驗室（英文）" }, href: "/decision-lab/" },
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
