# 地下水研究室全站改版與實測紀錄

2026 年 12 月 12 日，基準為 `59a60a9`。以現有研究合作者為優先，同時保留學生、研究讀者與教學情境。設計品質由實測畫面和功能判斷，沒有外部獎項認證。

## 閱覽方式

- [施工前盤點](UPGRADE_AUDIT.md) 列出所有入口、共用資產、變數與施工方向。[本版設計規格](docs/mineral/DESIGN.md) 與原始原型文件分開保存。
- 本機專案資料夾與 `craft/` 同層。以瀏覽器開啟 `craft/index.html`，可依路徑、尺寸與狀態逐圖對照。原始截圖及測試記錄在專案外，不進 GitHub Pages 建置。
- 每個可瀏覽頁的編號固定。以論文牆為例，原版為 `craft/before/035-390.jpg`。第一、二輪與複驗分別使用 `craft/r1/`、`craft/r2/`、`craft/release/`。檔名如 `035-1440-active.jpg`。狀態包含 `top`、`mid`、`active`、`reduce`。矩陣縮圖每頁先排桌機四態，再排手機四態。
- `craft/verified/` 收錄實際的選單、含水層、校園、球體、讀圖、影片、名冊與遊戲操作圖。測試腳本為 [visual-audit.mjs](scripts/visual-audit.mjs) 與 [verify-instruments.mjs](scripts/verify-instruments.mjs)。

## 實測範圍

每輪都在本機生產建置後，以 Playwright 1.62 的 Chromium 擷取 1440×900 及 390×844 兩種視窗。共 113 個 Astro 路由、1 個遊戲獨立入口。7 個舊路徑逐一跟隨轉址，1 個 Google 驗證檔只核對 HTTP 與內容用途。這 8 個技術入口另列在施工前盤點，不列為設計頁。

| 項目 | 實測 |
| --- | --- |
| 改造前 | 每頁兩尺寸各一張，228 張減動首屏 |
| 第一輪 | 每尺寸四態，912 張。抓出著色器載入、第三方空討論與對比問題 |
| 第二輪 | 重新建置後 912 張。0 個 Console 錯誤、0 個警告、0 張破圖、0 px 文件溢位 |
| 最終複驗 | 912 張，228 次載入都回傳 200。每頁恰有一個 H1。站內資源、文章與錨點共 470 個不同目標，沒有遺失 |
| 額外寬度 | 33 個代表頁分別測試 320、600、768、912、1121、1280 px，等重排兩幀後，檢查清單中無超寬或出界項 |
| 型別與建置 | 全站 build、專案設定的 typecheck、typecheck:publications 通過，保留 /yflin_web/ 路徑及 sitemap、robots |
| 單元測試 | 論文 27、Arena 8、科學遊戲 76、居民誌 6、房間與角色 20，共 137 項通過 |
| Playwright | 網站、文獻、房間、居民誌 41 項，另有抽水科學遊戲 15 項。56 項全部通過，包含鍵盤、觸控、重播及備援 |
| 額外互動 | 桌機 16 項、手機 17 項，含強制讀取實際剪貼簿、影片時間推進、上頁返回、模式切換、停畫與資源釋放 |
| 檢索 | 搜尋模組延遲 1.3 秒後，兩種視窗都能接住先輸入的 aquifer，各取得 8 結果並連到正確 base path |
| 效能 | NVIDIA GeForce GTX 1050 Ti、ANGLE D3D11、Chromium。球體每 500 ms 切換一篇，連續約 3.1 秒，略過前 200 ms。每尺寸 175 個 rAF 間隔，平均 59.9 fps，第 95 百分位 16.8 ms |
| 無障礙 | axe-core 4.14.1，11 項指定規則涵蓋對比、標籤、替代文字、標題、目標大小與 ARIA。第一輪 434 個節點違規，最後 228 個頁面尺寸組合的自動測試均無違規 |

上述幀率是同一台電腦兩種視窗的更新回呼量測，無法代表實體手機的耗電或 GPU 算圖時間。axe 在 171 個頁面尺寸組合對部分背景顏色要求人工判讀。已透過分頁矩陣及原尺寸抽查，沒有宣稱整站通過正式 WCAG 認證。Giscus 僅於讀者主動要求時向 GitHub 載入，沒有發送留言或測試帳號登入。

### 站外連結

逐一檢查 159 個對外網址（包括原圖與授權）。61 個直接回應成功，49 個 DOI 由 doi.org 正常轉址，30 個由獨立網頁讀取核對發表紀錄，12 個以 Elsevier PII 對回站內 DOI，5 個 Wiley 圖錨點對照原圖表與 DOI。Google Scholar 和 Scopus 對批次請求回 429 和 403，另以瀏覽器打開確認作者頁名稱。已失效的 X 貼文 `2080137917390016827` 改連既有完整影片。最終清單未再發現 404 或 410。受存取限制的期刊頁僅能確認對應紀錄，無法保證每個網路環境都能打開全文。原始與複核結果分別在 `craft/external.json`、`craft/external-final.json`。

### 科學內容

49 筆著作逐篇檢查 DOI、文章路徑、BibTeX 與資料庫一致性。沿用已核對的 48 篇圖版與 1 篇無圖回覆作者署名。保留原始圖源、作者、授權以及影片字幕。圖面不通過 WebGL 色調映射，閱讀器與詳情頁的原圖沒有 CSS 濾鏡或色彩混合。球體背側縮圖會退暗，平面版和放大版不套用。使用現有團體照和已提供的中英名錄，不合成未提供的個人肖像。

## 動態與繪製

| 元件 | 實作與參數 |
| --- | --- |
| 操作核心 | juice.js 的局部停頓從 110 ms 調成 34 ms。閃光 92 ms、環線 260 ms，未攔截主執行緒。一般按下縮小 2.3%，主要操作 4.6%。局部描邊保持 34 ms，再用 126 ms 淡出 |
| 回彈及光澤 | 阻尼比 0.76，自然角頻率 17 rad/s。按下回彈 595 ms，篩選線在 34 ms 後移動 500 ms。銀色高光使用 Quart Out，520 ms，遮罩只畫外框。新互動取消前一組動畫 |
| 首頁模型 | Three.js PBR、微晶凹凸、切面 Fresnel、透明介質、環境反射、擠出底座和 7.8–13.6 的霧。後處理為徑向場、等值線、粒狀雜訊和選擇性泛光。高負載和小螢幕裝置降低像素比上限至 1.25，桌機最高 2 |
| 校園展台 | 帶透明度的照片 Shader、矽灰輪廓光與 20–32 霧距，視角阻尼 24。靜態畫面和離屏時停止持續更新 |
| 論文球 | WebGL2 的單次實例繪製對齊 CSS 的每個切平面。Fresnel 按視角三次方，深度衰減用 z²(3−2z)。底座橢圓、球面刻線、顆粒和前景框分離，背板像素比上限 1.5 |
| 磁吸 | 末段速度取上次 40% 與最新 60%，外推 94 ms，以 64 ms 指數衰減，偏航與俯仰上限分別 0.78 及 0.45 rad。34 ms 後阻尼定位，640 ms 內收斂。觸控保留縱向捲動 |
| 2.5D 選圖 | 分層只沿圖版既有間隙。首圖與伴圖分立，切換 330 ms。離開游標後短暫回正，靜止不持續繪製。讀圖時關閉背景動態並保留不透明圖面 |
| 導覽與閱覽 | 選單 360 ms，視窗寬度不超過 1120 px 時收合。跨頁離場 140 ms、進場 360 ms、位移 16 px，返回方向相反。影片對話框 340 ms，原圖只變更背景 240 ms |
| 科學遊戲、Arena | 保留 PixiJS、分析 Canvas、SVG 及原有數值規則。實作 IntersectionObserver、可見性事件、AbortController 和資源回收。減少動態時保留狀態、停止大幅視差和局部特效 |

## 第一輪發現與修補

1. 球體頂點與片段 Shader 整數精度不同，連結失敗時只顯示 CSS。統一 highp int，額外斷言實際的 GL 程式存在且切換有繪圖呼叫。
2. Chromium headless shell 的 SwiftShader 截圖有 ReadPixels 同步警告。對照 Chrome、完整 Chromium 與 headless shell，使用完整 Chromium 和原機 GPU 複驗，沒有過濾警告。純軟體驅動仍可能出現這項診斷。
3. 筆記頁自動讀取未建立的 Giscus 討論產生第三方 404。改為主動載入，保留 GitHub Discussions 直接連結和備援。尚未開串時由第三方服務決定其回應。
4. 概念頁底部兩個按鈕出現白字淺底，改為深墨文字、銀白底與高對比 hover。
5. 手機合作頁原 CSS 隱藏準備資料，改成完整顯示。過寬的描述標記回到文字寬度。
6. 模型故事的手機時間軸按鈕僅 14.4 px，擴至至少 44 px。
7. 研究主題、學生狀態、學位編號、文章段標、時間軸與計畫標籤過淡，改用較深的介面藍，圖內數據配色保留。
8. 居民誌深底文字與黃色欄位對比不足。分開設定亮字和墨字，並加深銅色文字。
9. 首頁手機閱讀區推擠模型觸發鈕，縮短段距、調整標題並在剖面外標出井和含水層。
10. Projects 標題與清單起始線錯位、兩條橫線重疊。統一 1180 px 外框、單一分隔線及圖版上緣。
11. 長篇回覆的標題過重，按實際標題長度調整字級與行距，保留書目全名。
12. 影片段落與暗色展示台斷開，讓暗底延伸至影格後方，文字回到礦物紙面。
13. 角色首屏的舊裝飾壓在圖版上，移除裝飾並調整標題斷行。名冊保留角色序號、介紹、能力與招式。
14. 一則失效的社群外鏈改成相同影片的站內入口。

## 第二輪與最後複查

1. 390 px 角色封面緊貼上方文字。移除舊 16:10 固定圖框，改用圖片與圖說各自的自然高度，增加間距。
2. 320 px 概念徽章、合作按鈕和判斷器的文字不換行，放寬換行限制、調整欄位最小值。Signal Chase 計分板依容器寬度決定字級，在 VS 兩側留出空間。
3. 手機實際錄得首頁導覽由 156 px、一般內頁 150 px、遊戲介紹 451 px 統一為 66 px。獨立科學遊戲維持自己的標頭。展開選單後才擷取互動畫面。
4. 放大原圖時淡入讓底層文字透出。改成只過渡背景，兩尺寸複查都保持圖版不透明。
5. 角色搜尋只有一筆時原本撐滿整排，改成保留固定欄數與正常肖像比例。32、5、27、空結果與重設都已驗證。
6. 圖片、前後篇、影片、關閉和全螢幕圖示改用一致的向量筆畫，保留可讀標籤。移除重複抬頭，保留作者、日期、研究主題及模擬聲明。
7. 搜尋在換頁載入期間可能漏掉第一次輸入。初始化時重讀欄位，補測延遲載入與結果回鏈。工具、抽水示範與診斷器同步改成換頁後重新綁定。
8. 覆核動畫測試中 hover 未等到畫面穩定的逾時，改用 Playwright 正常等待，完整重跑後四態俱全。Windows 剪貼簿對照只正規化 CRLF，未忽略欄位差異。
9. 獨立視覺複審對六項修補給出 ship，範圍限於讀圖、得分、重複抬頭、圖示、名冊和規格文件。

## 逐頁交付索引

同一個版型的文章均沿用其本身資料。下列數字對應截圖檔名。

| ID | 路徑 | 本版調整 |
| --- | --- | --- |
| 000 | `/` | 含水層首屏、抽水觸發、全站捲動入口、四段曲線與精選影片 |
| 001 | `/about/` | 研究命題、主持人對外索引與發展時間軸 |
| 003 | `/collaborate/` | 技術聯絡入口、手機資料清單、合作方式及會議照片 |
| 004 | `/concepts/` | 概念索引、卡片分欄與可換行標籤 |
| 005 | `/concepts/groundwater-memory/` | 延遲反應概念、證據層級與可讀的合作入口 |
| 006 | `/concepts/lagging-theory/` | 抽水互動曲線、參數預設及文章章節 |
| 007 | `/concepts/subsurface-energy-intelligence/` | 地下能源文章閱讀欄與合作入口 |
| 008 | `/concepts/transformation-uncertainty/` | 模型比較、GSAP 捲動故事、六段時間軸和減動版 |
| 009 | `/decision-lab/` | 參數選擇、輸入與診斷結果的版面及重算 |
| 010 | `/explainers/` | 科學影片、解說及相關讀物 |
| 011 | `/field-notes/` | 日期、篇名、摘要及類型時間軸 |
| 012 | `/field-notes/drawdown-is-measured-transmissivity-is-interpreted/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 013 | `/field-notes/flux-gradient-asynchrony-is-not-simple-delay/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 014 | `/field-notes/from-pumping-tests-to-decision-uncertainty/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 015 | `/field-notes/shallow-geothermal-needs-groundwater-intelligence/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 016 | `/field-notes/toward-vericoding-in-groundwater-research/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 017 | `/field-notes/web-first-manuscript-workflow/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 018 | `/field-notes/when-does-a-pumping-test-need-lagging-darcy-law/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 019 | `/field-notes/why-coding-agents-degrade-academic-prose/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 020 | `/field-notes/why-groundwater-memory-matters/` | 筆記正文、日期、段落與依需求載入的討論區 |
| 021 | `/games/wbwwb/` | 遊戲介紹、啟動、六階段教學與科學邊界 |
| 022 | `/games/wbwwb/play/` | PixiJS 獨立科學遊戲儀表、離屏暫停與鍵盤備援 |
| 023 | `/glossary/` | 術語分欄、定義、用途與回鏈 |
| 025 | `/network/` | 合作單位、主題與成果歸屬欄線 |
| 032 | `/papers-re-reviewed/` | 回顧專題標題、期數段落及影片區 |
| 033 | `/people/` | 團隊同頁入口與群像、名錄、畢業研究及活動圖版 |
| 034 | `/projects/` | 五項計畫編號、研究成果原圖及工具連結 |
| 035 | `/publications/` | 球體、圖版、來源、篩選、影片、文獻索引與引用操作 |
| 036 | `/publications/2016-07-41/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 037 | `/publications/2017-06-40/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 038 | `/publications/2019-04-38/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 039 | `/publications/2019-08-37/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 040 | `/publications/2020-02-36/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 041 | `/publications/2020-03-35/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 042 | `/publications/2020-07-34/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 043 | `/publications/2021-07-33/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 044 | `/publications/2022-03-32/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 045 | `/publications/2022-12-29/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 046 | `/publications/2022-12-30/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 047 | `/publications/2023-01-28/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 048 | `/publications/2023-04-27/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 049 | `/publications/2023-05-26/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 050 | `/publications/2023-07-25/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 051 | `/publications/2023-09-24/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 052 | `/publications/2024-02-22/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 053 | `/publications/2024-02-23/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 054 | `/publications/2024-05-21/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 055 | `/publications/2024-06-19/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 056 | `/publications/2024-06-20/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 057 | `/publications/2024-07-18/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 058 | `/publications/2024-09-16/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 059 | `/publications/2024-09-17/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 060 | `/publications/2025-02-14/` | 作者稿題名及署名、書目、引用與相鄰文章 |
| 061 | `/publications/2025-02-15/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 062 | `/publications/2025-05-11/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 063 | `/publications/2025-05-12/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 064 | `/publications/2025-06-10/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 065 | `/publications/2025-07-9/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 066 | `/publications/2025-08-7/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 067 | `/publications/2025-10-6/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 068 | `/publications/2025-12-5/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 069 | `/publications/2026-01-3/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 070 | `/publications/2026-01-4/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 071 | `/publications/2026-02-1/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 072 | `/publications/2026-hydraulic-tomography/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 073 | `/publications/2026-hydrofacies-bme-svm/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 074 | `/publications/2026-noninteger-thermal-response/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 075 | `/publications/2026-pressurized-slug-memory/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 076 | `/publications/2026-random-thermal-interfaces/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 077 | `/publications/2026-transient-spherical-thermal-cloak/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 078 | `/publications/2026-vertical-heat-transfer/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 079 | `/publications/lin-et-al-2022-transient-flux/` | 代表作圖版、摘要、證據、影片及引用 |
| 080 | `/publications/lin-et-al-2025-island/` | 代表作圖版、摘要、證據、影片及引用 |
| 081 | `/publications/lin-lin-2025-water-table/` | 代表作圖版、摘要、證據、影片及引用 |
| 082 | `/publications/lin-yeh-2017/` | 代表作圖版、摘要、證據、影片及引用 |
| 083 | `/publications/tidal-tomography/` | 原始圖版與來源、DOI、BibTeX、相鄰文章 |
| 084 | `/publications/wang-et-al-2026-grout/` | 代表作圖版、摘要、證據、影片及引用 |
| 085 | `/research-summary/` | 英文摘要、主題圖版、成員與語言切換 |
| 086 | `/search/` | 搜尋框、即時結果、空結果與換頁載入 |
| 087 | `/services/groundwater-decision-reliability-audit/` | 技術審查項目、服務範圍與合作入口 |
| 088 | `/team/` | 團隊群像、現任與畢業成員分列、研究連結與會議圖版 |
| 089 | `/tools/` | 工具分類、成熟度、重訪篩選器與操作入口 |
| 090 | `/training/` | 課程編號、步驟、訓練資源 |
| 091 | `/xiaolin/` | 互動角色場景、32 位角色名冊與搜尋篩選、評分和活動索引 |
| 092 | `/xiaolin/2026-07-21-lag-is-not-absence/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 093 | `/xiaolin/2026-07-23-the-umbrella-submitted-a-revision/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 094 | `/xiaolin/2026-07-24-am-half-lemon-night-shift/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 095 | `/xiaolin/2026-07-24-pm-button-took-the-spin-cycle/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 096 | `/xiaolin/2026-07-25-am-paperclip-traffic-control/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 097 | `/xiaolin/2026-07-25-pm-wind-without-instructions/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 098 | `/xiaolin/2026-07-26-am-alarm-clock-day-off/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 099 | `/xiaolin/2026-07-26-pm-no-errand-walk/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 100 | `/xiaolin/2026-07-26-special-thirty-minute-arena/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 101 | `/xiaolin/2026-07-27-am-window-shadow-twelve-centimeters/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 102 | `/xiaolin/2026-07-28-am-wall-light-after-rain/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 103 | `/xiaolin/2026-07-28-pm-tofu-pudding-before-the-last-train/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 104 | `/xiaolin/2026-07-29-0746-counterclaw-half-second-threshold/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 105 | `/xiaolin/2026-07-29-am-back-of-head-between-two-mirrors/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 106 | `/xiaolin/2026-07-29-pm-red-light-in-twelve-spokes/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 107 | `/xiaolin/2026-07-30-am-breakfast-curtain-eight-angles/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 108 | `/xiaolin/2026-07-31-0957-daye-eight-curtains-one-cell/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 109 | `/xiaolin/2026-07-31-2123-daye-white-line-closes/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 110 | `/xiaolin/2026-07-31-am-did-not-guard-seven/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 111 | `/xiaolin/2026-08-01-2124-daye-empty-bridge-retained-score/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 112 | `/xiaolin/2026-08-01-am-marble-crossed-over-white-line/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 113 | `/xiaolin/2026-08-02-2119-daye-three-seat-1190/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 114 | `/xiaolin/2026-08-02-am-1190-second-window/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 115 | `/xiaolin/2026-08-03-2119-daye-scoreboard-one-cell-right/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 116 | `/xiaolin/2026-08-03-am-1190-did-not-leave-with-film/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 117 | `/xiaolin/2026-08-04-am-four-digit-window-on-the-table/` | 個別日誌、日期、插畫或短文及相關角色導覽 |
| 118 | `/xiaolin/game-room/` | Signal Chase 版面、響應式得分、鍵盤與計時器清理 |
| 119 | `/xiaolin/journal/` | 居民誌期號、流程、團隊與合作側欄 |
| 120 | `/xiaolin/journal/2026-08-04-founding-note/` | 創刊提案文章、段落側註、返回入口 |
| 121 | `/zh/` | 繁中摘要、圖版及中英文語系切換 |
