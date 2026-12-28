import type { Text } from "./i18n";

/** Texts that scripts write into the page after it has loaded. */
const texts = {
  play: { en: "Play", zh: "播放" },
  pause: { en: "Pause", zh: "暫停" },
  mute: { en: "Mute", zh: "靜音" },
  unmute: { en: "Unmute", zh: "取消靜音" },
  englishCaptions: { en: "English", zh: "英文" },
  pausePreviews: { en: "Pause previews", zh: "暫停預覽" },
  resumePreviews: { en: "Resume previews", zh: "繼續預覽" },
  pauseGlobe: { en: "Pause globe", zh: "暫停旋轉" },
  resumeGlobe: { en: "Resume globe", zh: "繼續旋轉" },
  playVideo: { en: "Play video", zh: "播放影片（英文）" },
  titleAndByline: { en: "Title & byline", zh: "標題與作者" },
  figure: { en: "Fig. ", zh: "圖 " },
  authorManuscript: { en: "Author manuscript", zh: "作者稿" },
  adapted: { en: "Adapted", zh: "改繪" },
  videoPoster: { en: "Video poster", zh: "影片封面" },
  posterFor: { en: "Video poster for ", zh: "影片封面：" },
  layeredView: { en: "Layered view", zh: "分層檢視" },
  flatView: { en: "Flat view", zh: "平面檢視" },
  islandPanels: { en: "Island aquifer, panels a and b", zh: "島嶼含水層，圖 a 與圖 b" },
  copyBibTeX: { en: "Copy BibTeX", zh: "複製 BibTeX" },
  copied: { en: "Copied", zh: "已複製" },
  bibTeXCopied: { en: "BibTeX copied.", zh: "已複製 BibTeX。" },
  copyByHand: { en: "Use your device’s Copy command to copy the selected citation.", zh: "請用裝置的複製功能，複製已選取的引用格式。" },
} satisfies Record<string, Text>;

export const pageIsChinese = () => document.documentElement.lang === "zh-Hant";
export const ui = (key: keyof typeof texts) => texts[key][pageIsChinese() ? "zh" : "en"];
