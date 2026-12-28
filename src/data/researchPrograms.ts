export type ResearchProgram = {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  zh: { title: string; description: string; evidence?: string };
  evidence?: string;
  link: string;
  tone: "water" | "lag" | "uncertainty" | "thermal";
};

export const researchPrograms: ResearchProgram[] = [
  {
    id: "analytical-well-hydraulics",
    zh: { title: "解析井水力學", description: "我們推導解析解與半解析解，探討河川、斷層、海岸邊界、井筒儲水與井膚效應對抽水時徑向流的影響。" },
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
    zh: { title: "延遲理論與地下水記憶效應", description: "我們探討地下水通量與水力梯度在什麼條件下會以不同的速率調整，以及這項差異如何影響含水層試驗的判釋。", evidence: "Lin 與 Yeh（2017）提出滲漏侷限含水層洩降的延遲模式，後續研究再延伸至週期性水位訊號與相關系統。" },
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
    zh: { title: "含水層試驗判釋的轉換不確定性", description: "我們以不同的解析模式判釋同一組現地觀測資料，比較推估出的水力與熱傳參數。", evidence: "以現地案例與合成數值模擬，量化模式選擇造成的差異。" },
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
    zh: { title: "地下熱傳與淺層地熱", description: "我們研究地下水流動與鑽孔蓄熱如何影響熱響應試驗與淺層地熱系統的設計。", evidence: "近期成果包括 Wang 等人（2026）發表於 Case Studies in Thermal Engineering 的論文（DOI 10.1016/j.csite.2026.107695），以及多項地下熱傳的解析研究。" },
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
