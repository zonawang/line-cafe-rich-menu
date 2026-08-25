# LINE Cafe Rich Menu

Zona Cafe Bot 的獨立 Rich Menu 專案。負責選單圖片、點擊區域設定，以及透過 LINE Messaging API 建立、上傳和設定預設 Rich Menu。

這個 repo 不需要部署新的 webhook。它使用與 `codex-datetime-picker-action` 相同 LINE channel 的 Channel Access Token；選單點擊後送出既有 Bot 已能理解的文字指令。

## 選單內容

| 區域 | 顯示文字 | 傳送給 Bot 的訊息 |
| --- | --- | --- |
| 左上 | 找附近咖啡 | `找附近咖啡` |
| 右上 | 我的偏好 | `查看我的偏好` |
| 左下 | 設定偏好 | `設定我的偏好：安靜、有插座、適合工作` |
| 右下 | 使用說明 | `使用說明` |

「找附近咖啡」與「使用說明」會讓既有 Bot 顯示傳送位置的 Quick Reply。「設定偏好」會先顯示確認按鈕，不會直接修改資料。Datetime Picker 需要綁定搜尋 session 與店家，因此保留在推薦卡片上，不放進固定選單。

## 專案結構

```text
assets/rich-menu.svg      可維護的原始設計
assets/rich-menu.png      可直接上傳的 2500x1686 成品
config/rich-menu.json     LINE Rich Menu 尺寸、區域與 Action
src/renderImage.ts        SVG 轉為 2500x1686 PNG，檢查 1 MB 限制
src/cli.ts                Rich Menu 管理 CLI
```

## 安裝與產生圖片

需求：Node.js 20 以上。

```bash
npm install
cp .env.example .env
npm run image
```

將 Cafe Bot 所在 LINE Messaging API channel 的長效 Channel Access Token 填入 `.env`：

```env
LINE_CHANNEL_ACCESS_TOKEN=...
```

`.env` 與部署 state 不會提交到 Git。PNG 成品會提交，執行 `npm run image` 可從 SVG 重新產生。

## 一鍵部署

```bash
npm run deploy
```

部署會依序：

1. 產生 `assets/rich-menu.png` 並檢查檔案不超過 1 MB。
2. 建立 Rich Menu definition。
3. 上傳 PNG。
4. 設定為所有好友的預設 Rich Menu。
5. 將 Rich Menu ID 與上一個預設 ID 存入 `.rich-menu-state.json`。

若圖片上傳或預設設定失敗，剛建立但未完成的 Rich Menu 會自動刪除；原本的預設選單不受影響。

## 管理指令

```bash
npm run status
npm run list
npm run richmenu -- create
npm run richmenu -- upload <richMenuId>
npm run richmenu -- set-default <richMenuId>
npm run richmenu -- delete <richMenuId>
```

刪除指令一定要提供完整 Rich Menu ID，避免誤刪其他選單。一鍵部署也會保留舊選單，確認新版本正常後再手動刪除。

## 驗證

```bash
npm test
npm run build
```

部署後重新開啟 Bot 聊天室，確認底部出現「☕ 咖啡選單」，依序測試四個區域。若 LINE 快取尚未更新，可先關閉聊天室再重新開啟。

## 相關專案

- Cafe Bot：[codex-datetime-picker-action](https://github.com/zonawang/codex-datetime-picker-action)
- 學習歷程：[zona-ai-learning-lab](https://github.com/zonawang/zona-ai-learning-lab)
