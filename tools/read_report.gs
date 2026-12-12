/**
 * Lore owner read report: Google Apps Script bound to Brett's private "Lore read report" Google Sheet.
 * The Lore app (Settings > Debug > Owner report link) POSTs the owner's whole read list here.
 * One way only: nothing is ever sent back to the app. Duet reads the sheet each morning.
 *
 * Setup (once, about 5 minutes):
 *  1. Open the sheet > Extensions > Apps Script, paste this file, Save.
 *  2. Run makeKey() once (approve the prompts). It stores a random owner key.
 *  3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *  4. Run showLink(). It puts the link on the sheet's Setup tab. Run from the editor it gives the /dev URL, which only
 *     works while signed in: swap in the /exec URL from Deploy > Manage deployments, keeping ?k=..., then paste it
 *     into Lore > Settings > Debug.
 * Keep the link private: it contains the key. To revoke, run makeKey() again and paste the new link.
 */
const SHEET = 'Report';

function doPost(e) {
  const key = PropertiesService.getScriptProperties().getProperty('OWNER_KEY');
  if (!key || !e || !e.parameter || e.parameter.k !== key) return ContentService.createTextOutput('no');
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput('bad'); }
  const ids = (Array.isArray(d.read) ? d.read : []).map(String).filter(s => /^[a-z0-9-]{1,80}$/.test(s));
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, 5).setValues([['Received', 'Phone time', 'Read count', 'Stories in app', 'Read IDs']]);
  sh.getRange(2, 1, 1, 5).setValues([[new Date(), String(d.at || ''), ids.length, Number(d.total) || '', ids.join(',')]]);
  return ContentService.createTextOutput('ok');
}

function doGet() { return ContentService.createTextOutput('Lore read report'); }

function makeKey() {
  const key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('OWNER_KEY', key);
  Logger.log('New owner key stored. Deploy as a web app, then run showLink().');
}

function showLink() {
  const url = ScriptApp.getService().getUrl();
  const key = PropertiesService.getScriptProperties().getProperty('OWNER_KEY');
  if (!url || !key) { Logger.log('Run makeKey() and deploy the web app first.'); return; }
  const link = url + '?k=' + key;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('Setup') || ss.insertSheet('Setup');
  sh.getRange('A1:A2').setValues([['Owner report link (private: paste into Lore > Settings > Debug)'], [link]]);
  Logger.log(link);
}
