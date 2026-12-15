# 嗡嗡節拍站（卡祖笛節奏遊戲）

給社區銀髮族課堂用的網頁節奏遊戲：投影＋一支麥克風，全班一起吹卡祖笛。
規格書：Claude Doc「卡祖笛節奏遊戲規格」https://claude.ai/artifact/TLLp5pgYZAsrNFwCWCkWdb

## 目前進度
狀態：進行中
- 2026-12-14 第一版 `index.html` 完成，本機測試中（自我測試 13 項通過）
- 2026-12-14 已推上 GitHub Pages：https://jttaiwan.github.io/kazoo-rhythm-game/（公開 repo JTTaiwan/kazoo-rhythm-game）
- 2026-12-15 外觀改版：配色 2「溫暖柔和」＋使用者在 `design-options.html` 選的元件樣式（總表編號：標題列 C、開始按鈕 B、一般按鈕 C、分段 B、卡片 C、滑桿 B、勾選 B、輸入框 B、提示 A、吹拍標記 A、長吹 A、連續 C、判定 A、判定字 C、吹拍按鈕 A、聽到燈 A、音量條 B、準確率 B、進度條 A、暫停 B、結果 B、人數 B）；自我測試 13 項仍通過
- 還沒做：Google 試算表與 Apps Script（等使用者看過遊戲再說）

## 檔案
- `index.html`：整個遊戲（單一檔案，開頭有使用說明）
- `design-options.html`：外觀選項頁（3 套配色、各元件 A／B／C、總表即時預覽）；顏色在 `index.html` 的 CSS `:root` 變數，畫布也從那裡讀
- 本機測試：`python3 -m http.server 8000` → http://localhost:8000/index.html
- 自我測試：網址加 `?selftest`，按「執行自我測試」（合成聲音測偵測與判定，約 1 分半）

## 踩坑紀錄
- 2026-12-14 ScriptProcessor 的輸入緩衝比 playbackTime 晚 2 個緩衝（512 樣本×2），設成 1 時起音會晚約 11 毫秒；`INPUT_LAG_BUFS = 2`
- 2026-12-15 滑桿改成「－ 數值 ＋」按鈕時，按鈕要在 pointerdown 時 preventDefault（不取得焦點），否則在校正畫面按空白鍵測試「吹」會順便再按一次那顆鈕
