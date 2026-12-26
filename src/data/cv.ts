/** Curriculum vitae in both languages. The publication list is not kept here: it comes from the catalogue. */
export type Text = { en: string; zh: string };
type Row = { when: Text; what: Text; note?: Text };
const same = (value: string): Text => ({ en: value, zh: value });

export const cvUpdated = { iso: "2026-12", en: "December 2026", zh: "2026 年 12 月" };

export const position = {
  title: { en: "Assistant Professor", zh: "助理教授" },
  place: { en: "Department of Civil Engineering, Chung Yuan Christian University, Taiwan", zh: "中原大學土木工程學系" },
};

export const interests: Text = {
  en: "Non-equilibrium groundwater flow, Lagging Theory and well hydraulics; coastal aquifers and seawater intrusion; shallow geothermal systems, thermal response tests and coupled heat and water transport; solute transport, interpretable machine learning and reproducible computing.",
  zh: "非平衡地下水流、延遲理論與井水力學；沿海含水層與海水入侵；淺層地熱、熱響應試驗與熱、水耦合傳輸；地下水溶質傳輸、可解釋機器學習與可重現運算。",
};

export const sections: { id: string; title: Text; rows: Row[] }[] = [
  {
    id: "appointments",
    title: { en: "Appointments", zh: "學術經歷" },
    rows: [
      { when: { en: "Feb 2024 to present", zh: "2024.02 至今" }, what: { en: "Assistant Professor, Department of Civil Engineering, Chung Yuan Christian University", zh: "中原大學土木工程學系助理教授" } },
      { when: { en: "Aug 2021 to Jan 2024", zh: "2021.08 至 2024.01" }, what: { en: "Postdoctoral Researcher, National Taiwan University", zh: "國立臺灣大學博士後研究員" } },
      { when: { en: "Aug 2018 to Jul 2021", zh: "2018.08 至 2021.07" }, what: { en: "Postdoctoral Researcher, National Yang Ming Chiao Tung University", zh: "國立陽明交通大學博士後研究員" } },
    ],
  },
  {
    id: "education",
    title: { en: "Education", zh: "學歷" },
    rows: [
      {
        when: same("2018"),
        what: { en: "Ph.D., Environmental Engineering, National Yang Ming Chiao Tung University", zh: "國立陽明交通大學環境工程博士" },
        note: { en: "Dissertation: Drawdown Models for Pumping Tests in Leaky Aquifers Considering Lagging Effects. Advisor: Hund-Der Yeh.", zh: "論文：抽水試驗於滲漏含水層之洩降模式：考慮延遲效應。指導教授：葉弘德。" },
      },
      {
        when: same("2015"),
        what: { en: "M.S., Environmental Engineering, National Yang Ming Chiao Tung University", zh: "國立陽明交通大學環境工程碩士" },
        note: { en: "Thesis: Analytical Solutions for Constant-Head and Constant-Rate Pumping Tests in Radial Two-Zone Confined Aquifers.", zh: "論文：徑向雙層侷限含水層定水頭與定流量抽水試驗之解析。" },
      },
      { when: same("2013"), what: { en: "B.S., Environmental Engineering, National Cheng Kung University", zh: "國立成功大學環境工程學士" } },
    ],
  },
  {
    id: "projects",
    title: { en: "Funded projects", zh: "研究計畫" },
    rows: [
      {
        when: { en: "2026 to 2029", zh: "2026 至 2029" },
        what: { en: "Spatiotemporal lag mechanisms and a resilience assessment framework for non-equilibrium groundwater flow", zh: "非平衡態地下水流之時空延滯機制與韌性評估框架" },
        note: { en: "Principal investigator. NSTC 115-2221-E-033-018-MY3.", zh: "主持人。國科會 115-2221-E-033-018-MY3。" },
      },
      {
        when: { en: "2026 to 2027", zh: "2026 至 2027" },
        what: { en: "Computational thinking and Python visualization for groundwater-flow education", zh: "預見地下流場：結合運算思維與 Python 視覺化之教學創新" },
        note: { en: "Principal investigator. Ministry of Education Teaching Practice Research Program.", zh: "主持人。教育部教學實踐研究計畫。" },
      },
      {
        when: { en: "2025 to 2028", zh: "2025 至 2028" },
        what: { en: "Development of a high-efficiency surface-water and groundwater hydrological model for sustainable groundwater-recharge strategies", zh: "發展高效率地表地下水文模式並應用於永續地下水補注策略研析" },
        note: { en: "Co-principal investigator. NSTC 114-2221-E-002-014-MY3.", zh: "共同主持人。國科會 114-2221-E-002-014-MY3。" },
      },
      {
        when: { en: "2025 to 2026", zh: "2025 至 2026" },
        what: { en: "Innovative methods for monitoring and mapping seawater-intrusion vulnerability in Taiwan", zh: "在台灣監測與繪製海水入侵脆弱性之創新方法" },
        note: { en: "Principal investigator. NSTC 114-2221-E-033-005.", zh: "主持人。國科會 114-2221-E-033-005。" },
      },
      {
        when: { en: "2024 to 2026", zh: "2024 至 2026" },
        what: { en: "Innovative tools for coastal water-resources management using a meshfree image-well approach", zh: "沿海地區水資源管理的創新工具：基於虛井理論的無網格方法研究" },
        note: { en: "Principal investigator. NSTC 113-2222-E-033-002-MY2.", zh: "主持人。國科會 113-2222-E-033-002-MY2。" },
      },
    ],
  },
  {
    id: "honors",
    title: { en: "Honors", zh: "榮譽" },
    rows: [
      { when: same("2026"), what: { en: "University-level Benchmark Award for an Outstanding Course Teaching Plan, Chung Yuan Christian University", zh: "中原大學校級優良課程教學計畫標竿" } },
      { when: same("2025"), what: { en: "Outstanding English-Medium Instruction Teacher, Chung Yuan Christian University", zh: "中原大學全英語專業課程授課優良教師" } },
      { when: same("2024"), what: { en: "Outstanding Reviewer, Water Resources Research", zh: "Water Resources Research 傑出審查者" } },
      { when: same("2023"), what: { en: "Best Paper Award, Taiwan Agricultural Engineers Society", zh: "台灣農業工程學會論文獎" } },
      { when: same("2020"), what: { en: "Academic Research Award for Postdoctoral Researchers, Ministry of Science and Technology, Taiwan", zh: "科技部博士後研究人員學術研究獎" } },
    ],
  },
  {
    id: "service",
    title: { en: "Talks and service", zh: "演講與學術服務" },
    rows: [
      { when: same("2025"), what: { en: "Invited talks on groundwater Lagging Theory and thermal response testing, the University of Tokyo and Akita University", zh: "受邀於東京大學與秋田大學演講地下水延遲理論與熱響應試驗" } },
      { when: same("2024"), what: { en: "Invited talk on groundwater research, Lyceum of the Philippines University Cavite", zh: "受邀於菲律賓 Lyceum of the Philippines University Cavite 演講地下水研究" } },
      { when: { en: "Peer review", zh: "期刊審查" }, what: { en: "Water Resources Research, Journal of Hydrology, Advances in Water Resources, Groundwater", zh: "Water Resources Research、Journal of Hydrology、Advances in Water Resources、Groundwater" } },
    ],
  },
];
