// Chinese headings may only break between phrases, never inside a term.
const terms = [
  "地下水水力學", "井水力學", "延遲理論", "延遲反應", "記憶效應", "地下水流動", "地下水", "含水層試驗", "含水層", "抽水試驗", "熱響應試驗",
  "淺層地熱", "地下熱傳", "模型選擇", "判釋", "研究團隊", "研究方向", "研究合作", "水力梯度", "林穎凡",
];
const opening = /^[「『（《〈]$/;
const closing = /^[，。、；：？！」』）》〉…]+$/;
// These attach to the phrase before them.
const suffix = /^(的|了|中|時|後|上|下|內|們)$/;
// These lead into the phrase after them.
const prefix = /^(與|及|和|對|在|就|以|為|於|向|從|並)$/;
const words = new Intl.Segmenter("zh-Hant", { granularity: "word" });

/** Splits Chinese text at its phrase boundaries. Joined together the pieces equal the input. */
export function phrases(text: string): string[] {
  const parts = text.split(new RegExp(`(${terms.join("|")})`)).filter(Boolean)
    .flatMap((part) => (terms.includes(part) ? [part] : [...words.segment(part)].map((word) => word.segment)));
  const out: string[] = [];
  let hold = "";
  for (const part of parts) {
    if (out.length && !hold && (closing.test(part) || suffix.test(part))) out[out.length - 1] += part;
    else if (opening.test(part) || prefix.test(part)) hold += part;
    else {
      out.push(hold + part);
      hold = "";
    }
  }
  if (hold) out.push(hold);
  return out;
}
