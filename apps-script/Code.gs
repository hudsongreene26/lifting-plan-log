/**
 * @OnlyCurrentDoc  (limits this script to the one sheet it's attached to)
 *
 * 2027 Lifting Log — sync script for your Google Sheet.
 *
 * Setup (once):
 *  1. Open your Lifting Log sheet → Extensions → Apps Script.
 *  2. Replace everything in Code.gs with this file.
 *  3. Change PASSCODE below to a passphrase you make up. Don't reuse a real password.
 *  4. Deploy → New deployment → type "Web app".
 *     Execute as: Me.  Who has access: Anyone.  → Deploy, allow access, copy the Web app URL.
 *  5. In the app: Setup → Sync with Google Sheet → paste the URL and your passphrase → Connect.
 *
 * The app sends every change here. This script keeps your full log in a hidden "_data" tab
 * (that is what syncs your phone and laptop) and rewrites the Sets, Sessions, e1RM and
 * Lift notes tabs for you to read. Anything you type in those four tabs gets overwritten;
 * add your own tabs for charts or extra work.
 */
const PASSCODE = 'PUT-YOUR-PASSPHRASE-HERE';

const TABS = ['Sets', 'Sessions', 'e1RM', 'Lift notes'];

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad_request' }); }
  if (PASSCODE === 'PUT-YOUR-PASSPHRASE-HERE') return out_({ ok: false, error: 'not_set_up' });
  if (typeof body.key !== 'string' || body.key !== PASSCODE) return out_({ ok: false, error: 'passcode' });

  if (body.action === 'pull') return pull_(+body.since || 0);
  if (body.action === 'push') return push_(body);
  return out_({ ok: false, error: 'bad_request' });
}

function doGet() {
  return out_({ ok: true, app: 'lift2027', message: 'Sync script is running. Paste this URL into the app.' });
}

function pull_(since) {
  const sh = data_();
  const n = sh.getLastRow();
  const rows = n > 1 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
  const docs = [];
  for (const r of rows) {
    if (+r[2] > since) {
      try { docs.push({ id: String(r[0]), data: JSON.parse(r[1]), ts: +r[2] }); } catch (err) { /* skip a damaged row */ }
    }
  }
  return out_({ ok: true, docs: docs, now: Date.now(), sheet: SpreadsheetApp.getActive().getUrl() });
}

function push_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = data_();
    const now = Date.now();
    const n = sh.getLastRow();
    const ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    for (const d of body.docs || []) {
      if (!d || !/^[\w.-]{1,40}$/.test(String(d.id)) || typeof d.data !== 'object') continue;
      const row = [d.id, JSON.stringify(d.data), now];
      const i = ids.indexOf(d.id);
      if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([row]);
      else { sh.appendRow(row); ids.push(d.id); }
    }
    for (const t of body.tables || []) writeTab_(t);
    return out_({ ok: true, now: now });
  } finally {
    lock.releaseLock();
  }
}

function writeTab_(t) {
  const name = t && t[0], head = t && t[1], rows = (t && t[2]) || [];
  if (TABS.indexOf(name) < 0 || !Array.isArray(head)) return;
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  const w = head.length;
  const data = [head].concat(rows).map(function (r) {
    const x = (Array.isArray(r) ? r : []).slice(0, w).map(function (v) {
      // keep text as text: a value starting with = + - @ would otherwise run as a formula
      return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
    });
    while (x.length < w) x.push('');
    return x;
  });
  if (sh.getMaxRows() < data.length + 1) sh.insertRowsAfter(sh.getMaxRows(), data.length + 1 - sh.getMaxRows());
  sh.getRange(1, 1, data.length, w).setValues(data);
  const extra = sh.getMaxRows() - data.length;
  if (extra > 0) sh.getRange(data.length + 1, 1, extra, Math.max(w, sh.getMaxColumns())).clearContent();
  sh.getRange(1, 1, 1, w).setFontWeight('bold');
  sh.setFrozenRows(1);
}

function data_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('_data');
  if (!sh) {
    sh = ss.insertSheet('_data');
    sh.appendRow(['id', 'json', 'updated']);
    sh.hideSheet();
  }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
