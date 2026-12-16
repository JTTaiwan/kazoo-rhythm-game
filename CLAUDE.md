# 嗡嗡節拍站（卡祖笛節奏遊戲）

給社區銀髮族課堂用的網頁節奏遊戲：投影＋一支麥克風，全班一起吹卡祖笛。
規格書：Claude Doc「卡祖笛節奏遊戲規格」https://claude.ai/artifact/TLLp5pgYZAsrNFwCWCkWdb

## 目前進度
狀態：進行中
- 2026-12-14 第一版 `index.html` 完成，本機測試中（自我測試 13 項通過）
- 2026-12-14 已推上 GitHub Pages：https://jttaiwan.github.io/kazoo-rhythm-game/（公開 repo JTTaiwan/kazoo-rhythm-game）
- 2026-12-15 外觀改版：配色 2「溫暖柔和」＋使用者在 `design-options.html` 選的元件樣式（總表編號：標題列 C、開始按鈕 B、一般按鈕 C、分段 B、卡片 C、滑桿 B、勾選 B、輸入框 B、提示 A、吹拍標記 A、長吹 A、連續 C、判定 A、判定字 C、吹拍按鈕 A、聽到燈 A、音量條 B、準確率 B、進度條 A、暫停 B、結果 B、人數 B）；自我測試 13 項仍通過
- 2026-12-15 成績上傳：`apps-script/Code.gs`（同 id 更新同一列、密碼存指令碼屬性）＋遊戲改讀回覆、加「測試上傳」；用模擬的 Apps Script 測過（單元 17 項、端到端 9 項），還沒在真的 Google 帳號部署
- 2026-12-15 試玩介面修正已上線（PR #1 合併、GitHub Pages 發布成功）：遊戲中顯示「🎤 麥克風沒開」、麥克風沒開時自動門檻不改門檻、提示框不擋場域視窗、窄螢幕控制列維持一行、倒數字不壓判定圈、分數區只在用 YouTube 時留位置；已套到新外觀，自我測試 13 項通過，1280／800／375px 檢查過
- 2026-12-16 已部署到真的 Google 帳號：試算表「嗡嗡節拍站成績」https://docs.google.com/spreadsheets/d/1-MYUVhe0xGuq1wUWo7ktSXlqyCvvmJcY9XZgJqVuSF0/edit ，「測試上傳」顯示連上了，玩一局後「成績」工作表正確寫入 16 欄。分頁「成績（舊格式）」是先用舊版程式（已刪除，改用 `apps-script/Code.gs`）收到的 8 局測試成績
- 雲端硬碟裡另有一份 12/14 建的同名試算表（…/d/17iR4ohQ9feCTVTiwcbAR8Iu2PEaRKUpX0d0UC0oHTrU），沒在用，可刪
- 下一步：上課實測；清掉試算表裡場域為「test」的測試列

## 檔案
- `index.html`：整個遊戲（單一檔案，開頭有使用說明）
- `apps-script/Code.gs`：成績接收程式（貼進試算表的 Apps Script）；`apps-script/設定步驟.md`：給使用者的部署步驟
- `design-options.html`：外觀選項頁（3 套配色、各元件 A／B／C、總表即時預覽）；顏色在 `index.html` 的 CSS `:root` 變數，畫布也從那裡讀
- 本機測試：`python3 -m http.server 8000` → http://localhost:8000/index.html
- 自我測試：網址加 `?selftest`，按「執行自我測試」（合成聲音測偵測與判定，約 1 分半）

## 踩坑紀錄
- 2026-12-14 ScriptProcessor 的輸入緩衝比 playbackTime 晚 2 個緩衝（512 樣本×2），設成 1 時起音會晚約 11 毫秒；`INPUT_LAG_BUFS = 2`
- 2026-12-14 遊戲中看不出麥克風沒開：音量條位置加「🎤 麥克風沒開」提示（蓋在 `#meterBox` 上），依 `micState` 每畫面更新；麥克風音軌 `ended`（被拔掉）也會改回沒開
- 2026-12-14 麥克風沒開時「自動設定門檻」量到 −120 dB，被夾成 −75 dB：沒開就不量、不改門檻，跳「請先開啟麥克風」
- 2026-12-14 提示框（z-index 60、在畫面下方）蓋住場域視窗下緣：視窗開著時提示框移到上方，`layoutToast()` 讓視窗往下讓出提示框高度；手機上視窗太高放不下時，提示先收起，`closeModal()` 後再顯示
- 2026-12-14 視窗窄時 `#gameBar` 換行：改成不換行，860px 以下暫停／停止／全螢幕只留圖示、拿掉「聽到：」，480px 以下音量條和聽到燈上下疊、提示框移到畫面上方；`#hud` 原本固定留 330px 給 YouTube，375px 寬時擠爆，改成只有 YouTube 時才留（窄螢幕小視窗也縮小）
- 2026-12-15 375px 寬時「準備…5」（畫在 `w*0.58`、固定 56px）壓到判定圈：改成在判定圈右邊的空間置中，放不下就用 `measureText` 縮小字（最小 20px）
- 2026-12-15 滑桿改成「－ 數值 ＋」按鈕時，按鈕要在 pointerdown 時 preventDefault（不取得焦點），否則在校正畫面按空白鍵測試「吹」會順便再按一次那顆鈕
- 2026-12-15 `#levelBox` 在 480px 以下改成直向排列時，`#meterBox` 的 `flex:0 1 300px` 會變成高度 300px，控制列被撐高；直向時要設 `flex:none`
- 2026-12-15 上傳不能用 `mode:'no-cors'`：讀不到回覆，密碼錯也會被標成已上傳、資料就丟了。改用一般 fetch＋`Content-Type: text/plain`（不觸發預檢），Apps Script 回的 JSON 讀得到
- 2026-12-15 補傳時不能拿開始時讀的整份佇列存回去：傳送途中新存的一局或改過的場域會被蓋掉。每筆成功後重新讀佇列，用 `rev` 判斷有沒有被改過
- 2026-12-15 日期別只靠 `toLocaleString`：電腦時區不是台灣就差 8 小時，而且 Chrome 有時把午夜寫成 24 點。紀錄另帶 `ts`（毫秒），Apps Script 優先用它
