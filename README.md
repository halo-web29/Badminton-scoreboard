# 🏸 Scoreboard — Badminton Scoreboard (羽球專業計分板 PWA)

符合 BWF（世界羽球聯盟）最新規則的極簡專業羽球計分板 **Standalone PWA（漸進式網頁應用程式）**。支援單打與雙打輪轉站位視覺化、發球方與接發球方自動判定、流暢換邊動畫、防誤觸與螢幕恆亮、離線免網路使用、一鍵文字 / PNG 戰績圖卡分享、多主題配色與深淺色模式，以及比賽歷史與 CSV 匯出。

---

## ✨ 核心特色

- **📲 獨立全螢幕 PWA（免網路離線可用）**：
  - 完整支援 iOS「加入主畫面」與 Android 安裝，全螢幕獨立視窗啟動（無瀏覽器網址列），並自動適配瀏海 / 安全區域。
  - 內建自動更新 Service Worker，球館訊號差或完全離線時仍可秒開計分。
  - 內建極簡安裝引導彈窗（可選擇「不再顯示」，安裝後自動隱藏）。
- **🎯 嚴謹符合 BWF 規則**：支援 21 分 3 局 2 勝制、自訂分數（1–30）、+2 分 Deuce 上限 30 分，以及局間與決勝局 11 分換邊規則。
- **🔄 流暢換邊視覺動畫**：局間與 11 分換邊時左右計分板自動滑動對調（亦可點擊頂部按鈕手動切換），讓螢幕左右與實際球場方向一致。
- **👥 雙打站位與發球追蹤**：視覺化呈現雙打球員站位（R / L）、發球者與接發球者即時標示。
- **⚡ 場邊實戰體驗升級**：
  - **螢幕恆亮 (Wake Lock)**：比賽進行中自動防止手機鎖屏。
  - **低調音效與震動回饋**：得分、局點/賽點與完賽提供細膩音效與震動（頂部一鍵靜音）。
  - **局點 / 賽點 / Deuce 標籤**：不遮擋畫面的精緻徽章提示。
  - **防誤觸連點保護**：250ms 防抖動與點擊回彈微動畫，避免手汗誤觸加兩分。
  - **常用球友快填**：自動記住曾輸入的球友名字，開賽一鍵點選填入。
- **🖼️ 一鍵分享戰績（文字 & PNG 圖卡）**：完賽畫面支援一鍵複製/分享精簡文字，或直接生成高解析極簡戰績 PNG 卡片分享至 WhatsApp / 群組。
- **🎨 質感主題與歷史管理**：支援 Blue & Coral / Blue & Green 配色、深淺色模式即時切換、草稿續打、分組管理、搜尋篩選與 CSV 匯出。

---

## 🛠 技術堆疊

- **核心框架**：[React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **建置工具**：[Vite 6](https://vitejs.dev/)（內建零依賴離線 Service Worker 預快取外掛）
- **樣式引擎**：[Tailwind CSS v4](https://tailwindcss.com/)
- **圖示庫**：[Lucide React](https://lucide.dev/)
- **CI/CD**：GitHub Actions（自動部署至 GitHub Pages）

---

## 🚀 本地開發與運行

### 1. 環境需求
請確認本地已安裝 [Node.js](https://nodejs.org/)（建議 LTS 20.x 或 24.x 以上）。

### 2. 安裝依賴套件
```bash
npm install
```

### 3. 啟動開發伺服器
```bash
npm run dev
```
啟動成功後，瀏覽器打開 [http://localhost:3000](http://localhost:3000) 即可開始使用。

### 4. 程式碼型別檢查 (Lint)
```bash
npm run lint
```

### 5. 生產環境打包 (Build)
```bash
npm run build
```
打包成品（含 `manifest.webmanifest`、PWA 圖示與自動產生的離線 `sw.js`）將輸出至 `dist/` 目錄。

### 6. 本地預覽生產打包成品 (Preview)
```bash
npm run preview
```

---

## 🌐 線上自動部署 (GitHub Actions)

本專案已設定自動化 CI/CD Workflow（位於 `.github/workflows/deploy.yml`），推送至 `main` 分支即自動建置並部署至 **GitHub Pages**：

```
https://halo-web29.github.io/Badminton-scoreboard/
```

---

## 📁 專案目錄結構

```text
Badminton-scoreboard/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions 自動部署工作流
├── public/
│   ├── favicon-32.png              # 網站小圖示
│   ├── manifest.webmanifest        # PWA 獨立應用程式設定檔
│   └── icons/                      # iOS / Android 各尺寸應用程式圖示（含 maskable）
├── src/
│   ├── components/
│   │   ├── InstallPrompt.tsx       # 極簡可永久關閉的 iOS / Android 主畫面安裝引導
│   │   └── ui.tsx                  # 共用極簡 UI 元件與 ThemeContext
│   ├── utils/
│   │   ├── feedback.ts             # Web Audio 輕量音效、震動與螢幕恆亮 Wake Lock
│   │   └── shareResult.ts          # 戰績文字分享與高解析 Canvas PNG 圖卡產生器
│   ├── App.tsx                     # 主應用程式流程（設定、發球、計分、結算、歷史）
│   ├── bwfLogic.ts                 # BWF 規則運算、站位推導與局點/賽點判定
│   ├── theme.ts                    # 淺色/深色與雙主題色系配置
│   ├── types.ts                    # TypeScript 型別定義
│   ├── index.css                   # Tailwind CSS 與微動畫樣式
│   └── main.tsx                    # React 入口與離線 Service Worker 註冊
├── index.html                      # PWA Meta / Safe-Area / Icon 入口 HTML
├── package.json                    # 專案依賴與指令
├── tsconfig.json                   # TypeScript 編譯設定
└── vite.config.ts                  # Vite 設定與離線 Service Worker 建置外掛
```

---

## 🔒 安全與隱私

- 所有比賽紀錄、草稿、常用球友名單與偏好設定皆儲存在裝置本地（`localStorage`），不上傳任何個人資料。
- 本專案已配置 `.gitignore`，排除 `node_modules/`、`dist/` 與各類 `.env*` 檔案。
