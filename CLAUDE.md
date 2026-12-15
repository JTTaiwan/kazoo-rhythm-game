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
- 2026-12-14 遊戲中看不出麥克風沒開：音量條旁加「🎤 麥克風沒開」提示，依 `micState` 每畫面更新；麥克風音軌 `ended`（被拔掉）也會改回沒開
- 2026-12-14 麥克風沒開時「自動設定門檻」量到 −120 dB，被夾成 −75 dB：沒開就不量、不改門檻，跳「請先開啟麥克風」
- 2026-12-14 提示框（z-index 60、在畫面下方）蓋住場域視窗下緣：視窗開著時提示框移到上方，`layoutToast()` 讓視窗往下讓出提示框高度
- 2026-12-14 視窗窄時 `#gameBar` 換行：改成不換行，1000px 以下暫停／停止只留圖示、480px 以下拿掉「聽到：」；`#hud` 原本固定留 330px 給 YouTube，375px 寬時擠爆，改成只有 YouTube 時才留（窄螢幕小視窗也縮小）
- 2026-12-15 375px 寬時「準備…5」（畫在 `w*0.58`、固定 56px）壓到判定圈：改成在判定圈右邊的空間置中，放不下就用 `measureText` 縮小字（最小 20px）
