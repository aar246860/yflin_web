# 全站改造前盤點

基準為 `59a60a9`。由 Astro 頁面、動態 getStaticPaths、public 靜態入口與 dist 建置成品交叉盤點。路徑省略 /yflin_web 前綴。共 113 個 Astro 頁、1 個獨立科學遊戲、7 個 HTML 轉址及 1 個 Google 驗證檔。另有 /llms.txt、/llms-full.txt、/sitemap.xml、/rss.xml、/robots.txt。保留這些機器讀取端點。根目錄舊產物不屬 Pages 工作流程的 dist，維持原貌。

## 共用層及實測

- `src/layouts/BaseLayout.astro` 統一引入 SiteHeader、SiteFooter、TrackingHead 和 ClientRouter。品牌、當前節點、站內索引與導覽應有一致規格。首頁導覽在 390px 高 156px，多數內頁高 150px，遊戲介紹的碰撞使它高 451px。英文研究摘要把 Groundwater 斷字。
- 本機以 Playwright 在 1440×900 和 390×844 取得 228 張減動首屏。下表記錄手機導覽高度與完整頁高，單位為 CSS px。原檔按三位數序號及寬度命名，例如 `before/035-390.jpg`。首屏沒有文件寬度溢位，這個結果不代表排版或觸控大小合格。
- 共用字型為 Newsreader、Inter、JetBrains Mono，中文依現有系統字型回退。tokens.css 控制光譜及舞台，starwind.css 與 global.css 另有字級、空間及舊元件規則。限定變數作用域，保留科學繪圖語意。
- 共用 CSS 變數索引（222 項）
`--accent` · `--accent-foreground` · `--action-hover` · `--action-ink` · `--animate-accordion-down` · `--animate-accordion-up` · `--background` · `--bg` · `--border` · `--card` · `--card-foreground` · `--color-accent` · `--color-accent-foreground` · `--color-background` · `--color-border` · `--color-card` · `--color-card-foreground` · `--color-error` · `--color-error-foreground` · `--color-foreground` · `--color-info` · `--color-info-foreground` · `--color-input` · `--color-muted` · `--color-muted-foreground` · `--color-outline` · `--color-popover` · `--color-popover-foreground` · `--color-primary` · `--color-primary-accent` · `--color-primary-foreground` · `--color-secondary` · `--color-secondary-accent` · `--color-secondary-foreground` · `--color-sidebar` · `--color-sidebar-accent` · `--color-sidebar-accent-foreground` · `--color-sidebar-border` · `--color-sidebar-foreground` · `--color-sidebar-outline` · `--color-sidebar-primary` · `--color-sidebar-primary-foreground` · `--color-success` · `--color-success-foreground` · `--color-warning` · `--color-warning-foreground` · `--ease` · `--ease-emphasized` · `--ease-standard` · `--editorial-radius` · `--editorial-section` · `--energy-flow` · `--energy-flow-rgb` · `--error` · `--error-foreground` · `--field` · `--focus` · `--font-heading` · `--font-mono` · `--font-sans` · `--font-serif` · `--foreground` · `--gold` · `--group-border` · `--group-glow` · `--group-gray` · `--group-muted` · `--group-page` · `--group-red` · `--group-red-dark` · `--group-soft` · `--group-text` · `--group-wax` · `--info` · `--info-foreground` · `--ink` · `--input` · `--leading-body` · `--leading-display` · `--leading-record-title` · `--line` · `--motion-base` · `--motion-fast` · `--motion-reveal-distance` · `--motion-reveal-ms` · `--motion-slow` · `--muted` · `--muted-foreground` · `--on-stage` · `--on-stage-accent` · `--on-stage-muted` · `--outline` · `--page` · `--page-depth` · `--page-rgb` · `--palette-boundary` · `--palette-boundary-rgb` · `--palette-earth` · `--palette-earth-rgb` · `--palette-lag` · `--palette-lag-rgb` · `--palette-model` · `--palette-model-rgb` · `--palette-numerical` · `--palette-numerical-rgb` · `--palette-recharge` · `--palette-recharge-light` · `--palette-recharge-light-rgb` · `--palette-recharge-rgb` · `--palette-storage` · `--palette-storage-rgb` · `--palette-uncertain` · `--palette-uncertain-light` · `--palette-uncertain-light-rgb` · `--palette-uncertain-rgb` · `--palette-warm` · `--palette-warm-rgb` · `--palette-water-bright` · `--palette-water-bright-rgb` · `--palette-water-deep` · `--palette-water-deep-rgb` · `--palette-water-light` · `--palette-water-light-rgb` · `--palette-water-mid` · `--palette-water-mid-rgb` · `--paper` · `--paper-strong` · `--popover` · `--popover-foreground` · `--primary` · `--primary-accent` · `--primary-foreground` · `--radius` · `--radius-2xl` · `--radius-3xl` · `--radius-lg` · `--radius-md` · `--radius-sm` · `--radius-xl` · `--radius-xs` · `--risk-boundary` · `--risk-boundary-rgb` · `--rule` · `--rule-rgb` · `--rule-strong` · `--safe-zone` · `--secondary` · `--secondary-accent` · `--secondary-foreground` · `--shadow` · `--shadow-rgb` · `--sidebar-accent` · `--sidebar-accent-foreground` · `--sidebar-background` · `--sidebar-border` · `--sidebar-foreground` · `--sidebar-outline` · `--sidebar-primary` · `--sidebar-primary-foreground` · `--signal` · `--signal-lag` · `--signal-lag-rgb` · `--signal-measured` · `--signal-measured-rgb` · `--signal-measured-strong` · `--signal-model` · `--signal-model-rgb` · `--space-10` · `--space-12` · `--space-14` · `--space-18` · `--space-20` · `--space-28` · `--space-4` · `--space-5` · `--space-6` · `--space-8` · `--space-content-gap` · `--space-content-inline` · `--space-layout-gap` · `--space-meta-gap` · `--space-record-title-top` · `--space-section-large` · `--space-section-xlarge` · `--stage` · `--stage-edge` · `--stage-raised` · `--stage-rule` · `--sticky-header-anchor-offset` · `--story-blue` · `--story-brick` · `--story-gold` · `--story-ink` · `--story-teal` · `--success` · `--success-foreground` · `--surface` · `--surface-error` · `--surface-muted` · `--surface-rgb` · `--surface-signal` · `--surface-strong` · `--surface-strong-rgb` · `--surface-warning` · `--text` · `--text-muted` · `--text-muted-rgb` · `--text-rgb` · `--text-soft` · `--type-body-large` · `--type-caption` · `--type-display-feature` · `--type-display-page` · `--type-display-quote` · `--type-display-section` · `--type-label` · `--type-meta` · `--type-record-title` · `--uncertainty-band` · `--uncertainty-band-rgb` · `--warning` · `--warning-foreground`

## 特效與資產

| 位置 | 基準、風險與施工方向 |
| --- | --- |
| HomeResearchHero、editorial-home.ts | WebM 介紹、同視角 still、按需載入 Three.js。保留 Lenis、四階段 SVG、影片對話框與靜態 fallback。 |
| aquifer-diorama.ts、pr30/mineral.js、flow-path.js、post-fx.ts | 已有反射、剖面變形、粒子、擠出底座與選擇性泛光。補深度、邊緣光、等勢線背景，檢查資源回收。 |
| pr30/campus-exchange.js、campus.vert.glsl、campus.frag.glsl | 照片透明切面、夜色及陰影。保留攝影授權，調光及靜止時停畫。 |
| ResearchGlobe.astro、research-globe.ts | 現有為 CSS 3D 球體，沒有 WebGL。48 篇有編號原圖，另 1 篇有署名。以分層渲染保留 DOM 圖片保真、對話框和回退。 |
| src/utils/juice.js、tactile-ui.ts、juice.css | hold 110ms、flash 92ms、ring 260ms、局部模擬時鐘。改為局部短停、單焦點、媒體偏好與路由生命週期。 |
| concepts、decision-lab | ScientificScrollStory 使用 GSAP ScrollTrigger，另有 LaggingPumpingTestDemo、TransformationUncertaintyDemo、LDLNecessityChecker 等 SVG 和控制項。避免改動數值和圖線。 |
| xiaolin | ArenaResidentStage、Signal Chase、日誌與評分。DOM、圖片及動畫時鐘需保留操作，離屏中止非必要繪製。 |
| public/games/wbwwb/play | PixiJS 與分析 Canvas，獨立入口和 CSS。保留數學、操作與鍵盤回退，調整舞台材質及渲染。 |
| 未掛載元件 | GroundwaterThreeHero、LDLDecisionXRayHero、FluxGradientAsynchronyRive 存在於 src/components/research，現行路由沒有 import。避免把休眠的 Three 或 Rive 額外載入。 |

## 每頁改造清單

| # | 路徑 | 390px 導覽 / 頁高 | 現況與改造 |
| --- | --- | --- | --- |
| 000 | `/` | 156 / 14338 | 首頁實物模型浮在平底、頁首過高。接上測線、基座光、捲動指引與章節號。 |
| 001 | `/about/` | 150 / 2538 | 履歷與研究敘述同重。分離研究命題及經歷，統一連結讀序。 |
| 002 | `/blog/` | — | 原址轉往 `/yflin_web/field-notes/`。保留跳轉並驗證終點。 |
| 003 | `/collaborate/` | 150 / 6384 | 合作入口與資料清單等重。強化聯絡欄位，分列合作類型、準備項及照片。 |
| 004 | `/concepts/` | 150 / 2835 | 四項概念卡缺少讀序。加主題序號、索引線與可掃讀的分欄。 |
| 005 | `/concepts/groundwater-memory/` | 150 / 3645 | 概念頁開頭與文章正文距離過大。統一概念章首、觀測與記憶圖說。 |
| 006 | `/concepts/lagging-theory/` | 150 / 9554 | 互動剖面與文章脫節。將曲線、參數和讀值合為一組，保留原 SVG。 |
| 007 | `/concepts/subsurface-energy-intelligence/` | 150 / 3387 | 能源概念缺少層次。加強段首、閱讀行長與底部入口。 |
| 008 | `/concepts/transformation-uncertainty/` | 150 / 6814 | 捲動故事與計算面板風格分離。整合邊界、讀值，保留原圖色階。 |
| 009 | `/decision-lab/` | 150 / 3354 | 判斷器像通用問卷。加強輸入、結果及提示層級。 |
| 010 | `/explainers/` | 150 / 4103 | 影片和解說並排缺少焦點。加深影像框並收斂說明行寬。 |
| 011 | `/field-notes/` | 150 / 4533 | 雙欄卡片無時間軸。改以日期、標題、摘要構成連續時間索引。 |
| 012 | `/field-notes/drawdown-is-measured-transmissivity-is-interpreted/` | 150 / 2533 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 013 | `/field-notes/flux-gradient-asynchrony-is-not-simple-delay/` | 150 / 3952 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 014 | `/field-notes/from-pumping-tests-to-decision-uncertainty/` | 150 / 2474 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 015 | `/field-notes/shallow-geothermal-needs-groundwater-intelligence/` | 150 / 2548 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 016 | `/field-notes/toward-vericoding-in-groundwater-research/` | 150 / 3995 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 017 | `/field-notes/web-first-manuscript-workflow/` | 150 / 3592 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 018 | `/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/` | 150 / 5981 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 019 | `/field-notes/why-coding-agents-degrade-academic-prose/` | 150 / 3183 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 020 | `/field-notes/why-groundwater-memory-matters/` | 150 / 2550 | 筆記缺少時間及章節定位。調整日期、文章欄寬、段首和留言區。 |
| 021 | `/games/wbwwb/` | 451 / 5366 | 手機導覽直排佔 451px。縮成可展開目錄，規整遊戲啟動區和流程。 |
| 022 | `/games/wbwwb/play/` | 0 / 953 | 獨立遊戲用米色紙板，未繼承站台樣式。另裝配儀表外框，保留模擬量及座標。 |
| 023 | `/glossary/` | 150 / 7914 | 詞條間層級不易區分。加定義索引及分隔，保留錨點。 |
| 024 | `/google0b5a64cc3a32bc0f.html` | — | 搜尋引擎驗證字串。保留原文並檢查回應。 |
| 025 | `/network/` | 150 / 2705 | 合作群組平鋪。建立群組欄線和機構索引。 |
| 026 | `/pages/blog/` | — | 原址轉往 `/yflin_web/field-notes/`。保留跳轉並驗證終點。 |
| 027 | `/pages/blog/posts/analytical-solution-truth-error.html` | — | 原址轉往 `/yflin_web/field-notes/drawdown-is-measured-transmissivity-is-interpreted/`。保留跳轉並驗證終點。 |
| 028 | `/pages/blog/posts/lagging-darcy-time-scale.html` | — | 原址轉往 `/yflin_web/field-notes/why-groundwater-memory-matters/`。保留跳轉並驗證終點。 |
| 029 | `/pages/publications/` | — | 原址轉往 `/yflin_web/publications/`。保留跳轉並驗證終點。 |
| 030 | `/pages/research/` | — | 原址轉往 `/yflin_web/concepts/`。保留跳轉並驗證終點。 |
| 031 | `/pages/team/` | — | 原址轉往 `/yflin_web/team/`。保留跳轉並驗證終點。 |
| 032 | `/papers-re-reviewed/` | 150 / 13261 | 暖紙色與站台脫節。調整標題收尾、影片框與各期分隔。 |
| 033 | `/people/` | 150 / 10778 | People 別名同樣有首圖蓋過頁名問題。同步 team 的肖像、職稱與圖說。 |
| 034 | `/projects/` | 150 / 5258 | 編號與研究主題脫節。建立編號、主圖、問題與方法的對齊軸。 |
| 035 | `/publications/` | 150 / 22968 | 球體縮圖硬白、切換直跳、檢索與影片割裂。建景深、載體、讀取狀態、索引與引用回饋。 |
| 036 | `/publications/2016-07-41/` | 150 / 1888 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 037 | `/publications/2017-06-40/` | 150 / 1997 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 038 | `/publications/2019-04-38/` | 150 / 1905 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 039 | `/publications/2019-08-37/` | 150 / 1973 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 040 | `/publications/2020-02-36/` | 150 / 1857 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 041 | `/publications/2020-03-35/` | 150 / 2027 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 042 | `/publications/2020-07-34/` | 150 / 2027 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 043 | `/publications/2021-07-33/` | 150 / 2003 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 044 | `/publications/2022-03-32/` | 150 / 1857 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 045 | `/publications/2022-12-29/` | 150 / 1933 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 046 | `/publications/2022-12-30/` | 150 / 1928 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 047 | `/publications/2023-01-28/` | 150 / 1881 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 048 | `/publications/2023-04-27/` | 150 / 1942 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 049 | `/publications/2023-05-26/` | 150 / 1935 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 050 | `/publications/2023-07-25/` | 150 / 1942 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 051 | `/publications/2023-09-24/` | 150 / 1881 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 052 | `/publications/2024-02-22/` | 150 / 1911 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 053 | `/publications/2024-02-23/` | 150 / 1905 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 054 | `/publications/2024-05-21/` | 150 / 1935 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 055 | `/publications/2024-06-19/` | 150 / 2021 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 056 | `/publications/2024-06-20/` | 150 / 1857 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 057 | `/publications/2024-07-18/` | 150 / 1935 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 058 | `/publications/2024-09-16/` | 150 / 1902 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 059 | `/publications/2024-09-17/` | 150 / 1881 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 060 | `/publications/2025-02-14/` | 150 / 2065 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 061 | `/publications/2025-02-15/` | 150 / 1905 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 062 | `/publications/2025-05-11/` | 150 / 1935 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 063 | `/publications/2025-05-12/` | 150 / 1911 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 064 | `/publications/2025-06-10/` | 150 / 1826 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 065 | `/publications/2025-07-9/` | 150 / 1905 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 066 | `/publications/2025-08-7/` | 150 / 1905 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 067 | `/publications/2025-10-6/` | 150 / 1850 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 068 | `/publications/2025-12-5/` | 150 / 2027 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 069 | `/publications/2026-01-3/` | 150 / 1843 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 070 | `/publications/2026-01-4/` | 150 / 1973 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 071 | `/publications/2026-02-1/` | 150 / 1956 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 072 | `/publications/2026-hydraulic-tomography/` | 150 / 1927 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 073 | `/publications/2026-hydrofacies-bme-svm/` | 150 / 1924 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 074 | `/publications/2026-noninteger-thermal-response/` | 150 / 1858 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 075 | `/publications/2026-pressurized-slug-memory/` | 150 / 1841 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 076 | `/publications/2026-random-thermal-interfaces/` | 150 / 1903 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 077 | `/publications/2026-transient-spherical-thermal-cloak/` | 150 / 1780 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 078 | `/publications/2026-vertical-heat-transfer/` | 150 / 1835 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 079 | `/publications/lin-et-al-2022-transient-flux/` | 150 / 3631 | 代表作的正文、證據及影片缺少區隔。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 080 | `/publications/lin-et-al-2025-island/` | 150 / 3707 | 代表作的正文、證據及影片缺少區隔。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 081 | `/publications/lin-lin-2025-water-table/` | 150 / 3689 | 代表作的正文、證據及影片缺少區隔。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 082 | `/publications/lin-yeh-2017/` | 150 / 3852 | 代表作的正文、證據及影片缺少區隔。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 083 | `/publications/tidal-tomography/` | 150 / 1906 | 論文詳情只剩通用文字欄。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 084 | `/publications/wang-et-al-2026-grout/` | 150 / 3796 | 代表作的正文、證據及影片缺少區隔。加該篇原圖、圖號、索引，保留 DOI 與 BibTeX。 |
| 085 | `/research-summary/` | 150 / 6074 | 英文標題在桌面把 Groundwater 斷成兩行。重配欄寬、章號與圖版。 |
| 086 | `/search/` | 150 / 1387 | 首屏近似空白表單。聚焦輸入與結果列表並改善空狀態。 |
| 087 | `/services/groundwater-decision-reliability-audit/` | 150 / 5335 | 服務說明與合作按鈕混排。分級審查項、交付物與聯絡。 |
| 088 | `/team/` | 150 / 10778 | 首屏人像截面與名錄比例不一。統整開場、肖像、職稱、論文及團隊活動。 |
| 089 | `/tools/` | 150 / 10339 | 篩選與工具內容距離大。固定讀數節奏，統整分類、成熟度與連結。 |
| 090 | `/training/` | 150 / 3432 | 長標題擠壓培訓列表。建立課程序號與訓練步驟層級。 |
| 091 | `/xiaolin/` | 150 / 56307 | 長頁角色、評分與模式切換易失去位置。加入區內導覽、儀表、切換回饋與減動。 |
| 092 | `/xiaolin/2026-07-21-lag-is-not-absence/` | 150 / 2435 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 093 | `/xiaolin/2026-07-23-the-umbrella-submitted-a-revision/` | 150 / 2369 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 094 | `/xiaolin/2026-07-24-am-half-lemon-night-shift/` | 150 / 2575 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 095 | `/xiaolin/2026-07-24-pm-button-took-the-spin-cycle/` | 150 / 2387 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 096 | `/xiaolin/2026-07-25-am-paperclip-traffic-control/` | 150 / 2386 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 097 | `/xiaolin/2026-07-25-pm-wind-without-instructions/` | 150 / 2421 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 098 | `/xiaolin/2026-07-26-am-alarm-clock-day-off/` | 150 / 2295 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 099 | `/xiaolin/2026-07-26-pm-no-errand-walk/` | 150 / 2593 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 100 | `/xiaolin/2026-07-26-special-thirty-minute-arena/` | 150 / 2521 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 101 | `/xiaolin/2026-07-27-am-window-shadow-twelve-centimeters/` | 150 / 2490 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 102 | `/xiaolin/2026-07-28-am-wall-light-after-rain/` | 150 / 3092 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 103 | `/xiaolin/2026-07-28-pm-tofu-pudding-before-the-last-train/` | 150 / 2789 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 104 | `/xiaolin/2026-07-29-0746-counterclaw-half-second-threshold/` | 150 / 3568 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 105 | `/xiaolin/2026-07-29-am-back-of-head-between-two-mirrors/` | 150 / 2481 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 106 | `/xiaolin/2026-07-29-pm-red-light-in-twelve-spokes/` | 150 / 2589 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 107 | `/xiaolin/2026-07-30-am-breakfast-curtain-eight-angles/` | 150 / 2558 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 108 | `/xiaolin/2026-07-31-0957-daye-eight-curtains-one-cell/` | 150 / 3776 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 109 | `/xiaolin/2026-07-31-2123-daye-white-line-closes/` | 150 / 4101 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 110 | `/xiaolin/2026-07-31-am-did-not-guard-seven/` | 150 / 3255 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 111 | `/xiaolin/2026-08-01-2124-daye-empty-bridge-retained-score/` | 150 / 4053 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 112 | `/xiaolin/2026-08-01-am-marble-crossed-over-white-line/` | 150 / 3787 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 113 | `/xiaolin/2026-08-02-2119-daye-three-seat-1190/` | 150 / 4405 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 114 | `/xiaolin/2026-08-02-am-1190-second-window/` | 150 / 3909 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 115 | `/xiaolin/2026-08-03-2119-daye-scoreboard-one-cell-right/` | 150 / 4577 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 116 | `/xiaolin/2026-08-03-am-1190-did-not-leave-with-film/` | 150 / 4010 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 117 | `/xiaolin/2026-08-04-am-four-digit-window-on-the-table/` | 150 / 4134 | 日記圖版上方留白過多。統一日期、角色識別、插畫框及上一篇／下一篇層級。 |
| 118 | `/xiaolin/game-room/` | 150 / 3351 | 遊戲成績與控制台割裂。共用深底刻度、雙色讀數與停止渲染機制。 |
| 119 | `/xiaolin/journal/` | 150 / 8059 | 期刊封面和編輯流程缺少層級。強化期號、角色及文章入口。 |
| 120 | `/xiaolin/journal/2026-08-04-founding-note/` | 150 / 3991 | 長文旁欄與主文難辨。加正文基線、側欄、返回位置與刻度。 |
| 121 | `/zh/` | 150 / 5554 | 中文摘要未與英文摘要共用章節節奏。統一中英海報、索引與圖片。 |
