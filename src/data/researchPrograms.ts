export type ResearchProgram = {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  zh: { title: string; description: string };
  evidence?: string;
  link: string;
  tone: "water" | "lag" | "uncertainty" | "thermal";
};

export const researchPrograms: ResearchProgram[] = [
  {
    id: "analytical-well-hydraulics",
    zh: { title: "解析井水力學", description: "我們推導解析解與半解析解，探討河川、斷層、海岸邊界、井筒儲水與井壁表層對抽水時徑向流動的影響。" },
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
    zh: { title: "延遲理論與地下水記憶效應", description: "我們探討地下水通量與水力梯度在什麼條件下會以不同的速率調整，以及這項差異如何影響含水層試驗的判釋。" },
    number: "02",
    title: "Lagging Theory and groundwater memory",
    shortTitle: "Lagging Theory",
    description:
      "We study when groundwater flux and hydraulic gradient respond on different time scales, and how the difference affects aquifer test interpretation.",
    evidence:
      "Lin and Yeh (2017) introduced a lagging formulation for drawdown in a leaky confined aquifer; later work extends the question to periodic signals and related systems.",
    link: "/concepts/lagging-theory/",
    tone: "lag",
  },
  {
    id: "transformation-uncertainty",
    zh: { title: "模型選擇對含水層試驗判釋的影響", description: "將不同解析模型應用於同一組現地觀測資料，比較估算出的水力與熱傳參數。" },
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
    zh: { title: "地下熱傳與淺層地熱", description: "我們研究地下水流動與鑽孔蓄熱如何影響熱響應試驗的判釋與淺層地熱系統的設計。" },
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
