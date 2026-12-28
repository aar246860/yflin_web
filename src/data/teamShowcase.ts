import type { Text } from "../lib/i18n";

export type TeamPublicationHighlight = {
  id: string;
  date: string;
  dateLabel: Text;
  title: string;
  authors: string;
  venue: string;
  volume: string;
  doi: string;
  cover: string;
  coverWidth: number;
  coverHeight: number;
  plainLanguage: Text;
  teamContributors: string[];
};

export const teamPublicationHighlights: TeamPublicationHighlight[] = [
  {
    id: "chen-et-al-2026-non-integer-trt",
    date: "2026-03-02",
    dateLabel: { en: "March 2026", zh: "2026 年 3 月" },
    title: "Non-Integer Dimension Modeling and Sensitivity Diagnostics for Thermal Response Tests",
    authors:
      "Hao-Chu Chen, Ting-Hsuan Chang, Yueh-Chie Lee, Li-Chen Cheng, Hsiang-Wen Wang, Jui-Pin Tsai, and Ying-Fan Lin",
    venue: "Applied Thermal Engineering",
    volume: "292, 130490",
    doi: "10.1016/j.applthermaleng.2026.130490",
    cover: "/media/team-publications/non-integer-trt-cover.jpg",
    coverWidth: 900,
    coverHeight: 1200,
    plainLanguage: {
      en: "This study uses non-integer dimensions and sensitivity analysis to examine how thermal response tests vary with geometry and parameter interactions.",
      zh: "本研究以非整數維度與敏感度分析，探討熱響應試驗的結果如何隨幾何條件與參數間的交互作用而變。",
    },
    teamContributors: ["Hao-Chu Chen", "Li-Chen Cheng", "Hsiang-Wen Wang"],
  },
  {
    id: "wang-et-al-2026-grout-storage",
    date: "2026-01-10",
    dateLabel: { en: "January 2026", zh: "2026 年 1 月" },
    title:
      "Analytical Modeling of Grout Heat Storage Effects in Thermal Response Tests: Toward Faster and More Reliable Parameter Estimation",
    authors:
      "Hsiang-Wen Wang, Ying-Fan Lin, Chia-Hao Chang, Bo-Tsen Wang, Hikari Fujii, Yu-Feng Forrest Lin, Kuo-Hsin Yang, and Jui-Pin Tsai",
    venue: "Case Studies in Thermal Engineering",
    volume: "78, 107695",
    doi: "10.1016/j.csite.2026.107695",
    cover: "/media/team-publications/grout-heat-storage-cover.jpg",
    coverWidth: 900,
    coverHeight: 1229,
    plainLanguage: {
      en: "The analytical model includes heat stored in the borehole grout, which helps separate early grout effects from the later ground response used to estimate thermal properties.",
      zh: "解析模式納入鑽孔灌漿的蓄熱，因此能分開早期的灌漿影響與後期的地層反應，再以後者推估熱性質。",
    },
    teamContributors: ["Hsiang-Wen Wang"],
  },
  {
    id: "lin-cheng-2026-slug-memory",
    date: "2026-06-12",
    dateLabel: { en: "June 2026", zh: "2026 年 6 月" },
    title: "Diagnosing Apparent Hydraulic Memory in Pressurized Slug Tests With a Lagging Theory Framework",
    authors: "Ying-Fan Lin and Li-Chen Cheng",
    venue: "Advances in Water Resources",
    volume: "215, 105381",
    doi: "10.1016/j.advwatres.2026.105381",
    cover: "/media/team-publications/slug-memory-cover.jpg",
    coverWidth: 900,
    coverHeight: 1200,
    plainLanguage: {
      en: "The study uses Bayesian analysis to examine how pressure, scale, and model assumptions affect the interpretation of apparent delayed recovery.",
      zh: "本研究以貝氏分析探討壓力、尺度與模式假設如何影響表觀延遲回復的判釋。",
    },
    teamContributors: ["Li-Chen Cheng"],
  },
];
