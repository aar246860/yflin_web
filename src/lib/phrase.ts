// Chinese headings may only break between phrases, never inside a term.
const terms = [
  "地下水位面", "自由含水層", "侷限含水層", "未飽和層", "熱響應試驗", "熱響應", "導水係數", "儲水係數", "熱傳導係數", "水力擴散係數", "轉換不確定性", "不確定性", "非同步", "鏡像井", "井膚",
  "地下水水力學", "井水力學", "延遲理論", "延遲反應", "記憶效應", "地下水流動", "地下水", "含水層試驗", "含水層", "抽水試驗",
  "淺層地熱", "地下熱傳", "模型選擇", "判釋", "研究團隊", "研究方向", "研究合作", "水力梯度", "林穎凡",
  "研究長桌", "大亂鬥", "可驗證", "計分板", "四位數小窗", "只開始計數", "小窗",
];
const opening = /^[「『（《〈]$/;
const closing = /^[，。、；：？！」』）》〉…]+$/;
// These attach to the phrase before them.
const suffix = /^(的|了|中|時|後|上|下|內|們)$/;
// These lead into the phrase after them.
const prefix = /^(與|及|和|對|在|就|以|為|於|向|從|並)$/;
// A number stays with what it counts.
const count = /^第?[一二三四五六七八九十百兩]+$/;
const words = new Intl.Segmenter("zh-Hant", { granularity: "word" });

/** Splits Chinese text at its phrase boundaries. Joined together the pieces equal the input. */
export function phrases(text: string): string[] {
  const parts = text.split(new RegExp(`(${terms.join("|")})`)).filter(Boolean)
    .flatMap((part) => (terms.includes(part) ? [part] : [...words.segment(part)].map((word) => word.segment)));
  const out: string[] = [];
  let hold = "";
  for (const part of parts) {
    if (out.length && !hold && (closing.test(part) || suffix.test(part))) out[out.length - 1] += part;
    else if (opening.test(part) || prefix.test(part) || count.test(part)) hold += part;
    else {
      out.push(hold + part);
      hold = "";
    }
  }
  if (hold) out.push(hold);
  return out;
}

/** Groups the phrases into clauses, so a heading turns at its punctuation first. */
export function clauses(text: string): string[][] {
  const out: string[][] = [[]];
  for (const phrase of phrases(text)) {
    out.at(-1)!.push(phrase);
    if (/[，；：。！？]$/.test(phrase)) out.push([]);
  }
  return out.filter((clause) => clause.length);
}
