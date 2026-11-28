# ALAN CHOI — portfolio

個人作品集，對象是香港城市大學創意媒體學院（SCM）的招生評審。
全站英文、單一作者、三個作品（Unity3D 房間／AI 原創 VTuber／AI 藝術），第四個作品位置保留。

目前進度：**Stage 4 · step 8 of 8（完成）**。全部十個頁面已產生：
`/`、`/works/`、三個作品詳情、`/lab/`、`/about/`、`/contact/`、`/404.html`
與內部用的 `/styleguide.html`；另有 `sitemap.xml`、`robots.txt`。

## 待你補上的兩件事

1. **網址**：`data/site.json` 的 `"url"` 仍是 `https://example.com`（`urlPlaceholder: true`）。
   換成真實網域後，canonical、Open Graph `og:url` 與 `sitemap.xml` 才會指向正確位置；
   未換之前 build 會印出警告，canonical 也不會輸出。
2. **剩下的 `PLACEHOLDER` 文案**：About 的 statement、Background 四段、學歷、技能、工具、興趣
   已是 Alan 的原文；其餘仍是規格說明句，集中在 `data/site.json`（method、contact、lab、copy、meta）
   與 `data/projects.json`（每個作品的七段與 FILES）。

資料裡的時間、學歷與工具清單是 2026-11 由 Alan 提供的版本：
HKIT / VTC「Higher Diploma in Digital Media Technology (IT114214)」2025–present（Year 2），
3D Modelling A、Digital Video Production A-。

## 技術決定

- **零依賴**：沒有 framework、沒有 bundler、沒有 npm 套件。`build.mjs` 只用 Node 22 內建 `node:fs` / `node:path`，把 `data/*.json` 與 `src/templates/*.js` 變成 `dist/`。
- **靜態輸出**：`dist/` 可直接丟 GitHub Pages 或 Vercel，不需要執行環境。
- **資料與樣板分離**：文字與空位規格全部在 `data/`，改內容不用碰 HTML。
- **空位優先**：作品尚未存在的地方一律輸出可見的 placeholder（`[PLACEHOLDER]` ＋ 斜線底紋 ＋ 比例／尺寸／alt 規格），不放假圖、不放假數據。
- **單一主題**：只有紙色 light theme，刻意不做 dark mode；顏色都放在 `src/styles/tokens.css`。
- **字體自架**：Fraunces（display）、Newsreader（text）、IBM Plex Mono（meta），三個家族四個 woff2 檔，全部 SIL OFL，放在 `src/fonts/`。

## 目錄

```
data/              內容來源
  site.json          身分、電郵、CV、人像、About、Lab、Contact、保留位、copy、meta
  projects.json      三個作品的欄位與空位
src/
  templates/         純字串模板（layout、chrome、components、pages/）
  styles/            tokens / base / chrome / components / pages / pages-inner / styleguide
  js/main.js         唯一的客戶端腳本（無框架）
  fonts/             自架 woff2
build.mjs          驗證＋產生 dist/（含 404、sitemap、robots）
serve.mjs          本機預覽（零依賴，未知路徑回 404.html）
docs/              stage-1 概念、stage-2 線框、stage-3 設計系統
dist/              產生結果（不要手改）
```

## 頁面

| 路徑 | 內容 |
|---|---|
| `/` | 名字、身份句、可切換精選印版的索引表、Lab 過場、電郵 band |
| `/works/` | 目錄：篩選 chips ＋ INDEX / PLATES 雙視圖、空狀態 |
| `/works/unity-room/` 等 | 詳情：左 rail 九錨點、featured 右血、meta、七段、FILES、NEXT |
| `/lab/` | Canvas hairline 場、sketches、experiments、failures、tech notes |
| `/about/` | 陳述句、background、skills、tools、method、CV、colophon |
| `/contact/` | 動作句、電郵 display ＋ COPY（`aria-live` 宣佈）、社交欄 |
| `/404.html` | 型錄外的印版，附四行索引與回站連結 |
| `/styleguide.html` | 內部色票／字階／元件檢查頁（`noindex`） |

## 無障礙與降級

- 每個頁面只有一個 `h1`；空位不產生 `<img>`，也不留空的 `src`。
- 對比：內文 16.5:1、次要文字 8.9:1、muted 5.0:1、accent 5.3:1；低於 4.5:1 的顏色只用在非文字標記。
- 沒有 JavaScript 時：手機選單換成直接顯示四個導覽連結，篩選與視圖切換隱藏（目錄仍以 INDEX 呈現），COPY 按鈕隱藏但電郵本身是 `mailto:` 連結，Lab 場顯示靜態底紋。
- `prefers-reduced-motion` 下：不再有過場與 canvas 動畫，Lab 場只畫一次靜態圖。
- 列印：隱藏導覽、頁尾、rail、canvas 與按鈕，`@page` 邊界 16mm。

## 指令

需要 Node 22 或以上。

```bash
node build.mjs            # 產生 dist/
node build.mjs --check    # 只驗證 data，不寫檔
node serve.mjs            # 預覽 http://localhost:4173
```

如果系統 PATH 沒有 `node`，用完整路徑執行也可以；本機測試時用的是
`C:\Users\alan\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe`。

`build.mjs` 會擋下這些錯誤：slotId 格式或重複、缺少必填欄位、`status: "filled"` 卻沒有 `src`、
作品缺 section、`next` 指向不存在的 slug、folio／slug 不唯一，以及 About／Contact／Lab 的必填文案缺漏。
目前有 28 個空位（20 個 `empty`）。**AI Original VTuber 已全部填滿**：featured、turnaround、process 三視圖、outcome（頻道＋直播＋5 張周邊）、rig test 影片與頻道連結都在；剩下的空位集中在 Unity Room、AI Art 與站台層級（CV／portrait／lab／reserved）。

## 部署

`dist/` 是完整輸出。GitHub Pages：把 `dist/` 發佈（或用 Actions 跑 `node build.mjs`），
`404.html` 會被 Pages 當成自訂 404；Vercel：輸出目錄設為 `dist`。

內部連結全部是相對路徑，放在網域根目錄或 `/<repo>/` 子路徑都能運作。
唯一的例外是 `404.html`：它可能在任何深度的網址被送出，所以其中的連結與資源都由
`build.mjs` 改寫成根目錄絕對路徑，前綴取自 `data/site.json` 的 `basePath`：

- 網域根目錄（`alan.github.io`、Vercel）：`"basePath": "/"`
- GitHub Pages 專案站（`alan.github.io/portfolio`）：`"basePath": "/portfolio"`

## 填一個空位

1. 把圖片放進 `src/media/`（例如 `src/media/unity/featured.webp`），build 會複製到 `dist/assets/media/`。
2. 在 `data/projects.json` 找到該 slot：把 `status` 改成 `filled`，填 `src`（相對 `src/`，例如 `media/unity/featured.webp`）、
   `alt`（英文）、`width`／`height`；`imageSet` 填 `items`（每項都要 `src`、`alt`，可加 `caption`）。
3. 影片要加 `poster`；`focus`（`left`／`right`／`top`／`bottom`）控制裁切位置。
4. `node build.mjs --check` 會檢查檔案是否存在、alt 是否齊全，通過後再 `node build.mjs`。

`src/media/` 的圖片建議先壓到 WebP（q80 左右）；目前 8 張 VTuber 圖合計 899kB。

規格（比例、最小尺寸、格式上限）在 `docs/stage-2-sitemap-wireframes.md` 的空位表。

## 授權

字體依 SIL Open Font License 1.1 使用（見各字型上游）。網站內容與作品 © Choi Yuk Lung, Alan。
