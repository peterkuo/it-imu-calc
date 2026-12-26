# it-imu-calc 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `it-imu-calc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓義大利房產持有人或旅義華人／外籍屋主，在手機與桌機上 1 秒試算義大利 IMU 房產稅（Rendita Catastale × 1.05 × 地籍乘數 × 地方稅率），直接掌握 6 月 Acconto 與 12 月 Saldo 及 F24 稅碼。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IT`)**：僅針對義大利（IT）IMU 法規設計，公開清單標記 `data-region="IT"`。
- **語系規則**：`Beta` 期產品內文 UI 支援 `it`（目標國母語）＋ `en`（英文），其餘首選語系依規範回退 `en`；公開清單 `tools/directory-names.json` 填齊全 18 語系簡短名稱並註明義大利。
- **雙導流與分享規範**：`#moreApps` 只放「？」彈窗底部（`#feedback` 旁），固定指向 `https://peterkuo.github.io/webApps/`；本 App 屬純個人／家庭試算工具，依 R053 將 `#share` 放「？」彈窗頂端，守住主頁極簡。
- **100% 本機試算＋明確免責**：所有地籍評稅值與持有比例只存本機 `localStorage`，零上傳、零外部 CDN，並在主畫面結果區與「？」說明頁明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數依據。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Italian IMU formula: Rendita Catastale x 1.05 x cadastral multiplier (160 for A/2-A/7, 55 for C/1) x municipal aliquota, Acconto (Jun) & Saldo (Dec)」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜F24 整歐元四捨五入與 Acconto/Saldo 對帳｜依義大利 L. 296/2006 c. 166 規定，IMU 申報與 F24 繳款須四捨五入至整歐元（0.50 以上進位）；若當年市政稅率未變，實務上 Acconto（6/16）取年稅額 50% 四捨五入，Saldo（12/16）為「年稅額（整歐元）− 已繳 Acconto」，確保兩期相加嚴格等於應繳總額。若市政稅率與前一年不同，可在「？」設定開啟「使用前一年 Aliquota 計算 Acconto」。
- `2026-12-27`｜離線歸檔與 `localStorage` 隔離｜`tools/history.mjs` 的 `fixedHTML` 要求離線單檔僅可保留 `#moreApps` 與 `#feedback` 兩組外部白名單連結，且 `localStorage` 僅可呼叫 `getItem/setItem/removeItem`；所有圖示與 SVG 一律內聯繪製，不使用 `<use href>` 或外部字型／CDN。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜地籍乘數涵蓋六大常見分類（含 A/2–A/7 ×160、C/1 ×55、A/10 ×80、A/1·8·9 ×160 含 €200 減免、B/C3 ×140、D ×65）｜主畫面採大按鈕直接切換並顯示對應 F24 Codice Tributo（3918 / 3912 / 3925·3930），另於下方附註「一般自住 Prima Casa（A/2–A/7）免徵 IMU」。

### 🚫 故意不做／已否決方案
- 不內建義大利約 7,900 個 Comune 各自每年的 delibere 稅率表（變動頻繁且體積龐大，改以輸入 ‰ 稅率＋常見預設 5.0‰ / 7.6‰ / 8.6‰ / 10.6‰ 搭配免責提示由使用者對照 MEF 公告）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
