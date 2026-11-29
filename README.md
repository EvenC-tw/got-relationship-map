# 維斯特洛人物關係圖・權力遊戲

單一個 HTML 檔的《權力遊戲》人物關係圖：人物依家族分群，可用季／集篩選進度，並避免劇透尚未播出的內容。頁面針對 iPhone Safari 調整，也可在電腦瀏覽器開啟，不需伺服器或外部套件。

## 線上版本

https://evenc-tw.github.io/got-relationship-map/

預設進度為第 1 季第 3 集。你選擇的季集會存在瀏覽器的 localStorage。

## 本機開啟

用瀏覽器直接打開 `index.html` 即可。

## 重新產生頁面

`index.html` 由 `src/template.html` 與 `src/data.js` 組裝而成：

```bash
node src/build.js
cp got-relationship-map.html index.html
```

檢查腳本（需先 `npm install`，僅用於檢查，網站本身不需要）：

- `node check-spoilers.js`：檢查劇透時點
- `node check-simplified.js`：檢查是否出現簡體字
- `node test-browser.js`：以 390×844 測試第 1 季第 3 集、第 4 季第 9 集、最終集
