// Legacy Ascend diagnostic: adds one row per participant to this Google Sheet.
// Setup: see OUTSTANDING.md ("Email list sheet").
var SECRET = "CHANGE-ME"; // any word or phrase; use the same value as SHEET_SECRET in Vercel

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("no");
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Date", "First name", "Last name", "Email", "Phone", "Country", "Primary archetype", "Secondary archetype"]);
    sh.setFrozenRows(1);
  }
  var dt = Utilities.formatDate(new Date(d.date), "Australia/Sydney", "yyyy-MM-dd HH:mm");
  sh.appendRow([dt, d.first, d.last, d.email, d.phone, d.country, d.primary, d.secondary]);
  return ContentService.createTextOutput("ok");
}
