
# 🚀 Brawl Master AI - GitHub Pages 部署指南

本專案已針對靜態網站託管（Static Hosting）進行最佳化，特別適用於 GitHub Pages。

## 1. 部署步驟

### 透過自動化工具 (推薦)
如果你使用 Vite 或類似的建置工具：
1. 在 `package.json` 中確認 `"homepage": "."`。
2. 執行 `npm run build`。
3. 將產出的 `dist` 資料夾內容上傳至 GitHub 倉庫的 `gh-pages` 分支。

### 手動部署
1. 確保 `index.html` 位於倉庫根目錄。
2. 檢查所有 `import` 路徑是否為相對路徑（例如 `./App` 而非 `/App`）。
3. GitHub Pages 不支援 `node_modules`，本專案已透過 `esm.sh` 載入所有依賴（React, Gemini API），因此可以作為純靜態檔案運行。

## 2. AI 功能運作邏輯 (BYOK)
為了保護開發者不被支付額外費用，本應用採用 **Bring Your Own Key (BYOK)** 模式：
- **安全性**：應用程式不會儲存你的 API Key，而是透過系統注入的環境變數存取。
- **金鑰取得**：使用者必須點擊「連接金鑰」或在提示時透過 Google AI Studio 介面選擇自己的 API Key。
- **模型**：預設使用 `gemini-3-flash-preview` 以兼顧速度與成本。

## 3. 已處理的相容性問題
- **路徑修正**：修正了在子路徑下可能導致的 404 資源錯誤。
- **無後端架構**：所有資料處理與 AI 串接均在瀏覽器端完成。
- **美式卡通畫風**：全域 CSS 與 Canvas 渲染已鎖定為美式卡通風格。

---
**確認：專案已準備好上傳至 GitHub！**
