# 嗡嗡節拍站（卡祖笛節奏遊戲）

給社區銀髮族課堂用的網頁節奏遊戲：投影＋一支麥克風，全班一起吹卡祖笛。
規格書：Claude Doc「卡祖笛節奏遊戲規格」https://claude.ai/artifact/TLLp5pgYZAsrNFwCWCkWdb

## 目前進度
狀態：進行中
- 2026-12-14 第一版 `index.html` 完成，本機測試中（自我測試 13 項通過）
- 2026-12-14 已推上 GitHub Pages：https://jttaiwan.github.io/kazoo-rhythm-game/（公開 repo JTTaiwan/kazoo-rhythm-game）
- 還沒做：Google 試算表與 Apps Script（等使用者看過遊戲再說）

## 檔案
- `index.html`：整個遊戲（單一檔案，開頭有使用說明）
- 本機測試：`python3 -m http.server 8000` → http://localhost:8000/index.html
- 自我測試：網址加 `?selftest`，按「執行自我測試」（合成聲音測偵測與判定，約 1 分半）

## 踩坑紀錄
- 2026-12-14 ScriptProcessor 的輸入緩衝比 playbackTime 晚 2 個緩衝（512 樣本×2），設成 1 時起音會晚約 11 毫秒；`INPUT_LAG_BUFS = 2`
