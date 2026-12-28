import { studies, type PilotId } from "./sci/catalog";
import { pageIsChinese } from "./ui-text";

/** On a Chinese page, puts the Chinese words in place of the English ones that the figures draw. */
export async function translateScience() {
  if (!pageIsChinese()) return;
  const stages = [...document.querySelectorAll<HTMLElement>("[data-sci]:not([data-zh])")];
  if (!stages.length) return;
  for (const stage of stages) stage.dataset.zh = "";
  const { scienceTerms, scienceZh } = await import("../data/scienceZh");
  for (const stage of stages) {
    const id = stage.dataset.sci as PilotId;
    const terms = new Map(Object.entries(scienceTerms));
    studies[id].story.forEach((sentence, i) => terms.set(sentence, scienceZh[id].story[i]));
    const inChinese = (text: string) => terms.get(text) ?? text.replace(/^exaggerated ([\d.]+)×$/, "放大 $1 倍");
    const button = stage.querySelector(".sci-play")!;
    function translate() {
      const words = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
      for (let node = words.nextNode() as Text | null; node; node = words.nextNode() as Text | null) {
        const text = inChinese(node.data);
        if (text !== node.data) node.data = text;
      }
      const label = inChinese(button.getAttribute("aria-label")!);
      if (label !== button.getAttribute("aria-label")) button.setAttribute("aria-label", label);
    }
    new MutationObserver(translate).observe(stage, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label"] });
    translate();
  }
}
