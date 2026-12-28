import type { PilotId } from "../lib/sci/catalog";

type Three = readonly [string, string, string];
type Words = {
  heading: string;
  short: string;
  note: string;
  labels: readonly [string, string];
  acts: Three;
  story: Three;
  controls: readonly [string, string];
  scope: string;
  scale: string;
};

/** Chinese words of the three interactive figures. English words and all numbers are in lib/sci/catalog.ts. */
export const scienceZh: Record<PilotId, Words> = {
  "2025-07-8": {
    heading: "島嶼下方的淡水透鏡",
    short: "島嶼透鏡",
    note: "穩態島嶼模式",
    labels: ["島嶼平面圖", "剖面 A–A′"],
    acts: ["補注", "抽水", "鏡像井"],
    story: [
      "補注形成淡水透鏡。地下水位面高於海水面，下方的鹹淡水界面隨之加深。",
      "抽水使井附近的地下水位面下降，下方的鹹淡水界面上升。可將新的透鏡與未抽水時的輪廓比較。",
      "在海岸節點 C，外海的鏡像井抵銷抽水項與補注項，總和使該處水頭維持在海水面。",
    ],
    controls: ["補注量 R", "目標抽水量 Q"],
    scope: "兩張圖採用合成的海岸線。穩態 Dupuit 模式求解水頭平方，島外配置 128 個對數型鏡像源。淡水深度 H 依 Ghyben–Herzberg 關係計算，井孔以 4 m 正則化。Q 為目標抽水量。動畫依序顯示一系列平衡狀態。水頭的垂直比例為界面深度比例的 5.58 倍。",
    scale: "K = 12 m/d · 海水面 = 0 m · 方程式 1、2、8–9",
  },
  "2025-03-13": {
    heading: "地下水位面排水有多快？",
    short: "地下水位面",
    note: "模擬 · 雙對數座標",
    labels: ["自由含水層", "10 m 處洩降"],
    acts: ["初始水頭", "排水", "比較"],
    story: [
      "部分貫穿井開始抽水。井篩深度的壓力先下降，此時地下水位面尚無明顯變化。",
      "薄未飽和層可儲水，也可側向導水。請觀察觀測線上的地下水位面。",
      "虛線假設瞬時排水。可改變厚度 L，在相同抽水量下比較兩種預測。",
    ],
    controls: ["未飽和層厚度 L", "抽水量 Q"],
    scope: "徑向有限體積模式採用薄未飽和層的地下水位面條件，Gardner 壓力門檻相等，並與古典的比出水量邊界比較。頂部無入滲，底部無滲漏。井篩位於含水層中段。兩條曲線皆為距井 10 m 處的地下水位面。水面變動以每公尺 93 個繪圖單位表示，為飽和深度比例的 12.57 倍。薄層以 17 個單位加上每公尺 8 個單位繪製。曲線為模擬結果。",
    scale: "b = 20 m · Kᵣ = 14 m/d · K_z = 1.4 m/d · Sᵧ = 0.18 · a_c = 1/m · 方程式 15",
  },
  "2024-02-22": {
    heading: "抽水井的相位延遲",
    short: "振盪水流",
    note: "模擬 · 兩個週期",
    labels: ["侷限含水層", "3 m 處反應"],
    acts: ["施加流量", "井膚損失", "相位延遲"],
    story: [
      "井交替抽水與注水。每個週期的前後兩半，水量相等。",
      "井內儲水與井篩處的阻力會改變傳入含水層的訊號。可調整井膚因子以改變阻力。",
      "可將 3 m 處的反應與無井膚的虛線比較。角度為第一諧波的延遲，點線止於洩降峰值。",
    ],
    controls: ["週期 P", "井膚因子"],
    scope: "這個徑向波動解包含井內儲水與井篩項 S_f + D |Q|。參考解移除兩個井膚項，保留井內儲水。Q 為正表示抽水，洩降為正表示水頭下降。剖面上的水壓面以每公尺 26 個繪圖單位表示，水平方向為 36 個（0.72 倍）。計時由已穩定的週期開始。數值為合成案例。",
    scale: "Q₀ = 2 L/min · T = 0.003 m²/min · S = 0.001 · r_w = 0.08 m · D = 600 min/m³ · 方程式 4、9–11",
  },
};

/** Words that the drawings and the player write into the figures. */
export const scienceTerms: Record<string, string> = {
  Play: "播放",
  Pause: "暫停",
  "Lens depth at well": "井位透鏡深度",
  "Drawdown at 10 m": "10 m 處洩降",
  "Phase lag": "相位延遲",
  "Sea level · h = 0": "海水面 · h = 0",
  "Image wells": "鏡像井",
  Well: "抽水井",
  "Water table vertically": "地下水位面垂直",
  "Depth (m)": "深度 (m)",
  Freshwater: "淡水",
  Saltwater: "鹹水",
  "Without pumping": "未抽水",
  "128 coast nodes": "128 個海岸節點",
  "Head contours": "水頭等值線",
  "Impermeable base": "不透水底層",
  "Unsaturated zone": "未飽和層",
  "Saturated zone": "飽和層",
  Screen: "井篩",
  "10 m probe": "10 m 觀測點",
  "Initial level": "初始水位",
  "Thin zone": "薄未飽和層",
  Instantaneous: "瞬時排水",
  "Time (min) · log–log": "時間 (min) · 雙對數",
  "Confining bed": "阻水層",
  Aquifer: "含水層",
  "Static head": "靜水頭",
  Extract: "抽水",
  Extraction: "抽水",
  Injection: "注水",
  Turning: "轉向",
  Probe: "觀測點",
  Skin: "井膚",
  "Fully penetrating screen": "完全貫穿井篩",
  "+ extraction": "＋ 抽水",
  Cycles: "週期",
  "With skin": "有井膚",
  "Skin-free": "無井膚",
};
