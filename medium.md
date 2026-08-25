# 從排好行程到一鍵操作：我用 Codex App 和 Sol 為 LINE Cafe Bot 做了一個 Rich Menu

上一篇，我讓 LINE Cafe Bot 從推薦咖啡廳一路走到選好時間。

使用者分享位置後，Bot 會依照個人偏好推薦附近店家；選定咖啡廳後，可以直接開啟 LINE Datetime Picker，最後再把行程加入 Google Calendar。那一版解決的是：**不要只停在「這家看起來不錯」，而是把想法變成真的行程。**

功能愈做愈完整後，我卻發現另一個問題：我開始記不住要輸入哪些指令了。

想找咖啡廳，要先傳一段文字再分享位置；想看偏好，要輸入「查看我的偏好」；想設定偏好，又要記得句子的格式。這些操作對開發者來說很清楚，對使用者來說卻都藏在聊天紀錄裡。

所以這次我沒有再替 Bot 增加新的大能力，而是替它做了一個固定入口：**LINE Rich Menu。**

我也換了一個開發方式。這次使用的是 **Codex App 版搭配 GPT-5.6 Sol**，從視覺設計、程式、測試、GitHub 到真正部署進 LINE，全都在同一個工作流程裡完成。

如果你還沒看過上一篇，可以先從這裡開始：[從記住偏好到選好時間：我用 Codex Luna 和 LINE Datetime Picker 把咖啡廳推薦變成真的行程](https://medium.com/@zonawang/%E5%BE%9E%E8%A8%98%E4%BD%8F%E5%81%8F%E5%A5%BD%E5%88%B0%E9%81%B8%E5%A5%BD%E6%99%82%E9%96%93-%E6%88%91%E7%94%A8-codex-luna-%E5%92%8C-line-datetime-picker-%E6%8A%8A%E5%92%96%E5%95%A1%E5%BB%B3%E6%8E%A8%E8%96%A6%E8%AE%8A%E6%88%90%E7%9C%9F%E7%9A%84%E8%A1%8C%E7%A8%8B-3e805f0a7255)。

## 這次做了哪四個入口？

第一版 Rich Menu 採用簡單的 2×2 排版：

- 找附近咖啡
- 我的偏好
- 設定偏好
- 使用說明

「找附近咖啡」會讓 Bot 顯示傳送位置的按鈕；「我的偏好」會送出既有的查看指令；「設定偏好」則先帶入我最常用的「安靜、有插座、適合工作」，並保留原本的確認流程。

我沒有把 Datetime Picker 直接放進 Rich Menu。因為選時間之前，Bot 必須先知道是哪一次搜尋、哪一間咖啡廳。這些資料只存在推薦結果的短期 session 裡，所以 Datetime Picker 繼續放在店家卡片上才合理。

Rich Menu 負責的是固定入口；需要上下文的操作，仍留在對話當下。

## 一張圖片，其實有兩層

LINE Rich Menu 看起來是一張圖，但真正運作時包含兩個部分：

1. 使用者看見的 PNG 圖片。
2. LINE 用來判斷點擊位置的區域設定。

例如左上角「找附近咖啡」的設定大致如下：

```json
{
  "bounds": {
    "x": 0,
    "y": 0,
    "width": 1250,
    "height": 843
  },
  "action": {
    "type": "message",
    "label": "找附近咖啡",
    "text": "找附近咖啡"
  }
}
```

這次圖片尺寸是 `2500×1686`，四格各自對應固定座標。使用者點擊後，LINE 會替他送出文字，再交給既有的 Cafe Bot webhook 處理。

也因為這樣，圖片和設定一定要對齊。畫面上的按鈕放在左上角，但座標如果寫到右上角，使用者看到的和實際觸發的就會是兩回事。

## 為什麼 Rich Menu 要獨立成一個 repo？

這次我沒有把 Rich Menu 程式塞進原本的 `codex-datetime-picker-action`，而是另外建立 `line-cafe-rich-menu`。

原因很單純：原本的 repo 負責 webhook、咖啡廳推薦、偏好、Datetime Picker 與 Calendar；新的 repo 則只負責選單圖片、點擊設定和部署工具。兩邊使用同一個 LINE Channel Access Token，但不需要再架一個 Cloud Run 服務。

新的 repo 裡包含：

```text
assets/rich-menu.svg      可維護的原始設計
assets/rich-menu.png      LINE 可直接使用的成品
config/rich-menu.json     點擊區域與 Action
src/renderImage.ts        將 SVG 轉成 PNG
src/cli.ts                建立與管理 Rich Menu
```

之後想換顏色、改文字或重新排列，只需要修改 SVG 和 JSON，不必碰 Cafe Bot 的核心程式。

## 不只是上傳圖片，也要能安全換版

如果只做一次，手動到 LINE Developers Console 建立 Rich Menu 也可以。但我希望未來改版時，不必重新查一遍 API 流程，所以這次順便做了一個管理 CLI。

執行：

```bash
npm run deploy
```

程式會依序完成：

1. 從 SVG 產生 `2500×1686` PNG。
2. 檢查圖片是否超過 LINE 的 1 MB 限制。
3. 建立 Rich Menu definition。
4. 上傳圖片。
5. 設定為所有好友的預設 Rich Menu。
6. 保存新舊 Rich Menu ID，方便之後回復。

如果圖片上傳或設定預設選單失敗，程式會刪除剛建立但沒有完成的 Rich Menu，不會留下半套資源；原本的預設選單也不會先被移除。

另外還有 `status`、`list`、`create`、`upload`、`set-default` 和 `delete` 指令。刪除時一定要明確提供 Rich Menu ID，避免清理舊版本時誤刪正在使用的選單。

## 這次真的遇到的幾個問題

這個功能不大，但實作過程很完整地示範了「做得出來」和「可以安心使用」之間的差別。

### 圖示和文字重疊

第一版 PNG 產生後，咖啡杯、問號和中文標題擠在一起。程式沒有報錯，圖片尺寸也完全正確，但畫面就是不能用。

我在 Codex App 裡直接開啟成品預覽，立刻看見問題，再縮小圖示、調整文字位置，重新輸出第二版。這也是這次使用 App 版最明顯的好處：視覺問題不用只靠檔名或終端訊息想像。

### npm 全域快取沒有權限

安裝套件時，這台電腦既有的 npm cache 裡有權限不一致的檔案。這時候最直接的做法可能是使用 `sudo`，但沒有必要為了一個專案去改整台機器的權限。

最後改用 repo 內的 `.npm-cache` 隔離安裝，並把它放進 `.gitignore`。問題解決，也不會影響其他專案。

### 圖片套件出現高風險公告

最初使用的圖片轉換套件在 `npm audit` 中出現上游高風險公告，而且當下沒有直接修正版。雖然這個專案只處理自己寫的 SVG，實際攻擊面不大，我還是選擇把依賴換成 `@resvg/resvg-js`。

換完後重新執行測試、TypeScript build、圖片輸出與 audit，最後結果是零已知漏洞。安全不是等功能做大才處理，能在依賴很少時先整理乾淨，反而最省事。

## 為什麼這次改用 Sol？

前一篇的 Datetime Picker 使用 Luna，因為目標很清楚：按鈕格式、店家對應、時區與 Calendar 都有明確驗收方式。

這次雖然程式量沒有比較大，但一開始的答案並不唯一。我需要同時決定選單放什麼、哪些功能不該放、圖片如何維護、部署失敗怎麼處理，以及遇到依賴風險時要不要更換方案。

依照 [OpenAI 官方模型文件](https://learn.chatgpt.com/docs/models#choosing-sol-terra-and-luna)，Sol 適合複雜、開放式，而且需要更多分析、判斷與打磨的工作。這次用 Sol 的價值，不只是把 LINE API 呼叫寫出來，而是一起處理介面、程式、安全和實際部署之間的取捨。

我的感受是：Luna 很適合在答案輪廓已經清楚時快速往前走；Sol 則更適合像這次一樣，邊做邊需要檢查「這真的是適合使用者的入口嗎？」

## Codex App 和 Console／CLI 版有什麼差別？

兩者不是不同能力的 AI，也不是只能二選一；比較像是同一種開發協作的兩個工作介面。

### Codex App：適合需要看見整體狀態的工作

這次我在 App 裡可以同時保留對話、專案檔案、執行結果、圖片預覽和 Git 變更。修改 SVG 後直接看 PNG，推送前查看有哪些檔案改動，需要權限時也會出現清楚的確認畫面。

依照 [OpenAI 官方的 Codex App 指令文件](https://learn.chatgpt.com/docs/reference/commands)，App 提供檔案搜尋、檔案樹、review diff、內建 terminal 與 browser 等介面。對 Rich Menu 這種同時有圖片和程式的任務，比較容易掌握「目前做到哪裡」。

### Console／CLI：適合終端流程與自動化

CLI 則更貼近終端。可以直接在專案資料夾啟動互動介面，也可以用 `codex exec` 執行一次性的非互動任務，將結果輸出成文字或 JSONL，方便接進 shell script、CI 或批次流程。這部分可以參考 [OpenAI 官方 Developer Commands](https://learn.chatgpt.com/docs/developer-commands#command-overview)。

如果我要在遠端主機上快速修一個問題，或讓固定任務在 CI 裡自動執行，CLI 會很自然；如果工作同時牽涉圖片預覽、檔案瀏覽、diff 和多次互動調整，我會偏好 App。

這次雖然使用 App，但底層仍然會執行 `npm test`、`npm run build`、Git 和 LINE API 等終端工作。差別不是「有沒有使用指令」，而是我能不能在一個視覺介面裡看見並管理整段過程。

## 最後：功能做得出來之後，還要讓自己找得到

前幾次的開發，讓 Cafe Bot 學會記住偏好、推薦店家和安排時間。這次沒有再增加一個更聰明的模型功能，而是把已經完成的能力整理到使用者眼前。

Rich Menu 並沒有讓 Bot 變得更聰明，卻讓它更容易被使用。對我來說，這次最大的收穫就是：功能決定 Bot 能做什麼，入口則決定我會不會真的去用它。

現在打開 LINE，不必回頭翻聊天紀錄，也不用記指令。點開「☕ 咖啡選單」，下一杯咖啡就從四個清楚的入口開始。

## 本篇完整程式碼

GitHub：
https://github.com/zonawang/line-cafe-rich-menu
