/**
 * Agent Issues: receives the "Agent application" form of the site, adds a row
 * to this spreadsheet and e-mails the team. Setup: README.md in this folder.
 *
 * The line below limits the script to this one spreadsheet.
 * @OnlyCurrentDoc
 */
var NOTIFY_TO = 'agentissuesparis@gmail.com';
var SUBJECT_TAG = '[AGENT APPLICATION]';
var SHEET_NAME = 'Applications';
var HEADERS = ['Date', 'Status', 'Name', 'Email', 'What they do', 'Link', 'Message'];
var STATUSES = ['NEW', 'MAYBE', 'AGENT', 'NO'];

/** Run once from the editor: asks for permissions and prepares the sheet. */
function setup() {
  getSheet_();
  MailApp.getRemainingDailyQuota();
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.company) return json_({ ok: true }); // a bot filled the hidden field

  var a = {
    name: line_(p.name, 100),
    email: line_(p.email, 200),
    work: line_(p.work, 200),
    link: line_(p.link, 500),
    message: String(p.message || '').trim().slice(0, 3000)
  };
  var valid = a.name && a.work && /[.@]/.test(a.link) && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(a.email);
  if (!valid) return json_({ ok: false });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    getSheet_().appendRow([new Date(), 'NEW', text_(a.name), text_(a.email), text_(a.work), text_(a.link), text_(a.message)]);
    SpreadsheetApp.flush();
  } catch (err) {
    console.error(err);
    return json_({ ok: false });
  } finally {
    lock.releaseLock();
  }

  // the row is saved: a mail problem (daily limit) must not fail the form
  try {
    MailApp.sendEmail({
      to: NOTIFY_TO,
      replyTo: a.email,
      name: 'Agent Issues site',
      subject: SUBJECT_TAG + ' ' + a.name + ' / ' + a.work,
      body: [
        'Name: ' + a.name,
        'Email: ' + a.email,
        'What they do: ' + a.work,
        'Link: ' + a.link,
        '',
        a.message || '(no message)',
        '',
        'All applications: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
      ].join('\n')
    });
  } catch (err) {
    console.error(err);
  }
  return json_({ ok: true });
}

function getSheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME);
  if (sheet) return sheet;
  sheet = book.insertSheet(SHEET_NAME, 0);
  sheet.appendRow(HEADERS);
  sheet.setFrozenRows(1);
  sheet.getRange('1:1').setFontWeight('bold');
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sheet.getRange('B2:B').setDataValidation(rule);
  return sheet;
}

/** One line of text, so nothing can break out of the mail subject. */
function line_(value, max) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Keeps "=...", "+...", "@..." as text instead of a formula. */
function text_(value) {
  return value ? "'" + value : '';
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
