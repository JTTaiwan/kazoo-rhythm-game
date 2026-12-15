# 嗡嗡節拍站（卡祖笛節奏遊戲）

給社區銀髮族課堂用的網頁節奏遊戲：投影＋一支麥克風，全班一起吹卡祖笛。
規格書：Claude Doc「卡祖笛節奏遊戲規格」https://claude.ai/artifact/TLLp5pgYZAsrNFwCWCkWdb

## 目前進度
狀態：進行中
- 2026-12-14 第一版 `index.html` 完成，本機測試中（自我測試 13 項通過）
- 2026-12-14 已推上 GitHub Pages：https://jttaiwan.github.io/kazoo-rhythm-game/（公開 repo JTTaiwan/kazoo-rhythm-game）
- 2026-12-14 建好 Google 試算表「嗡嗡節拍站成績」（工作表「成績」，表頭 = record 的 15 個欄位，含 `id`）：https://docs.google.com/spreadsheets/d/17iR4ohQ9feCTVTiwcbAR8Iu2PEaRKUpX0d0UC0oHTrU/edit
- 2026-12-14 寫好 `apps-script.gs` 與 `apps-script-設定步驟.md`，推上分支 `claude/sharp-ride-df9716`（還沒合併到 main）
- 下一步：使用者自己照設定步驟部署 Apps Script、設定密碼、授權，再玩一局確認試算表有寫進資料

## 檔案
- `index.html`：整個遊戲（單一檔案，開頭有使用說明）
- `apps-script.gs`：成績接收程式（貼進試算表的 Apps Script）。密碼放指令碼屬性 `PASSWORD`；依 `record.id` 覆蓋或新增；欄位靠第一列表頭名稱對應
- `apps-script-設定步驟.md`：給使用者的白話部署步驟
- 本機測試：`python3 -m http.server 8000` → http://localhost:8000/index.html
- 自我測試：網址加 `?selftest`，按「執行自我測試」（合成聲音測偵測與判定，約 1 分半）

## 踩坑紀錄
- 2026-12-14 ScriptProcessor 的輸入緩衝比 playbackTime 晚 2 個緩衝（512 樣本×2），設成 1 時起音會晚約 11 毫秒；`INPUT_LAG_BUFS = 2`
- 2026-12-14 遊戲用 `fetch` 的 `no-cors` 上傳，讀不到回應：密碼錯時遊戲仍標「已上傳」但試算表沒資料。還沒改 `index.html`，待使用者決定
