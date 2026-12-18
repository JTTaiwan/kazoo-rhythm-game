/**
 * 嗡嗡節拍站：成績接收程式（Google Apps Script 網頁應用程式）
 *
 * 遊戲每局結束會 POST 一段 JSON：{ password, record } 或測試用的 { password, action:'ping' }。
 * 同一個「紀錄編號」再傳一次＝更新那一列（結果畫面改了場域或人數時會這樣）。
 *
 * 設定步驟見同資料夾的「設定步驟.md」。
 * 上傳密碼不要寫在這個檔案裡（GitHub 上是公開的）：用試算表上方選單
 * 「嗡嗡節拍站 → 第一次設定」輸入，會存在這個指令碼的「指令碼屬性」UPLOAD_PASSWORD。
 */

const SHEET_NAME = '成績';
const TIME_ZONE = 'Asia/Taipei';
const PW_KEY = 'UPLOAD_PASSWORD';

// [試算表欄名, 遊戲送來的欄位名, 種類]
const COLUMNS = [
  ['日期時間', '日期時間', 'date'],
  ['場域', '場域', 'text'],
  ['長輩人數', '長輩人數', 'int'],
  ['模式', '模式', 'text'],
  ['難度', '難度', 'text'],
  ['歌曲', '歌曲', 'text'],
  ['BPM', 'BPM', 'num'],
  ['節奏編號', '節奏編號', 'int'],
  ['一局長度', '一局長度', 'text'],
  ['準確率', '準確率', 'pct'],
  ['準確數', '準確數', 'int'],
  ['標記總數', '標記總數', 'int'],
  ['吹奏次數', '吹奏次數', 'int'],
  ['拍手次數', '拍手次數', 'int'],
  ['紀錄編號', 'id', 'id'],
  ['最後更新', '', 'now'],
  // 2026-12 新增：據點地址與位置（加在最後面，舊的欄位位置不變）
  ['地址', '地址', 'text'],
  ['緯度', '緯度', 'lat'],
  ['經度', '經度', 'lng'],
  ['位置誤差（公尺）', '位置誤差', 'int'],
];
const ID_COL = COLUMNS.findIndex(c => c[2] === 'id') + 1;

/* ===================== 接收成績 ===================== */

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return reply_({ ok: false, error: 'bad_json' });
  }
  const pw = PropertiesService.getScriptProperties().getProperty(PW_KEY);
  if (!pw) return reply_({ ok: false, error: 'no_password_set' });
  if (String(body.password || '') !== pw) return reply_({ ok: false, error: 'bad_password' });
  if (body.action === 'ping') return reply_({ ok: true, pong: true });

  const rec = body.record;
  if (!rec || typeof rec !== 'object') return reply_({ ok: false, error: 'bad_record' });
  const row = COLUMNS.map(c => convert_(c, rec));
  if (!row[ID_COL - 1]) return reply_({ ok: false, error: 'bad_record' });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const sh = sheet_();
    const r = findRow_(sh, row[ID_COL - 1]);
    const target = r || sh.getLastRow() + 1;
    if (target > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);   // 新列會沿用上一列的格式
    sh.getRange(target, 1, 1, row.length).setValues([row]);
    return reply_({ ok: true, updated: !!r });
  } catch (err) {
    return reply_({ ok: false, error: 'server', message: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

// 直接用瀏覽器打開網址時顯示，用來確認部署成功
function doGet() {
  return ContentService.createTextOutput('嗡嗡節拍站成績接收程式正在運作。請把這個網址貼到遊戲設定畫面的「上傳網址」。');
}

/* ===================== 試算表選單 ===================== */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('嗡嗡節拍站')
    .addItem('第一次設定（建立表格、設定上傳密碼）', 'setupFirstTime')
    .addItem('更改上傳密碼', 'changePassword')
    .addItem('檢查設定', 'checkSetup')
    .addToUi();
}

function setupFirstTime() {
  const ui = SpreadsheetApp.getUi();
  sheet_();
  SpreadsheetApp.getActive().setSpreadsheetTimeZone(TIME_ZONE);
  if (!PropertiesService.getScriptProperties().getProperty(PW_KEY)) {
    if (!askPassword_()) { ui.alert('表格建好了，但還沒設定上傳密碼。之後請按「嗡嗡節拍站 → 更改上傳密碼」。'); return; }
  }
  ui.alert('設定完成！\n\n下一步：按右上角「部署 → 新增部署作業」，類型選「網頁應用程式」，' +
    '執行身分選「我」，存取權選「所有人」，部署後把網址貼到遊戲的「上傳網址」。');
}

function changePassword() {
  if (askPassword_()) SpreadsheetApp.getUi().alert('密碼改好了。記得遊戲設定畫面的「上傳密碼」也要改成一樣的。');
}

function checkSetup() {
  const pw = PropertiesService.getScriptProperties().getProperty(PW_KEY);
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  const rows = sh ? Math.max(0, sh.getLastRow() - 1) : 0;
  SpreadsheetApp.getUi().alert(
    '「' + SHEET_NAME + '」工作表：' + (sh ? '有（' + rows + ' 局成績）' : '還沒建立') + '\n' +
    '上傳密碼：' + (pw ? '已設定' : '還沒設定') + '\n\n' +
    '如果遊戲按「測試上傳」顯示連不上，請確認已經「部署」成網頁應用程式，存取權是「所有人」。');
}

function askPassword_() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定上傳密碼', '請輸入一組上傳密碼（遊戲設定畫面要填一樣的）。至少 4 個字。', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return false;
  const pw = res.getResponseText().trim();
  if (pw.length < 4) { ui.alert('密碼太短，至少 4 個字。請再設定一次。'); return false; }
  PropertiesService.getScriptProperties().setProperty(PW_KEY, pw);
  return true;
}

/* ===================== 內部工具 ===================== */

// 取得「成績」工作表；沒有就建立並排好欄位格式
function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME, 0);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS.map(c => c[0])])
      .setFontWeight('bold').setBackground('#F0E0C4');
    sh.setFrozenRows(1);
    COLUMNS.forEach((c, i) => {
      const col = sh.getRange(2, i + 1, sh.getMaxRows() - 1, 1);
      if (c[2] === 'date' || c[2] === 'now') col.setNumberFormat('yyyy/mm/dd hh:mm');
      else if (c[2] === 'lat' || c[2] === 'lng') col.setNumberFormat('0.000000');
      else if (c[2] === 'pct') col.setNumberFormat('0%');
      else if (c[2] === 'text' || c[2] === 'id') col.setNumberFormat('@');   // 純文字，不讓試算表自動轉換
    });
    sh.setColumnWidth(1, 150);
    sh.setColumnWidth(2, 200);
    sh.setColumnWidth(6, 260);
  }
  upgradeHeader_(sh);
  return sh;
}

// 舊版建的工作表欄位比較少：缺的欄名補在後面，並設好格式（已有的欄不動）
function upgradeHeader_(sh) {
  const have = sh.getLastColumn();
  if (have >= COLUMNS.length) return;
  if (sh.getMaxColumns() < COLUMNS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLUMNS.length - sh.getMaxColumns());
  for (let i = have; i < COLUMNS.length; i++) {
    const c = COLUMNS[i];
    sh.getRange(1, i + 1).setValue(c[0]).setFontWeight('bold').setBackground('#F0E0C4');
    const col = sh.getRange(2, i + 1, Math.max(1, sh.getMaxRows() - 1), 1);
    if (c[2] === 'text') col.setNumberFormat('@');
    else if (c[2] === 'lat' || c[2] === 'lng') col.setNumberFormat('0.000000');
  }
}

function findRow_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const ids = sh.getRange(2, ID_COL, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return 0;
}

// 把遊戲送來的值整理成要寫進試算表的值；不合理的值留空
function convert_(col, rec) {
  const kind = col[2], v = rec[col[1]];
  if (kind === 'now') return new Date();
  if (kind === 'id') { const s = String(v || ''); return /^[a-z0-9]{4,40}$/.test(s) ? s : ''; }
  if (kind === 'text') return safeText_(v);
  if (kind === 'int' || kind === 'num') {
    const n = Number(v);
    if (v === '' || v == null || !isFinite(n) || n < 0 || n > 100000) return '';
    return kind === 'int' ? Math.round(n) : Math.round(n * 10) / 10;
  }
  if (kind === 'lat' || kind === 'lng') {
    const n = Number(v), lim = kind === 'lat' ? 90 : 180;
    if (v === '' || v == null || !isFinite(n) || Math.abs(n) > lim) return '';
    return Math.round(n * 1e6) / 1e6;
  }
  if (kind === 'pct') {
    const n = parseFloat(String(v == null ? '' : v).replace('%', ''));
    return isFinite(n) && n >= 0 && n <= 100 ? n / 100 : '';
  }
  if (kind === 'date') {
    // 優先用 ts（毫秒時間戳，不受電腦時區影響）；舊版遊戲沒有 ts，就解析文字
    const ts = Number(rec.ts);
    if (isFinite(ts) && ts > 1.7e12 && ts < 4.1e12) return new Date(ts);
    // 遊戲送來的是 toLocaleString('zh-TW', {hour12:false})，例如「2026/12/15 14:03:22」
    const m = String(v || '').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!m) return safeText_(v);
    const h = Number(m[4]) % 24;   // Chrome 有時會把午夜寫成 24 點
    return Utilities.parseDate(m[1] + '/' + m[2] + '/' + m[3] + ' ' + h + ':' + m[5] + ':' + (m[6] || '0'), TIME_ZONE, 'yyyy/M/d H:m:s');
  }
  return '';
}

// 文字：去掉控制字元、限制長度；開頭是 = + - @ 的加上 ' 避免被當成公式
function safeText_(v) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
