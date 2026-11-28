# STAGE 3 — 設計系統 · 資料模型

> 方向 01 PROOF SHEET ＋ 02 的 rail ＋ 03 的佔用格。
> 本階段仍然**沒有網站程式碼**；以下型別與 JSON 是規格，Stage 4 才落地成檔案。

---

## 1. 架構決定（會影響 Stage 4 的每個檔案）

| 項目 | 決定 | 理由 |
|---|---|---|
| 產生方式 | **零依賴靜態產生器**：`data/*.json` ＋ `templates/*.js` ＋ `build.mjs`（只用 Node 22 內建 `node:fs`），輸出 `dist/` | brief 要求「先定義資料結構，再生成頁面」；沒有 JS 也讀得到內容，SEO 與無障礙都靠這層 |
| 部署 | GitHub Pages（Actions 跑 `node build.mjs`）；Vercel 用同一個 build 指令 | 兩邊都不需要框架 |
| 客戶端 JS | 一個 `main.js` 模組，≤14KB gzip：篩選、canvas、facade、rail observer、複製電郵 | 沒有 framework、沒有 polyfill |
| 字體 | 自架 woff2（vendored，不用 CDN） | 私隱、可靠、可預測 LCP |
| CSS | 一個 `base.css`（tokens＋reset＋排版）＋ 一個 `components.css` ＋ 每頁最多一個 `page-*.css` | 全域 CSS 總量 ≤18KB gzip |
| 主題 | **只有紙色一個主題，不做 dark mode**；設 `color-scheme: light`，支援 `forced-colors` | 印樣是紙；夜間模式會毀掉這套色溫。這是刻意決定，不是漏做 |
| 暗號 | 不用 BEM 全名，用 `data-component` 標記 ＋ `.plate`／`.plate__label` 兩層短類名 | 少打字、grep 友善 |

---

## 2. 顏色

| Token | Hex | 用途 | 對比（vs `--paper`） |
|---|---|---|---|
| `--paper` | `#F2EFE9` | 頁底 | — |
| `--paper-2` | `#EAE6DE` | 列 hover、卡片底 | — |
| `--paper-3` | `#E3DED4` | hatch 底、碼區 | — |
| `--ink` | `#14120F` | 正文、標題 | **16.5:1**（AAA） |
| `--ink-2` | `#4A443B` | 次要正文、caption | **8.9:1**（AAA） |
| `--muted` | `#6B655C` | meta、mono 標籤 | **5.0:1**（AA） |
| `--accent` | `#B03A26` | 連結、當前段標記、`●` | **5.3:1**（AA，可作 15px 文字） |
| `--accent-bright` | `#C8452F` | **只限非文字**：tick marks、`RESERVED` 印章、選取底 | 4.2:1（不作文字） |
| `--rule` | `#CFC7B8` | 裝飾性 1px 線（表格、分隔） | 非文字，不需 3:1 |
| `--rule-strong` | `#8C8375` | 需要辨識的邊界（輸入框、chip 邊） | **3.3:1**（UI 邊界達標） |
| `--focus` | `#B03A26` | `:focus-visible` 2px outline，`offset 3px` | — |

`::selection { background: var(--accent-bright); color: var(--paper); }`
強制顏色模式：`@media (forced-colors: active)` 下 accent 換 `Highlight`、rule 換 `CanvasText`。

**hatch 空位底紋**

```css
repeating-linear-gradient(45deg, rgba(20,18,15,.10) 0 1px, transparent 1px 6px)
```

在 `--paper-3` 上疊加；列印時改為 12% 灰實線網點或直接省略。

---

## 3. 字體

| 角色 | 家族 | 檔案 | 用途 |
|---|---|---|---|
| Display | **Fraunces**（variable，`opsz 9–144`, `SOFT 0`, `WONK 0`） | `fraunces-latin-var.woff2` | 名字、`h1`、章節數字、`NEXT`、電郵 |
| Text | **Newsreader** 400 / 500（italic 400 選配） | `newsreader-latin-400.woff2`, `-500.woff2` | 正文、lede、caption 長句 |
| Mono | **IBM Plex Mono** 400 / 500 | `plexmono-latin-400.woff2`, `-500.woff2` | meta、索引表、slot 標籤、prompt |

載入：只 preload `fraunces` 與 `newsreader-400`（兩個 `<link rel="preload" as="font" crossorigin>`）；其餘 `font-display: swap`。
Fallback：`"Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif`／`"Newsreader", Georgia, "Times New Roman", serif`／`"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`。
變體軸：`font-optical-sizing: auto`；`font-variant-ligatures: common-ligatures`；數字欄（folio、年份、尺寸）一律 `font-variant-numeric: tabular-nums`。

### 字級表

| Token | clamp | 行高 | 字距 | 用在 |
|---|---|---|---|---|
| `--t-display` | `clamp(2.375rem, 6.2vw, 6rem)` 38→96 | 0.92 | −0.02em | 名字、電郵、`NEXT` 標題 |
| `--t-h1` | `clamp(2rem, 4.4vw, 3.75rem)` 32→60 | 0.98 | −0.015em | 作品 `h1`、頁面 `h1` |
| `--t-h2` | `clamp(1.5rem, 2.6vw, 2.25rem)` 24→36 | 1.05 | −0.01em | 章節標題 `CONCEPT` 等 |
| `--t-h3` | `clamp(1.125rem, 1.7vw, 1.375rem)` 18→22 | 1.2 | 0 | 卡片標題、figure caption 主行 |
| `--t-lede` | `clamp(1.125rem, 1.5vw, 1.375rem)` 18→22 | 1.5 | 0 | 首屏身份句、章節導言 |
| `--t-body` | `1.0625rem` 17 | 1.65 | 0 | 正文（`max-width 68ch`） |
| `--t-small` | `0.875rem` 14 | 1.55 | 0 | caption、註腳 |
| `--t-mono` | `0.8125rem` 13 | 1.55 | 0.01em | prompt、技術筆記 |
| `--t-label` | `0.6875rem` 11 | 1.4 | **0.08em**，全大寫 | meta、索引表頭、slot 標籤 |

規則：全站最多兩個 display 層級同頁；`h2` 上方 96px、下方 24px；正文永不加寬於 68ch；標題 `text-wrap: balance`，正文 `text-wrap: pretty`。

**列印**（評審可能會印）：`@media print` 隱藏 SiteMarks／TopBar／Rail／facade，`--paper` 轉白、`--ink` 轉黑，`a[href^="http"]::after` 顯示 URL，slot 標籤照印（這樣一疊紙也能看出哪裡未填）。

---

## 4. 空間 · 網格

間距尺（8px 基線，4px 半步）：`4 8 12 16 24 32 48 64 96 128 192` → `--s-1`…`--s-11`。

- 圓角：全站 `0`。唯一例外是 1px 焦點環（不影響）。
- 邊框：`1px solid var(--rule)`；重點區塊用 `--rule-strong`。
- 容器：`max-width 1440`；外距 `clamp(24px, 6vw, 96px)`；12 欄、gutter 24px。
- 欄寬用法：內容 8 欄、rail 2 欄、精選印版 3 欄、全出血區塊突破到 viewport 邊緣（`margin-inline: calc(-1 * var(--gutter))`）。
- 斷點：`m ≤639`、`t 640–1023`（6 欄）、`d ≥1024`（12 欄）、`w ≥1440`（邊界鎖 96px）。

垂直節奏：章節之間 128px（`m` 時 64px）；區塊內元素 8/16/24；索引列列高 `clamp(72px, 8vw, 128px)`。

---

## 5. 元件（14 個）

每個元件只列：anatomy ／ 狀態 ／ 可及性要點。

### 5.1 `SiteMarks` — 四角套準

固定 viewport 四角 16px 內，12px 十字，1px `--rule`；`aria-hidden`，`position: fixed`，`z-index 90`；`pointer-events: none`。`<1024` 只留上兩枚；列印隱藏。

### 5.2 `TopBar`

`<header>` 內 `<nav aria-label="Primary">`。左：`ALAN CHOI`（回首頁，`aria-current` 條件式）。右：四個連結，11px mono 大寫，字距 0.08em，間距 32px。非 sticky；滾動超過 120px 後底線由透明轉 `--rule`（200ms，reduced-motion 直接切）。手機：名字＋`MENU` 按鈕（44×44），展開全屏索引覆蓋層（`dialog` 元素、focus trap、`Esc` 關閉）。

### 5.3 `FolioHeader`

`§01` ＋ 頁名 ＋ 右側一句 meta。`§` 用 Fraunces 48px、`--accent`；頁名 11px mono；三者同一基線。每頁只有一處。

### 5.4 `IndexTable` / `IndexRow`

`<table>` 語意化（`<caption class="visually-hidden">`）；桌機 hover 換右側印版。
整列只有一個 tab stop：`<tr>` 內 `<a>` 包住 `TITLE` 儲存格並以 `::after` 覆蓋整列（`position:absolute; inset:0`），避免多個 tab stop。
`STATE` 儲存格放 64px 縮圖或 `RESERVED` 章。第 4 列 `aria-disabled="true"`、`tabindex="-1"`，不換圖。
手機：`<table>` 轉 `<ol>`，每項「110px 方形縮圖 ＋ 標題／meta 三行」。

### 5.5 `FilterBar`（含 view toggle）

chip 組：`<button aria-pressed>`，32px 高、`--rule-strong` 邊、選中時反白（`--ink` 底 `--paper` 字）。結果 0 時顯示 `Nothing here yet — this filter is held open.`，並把 view toggle 停用。
view toggle：`INDEX / PLATES` 兩個 radio 風格的按鈕（`role="tablist"` 不適用，因為是同一內容的兩種版面 → 用 `aria-pressed`），狀態存 sessionStorage。
切換時列 `opacity + translateY(8px)` 180ms；reduced-motion 直接切。

### 5.6 `Plate`（媒體框，三種尺寸）

`featured`（3:2 或 3:4，可出血）／`plate`（4:5、3:2）／`thumb`（1:1，64–110px）。
anatomy：`<figure>` → 媒體區 → `<figcaption>`（標題 15px ＋ meta 11px mono）。
框：1px `--rule`；四角各有 8×8 的 tick（`::before/::after` 只做兩角，內層 `<span>` 補另外兩角）。
hover：整框上移 0 或背景不變——**不做** transform 放大（會與「印刷品」語彙衝突），只做 caption 底線浮現 200ms。
a11y：`<figure>` ＋ `figcaption`；圖片 `width/height` 必填；連結焦點環套在 `<figure>` 內層 `<a>` 上。

### 5.7 `SlotLabel`（空位三行標示）＋ `Hatch`

```
[PLACEHOLDER]  FEATURED_SLOT_01_UNITY_ROOM
3:2 · 2400×1600 · IMAGE
No media yet.
```

第一行 11px mono `--ink-2`，`[PLACEHOLDER]` 前綴永不大寫化、永不縮寫；第二行 11px mono `--muted`；第三行 14px Newsreader `--muted`（只有 `imageSet` 用 `Gallery empty.`、`reserved` 用 `Reserved for future work.`）。
框內四角 tick；右下角「佔用格」小標 `2×2 PLATE · 4:5`（借 03）。
`role="img"` 不加；由 `figcaption` 讀出 slot id，避免重複朗讀。列印時照印。

### 5.8 `MediaFacade`（WebGL / iframe 點擊才載入）＋ `VideoBlock`

facade：poster（若無則 hatch）＋ 中央 `LAUNCH DEMO` 按鈕（`--ink` 底）＋ 一行說明 `Unity WebGL build · 30 MB`。
點擊 → 插入 iframe（`allow="fullscreen; autoplay"`）→ 載入中顯示 `Loading build…`（`aria-live="polite"`）→ 8s 超時顯示 `Build did not start.` ＋ `Open in a new tab` 連結。
`VideoBlock`：`<video controls preload="none" playsinline muted poster>`，字幕軌（若提供）以 `<track kind="captions">`；reduced-motion 不自動播。

### 5.9 `FigureStrip`（膠卷）／ `GalleryGrid`

Strip：橫向捲動容器（`scroll-snap-type: x mandatory`），每格 `FIG. 01` 編號 11px mono ＋ caption；手機轉縱向堆疊，編號保留。
Grid：`grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))`，`gap 24px`，每格 4:5 或 1:1；不裁切主體（`object-position` 逐張可配）。

### 5.10 `SectionRail`（process spine）／ `RailChips`（手機）

桌機：sticky `top: 96px`，寬 2 欄，9 個 `<a href="#section">`（`FRAME` 不編號，其餘 `01`–`08`），11px mono 大寫，當前段 `●` 朱紅（`aria-current="true"`），過渡 200ms。
IntersectionObserver `rootMargin: -40% 0px -55% 0px`。
手機：變 sticky 橫向 chip 條（44px 高、`overflow-x auto`、`scroll-snap`），當前 chip 自動捲入視野（`scrollIntoView({inline:'center', behavior:'smooth'})`；reduced-motion 用 `auto`）。

### 5.11 `MetaList`（`<dl>`）／ `ChallengeList`

MetaList：兩欄 `dt 11px mono --muted` ／ `dd 15px`，列間 1px 線，`grid-template-columns: minmax(96px, 2fr) 6fr`；手機兩行式。
ChallengeList：`<ol>` 三行一組（`Problem` / `Approach` / `Evidence`），編號用 Fraunces 24px；無證據時不顯示該行。

### 5.12 `CopyEmail`

電郵是 `<a href="mailto:...">`，旁邊 `COPY` 按鈕（`--rule-strong` 邊、40px 高）。
`navigator.clipboard.writeText` 成功 → 文字變 `Copied` 2.5s；失敗 → 選取電郵文字並提示 `Press ⌘C / Ctrl+C`。狀態容器 `aria-live="polite"`。
電郵字級 `--t-display`，`overflow-wrap: anywhere`。

### 5.13 `NextWork`

`NEXT` 11px mono ＋ 下個作品標題 `--t-display`，整塊 `<a>`；hover 時右側浮現 3:4 印版（`opacity` 200ms，reduced-motion 直接顯示）；手機不浮現。

### 5.14 `Footer`（含 Colophon）

三欄：`EMAIL` ／ `ELSEWHERE`（GitHub、Instagram、Behance，未提供的移除）／ `COLOPHON`（字體、靜態產生、可及性聲明、`© 2026 Choi Yuk Lung, Alan`）。11px mono，列間 1px 線。

---

## 6. 動效

| Token | 值 |
|---|---|
| `--dur-1` | 120ms（顏色、底線） |
| `--dur-2` | 200ms（hover、cross-fade） |
| `--dur-3` | 320ms（區塊進場、chip 移動） |
| `--dur-4` | 550ms（**唯一**大動作：印版展開） |
| `--ease-out` | `cubic-bezier(.2, 0, 0, 1)` |
| `--ease-inout` | `cubic-bezier(.65, 0, .35, 1)` |

規則：

1. 只動 `transform` / `opacity` / `clip-path`；**不動** 寬高、top/left、字級。
2. 全站一個 signature：點印版 → `clip-path: inset()` 由四角向內收攏揭開全出血圖（550ms）。其餘一律 ≤320ms。
3. 進場：區塊首次進入 viewport 時 `opacity 0→1` ＋ `translateY(12px→0)`，320ms，每個區塊只播一次；`IntersectionObserver` 到 20% 才觸發。
4. Canvas 只在 Home（首屏表格線繪製，1.2s 一次性）與 Lab（hairline 場）。上限：桌機 600 節點、手機 250；`requestAnimationFrame` 以 30fps 節流；`document.hidden` 或離屏時 `cancelAnimationFrame`；`navigator.connection.saveData` 或 reduced-motion 時**不初始化**，直接靜態 SVG。
5. `prefers-reduced-motion: reduce`：所有 `--dur-*` 視為 0，移除 translateY 與 clip-path 動畫，canvas 不啟動，`scroll-behavior: auto`。**不是**把 CSS 全關，狀態仍要正確呈現。

---

## 7. 圖層

`--z-marks 90` ／ `--z-topbar 40` ／ `--z-rail 30` ／ `--z-facade 20` ／ `--z-overlay 100` ／ `--z-skip 110`。

---

## 8. 資料模型

四個型別 ＋ 一個站點設定。`en` 必填、`zh` 選填（第一版不渲染 `zh`，但欄位存在，日後切換不用改結構）。

```ts
type Locale = "en" | "zh";
type Copy = { en: string; zh?: string };
type MediaKind = "image" | "imageSet" | "video" | "webgl" | "iframe" | "file" | "text";
type SlotStatus = "empty" | "filled";

/** 空位的設計契約：即使沒有素材，也要知道它應該長什麼樣 */
interface SlotSpec {
  slotId: string;              // "FEATURED_SLOT_01_UNITY_ROOM"
  kind: MediaKind;
  ratio: string;               // "3:2"
  minSize?: [number, number];  // [2400, 1600]
  count?: { min: number; max?: number };
  alt?: Copy;                  // 缺省 => img alt=""，由 figcaption 讀 slotId
  emptyNote?: string;          // 缺省 => 依 kind 取固定字串
  occupy?: { cols: number; rows: number };  // 借 03 的佔用格
}

interface Media {
  slot: SlotSpec;
  status: SlotStatus;
  src?: string;
  srcSet?: string;
  poster?: string;
  sources?: Array<{ src: string; type: string; media?: string }>;
  width?: number;
  height?: number;
  captions?: string;           // .vtt
  fileSize?: string;           // "18.4 MB"
  externalUrl?: string;        // Sketchfab / build 直連
  transcript?: Copy;
  promptGroups?: Array<{ label: string; body: string; meta?: string }>;
  figcaption?: Copy;
}

interface Challenge {
  problem: Copy;
  approach: Copy;
  evidence?: Media;
}

type SectionKey =
  | "concept" | "research" | "process" | "build"
  | "challenges" | "outcome" | "reflection";

interface ArchiveSection {
  key: SectionKey;
  label: Copy;                 // "CONCEPT"
  body?: Copy;
  quote?: Copy;                // 拉引言，選配
  media?: Media[];
  challenges?: Challenge[];
}

interface Project {
  id: "unity-room" | "ai-vtuber" | "ai-art";
  folio: string;               // "01"
  slug: string;                // "unity-room"
  title: Copy;
  role: Copy;
  year: string;                // "2026"
  medium: Copy;
  duration?: Copy;
  status: "in-progress" | "complete" | "reserved";
  stack: string[];
  tools: string[];
  summary: Copy;               // 一句概念，索引列與 caption 用
  thumb: Media;                // PROJECT_SLOT_xx
  featured: Media;             // FEATURED_SLOT_xx
  sections: ArchiveSection[];
  files: Media[];              // demo / prompt archive / downloads
  next?: string;               // slug
}
```

```ts
interface Failure {
  label: Copy;
  assumed: Copy;     // 當時的假設
  why: Copy;         // 失敗原因
  learned: Copy;     // 學到什麼
  media?: Media;
}

interface Note {
  title: Copy;
  date: string;      // "2026-10-04"
  excerpt: Copy;     // ≤120 字
  body?: Copy;
}

interface SiteConfig {
  identity: { name: Copy; shortName: string; email: string };
  social: Array<{ label: string; url: string }>;   // 空陣列 => 整欄隱藏
  cv: Media;                                        // CV_DOWNLOAD_SLOT
  portrait: Media;                                  // ABOUT_PORTRAIT_SLOT（已確認要）
  reserved: Media;                                  // PROJECT_SLOT_04_RESERVED（inert，不進 projects[]）
  lab: { lede: Copy; sketches: Media[]; experiments: Media[]; failures: Failure[]; notes: Note[] };
  copy: Record<string, Copy>;                       // HOME_IDENTITY_LINE 等
  meta: Record<string, { title: string; description: string }>;
}
```

### 渲染契約（Stage 4 必須遵守）

1. `status === "empty"` → **只**渲染 `SlotLabel`，不產生任何 `<img>`、不以假 URL 佔位、不留 `src=""`。
2. `status === "filled"` → 渲染媒體；`image` 必填 `alt`（可為 `""` 表示裝飾）＋ `width/height`；`video` 必填 `poster`。
3. `kind === "webgl" | "iframe"` → 一律 facade，不 eager 載入。
4. `Copy.zh` 缺省不影響 `en` 渲染；Stage 4 不輸出語言切換器。
5. `social` 為空 → 不輸出該列，不輸出 `href="#"`。
6. `sections` 缺 `body` 且無 `media` → 整段不輸出（不生成空標題）。

### 驗證（build 時）

`node build.mjs --check` 會驗：`slotId` 唯一、`kind` 與 `ratio` 格式、`filled` 必有對應必要欄位、`slug` 唯一、`next` 必須指向存在的 slug、所有 `Copy.en` 非空。任何一項失敗就 `exit 1`（CI 會擋）。

### 範例（刻意保留空狀態，不寫假內容）

```json
{
  "id": "unity-room",
  "folio": "01",
  "slug": "unity-room",
  "title": { "en": "Unity Room Model" },
  "role": { "en": "[EN_PLACEHOLDER] Role" },
  "year": "2026",
  "medium": { "en": "[EN_PLACEHOLDER] Medium" },
  "status": "in-progress",
  "stack": ["[STACK_PLACEHOLDER]"],
  "tools": ["[TOOLS_PLACEHOLDER]"],
  "summary": { "en": "[EN_PLACEHOLDER] One-sentence concept" },
  "thumb": {
    "slot": { "slotId": "PROJECT_SLOT_01_UNITY_ROOM", "kind": "image", "ratio": "1:1", "minSize": [640, 640] },
    "status": "empty"
  },
  "featured": {
    "slot": {
      "slotId": "FEATURED_SLOT_01_UNITY_ROOM", "kind": "image", "ratio": "3:2",
      "minSize": [2400, 1600], "occupy": { "cols": 3, "rows": 4 }
    },
    "status": "empty"
  },
  "sections": [
    { "key": "concept", "label": { "en": "CONCEPT" }, "body": { "en": "[EN_PLACEHOLDER] Concept" }, "media": [] }
  ],
  "files": [],
  "next": "ai-vtuber"
}
```

---

## 9. Slot → 欄位映射

| Slot | 欄位 |
|---|---|
| `PROJECT_SLOT_0x_*` | `project.thumb` |
| `FEATURED_SLOT_0x_*` | `project.featured` |
| `PROCESS_SLOT_*` | `sections[process].media[0]`（`imageSet`） |
| `REFLECTION_SLOT_*` | `sections[reflection].body`（`kind: "text"`，非 Media） |
| `MEDIA_GALLERY_SLOT_*` | `sections[build].media` 之後的 gallery 段（`imageSet`） |
| `INTERACTIVE_DEMO_SLOT_UNITY_WEBGL` | `project.files[0]`（`webgl`） |
| `VIDEO_SLOT_VTUBER_DEMO` | `project.files[0]`（`video`） |
| `PROMPT_ARCHIVE_SLOT_*` | `project.files[1]`（`text` ＋ `promptGroups`） |
| `PIPELINE_SLOT_*` / `TECH_SCHEMATIC_SLOT_UNITY` | `sections[build].media[0]` |
| `CV_DOWNLOAD_SLOT` | `site.cv` |
| `ABOUT_PORTRAIT_SLOT` | `site.portrait` |
| `PROJECT_SLOT_04_RESERVED` | `site.reserved`（固定 inert 列，不進 `projects[]`） |
| `[OG_IMAGE_SLOT]` | `site.meta.og`（選配；缺省用 typographic 卡） |

---

## 10. 可及性契約

- 每頁：一個 `h1`、`<main id="main">`、跳過連結、`<nav aria-label="Primary">`、`<footer>`。
- 焦點順序＝視覺順序；覆蓋層（手機選單、catalogue lookup）用原生 `<dialog>`，開關時 lock scroll 並將焦點歸還觸發元素。
- 目標尺寸 ≥44×44（chip 例外 32×44 需加 `padding` 命中區）。
- 對比：正文 16.5:1、次要 8.9:1、meta 5.0:1、accent 文字 5.3:1、UI 邊界 3.3:1。
- 200% 縮放不出現橫向滾動（除索引表 → 轉卡片）；`text-spacing` 覆寫不破版。
- 圖片空位由 `figcaption` 說明，不依賴顏色傳達狀態（`RESERVED` 有文字章）。
- 清單：Lab 失敗記錄用 `<ol>`；作品索引用 `<table>`（桌機）／`<ol>`（手機）。

---

## 11. 效能預算

| 項目 | 上限 |
|---|---|
| HTML / 頁 | 30KB（未壓縮） |
| CSS 總量 | 18KB gzip |
| JS `main.js` | 14KB gzip |
| 字體 | 160KB（5 個 woff2，Latin subset） |
| LCP 圖 | 300KB，`fetchpriority="high"` 只給首屏 `featured` |
| CLS | < 0.05（所有媒體有寬高） |
| LCP | < 2.5s（Slow 4G）／< 1.2s（桌機） |
| 首屏總量 | ≤ 700KB（含字體） |

---

## 12. 決策記錄

- **為何不用 dark mode**：這套視覺的說服力來自紙色與墨色；夜間模式會讓 hatch 與 tick 全部失效。`color-scheme: light` 明示，避免瀏覽器自動反轉。
- **為何不用 scroll-jacking / smooth 全景**：評審要在 30 秒內讀完，接管滾動等於擋住他們。
- **為何不用 `view-transition` API**：Stage 4 先不用；它是漸進增強，但跨瀏覽器行為不穩，且與 `clip-path` signature 會打架。
- **為何空位不用灰底 `div`**：灰塊看起來像載入失敗；hatch ＋ slot id ＋ 尺寸才是「這是設計好的空位」。
- **為何 accent 有兩個**：`#C8452F` 在紙色上只有 4.2:1，作 15px 文字不合格，所以拆成「文字用深一階、標記用亮一階」。

---

## 13. Stage 4 計劃（每步等你確認）

1. **地基**：`data/` 三份 JSON ＋ `build.mjs`（含 `--check`）＋ `tokens.css` / `base.css` / `chrome.css`（SiteMarks、TopBar、Footer、槽位巨集）。
2. **Home**（含索引表與 hover 換圖、canvas 線）。
3. **Works**（INDEX / PLATES 雙視圖、篩選、空狀態）。
4. **Project Detail 模板** ＋ 三個作品資料（先只有 `unity-room` 有內容，其餘空位）。
5. **About**（含人像格與 CV）。
6. **Lab**。
7. **Contact ＋ 404**。
8. **收尾**：OG、sitemap.xml、robots、print 樣式、Stage 5 驗收清單。

每步產出可直接開的頁面；你確認後我才進下一步。
