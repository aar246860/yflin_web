# Copy style and bilingual guide

Read this before changing any sentence a visitor can see. After the change run `npm run lint:copy` and bring its ERROR count to zero.

The same guide and the same checker live in two repositories: the website (`yflin_web`) and the game (`aquifer-wars`).

## 1. Voice

The author is a groundwater hydrologist writing for colleagues, students, and curious readers. State the physics first, then what the reader can do or see. Be measured and confident.

- One idea per sentence. Vary sentence length. Prefer verbs to noun stacks.
- Real assumptions of a model belong in the model description, stated once as facts: "Line-source solution without wellbore storage."
- Do not defend the work against objections nobody raised, and do not repeat a caveat on every card.
- Never invent a number, a result, or a claim to make a sentence sound better.

## 2. What may not be edited as copy

| Repository | Leave alone |
|---|---|
| `aquifer-wars` | `src/engine/`, `src/data/`, `src/ai/`, `src/map/` |
| `yflin_web` | `*.generated.json`, publication metadata, titles, author names, DOIs, quoted dialogue, the resident pages under `src/content/xiaolin`, `src/content/resident-journal`, `src/pages/xiaolin`, and the hosted game under `src/pages/games/` |
| both | licences, URLs, identifiers, placeholders such as `{0}`, exact numbers and units |

Names of things in the game keep their wording even when they sound like machine learning or computing: 公理堂, 邊界條件塔, 達西定律門, 記憶核聖殿, Theis 尖兵, 鏡像井召喚師, 延遲達西共鳴核, 迎風差分步兵, 隱式穩定模式, 加密網格攻城車, CFL 熱度, 數值發散, 全隱式耦合壓密, 資料湖樞紐, Token 快取站, 代理模型列印廠, 爬蟲代理, 黑盒代理機, 物理守恆守衛, OOD 校準區, 幻覺值, 蒸餾, 神經算子零樣本編排, 先驗母巢, 變異圖節點, 蒙地卡羅孵化池, 貝氏同化核心, 克利金潛伏者, EnKF 全域資料同化.

Unit lines, easter eggs, and campaign dialogue keep their voice, tension, and jokes. Only fix mistakes there. In English the five voices of the campaign are:

| Who | In English |
|---|---|
| Lin Che | The reading first, then a short sentence. No adjectives. |
| Eos | Only questions, orders included. Courteous. |
| Korr | Drops the subject, starts with the verb, has no theory. |
| The Gray Mist | Ranges in digits and a percentage. No "I" and no "certain" before the last evening. |
| Null | Customer service. No questions, no apologies, and shorter each time: "Please stop operating the pumps." … "Please stop." … "Stop." |

A line in battle stays below 105 letters, one in the radio room below 150. `tests/story.test.ts` checks this and the voices.

## 3. One scope statement

The game and its pages carry this sentence once per language, in the about panel or the closing note of the page, and no other disclaimer:

- zh: 本作品用於呈現地下水物理概念與不同建模方法的取捨；實際工程評估仍應依據現地水文地質調查進行。
- en: This simulation illustrates groundwater concepts and trade-offs among modeling approaches; site-specific engineering design relies on field hydrogeological investigations.

A schematic figure is captioned `概念示意圖：……` or `Schematic diagram of …`, with no further warning.

## 4. Words to avoid

| Avoid | Write |
|---|---|
| not field data, for illustration only, conceptual only, 僅供概念說明, 非實際現場資料 | Schematic diagram of …, 概念示意圖：…… |
| does not establish, cannot establish, is not a claim that, 不構成現地驗證 | say what the study shows |
| evidence boundary, claim boundary, source-bounded, 證據邊界 | the model assumption itself |
| SHA-256, gate, commit, build number, prototype in development | nothing |
| delve, underscore, pivotal, crucial, tapestry, landscape, nuanced, robust, notably, importantly, serves as, sheds light on, earns its place | a plain verb |
| not only … but also, 不僅……更……, repeated 「不是 X，而是 Y」 | say Y |
| 值得注意的是, 扮演著關鍵角色, 這意味著, 老實說, 在……的脈絡下, 透過……來達成 | delete, or use a verb |
| em dash asides, 「——」 or 「→」 in place of a verb | a comma, a full stop, a verb |

## 5. Terms

| Avoid | English | 臺灣正體中文 |
|---|---|---|
| field record, drawdown record | field observations, measured drawdown, pumping test data | 實測資料、洩降資料、抽水試驗資料 |
| trace | drawdown curve | 洩降歷線、水位變化曲線 |
| pumping history, forcing history | pumping schedule | 抽水排程、抽水率變化 |
| limiting case | special case, reduces to | 特例、可簡化為 |
| benchmark | existing solution, classical solution | 既有解、古典解 |
| held-out, withheld, unseen well | excluded from parameter estimation, validation well | 未納入參數估計的資料、驗證井 |
| fitted, fitting, calibration (well hydraulics) | estimated, parameter estimation | 推估、參數估計 |
| numerical experiment | synthetic numerical simulation | 合成數值模擬 |
| lag-aware | lagging model, model with delayed response | 延遲模式 |
| non-instantaneous | delayed | 延遲 |
| screening tool, audit | assessment, review | 評估、檢視 |
| 數據 (field) | field observations | 資料 |

`數據` stays in the game as the locked resource name 現地數據. Bare foreign site names take their country.

American spelling: modeling, center, meter, program, gray.

## 6. Paired names

| Concept | 臺灣正體中文 | English |
|---|---|---|
| Title | 《AQUIFER WARS》 | AQUIFER WARS |
| Premise | 含水層只有一座，解法有四派。 | One aquifer for all; four modeling paradigms competing over a shared subsurface resource. |
| Faction 1 | 理論解析解派 | The Analyticals |
| Faction 2 | 數值解派 | The Numerics |
| Faction 3 | AI / SciML 派 | The Agents |
| Faction 4 | 序率隨機派 | The Stochastics |
| Theory | 延遲達西定律 | Lagging Darcy's law |
| Interference | 抽水干涉、洩降疊加 | pumping interference, drawdown superposition |
| River | 河川補注 | river recharge |
| Subsidence | 地層下陷 | land subsidence |
| Assumption | 均質假設 | homogeneous assumption |
| Map 1 | 標準對稱場 | Symmetric Field |
| Map 2 | 河川補注走廊 | River Recharge Corridor |
| Map 3 | 高異質斷層帶 | Heterogeneous Fault Zone |
| Resource 1 | 現地數據 | Field Data |
| Resource 2 | 算力經費 | Compute |
| Resource 3 | 研究頻寬 | Bandwidth |
| Mission 1 | 理想邊界 | Ideal Boundaries |
| Mission 2 | 七成護盾 | The 70% Shield |
| Mission 3 | 未繪製的地下 | Uncharted Ground |
| Mission 4 | 九成信心 | 90% Confidence |
| Mission 5 | 叛離公理 | Breaking with the Axioms |
| Mission 6 | 沒有穩態 | No Steady State |

Names of maps, resources, units, buildings, and ultimates come from `src/i18n/en.ts` and `src/i18n/en.data.ts` of the game. Labels leave out the article: Analyticals, Numerics, Agents, Stochastics. The English of the campaign is in `src/i18n/en.story.ts`.

Names of the campaign:

| 臺灣正體中文 | English |
|---|---|
| 林澈 | Lin Che |
| 沈知微 | Shen Zhiwei |
| 艾歐斯，議長 Eos，議長席 | Eos, Council Speaker, the Speaker's Seat |
| 老周，周定山 | Korr, Rig Commander Zhou; he signs as Zhou Dingshan |
| 灰霧，無署名 | The Gray Mist, Unsigned |
| 零度，首席架構師 Null | Null, Chief Architect |
| 小陳 | Chen |
| 韓序，許衡，戴寧，方序 | Han Xu, Xu Heng, Dai Ning, Fang Xu |
| 解析議會 | the Analytical Council, the Council |
| 督戰官 | Overseer |
| 基準一，基準二 | Baseline One, Baseline Two |
| 基準觀測車 | Baseline Survey Car, the survey car |
| 鐵砧，鐵砧號 | Anvil (call sign), the Anvil (machine) |
| 鐵砧收錘。 | "Anvil, hammers down." |
| 石橋鎮 | Shiqiao |
| 七號井，主井 | Well 7, the main well |
| 老井 甲 到 丁，測點甲 到 丙 | Old Well A to D, Point A to C |
| 四號觀測站，四號站 | Observation Station 4, Station 4 |
| 校正站 | calibration post, Post 1 to 3 on the map |
| 鑽塔，回灌塔 | drilling tower, injection tower |
| 回灌，回灌通報 | injection, injection reports |
| 斷層走廊，走廊中段 | the fault corridor, mid-corridor |
| 拆除令 | demolition order |
| 公告圖 | the public map |
| 代理機，湧群，母巢 | agents, swarm, hive |
| 權重核心 | Weight Core |
| 護盾陣列 | shield array |
| 延遲脈衝 | Delayed Pulse |
| 延遲理論 | lagging theory |
| 壓密 | compaction |
| 四派 | the four sides |

A unit that already has a name in the battle keeps it: 克利金潛伏者 is Kriging Ambusher. Do not borrow the distinctive names of other strategy games.

## 7. Two languages

- English pages live at `/…/`, Chinese pages at `/zh/…/`. The game codex is the exception: Chinese at `/aquifer-wars-codex/`, its older address, and English at `/aquifer-wars-codex/en/`. A pair has the same sections in the same order, the same number of cards, the same links, figures, and numbers.
- The two versions carry the same meaning. Write each in its own idiom; do not translate word for word.
- When the two differ, the code and data decide which is right, and the outdated side is corrected.
- A link from a Chinese page to a page that exists only in English is marked 「（英文）」. An English page marks a Chinese-only target "(in Chinese)".
- Every page of a pair names the other through `translatedPath`, so that the language switch and `hreflang` reach it.

## 8. The checker

`scripts/copy-lint.mjs` (`npm run lint:copy`) reads the visible sentences in the source and reports the patterns of sections 3 to 5 as ERROR or WARNING. It also compares the two languages: missing or unmatched keys and sections (ERROR), different numbers (WARNING), Chinese in English text and whole English sentences in Chinese text (ERROR), and the scope statement of section 3 (ERROR when it is absent or repeated).

On the website the comparison of pages reads `dist/`, so run `npm run build` first. A WARNING asks for a second look and may stay when the wording is right, for example "calibration" for a sensor.

A justified exception goes into the `ALLOW` list at the top of the script with a reason.
