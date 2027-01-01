# it-imu-calc 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IT IMU Property Tax Calc（義大利房產稅 IMU 試算 / Calcolo IMU Italia）
- **Slug / Repo**：`it-imu-calc` / `peterkuo/it-imu-calc`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IT`**（公開清單 `webApps` 標記 `data-region="IT"`）。
- **語系政策**：`Beta` 期產品內文 UI 支援 `it` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附義大利地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-imu-calc --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-imu-calc
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **發布狀態**：已完成本機獨立 Git 初始化與乾淨提交，並登記 Local 測試清單；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**。
- **預計目標網址**：`https://github.com/peterkuo/it-imu-calc`（Public，主分支 `main` `/` 根目錄 Pages）→ `https://peterkuo.github.io/it-imu-calc/`。
- **公開清單投遞建議**：`(A)` 類硬地區限定、`data-region="IT"`、`Beta` 標籤。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001` 並建置零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 乘數／減免／F24 四捨五入／Acconto+Saldo 邊界測試、`(A)` 類 `it`+`en` 語系回退、18 語 `directory-names.json`、`#moreApps` 與 `#feedback` 精確白名單、R053 `#share` 位置與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-imu-calc --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-imu-calc`（併發閘門保護下）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280×800` 與 `390×844`、`it`/`en`、`file://offline.html`、地籍切換/Reset+Undo/`?` 彈窗 `#share` 與 `#moreApps` 檢查）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 公式依據義大利 **Legge 160/2019 & 2025–2026 Legge di Bilancio**：`Rendita Catastale × 1.05 × 地籍乘數 (160/55/80/140/65) × Aliquota (‰)`、一般自住 Prima Casa（A/2–A/7）免稅、豪宅 Prima Casa（A/1, A/8, A/9）減免 €200、50% 稅基減免／25% Canone Concordato 減免、Acconto（6/16）與 Saldo（12/16）分期、F24 整歐元四捨五入（L. 296/2006 c. 166）與 €12 國家最低起徵點提示。

## 已知限制與下一步
- 本機已完成全套靜態與無頭煙霧驗收，待 GH 發布員統一建倉、啟用 Pages、線上驗收並投遞 `directory-queue`。
- 轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:17:58.579Z
- **GitHub 儲存庫**：https://github.com/peterkuo/it-imu-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/it-imu-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs it-imu-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- 2026-12-29 v003 本機候選修正 IT-IMU-CALC-P2-001 持有 0 月自動改為 12 月。原例、恢復、離線與工具檢查見 T3 wave4 回條。未提交、未發布，待獨立複驗。

- T3 phase9 v003，本機靜態修正 css-grid-unbounded-single-col、css-top-gap-double-safe-area、header-language-select、missing-data-region。網頁與離線測試見 phase9/T3/it-imu-calc.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

- **2027-01-01 (`v003`, T3-LOW #29)**: 全量升級至 `calculator-kit v1.2`（`v1.1.0-shell` + `shell.lock.json`），補齊 `isPrimaryResidence` 與 `isLuxuryCategory` 欄位修復 `LAW-SPEC.md` Section 5（非豪宅自住 Prima Casa A/2–A/7 精確免稅 €0.00；豪宅 A/1-A/8-A/9 自住套用 €200 × 月數 / 12 扣除額），保留 F24 整歐元四捨五入、Acconto/Saldo 分期與 −50%/−25% 法定減免；補齊 34 組獨立手算 Oracle、義／英／繁三語 UI 與 [test-profile.json](../tools/test-profile.json)（`v003`, `confirmed`）。
