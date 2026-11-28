# STAGE 2 — 站點地圖 · 線框 · 空位清單

> 方向已鎖定：**01 PROOF SHEET**，吸收 02 的 process spine（只放詳情頁左欄）與 03 的「佔用格」（空位標示版面重量）。
> 本階段仍然**沒有程式碼**。Stage 3 才是設計系統與資料模型。

---

## 1. 三個修正（相對 Stage 1）

1. **取消 `/index/` 獨立頁**。Stage 1 的 `INDEX` 與 `WORKS` 會是兩個近乎重複的頁，對 3 件作品是過度設計。
   改為：`/works/` 一個頁面、**兩種視圖** `INDEX ⇄ PLATES`（表格索引 / 非對稱印版），切換記在 sessionStorage，不寫 cookie。
   導航因此變成 `WORKS · LAB · ABOUT · CONTACT` 四項 + 名字。`/` 鍵仍開 catalogue lookup 覆蓋層（不是頁面）。
2. **字體改配對**。Stage 1 提的 Instrument Serif 是現在「AI 生成作品集」的預設臉，正好撞上 brief 第一條驗收（不像模板）。
   改用自架開源字體：展示 **Fraunces**（可變、opsz 軸、soften 0）／內文 **Newsreader**（400・500）／技術資訊 **IBM Plex Mono**（400・500）。
   Latin subset 三個家族約 150KB woff2，`font-display: swap`，只 preload 兩個檔案。Stage 3 給完整字級表；要換字到 Stage 3 之前講。
3. **新增 3 個技術圖空位**（Unity scene 圖、VTuber pipeline、AI art pipeline）。理由：brief 要求「技術實現可見」，但純文字技術棧說服力不足；這 3 格標為 NEW，沒有圖時整段自動只顯示文字，不留空框。

---

## 2. 站點地圖

```
/                        Home ────────────── 身份 + 四行索引 + 精選印版
├── /works/              Works ───────────── 篩選 + INDEX / PLATES 雙視圖
│   ├── /works/unity-room/     Project 01 · REAL-TIME ROOM
│   ├── /works/ai-vtuber/      Project 02 · AI VTUBER
│   └── /works/ai-art/         Project 03 · AI ART
│       （/works/reserved/ 不存在——第 4 行是惰性列，不是連結）
├── /lab/                Lab ─────────────── 草圖 / 實驗 / 失敗 / 技術筆記
├── /about/              About ───────────── 背景 / 技能 / 工具 / 方法 / CV
├── /contact/            Contact ─────────── 可複製電郵 + 社交
└── /404.html            404 ─────────────── 不入導航
```

| URL | 頁面 | Folio | 主要出口 |
|---|---|---|---|
| `/` | Home | `§00` | 作品列、Lab 過場、Contact |
| `/works/` | Works | `§01` | 三個詳情、Lab |
| `/works/unity-room/` | Project 01 | `§01.1` | 下一個作品、LAB |
| `/works/ai-vtuber/` | Project 02 | `§01.2` | 同上 |
| `/works/ai-art/` | Project 03 | `§01.3` | 同上 |
| `/lab/` | Lab | `§02` | 相關作品 |
| `/about/` | About | `§03` | CV、Contact |
| `/contact/` | Contact | `§04` | 電郵、GitHub、IG、Behance |

**三步內到任何作品**：桌機 `Home → 索引列（1）→ 印版（2）`；任何內頁 `WORKS（1）→ 列（2）→ 印版（3）`。
手機：`選單（1）→ 作品（2）→ 印版（3）`。歸檔頁左欄的 section 清單亦可從任何詳情跳到另一個作品。

---

## 3. 全域骨架

- 版面：`max-width 1440`，外距 `clamp(24px, 6vw, 96px)`，12 欄，gutter 24px，8px 基線。
- 四角 registration marks：`≥1024` 顯示四枚（12px hairline 十字，固定在 viewport 四角 16px 內）；`<1024` 只留上方兩枚。
- 頂欄：左 `ALAN CHOI`（回首頁），右 `WORKS / LAB / ABOUT / CONTACT`，字級 11px mono，字距 0.08em，全大寫。
  頂欄不 sticky；`§` folio 顯示在每頁第一屏的右側邊界。
- 頁腳：一條 1px 線 + 三欄 `EMAIL / ELSEWHERE / COLOPHON`（字體、建置、可及性聲明、© 2026）。
- 跳過連結、`focus-visible` 朱紅 2px outline（offset 3px）、`aria-current` 標當前頁。
- 每頁只有**一個** `h1`。作品頁的 `h1` 是作品標題，不是名字。

**斷點**

| 名稱 | 範圍 | 行為 |
|---|---|---|
| `m` | ≤639 | 單欄、表單變堆疊、grid 全改 flex |
| `t` | 640–1023 | 6 欄、索引表收起 STACK 欄 |
| `d` | ≥1024 | 12 欄、左欄 rail 出現 |
| `w` | ≥1440 | 邊界固定 96px，字級上限生效 |

---

## 4. 逐頁線框

### 4.1 Home `/`

```
· ──────────────────────────────────────────────────────────────────── ·
  ALAN CHOI                          WORKS   LAB   ABOUT   CONTACT      §00

  CHOI YUK LUNG,                                    ┌──────────────┐
  ALAN                                              │              │
  ─────────────────────                             │  FEATURED    │ 3:4
  one-line identity, ≤22 words                      │   3:4 crop   │ 向上出血
  HONG KONG · IT114214 · 2026                       │              │
                                                    └──────────────┘
  ────────────────────────────────────────────────  ──────────────
  01   UNITY ROOM MODEL      REAL-TIME 3D  2026  UNITY · C# · BAKED
  02   AI ORIGINAL VTUBER    REALTIME AV   2026  SD · RVC · LIVE2D
  03   AI ART WORK           STILL / PRINT 2026  SDXL · CONTROLNET
  04   RESERVED              —             —     —      （惰性列）
  ────────────────────────────────────────────────  ──────────────

  The work is in the process. → §02 LAB
· ──────────────────────────────────────────────────────────────────── ·
```

| 區塊 | 規格 |
|---|---|
| 名字 | 9 欄寬，Fraunces `clamp(38px, 7vw, 96px)`，行高 0.94，全大寫，`text-wrap: balance` |
| 身份句 | 1 行，內文 19px，`max-width 34ch`，`[HOME_IDENTITY_LINE]` |
| 邊界 meta | 3 行 11px mono，右對齊至第 9 欄右緣：地點／課程／年份 |
| 索引表 | 4 列 × 5 欄，列高 `clamp(72px, 8vw, 128px)`，列間 1px 線；列本身是 `<a>`（第 4 列除外） |
| 精選印版 | 3:4，`position: sticky; top: 24px`，向上出血 96px，寬 3 欄 |
| 懸停 | 列背景轉 `--paper-2` 4%，右側印版 200ms cross-fade；該列 `01` 轉朱紅 |
| 第 4 列 | `aria-disabled="true"`，無 hover 換圖，右側顯示 `RESERVED` 印章 |
| Lab 過場 | 單行 display 字 + 箭頭，整行可點 |
| Contact band | 電郵以 display 字級呈現 + `COPY` 按鈕（見 4.6） |

**手機重排（不是縮小）**：名字斷成兩行 → 身份句 → **首件作品以 4:5 全寬印版先出**（不是表格）→ 其餘三件以「列 + 左側 88px 方形縮圖」堆疊 → Lab 過場 → 電郵。索引表在手機不存在，改為堆疊清單；`hover` 換圖在觸控無意義，所以縮圖直接內嵌。

### 4.2 Works `/works/`

```
  §01  WORKS / CATALOGUE
  Four positions in the catalogue.

  ALL   3D & UNITY   AI VTUBER   AI ART   EXPERIMENTAL        INDEX · PLATES
  ─────────────────────────────────────────────────────────────────────────

  NO  TITLE                 ROLE            MEDIUM        YEAR  STACK            STATE
  01  UNITY ROOM MODEL      MODELLER        REAL-TIME 3D  2026  UNITY · C#       [PROJECT_SLOT_01_UNITY_ROOM]
  02  AI ORIGINAL VTUBER    CONCEPT · RIG   REALTIME AV   2026  SD · RVC         [PROJECT_SLOT_02_VTUBER]
  03  AI ART WORK           PROMPT · EDIT   STILL        2026  SDXL · CN        [PROJECT_SLOT_03_AI_ART]
  04  RESERVED              —               —             —     —                RESERVED
```

- **INDEX 視圖**（預設）：7 欄表格，`STATE` 欄是 1:1 縮圖（64px）或 `RESERVED` 章。列高 88px。
- **PLATES 視圖**：垂直非對稱堆疊——01 寬 8 欄靠左；02 寬 6 欄右移 2 欄、下沉 96px；03 寬 7 欄靠左；04 寬 4 欄虛線框、下壓 `RESERVED`。每張印版下方 caption：標題／媒介／年份／一句概念。
- **篩選**：`aria-pressed` 的 chip 組；切換時列 `opacity+translateY` 180ms 進出（`prefers-reduced-motion` 下直接切換）。篩選結果為 0 時顯示空狀態（`EXPERIMENTAL` 目前就是 0 結果，這是**誠實的空狀態示範**，不是 bug）。
- 到詳情：整張印版或整列可點，只有一個 tab stop（不在內部再放連結）。

### 4.3 Project Detail（三個作品共用同一個模板）`/works/{slug}/`

```
· ───────────────────────────────────────────────────────────────────── ·
  ALAN CHOI                          WORKS   LAB   ABOUT   CONTACT

┌─ rail (2) ─────┬──── content (8) ───────────────────────────────────────────────┐
│ §01.1          │                                                                │
│ 01/03          │ ┌──────────────────────────────────────────────┐               │
│                │ │  FEATURED_SLOT    3:2 · 右緣出血 96px         │              │
│                │ └──────────────────────────────────────────────┘               │
│ ● FRAME        │                                                                │
│ 01 CONCEPT     │ UNITY ROOM MODEL            ← h1, Fraunces 72px                │
│ 02 RESEARCH    │ FIELD            VALUE                                         │
│ 03 PROCESS     │ ROLE             MODELLER                                      │
│ 04 BUILD       │ YEAR             2026                                          │
│ 05 CHALLENGES  │ MEDIUM           REAL-TIME 3D                                  │
│ 06 OUTCOME     │ STACK            UNITY · C# · BAKED LIGHT                      │
│ 07 REFLECT     │ STATUS           IN PROGRESS                                   │
│ 08 FILES       │                                                                │
│                │ 01 CONCEPT      [EN_PLACEHOLDER]  ＋ pull quote                │
│                │ 02 RESEARCH     [EN_PLACEHOLDER] ＋ 2 欄註記                   │
│                │ 03 PROCESS      ┌ PROCESS_SLOT 橫向膠卷 ┐                      │
│                │ 04 BUILD        stack 清單 ＋ [TECH_SCHEMATIC_SLOT]            │
│                │ 05 CHALLENGES   1. 問題 → 做法 → 證據                          │
│                │ 06 OUTCOME      [EN_PLACEHOLDER]                               │
│                │ 07 REFLECTION   [REFLECTION_SLOT] 長文                         │
│                │ 08 FILES        [INTERACTIVE_DEMO_SLOT] ＋ 下載                │
└────────────────┴────────────────────────────────────────────────────────────────┘
  NEXT →  02  AI ORIGINAL VTUBER                       （大標，hover 換印版）
```

- **rail**：sticky，`top 96px`；9 個錨點（`FRAME` 不編號，其餘 `01 CONCEPT`–`08 FILES`）；IntersectionObserver 標當前段，朱紅 `●` 隨滾動移動；點擊平滑捲動（reduced-motion 直接跳）。
- **metadata 表**：`<dl>`，兩欄；`FIELD` 11px mono，`VALUE` 15px；全站唯一允許「像表格的資料」的地方。
- **PROCESS_SLOT**：橫向膠卷，每格 `FIG. 01` 編號 + caption；手機變縱向堆疊。
- **CHALLENGES**：有序清單，每項三段（問題／做法／證據）；證據可為圖或影片，無素材時只顯示文字段落，不留空框。
- **末端 NEXT**：下一個作品的標題以 display 字級出現，hover 時右側浮現其 3:4 印版（reduced-motion 不浮現）。
- **手機**：rail 變成 sticky 橫向 chip 條（`FRAME` ＋ `01 CONCEPT … 08 FILES`，共 9 個，可橫向捲、44px 高），當前項自動捲入視野；metadata 表變兩行式；NEXT 區塊印版隱藏。

### 4.4 About `/about/`

`§03` 開頭一句 display 陳述（不是「Hi, I'm…」）。
區塊：`BACKGROUND`（3 段 `[EN_PLACEHOLDER]` + `[ABOUT_PORTRAIT_SLOT]` 3:4 選配）→ `SKILLS`（兩欄 mono 表，`[SKILLS_LIST_EN_PLACEHOLDER]`）→ `TOOLS`（同格式）→ `METHOD`（4 步編號清單）→ `CV`（`[CV_DOWNLOAD_SLOT]`）→ `COLOPHON`（字體、建置、可及性）。
手機：portrait 先於段落、表格變單欄 `dl`。

### 4.5 Lab `/lab/`

唯一允許參數化動態較自由的一頁。首屏一條 hairline 場（Canvas，≤400 節點，30fps，離屏暫停，靜態 SVG 降級），高度 32vh，其上是 `§02 LAB` 與一句話。
四區塊，各自不同處理（刻意不對稱）：

| 區塊 | 處理 |
|---|---|
| `SKETCHES` | `[LAB_SLOT_01_SKETCH]` 3–6 張掃描，淺色紙底，4:3 |
| `EXPERIMENTS` | `[LAB_SLOT_02_EXPERIMENT]` 1–3 段短片（≤10s，靜音循環，`playsinline`）或 2 張對照 |
| `FAILURES` | `[LAB_SLOT_03_FAILURE]` 朱紅刪除線語彙、`FAILED` 印章；每則含「當時假設／失敗原因／學到什麼」三行 |
| `TECH NOTES` | `[LAB_SLOT_04_TECHNOTE]` 2–4 則，等寬字摘錄 + 日期，可展開全文 |

### 4.6 Contact `/contact/`

`§04` 開頭 `h1` 是一句動作句（`[CONTACT_LEDE]`），不是「Contact me」。
主體：電郵以 `clamp(28px, 5vw, 64px)` display 排，`mailto:` 連結 + `COPY` 按鈕（`navigator.clipboard`，失敗時退回選取文字並提示「Press ⌘C」），狀態 2.5s 後復原並以 `aria-live="polite"` 宣佈 `Copied`。
下方三行 mono：`GITHUB [GITHUB_URL_PLACEHOLDER]`、`INSTAGRAM`、`BEHANCE`；未提供的社交以 `—` 顯示並從 tab 序移除。
手機：電郵允許 `overflow-wrap: anywhere`（長電郵 `alanchoi859019678@gmail.com` 必然斷行），COPY 按鈕 44px。

### 4.7 404

單欄：`§404`、display 句 `This plate is not in the catalogue.`、四行索引（同 Home 表的簡化版）、回 `/` 的連結。

---

## 5. 完整空位清單

### 5.1 標示公約

每個空位在畫面上固定三行：

```
[PLACEHOLDER]  FEATURED_SLOT_01_UNITY_ROOM
3:2 · 2400×1600 · IMAGE
No media yet.
```

- 第一行：等寬 11px，`[PLACEHOLDER]` 後接 slot id，永不縮寫。
- 第二行：比例 · 最小像素 · 媒體類型（`IMAGE` / `IMAGE_SET` / `VIDEO` / `WEBGL` / `IFRAME` / `FILE` / `TEXT`）。
- 第三行：空狀態文案，固定字串 `No media yet.`（圖庫用 `Gallery empty.`，預留位用 `Reserved for future work.`）。
- 框：1px `--rule` + 四角 8px tick marks + 極淡 45° hatch，**不冒充作品圖**。
- `alt`：`alt="[ALT_PLACEHOLDER] — {SLOT_ID}: one sentence on subject, framing and light."` 素材到位前 `alt` 為空、`role="img"` 不加，改由 figcaption 讀出 slot id。
- 佔用格（借用 03）：右下角一枚小標 `2×2 PLATE · 4:5`，表示這格在版面佔的權重。

### 5.2 主表

| Slot ID | 位置 | 媒體 | 數量 | 比例 · 最小尺寸 |
|---|---|---|---|---|
| `PROJECT_SLOT_01_UNITY_ROOM` | Home 列 01 縮圖／Works INDEX 縮圖 | IMAGE | 1 | 1:1 · 640×640 |
| `FEATURED_SLOT_01_UNITY_ROOM` | Home 精選印版、詳情 01 首圖 | IMAGE | 1 | 3:2 母版 2400×1600（Home 以 3:4 `cover` 裁切，`object-position: 50% 40%`） |
| `INTERACTIVE_DEMO_SLOT_UNITY_WEBGL` | 詳情 08 FILES | WEBGL | 1 | 16:9 · 最小 960×540，容器最小高 480px |
| `TECH_SCHEMATIC_SLOT_UNITY` **NEW** | 詳情 04 BUILD | IMAGE / SVG | 1 | 16:9 · 1600×900（scene 圖或 component 圖） |
| `MEDIA_GALLERY_SLOT_UNITY_01` … `_08` | 詳情 03 PROCESS 之後「PLATES」段 | IMAGE_SET | 3–8 | 混合 3:2 與 4:5，長邊 ≥1600 |
| `PROCESS_SLOT_UNITY` | 詳情 03 PROCESS | IMAGE_SET | 3–6 | 4:3 · 1600×1200，每張附 caption |
| `REFLECTION_SLOT_UNITY` | 詳情 07 | TEXT | 1 | 200–400 字（`max-width 68ch`） |
| `PROJECT_SLOT_02_VTUBER` | Home／Works | IMAGE | 1 | 1:1 · 640×640 |
| `FEATURED_SLOT_02_VTUBER` | Home 精選印版、詳情 02 首圖 | IMAGE | 1 | 3:2 母版 2400×1600 |
| `VIDEO_SLOT_VTUBER_DEMO` | 詳情 08 FILES | VIDEO | 1 | 16:9 · 1920×1080，≤60s，≤20MB；必須有 poster |
| `PROMPT_ARCHIVE_SLOT_VTUBER` | 詳情 04 BUILD | TEXT + 選配 IMAGE | 分組 3–6 段 | 等寬區塊；每段標 `STAGE / MODEL / PARAMS` |
| `PROCESS_SLOT_VTUBER` | 詳情 03 | IMAGE_SET | 3–8 | 4:3 或 1:1，長邊 ≥1400 |
| `REFLECTION_SLOT_VTUBER` | 詳情 07 | TEXT | 1 | 200–400 字 |
| `PIPELINE_SLOT_VTUBER` **NEW** | 詳情 04 | IMAGE / SVG | 1 | 16:9（設計 → 生成 → 綁定 → 驅動 → 輸出） |
| `PROJECT_SLOT_03_AI_ART` | Home／Works | IMAGE | 1 | 1:1 · 640×640 |
| `FEATURED_SLOT_03_AI_ART` | Home 精選印版、詳情 03 首圖 | IMAGE | 1 | 3:2 母版 2400×1600 |
| `MEDIA_GALLERY_SLOT_AIART_01` … `_12` | 詳情 03 後「PLATES」段 | IMAGE_SET | 4–12 | 1:1 或 4:5，長邊 ≥1600 |
| `PROMPT_ARCHIVE_SLOT_AIART` | 詳情 04 | TEXT | 條目表 | 等寬；每條 `PROMPT / MODEL / SEED / STEPS / CFG` |
| `PROCESS_SLOT_AIART` | 詳情 03 | IMAGE_SET | 3–8 | 4:3，迭代對照格 |
| `REFLECTION_SLOT_AIART` | 詳情 07 | TEXT | 1 | 200–400 字 |
| `PIPELINE_SLOT_AIART` **NEW** | 詳情 04 | IMAGE / SVG | 1 | 16:9（概念 → 提示 → 生成 → 篩選 → 後製） |
| `PROJECT_SLOT_04_RESERVED` | Home 列 04、Works 第 4 位 | 無（惰性） | — | 4:5 虛線框；可日後改為 IMAGE |
| `CV_DOWNLOAD_SLOT` | About | FILE | 1 | PDF · A4 · ≤2MB，`download` + 檔名 |
| `ABOUT_PORTRAIT_SLOT` **NEW**（選配） | About | IMAGE | 1 | 3:4 · 1200×1600 |
| `LAB_SLOT_01_SKETCH` | Lab | IMAGE_SET | 3–6 | 4:3 · 1600×1200 |
| `LAB_SLOT_02_EXPERIMENT` | Lab | VIDEO / IMAGE_SET | 1–3 | 16:9 · ≤10s、靜音循環 |
| `LAB_SLOT_03_FAILURE` | Lab | IMAGE + TEXT | 3–5 則 | 4:3；每則三行文字 |
| `LAB_SLOT_04_TECHNOTE` | Lab | TEXT | 2–4 則 | 摘錄 ≤120 字 + 全文 |

### 5.3 降級規則（每種媒體）

| 類型 | 規則 |
|---|---|
| IMAGE | 空位先出 SVG hatch；圖載入失敗 `onerror` 換回 hatch（不出 broken icon）；`loading="lazy"` `decoding="async"` `width`/`height` 必填 |
| VIDEO | 必須有 poster；`preload="none"`、`controls`、`playsinline`、`muted`；不自動播有聲；reduced-motion 只顯示 poster |
| WEBGL | **點擊才載入** iframe（facade 模式），poster 佔位；8s 未 ready 顯示「Build did not start」+「Open in new tab」；文件註明 Unity 需 Gzip/Brotli + 30MB 上限 |
| IFRAME（Sketchfab） | 同樣 facade；失敗時給 `View on Sketchfab` 連結 |
| FILE | 直接連結 + `PDF · 2 pages · EN` 標籤；未上傳時渲染為 `disabled` 按鈕 + `CV not attached.` |
| TEXT | 不需降級；長文上限 68ch，可展開／收合 |

### 5.4 文案空位（`[EN_PLACEHOLDER]` 系列）

`HOME_IDENTITY_LINE`、`HOME_LAB_LINE`、`PROJECT_01..03_CONCEPT／RESEARCH／CHALLENGES／OUTCOME`、`ABOUT_LEDE／BACKGROUND／METHOD`、`SKILLS_LIST_EN_PLACEHOLDER`、`TOOLS_LIST_EN_PLACEHOLDER`、`LAB_LEDE／FAILURE_NOTE`、`CONTACT_LEDE`、`META_DESCRIPTION_*`、`ALT_PLACEHOLDER`。
全部以 `[EN_PLACEHOLDER]` 開頭的字串佔位，渲染時加 `data-placeholder="true"`，方便 Stage 5 用一次 grep 驗收「沒有殘留假內容」。

連結類：`[GITHUB_URL_PLACEHOLDER]`、`[INSTAGRAM_URL_PLACEHOLDER]`、`[BEHANCE_URL_PLACEHOLDER]`；未給的從 tab 序移除並顯示 `—`。

---

## 6. 需要在 Stage 3 之前決定的（現在不阻塞）

1. 作品 slug 用 `unity-room` / `ai-vtuber` / `ai-art` 可以嗎？（會成為網址，日後改要 301）
2. 第 4 位 `RESERVED` 要不要寫上預計年份（例 `2027`）？不寫就顯示純 `—`。
3. `ABOUT_PORTRAIT_SLOT` 要還是不要？不要就整格移除，About 變純文字排版。

---

## 7. Stage 3 預告（等你確認才做）

顏色與對比表、字級與間距尺度、網格與斷點、元件清單（12 個）、動效規則表（含 reduced-motion）、以及**專案資料模型**：
`project`、`media`、`archiveSection`、`placeholder` 四個型別，欄位用 locale map（`en` 必填、`zh` 選填），
空位以 `status: "empty" | "filled"` 驅動，未填時自動渲染 5.1 的三行標示。
