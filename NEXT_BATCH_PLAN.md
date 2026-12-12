# Batch 2 科學圖解轉換規劃

**建議先做 4 篇，尚未啟動。** 三篇沿用 Pilot 的作圖習慣，第四篇新增溫度剖面。這輪只更新三支 Pilot，以下 38 篇全數維持原 MP4。

## 建議次序與驗算方式

| 次序與論文 | 三幕敘事 | 建議控制 | 第一個驗算點 |
| --- | --- | --- | --- |
| 1 · `2024-05-21` 圓島淡水透鏡 | 均勻補注建立天然透鏡 → 偏心井與映象井疊加 → 比較抽水前後介面深度 | 補注量 R、抽水量 Q | Q = 0 時回到 Fetter 圓島解，海岸 h² 為零。區分圓域解析邊界與 Pilot 01 的不規則邊界配點。 |
| 2 · `2026-01-3` 週期水頭訊號 | 邊界輸入 → 距離造成振幅衰減與相移 → 與經典擴散比較 | 週期、雙遲滯／經典模型 | 遲滯趨零應回到均質擴散解。沿用 03 的相位標示，改用水頭輸入，移除抽水與井損假設。 |
| 3 · `2019-04-38` 自由液面遲滯 | 定流量抽水 → 通量與洩降的延遲 → 同一觀測井比較歷線 | 通量遲滯時間、洩降遲滯時間 | 先核對原文式 7b 與已發表的對照曲線。數值反演宜離線計算並驗證插值，僅重用 02 的剖面與座標。 |
| 4 · `2022-07-31` 垂向地下水通量 | 已知通量產生溫度剖面 → 逐時估計平均通量 → 累積通量微分還原瞬時值 | 恆定／隨時間變化的通量、初始通量 | 恆定輸入時平均與瞬時值一致，再以已知 Horton 型合成歷線檢查微分誤差。 |

四篇皆有專篇 JS 繪圖稿。前兩篇可直接以解析極限查核，後兩篇需要額外驗證反演或微分。若第 3 篇的反演取樣不足，候補為 `2017-09-39` 越流受壓含水層。若第 4 篇缺少可核對的歷線，候補為 `2026-01-2` 灌漿熱儲。

## 盤點範圍

- 以[論文索引](src/data/publications.generated.json)的論文 ID 去重，交叉核對[伴隨影片](src/data/publicationFilms.generated.json)、[精選設定](src/data/publicationFeatures.ts)與建置後的展示球。49 篇中有 39 篇伴隨影片，另有 2 篇僅由精選設定連至影片。已用 ffprobe 讀取 41 個對應檔案的視訊串流、尺寸及片長。
- 扣除 Pilot 的 `2025-07-8`、`2025-03-13`、`2024-02-22`，剩 38 篇。精選卡與論文頁的重複入口、預覽版、舊剪輯及回顧短片不重複列項。兩個非編號路徑為 `lin-yeh-2017` 與 `wang-et-al-2026-grout`。
- 38 篇中有 36 份逐篇 JSON 規格、25 份逐篇 JS 繪圖稿。表內另列可辨識的 Python 場景或文字稿。僅標「規格」者可參考[共用場景產生器](scripts/generate_research_video_scenes.mjs)。這些檔案可用於追溯圖說及分鏡，不能據此認定已有可重算的數值解。方法欄依現有研究資料整理，正式轉換前仍要對照原式、單位與圖值。
- 點題名開啟 DOI，點 MP4、規格或繪圖稿可在儲存庫定位來源。**保留**表示現階段以原片呈現最可靠，**配讀**表示更正或回覆應與原研究一起解說。其餘「後續」尚未排期。

## 八種視覺模板

### A　圓島與含水層邊界（6 篇）

平面圖鎖定邊界或觀測點，右圖對應剖面或觀測曲線。固定水頭、零通量與跨界跳躍分別處理。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| B2 · 1 | `2024-05-21` · [MP4](public/videos/publications/2024-05-21/2024-05-21.mp4)<br>[Analytical Methodology for Determining the Extent of Pumped Freshwater Lenses in Recharge-Limited, Circular Islands](https://doi.org/10.1016/j.advwatres.2024.104692) | [規格](research-videos/specs/2024-05-21.json) · [JS](scripts/research_video_paper_2024_05_21.mjs) | 解析。圓域 Green 函數與補注基解，海岸水頭可直接檢核。 |
| 後續 | `2025-05-11` · [MP4](public/videos/publications/2025-05-11/2025-05-11.mp4)<br>[Analytical Framework for Fast Identification of Hydrogeological Boundaries and Aquifer Parameters in Confined Aquifers](https://doi.org/10.1016/j.jhydrol.2025.133454) | [規格](research-videos/specs/2025-05-11.json) | 解析與反推。用半對數洩降斜率辨認邊界，再用至少三口觀測井定位映象井。 |
| 後續 | `2022-12-30` · [MP4](public/videos/publications/2022-12-30/2022-12-30.mp4)<br>[Well Hydraulics in Wedge-Shaped Aquifer: Unsteady Darcian Flow Model Revisited by Lagging Theory](https://doi.org/10.1016/j.jhydrol.2022.128672) | [規格](research-videos/specs/2022-12-30.json) · [JS](scripts/research_video_paper_2022_12_30.mjs) | 楔形域遲滯井流。須同時檢核楔角、兩側邊界與非遲滯極限。 |
| 後續 | `2025-06-10` · [MP4](public/videos/publications/2025-06-10/2025-06-10.mp4)<br>[Faulty Assumptions: Groundwater Modeling Through Anisotropic Fault Zones](https://doi.org/10.1016/j.jhydrol.2025.132720) | [規格](research-videos/specs/2025-06-10.json) | 各向異性斷層界面解。區別兩側水頭及通量跳躍，對照有限厚度斷層。 |
| 配讀 | `2026-01-4` · [MP4](public/videos/publications/2026-01-4/2026-01-4.mp4)<br>[Reply to the Comment by Anderson and Bakker on “Faulty Assumptions: Groundwater Modeling Through Anisotropic Fault Zones” by Lin and Lin (2025)](https://doi.org/10.1016/j.jhydrol.2025.134525) | [規格](research-videos/specs/2026-01-4.json) | 薄層一階展開。和 2025-06-10 並列比較三區參考解，標示截面平均梯度。 |
| 保留 | `2025-12-5` · [MP4](public/videos/publications/2025-12-5/2025-12-5.mp4)<br>[Simplified Theoretical Analyses of Lagging Darcy Flow and Land Subsidence in a Groundwater Pumping System of Three Horizontal Layers: An Elastic Thin Plate Approach](https://doi.org/10.1016/j.advwatres.2025.105155) | [規格](research-videos/specs/2025-12-5.json) | 三層徑向滲流、越流與彈性薄板耦合。需同步水頭與變形解，不能用地表高度代替洩降。 |

### B　週期邊界與相位（3 篇）

保留 03 的同步雙軸、相位括號及讀值。依各文的水頭邊界或介質交換方程重算振幅及相位。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| B2 · 2 | `2026-01-3` · [MP4](public/videos/publications/2026-01-3/2026-01-3.mp4)<br>[Lagging Theory for Periodic Hydraulic Head Signals in Aquifers](https://doi.org/10.1016/j.jhydrol.2026.134913) | [規格](research-videos/specs/2026-01-3.json) · [JS](scripts/research_video_paper_2026_01_3.mjs) · [Python](research-videos/lin-kurylyk-2026/v2/lin_kurylyk_2026_v2.py) | 解析。雙遲滯諧波解可與經典擴散解配對。 |
| 後續 | `2025-05-12` · [MP4](public/videos/publications/2025-05-12/2025-05-12.mp4)<br>[Tidal Signal Propagation in Coastal Aquifers Considering Semi-Permeable Boundaries and Partial Penetration Effects](https://doi.org/10.1016/j.jhydrol.2024.132657) | [規格](research-videos/specs/2025-05-12.json) · [JS](scripts/research_video_paper_2025_05_12.mjs) | 潮汐邊界解。對照不同穿透深度與半透層，沿岸距離固定時比較相位。 |
| 後續 | `2023-09-24` · [MP4](public/videos/publications/2023-09-24/2023-09-24.mp4)<br>[Analytical Study of Dual-Porosity Coastal Aquifer with Generalized Nonlinear Water Transfer Term](https://doi.org/10.1002/hyp.14976) | [規格](research-videos/specs/2023-09-24.json) · [JS](scripts/research_video_paper_2023_09_24.mjs) | 雙孔隙解析模型。骨架與裂隙水頭分開標示，量化交換對潮汐訊號的影響。 |

### C　徑向井流、自由液面與復水（9 篇）

剖面顯示井篩與觀測半徑，右圖連動洩降、流量或復水。定水頭井須改畫流量，避免把固定邊界當成響應量。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| B2 · 3 | `2019-04-38` · [MP4](public/videos/publications/2019-04-38/2019-04-38.mp4)<br>[Analysis of Unconfined Flow Induced by Constant Rate Pumping Based on the Lagging Theory](https://doi.org/10.1029/2018WR023893) | [規格](research-videos/specs/2019-04-38.json) · [JS](scripts/research_video_paper_2019_04_38.mjs) · [Python](research-videos/lin-et-al-2019/v2/lin_et_al_2019_v2.py) | 半解析。自由液面雙遲滯，Laplace–Weber 轉換後數值反演。 |
| 候補 | `2017-09-39` · [MP4](public/videos/publications/lin-yeh-2017/lin-yeh-2017.mp4)<br>[A Lagging Model for Describing Drawdown Induced by a Constant-Rate Pumping in a Leaky Confined Aquifer](https://doi.org/10.1002/2017WR021115) | [Python](research-videos/lin-yeh-2017/v2/lin_yeh_2017_v2.py) | 越流受壓含水層定流量抽水。已有專篇場景，先核對越流項與遲滯項的適用範圍。 |
| 後續 | `2024-09-16` · [MP4](public/videos/publications/2024-09-16/2024-09-16.mp4)<br>[Re-Derivation of The High-Permeability Wellbore Skin Effect Conditions](https://doi.org/10.29974/JTAE.202409_70(3).0003) | [規格](research-videos/specs/2024-09-16.json) · [JS](scripts/research_video_paper_2024_09_16.mjs) | 雙區解析解。比較高滲透井膚的正負符號與適用條件。 |
| 後續 | `2024-09-17` · [MP4](public/videos/publications/2024-09-17/2024-09-17.mp4)<br>[Theoretical Evaluation of High-Permeability Wellbore Skin Effect on Aquifer Response under Pumping](https://doi.org/10.1016/j.jhydrol.2024.131824) | [規格](research-videos/specs/2024-09-17.json) | 部分貫穿井的薄層近似。標示水頭連續、通量可跳躍，另處理井儲。 |
| 後續 | `2022-03-32` · [MP4](public/videos/publications/2022-03-32/2022-03-32.mp4)<br>[A Semi-Analytical Solution for Slug Test by Considering Near-Well Formation Damage and Nonlinear Flow](https://doi.org/10.1029/2021WR031368) | [規格](research-videos/specs/2022-03-32.json) · [JS](scripts/research_video_paper_2022_03_32.mjs) | 半解析。Robin 井膚邊界加 Forchheimer 二次損失，顯示水位復原過程。 |
| 後續 | `2021-07-33` · [MP4](public/videos/publications/2021-07-33/2021-07-33.mp4)<br>[An Analytical Model With a Generalized Nonlinear Water Transfer Term for the Flow in Dual-Porosity Media Induced by Constant-Rate Pumping in a Leaky Fractured Aquifer](https://doi.org/10.1029/2020WR029186) | [規格](research-videos/specs/2021-07-33.json) · [JS](scripts/research_video_paper_2021_07_33.mjs) | 雙孔隙非線性交換模型。同步顯示兩介質響應，需核對線性化條件。 |
| 後續 | `2020-02-36` · [MP4](public/videos/publications/2020-02-36/2020-02-36.mp4)<br>[New Analytical Model for Constant-Head Pumping: Considering Rate-Dependent Factor at Well Screen](https://doi.org/10.1016/j.jhydrol.2019.124395) | [規格](research-videos/specs/2020-02-36.json) · [JS](scripts/research_video_paper_2020_02_36.mjs) | 定水頭抽水解。比較井膚及流量相關井損對抽水率歷線的影響。 |
| 後續 | `2017-06-40` · [MP4](public/videos/publications/2017-06-40/2017-06-40.mp4)<br>[An Analytical Model for Flow Induced by a Constant-Head Pumping in a Leaky Unconfined Aquifer System with Considering Unsaturated Flow](https://doi.org/10.1016/j.advwatres.2017.05.018) | [規格](research-videos/specs/2017-06-40.json) · [JS](scripts/research_video_paper_2017_06_40.mjs) | 非飽和 Richards 方程擾動解與飽和區耦合。需驗證定水頭井流量及線性化範圍。 |
| 後續 | `2016-07-41` · [MP4](public/videos/publications/2016-07-41/2016-07-41.mp4)<br>[A General Analytical Model for Pumping Tests in Radial Finite Two-Zone Confined Aquifers with Robin-Type Outer Boundary](https://doi.org/10.1016/j.jhydrol.2016.07.028) | [規格](research-videos/specs/2016-07-41.json) · [JS](scripts/research_video_paper_2016_07_41.mjs) | 有限徑向雙區解析架構。切換外界條件時檢核內外區的接合。 |

### D　河川與地下水交換（3 篇）

用河道剖面配通量歷線。以不同坐標標示河川水位、儲量變化與河流減耗。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| 後續 | `2025-08-7` · [MP4](public/videos/publications/2025-08-7/2025-08-7.mp4)<br>[Integrating Stream Storage and Lagging Effects in Analytical Models for Stream Depletion Prediction](https://doi.org/10.1016/j.jhydrol.2025.134040) | [規格](research-videos/specs/2025-08-7.json) | 自由含水層與河道蓄水、遲滯耦合。先查核兩側水量收支。 |
| 後續 | `2024-06-20` · [MP4](public/videos/publications/2024-06-20/2024-06-20.mp4)<br>[Semi-Analytical Modeling of Transient Stream Drawdown and Depletion in Response to Aquifer Pumping](https://doi.org/10.1111/gwat.13425) | [規格](research-videos/specs/2024-06-20.json) · [JS](scripts/research_video_paper_2024_06_20.mjs) | 半解析。受壓層、河床滲漏與河道水位聯立，分別繪出河水位降幅與減耗量。 |
| 後續 | `2020-03-35` · [MP4](public/videos/publications/2020-03-35/2020-03-35.mp4)<br>[New Analytical Models for Flow Induced by Pumping in a Stream-Aquifer System: A New Robin Boundary Condition Reflecting Joint Effect of Streambed Width and Storage](https://doi.org/10.1029/2019WR026352) | [規格](research-videos/specs/2020-03-35.json) · [JS](scripts/research_video_paper_2020_03_35.mjs) | 遲滯邊界轉換解。核對井距改變下洩降與河流減耗的時間次序。 |

### E　垂向熱傳與通量反推（3 篇）

深度軸向下，溫度剖面與同時刻的通量共用時間游標。分辨指定的輸入、合成溫度及反推量。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| B2 · 4 | `2022-07-31` · [MP4](public/videos/publications/2022-07-31/2022-07-31.mp4)<br>[Analytical Solution for Estimating Transient Vertical Groundwater Flux from Temperature-Depth Profiles](https://doi.org/10.1016/j.jhydrol.2022.127920) | [規格](research-videos/specs/2022-07-31.json) · [JS](scripts/research_video_paper_2022_07_31.mjs) · [Python](research-videos/published_research_visuals.py#L80) | 解析熱傳與反演。以累積通量回推瞬時垂向通量，原精選影片仍保留。 |
| 後續 | `2022-12-29` · [MP4](public/videos/publications/2022-12-29/2022-12-29.mp4)<br>[Estimation of Rainfall Infiltration Rates by New Heat Transfer Models and Subsurface Temperature Profiles](https://doi.org/10.29974/JTAE.202212_68(4).0002) | [規格](research-videos/specs/2022-12-29.json) · [JS](scripts/research_video_paper_2022_12_29.mjs) | 降雨入滲的暫態熱傳解。需註明熱邊界與入滲方向。 |
| 後續 | `2023-01-28` · [MP4](public/videos/publications/2023-01-28/2023-01-28.mp4)<br>[Effects of Soil Type and Thermal Boundary on Predicting Temperature Profiles and Groundwater Fluxes](https://doi.org/10.1111/gwat.13295) | [規格](research-videos/specs/2023-01-28.json) · [JS](scripts/research_video_paper_2023_01_28.mjs) | 六組解析解。依土壤、域及熱邊界分組，每次只顯示可直接比較的一對。 |

### F　徑向熱傳、地熱井與儲熱場（4 篇）

單井可用徑向溫度剖面與時間曲線。多孔場需平面等溫線、場界與熱源序列。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| 候補 | `2026-01-2` · [MP4](public/videos/publications/wang-et-al-2026-grout/grout-heat-storage.mp4)<br>[Analytical Modeling of Grout Heat Storage Effects in Thermal Response Tests: Toward Faster and More Reliable Parameter Estimation](https://doi.org/10.1016/j.csite.2026.107695) | [分鏡稿](research-videos/grout-heat-storage/transcript.md) | 灌漿熱儲解析模型。先重建動態內邊界，核對早期井溫相對於線源模型的偏差。 |
| 後續 | `2019-08-37` · [MP4](public/videos/publications/2019-08-37/2019-08-37.mp4)<br>[Analytical Model for Heat Transfer Accounting for Both Conduction and Dispersion in Aquifers with a Robin-Type Boundary Condition at the Injection Well](https://doi.org/10.1029/2019WR024966) | [規格](research-videos/specs/2019-08-37.json) · [JS](scripts/research_video_paper_2019_08_37.mjs) | 三域熱傳與 Robin 井界。驗算各界面熱通量後再畫分區溫度。 |
| 保留 | `2025-07-9` · [MP4](public/videos/publications/2025-07-9/2025-07-9.mp4)<br>[On Radial Heat Transport in Porous Aquifers with Nonlinear Velocity-dependent Thermal Dispersion](https://doi.org/10.1029/2024WR039810) | [規格](research-videos/specs/2025-07-9.json) · [JS](scripts/research_video_paper_2025_07_9.mjs) | 軸對稱有限元素與井內熱平衡耦合，非線性色散需有可追溯的速度場與溫度場。 |
| 保留 | `2024-07-18` · [MP4](public/videos/publications/2024-07-18/2024-07-18.mp4)<br>[Application of the Image-Well Method for Transient Borehole Thermal Energy Storage Systems with Complex Boundaries](https://doi.org/10.1002/htj.23140) | [規格](research-videos/specs/2024-07-18.json) | 不規則二維儲熱場、多熱源疊加與絕熱邊界配點。待取得幾何、時序及邊界殘差再轉。 |

### G　溶質擴散、吸附與鬆弛（3 篇）

分層剖面與濃度曲線共用深度。對照通量邊界及長時間極限，修正文與原文交叉連結。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| 後續 | `2023-04-27` · [MP4](public/videos/publications/2023-04-27/2023-04-27.mp4)<br>[A Temporally Relaxed Theory of Physically or Chemically Non-Equilibrium Solute Transport in Heterogeneous Porous Media](https://doi.org/10.1016/j.jhydrol.2023.129432) | [規格](research-videos/specs/2023-04-27.json) · [JS](scripts/research_video_paper_2023_04_27.mjs) | Fick 定律時間鬆弛。需標明近似階數與傳統極限。 |
| 後續 | `2020-07-34` · [MP4](public/videos/publications/2020-07-34/2020-07-34.mp4)<br>[A Simple Analytical Solution for Organic Contaminant Diffusion Through a Geomembrane to Unsaturated Soil Liner: Considering the Sorption Effect and Robin-Type Boundary](https://doi.org/10.1016/j.jhydrol.2020.124873) | [規格](research-videos/specs/2020-07-34.json) · [JS](scripts/research_video_paper_2020_07_34.mjs) | 土工膜 Robin 邊界與吸附解析解。先按 2025-02-14 核對符號與長時間條件。 |
| 配讀 | `2025-02-14` · [MP4](public/videos/publications/2025-02-14/2025-02-14.mp4)<br>[Reply to the discussion by Lv and Qian of “A simple analytical solution for organic contaminant diffusion through a geomembrane to unsaturated soil liner: Considering the sorption effect and Robin-type boundary” by Lin and Yeh (2020)](https://doi.org/10.1016/j.jhydrol.2025.132955) | [規格](research-videos/specs/2025-02-14.json) | 原文更正。標示極限及變數修正，避免把同一模型包裝成第二組模擬。 |

### H　資料分解、參數估計與 AI 反演（7 篇）

左側顯示實際輸入或明確標示的合成資料，右側放估計量及殘差。滑桿須與可驗證的計算結果對應。

| 方案 | 論文與原片 | 現有素材 | 物理內容與轉換前提 |
| --- | --- | --- | --- |
| 後續 | `2023-07-25` · [MP4](public/videos/publications/2023-07-25/2023-07-25.mp4)<br>[Estimating Hydrogeological Parameters at Groundwater Level Observation Wells Without Pumping Well Information](https://doi.org/10.1016/j.jhydrol.2023.129873) | [規格](research-videos/specs/2023-07-25.json) · [JS](scripts/research_video_paper_2023_07_25.mjs) | 圓域平均 Theis 脈衝響應可先示範前向計算。估參另需觀測序列。 |
| 後續 | `2024-06-19` · [MP4](public/videos/publications/2024-06-19/2024-06-19.mp4)<br>[Analysis of Groundwater Time Series with Limited Pumping Information in Unconfined Aquifer: Response Function Based on Lagging Theory](https://doi.org/10.1029/2023WR036747) | [規格](research-videos/specs/2024-06-19.json) · [JS](scripts/research_video_paper_2024_06_19.mjs) | 遲滯 Boussinesq 脈衝響應搭配雜訊模型。須分離估計與重抽樣結果。 |
| 後續 | `2025-10-6` · [MP4](public/videos/publications/2025-10-6/2025-10-6.mp4)<br>[Rethinking Aquifer Characterization: Insights from Lagging Models](https://doi.org/10.1016/j.jhydrol.2025.133151) | [規格](research-videos/specs/2025-10-6.json) · [Python](research-videos/rethinking-aquifer-2025/v2/rethinking_aquifer_2025_v2.py) | 多場址遲滯參數擬合。已有專篇分鏡，待整理對應場址、觀測與殘差。 |
| 保留 | `2025-02-15` · [MP4](public/videos/publications/2025-02-15/2025-02-15.mp4)<br>[Solving Inverse Wave Problems Using Spacetime Radial Basis Functions in Neural Networks](https://doi.org/10.3390/math13050725) | [規格](research-videos/specs/2025-02-15.json) | 二維不規則波場加時間構成三維時空點雲。須對齊 RBF 取樣、訓練結果與真值。 |
| 保留 | `2026-02-1` · [MP4](public/videos/publications/2026-02-1/2026-02-1.mp4)<br>[A Spatially-Coherent Attribution Framework for Interpreting Black-Box Tropical Cyclone Intensity Forecasts](https://doi.org/10.1007/s00477-026-03194-2) | [規格](research-videos/specs/2026-02-1.json) | 熱帶氣旋 Geo-dSHAP 空間歸因。需同一事件的輸入張量、預測及歸因圖。 |
| 保留 | `2024-02-23` · [MP4](public/videos/publications/2024-02-23/2024-02-23.mp4)<br>[Estimating Spatiotemporal Pumping Amounts Using Multiple Signal Decomposition Methods](https://doi.org/10.1016/j.jhydrol.2024.130856) | [規格](research-videos/specs/2024-02-23.json) · [JS](scripts/research_video_paper_2024_02_23.mjs) | EEMD、Hilbert 頻譜與旋轉 EOF。需對齊地下水位、模態及抽水量的空間估計。 |
| 保留 | `2023-05-26` · [MP4](public/videos/publications/2023-05-26/2023-05-26.mp4)<br>[A Novel Framework for Spatiotemporal Groundwater Pumping Process Estimation Based on Data-Driven Approaches](https://doi.org/10.1016/j.jhydrol.2023.129709) | [規格](research-videos/specs/2023-05-26.json) · [JS](scripts/research_video_paper_2023_05_26.mjs) | BME 插值、旋轉 EOF 與 HHT。缺少中間場時無法查核重建抽水歷程。 |

## 暫留原片及排除項

**優先保留 7 篇。** 波動反演 `2025-02-15` 使用二維空間加時間的三維點雲。三層地層下陷、非線性徑向熱傳及不規則儲熱場各有耦合求解或幾何限制。另三篇為空間歸因及抽水場重建，需取得可核對的資料。上述情況分別涉及三維呈現、耦合物理或資料依賴，不能全稱為三維地下水模擬。

索引另有 8 篇目前沒有對應的論文 MP4，包括三維水文地質相與球形熱隱形研究。以下列出 ID 供查漏，均不納入 38 篇轉換數。

- `tidal-tomography`　Coastal aquifer heterogeneity revealed through tidal tomography
- `2026-hydraulic-tomography`　Constrained stochastic data sampling for deep learning–based time-lapse hydraulic tomography under reactive-induced permeability evolution
- `2026-hydrofacies-bme-svm`　An epistemic approach for three-dimensional hydrofacies modeling by Bayesian maximum entropy and support vector machine methods
- `2026-transient-spherical-thermal-cloak`　Transient spherical thermal cloak with imperfect interfaces
- `2026-pressurized-slug-memory`　Diagnosing apparent hydraulic memory in pressurized slug tests with a lagging theory framework
- `2026-random-thermal-interfaces`　Topology-driven bridging and matrix-dominated blocking in random thermal interfaces: An interpretable framework
- `2026-vertical-heat-transfer`　A general analytical model for the vertical heat transfer in subsurface porous media
- `2026-noninteger-thermal-response`　Non-integer dimension modeling and sensitivity diagnostics for thermal response tests

核對總數為 4 篇建議、2 篇候補、23 篇後續、2 篇配讀、7 篇優先保留。全案待確認後才啟動下一批。
