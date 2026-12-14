/**
 * 嗡嗡節拍站：成績接收程式（Google Apps Script）
 *
 * 遊戲每局結束會 POST 一段 JSON：{ password: "...", record: { id: "...", 日期時間: "...", ... } }
 * 這支程式檢查密碼後，把 record 寫進試算表「成績」工作表：
 *   - 已經有同一個 id 的列 → 覆蓋那一列（結果畫面改場域／人數時會重傳）
 *   - 沒有 → 在最下面新增一列
 *
 * 密碼不寫在程式裡，放在「專案設定 → 指令碼屬性」的 PASSWORD。
 * 部署步驟見 apps-script-設定步驟.md。
 */

const SHEET_NAME = '成績';
// 表頭順序；要和 index.html 送出的 record 欄位名稱一字不差
const HEADERS = ['id', '日期時間', '場域', '長輩人數', '模式', '難度', '歌曲', 'BPM', '節奏編號',
                 '一局長度', '準確率', '準確數', '標記總數', '吹奏次數', '拍手次數'];

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e && e.postData ? e.postData.contents : '');
  } catch (err) {
    return reply_({ ok: false, error: '資料格式不對' });
  }

  const pw = PropertiesService.getScriptProperties().getProperty('PASSWORD');
  if (!pw) return reply_({ ok: false, error: '還沒在指令碼屬性設定 PASSWORD' });
  if (!body || String(body.password || '') !== pw) return reply_({ ok: false, error: '密碼不對' });

  const rec = body.record;
  if (!rec || typeof rec !== 'object' || !rec.id || String(rec.id).length > 64) {
    return reply_({ ok: false, error: '成績資料缺少 id' });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return reply_({ ok: false, error: '忙碌中，請稍後再傳' });
  try {
    const sheet = getSheet_();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const row = headers.map(h => cell_(h, rec[h]));

    const id = String(rec.id);
    const idCol = headers.indexOf('id') + 1;
    const found = sheet.getLastRow() < 2 ? null :
      sheet.getRange(2, idCol, sheet.getLastRow() - 1, 1)
           .createTextFinder(id).matchEntireCell(true).matchCase(true).findNext();

    if (found) {
      sheet.getRange(found.getRow(), 1, 1, row.length).setValues([row]);
      return reply_({ ok: true, action: 'updated', id: id });
    }
    sheet.appendRow(row);
    return reply_({ ok: true, action: 'added', id: id });
  } finally {
    lock.releaseLock();
  }
}

// 用瀏覽器打開部署網址時顯示這行，方便確認網址是對的（不會回傳任何成績）
function doGet() {
  return ContentService.createTextOutput('嗡嗡節拍站成績接收程式運作中');
}

// 在編輯器手動執行一次：檢查設定，也會跳出授權畫面
function 檢查設定() {
  const pw = PropertiesService.getScriptProperties().getProperty('PASSWORD');
  const sheet = getSheet_();
  Logger.log('PASSWORD：' + (pw ? '已設定' : '還沒設定！'));
  Logger.log('工作表：' + sheet.getName() + '，目前 ' + Math.max(0, sheet.getLastRow() - 1) + ' 筆成績');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function cell_(header, v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  let s = String(v).slice(0, 500);
  // id 一律當文字存；開頭是 = + - @ 的文字加 ' 前綴，避免被當成公式
  if (header === 'id' || /^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
