# 維斯特洛人物關係圖・權力遊戲

單一個 HTML 檔的《權力遊戲》人物關係圖：人物依家族分群，可用季／集篩選進度，並避免劇透尚未播出的內容。頁面針對 iPhone Safari 調整，也可在電腦瀏覽器開啟，不需伺服器或外部套件。

## 線上版本

https://evenc-tw.github.io/got-relationship-map/

預設進度為第 1 季第 3 集。你選擇的季集與家族會存在瀏覽器的 localStorage。

一次顯示一個家族；點人物會切換成以他為中心的關係圖（含跨家族關係）。右上角「名詞」可搜尋名詞解釋，「圖例」可看線條說明。

## 本機開啟

用瀏覽器直接打開 `index.html` 即可。

## 重新產生頁面

`index.html` 由 `src/template.html`、`src/data.js`（人物與關係）與 `src/terms.js`（名詞解釋）組裝而成：

```bash
node src/build.js
cp got-relationship-map.html index.html
```

檢查腳本（需先 `npm install`，僅用於檢查，網站本身不需要）：

- `node check-spoilers.js`：檢查劇透時點
- `node check-simplified.js`：檢查是否出現簡體字
- `node test-browser.js`（Chrome 路徑寫死為 Linux 的 `/usr/bin/google-chrome`）：以 390×844 測試第 1 季第 3 集、第 4 季第 9 集、最終集

## 名詞解釋資料格式

來源是 `src/got-glossary.source.json`（說書人提供），用 `node tools/import-glossary.js [來源.json]` 轉成 `src/terms.js`，再 `node src/build.js`。內容原樣保留，不在轉換時修改。

```json
[{"id":"kebab-case-id","zh":"繁體中文名稱","en":"English name","category":"地理",
  "introduced":[季,集],
  "segments":[{"from":[季,集],"text":"從這一集起的完整說明"}]}]
```

- `category`：地理、勢力組織、生物、制度文化、宗教魔法、物品、事件（名詞視窗上方有分類篩選）
- `introduced` 之前不顯示；之後只顯示「最後一個 `from` 不晚於目前進度」的那一段（不累加）
- `segments` 依集數嚴格遞增，第一段的 `from` 必須等於 `introduced`

## 電腦版

寬度 1024px 以上：左側是家族清單，中間是家族人物，右側固定顯示所選人物的關係圖。支援滑鼠 hover、Tab 鍵移動、Enter 開啟、Esc 關閉。`node test-desktop.js` 會在 1440×900 與 1920×1080 測試。

## 2026-11 更新

- 英文原名改用等寬字體（`ui-monospace, 'SF Mono', Menlo, Consolas, monospace`），手機 13.5px、電腦 14.5px（中心人物 15／16px）。`node test-mono.js` 檢查字體、溢出與首次進入的預設進度。
- 首次進入（沒有儲存進度）預設為第1季第1集；已儲存的進度會保留。
- 選取家族時，背景會出現低對比的家族色調與自繪家徽浮水印（`SIGILS`，純 SVG、非官方圖像）。`node test-contrast.js` 檢查每個家族的文字對比（WCAG AA），`node shots-theme.js <前綴>` 產生截圖。
- 英文原名解說：`src/names.js` 的 `NAME_NOTES`（地名、組織頭銜、家訓、綽號），每筆有 `from`（最早可顯示的集數）與 `on`（顯示在哪個家族標題、人物中心卡或名詞）。綽號依劇中第一次出現的集數開放，`check-spoilers.js` 會檢查最早集數並掃描防劇透關鍵字。`node shots-names.js` 產生截圖。
- 手機捲動效能：切換家族後的高亮改用偽元素 opacity 淡出（不再每格重繪整個家族區塊）、iOS 工具列伸縮造成的只改高度 resize 不再重畫所有關係線、背景層固定為 100vh、暗角改用漸層。量測腳本在 `perf/`（`profile-scroll.js` 4 倍 CPU 降速的 CDP trace、`raster-cost.js`、`look-diff.js`）。
- 頁尾新增「關於／資料來源」。
- 像素頭像：`src/avatars.js` 的 `AV_LOOKS`（16×16 自繪 SVG，`shape-rendering: crispEdges`，以 3 倍整數放大）。每位人物是 `[[from, 外觀], [from, 要改的欄位]...]`，會隨劇情改變的外觀（斷手、金手、剪髮、毀容、輪椅、加冕、換裝）依 `from` 集數切換；`check-spoilers.js` 的 `LOOK_MIN` 檢查這些外觀不會提早出現，死亡人物一律灰階。`node perf/sheet.js` 產生全部頭像總覽圖。

## 像素頭像 v2
- 32×32 格手繪像素頭像（程式繪製、內嵌 SVG，依顏色以水平 run 合併成 path），含臉部明暗、膚色、眼眉、髮型輪廓、鬍子與肩部服裝。
- 外觀隨集數切換並受防雷鎖定；邊框為家族色，已死亡角色轉為灰階。

## 照片像素頭像（v3）
- 每位角色改用演員真實照片：裁切臉部後縮成 48×48 像素、28 色（`portraits/` 內的 Python 流程：fetch → candidates → pick → render → build_portraits）。
- 照片優先取自 Wikimedia Commons 自由授權圖；作者、授權與來源網址記錄在 `portraits/credits.json`，並在頁尾「關於／資料來源 → 頭像來源」依目前進度顯示（未登場角色不列出）。
- 只有換角的角色才有第二張照片，同樣受防雷鎖定；死亡角色以灰階顯示，邊框維持家族色。沒有合適照片的角色沿用自繪像素頭像。

## 人物傳記（2026-12）

點開人物後，關係圖下方是「人物傳記」：逐集條目只顯示到目前進度為止，**最新進度在最上方**（倒序），當集條目會特別標示。傳記文字中提到的人物／名詞／家族名稱本身就是連結，點了會在同一進度跳到對應的人物、名詞詳情或家族（尚未登場的實體不連結）；跳轉後上方有「‹ 返回○○」可逐層返回原人物，瀏覽器上一頁／下一頁也可用。名詞詳情也會列出「在傳記中提及」的人物（同樣只到目前進度）。網址可用 `#/s<季>e<集>/char/<id>`、`#/s<季>e<集>/term/<id>`、`#/s<季>e<集>/house/<id>` 直接分享，載入時以網址的進度為準。

傳記資料在 `src/bio.js`：`BIO[charId] = [[季, 集, 文字, refs], ...]`，refs 格式為 `char:<id>`／`term:<id>`／`house:<id>`，目標必須存在且其登場集數不晚於該條目。事實依 Game of Thrones Wiki 各集梗概核對，文字為原創繁體中文（台灣用語）；`check-spoilers.js` 會驗證傳記格式、防劇透關鍵字與連結目標。

## 主要角色造型階段劇照（2026-12）

20 位主要角色改用影集劇照，依造型轉折分 3–5 個階段（共 85 張），128×128 JPEG 小圖（不像素化），隨進度切換並受防雷鎖定（階段起始集＝該造型首次出現的集數，`check-spoilers.js` 的 `PHOTO_MIN` 逐階段審查清單把關）；死亡角色灰階。劇照來源為 Game of Thrones Wiki（Fandom），每張的檔案頁記錄在 `portraits/credits.json`（`free:false`，非自由授權、合理使用），頁尾「頭像來源」依進度顯示。階段圖與來源清單在 `portraits/stages/`（`batch*.json`），裁切工具 `portraits/stage_crop.py`，合併工具 `portraits/merge_stages.py`。其餘角色維持 v3 像素化演員照片。
