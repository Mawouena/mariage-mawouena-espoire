/**
 * Site de mariage Mawouéna & Espoire — réservation des cadeaux + vœux/prières.
 * À coller dans « Extensions → Apps Script » d'un Google Sheet NATIF
 * (voir README.md ou GUIDE-GOOGLE-SHEET.md).
 *
 * - GET  : renvoie la liste des identifiants de cadeaux déjà choisis (aucun nom).
 * - POST : { action: "reserve", id, label, name, contact, token } → réserve si le cadeau est libre
 *          { action: "cancel",  id, token }                       → annule (jeton de l'invité requis)
 *          { action: "wish",    name, kind, message, presence, website } → enregistre un vœu / une prière
 *                                                             et/ou la présence (« Présentiel » ou « En ligne »)
 * Les noms, contacts et messages restent dans le Sheet : vous seul(e) les voyez.
 */
const SHEET_NAME = 'Reservations';
const WISH_SHEET = 'Voeux';
const STATUS_ON = 'Réservé';
const STATUS_OFF = 'Annulé';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Date', 'ID cadeau', 'Cadeau', 'Nom', 'Contact', 'Jeton', 'Statut']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function wishSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(WISH_SHEET);
  if (!sh) {
    sh = ss.insertSheet(WISH_SHEET);
    sh.appendRow(['Date', 'Nom', 'Type', 'Message', 'Présence']);
    sh.setFrozenRows(1);
  }
  // Classeur créé avant l'ajout de la présence : on ajoute le titre de la colonne E.
  if (!sh.getRange(1, 5).getValue()) sh.getRange(1, 5).setValue('Présence');
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Empêche qu'un texte saisi par un invité soit interprété comme une formule du tableur.
function safe_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const reserved = rows.filter(function (r) { return r[6] === STATUS_ON; })
                       .map(function (r) { return String(r[1]); });
  return json_({ ok: true, reserved: reserved });
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_request' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // un seul invité à la fois : évite les doubles réservations
  try {
    if (data.action === 'wish') {
      if (data.website) return json_({ ok: true });           // champ piège anti-robots : on ignore sans rien écrire
      const message = safe_(data.message, 1000);
      const presence = data.presence === 'Présentiel' ? 'Présentiel' : (data.presence === 'En ligne' ? 'En ligne' : '');
      if (!message && !presence) return json_({ ok: false, error: 'missing' });
      const kind = !message ? '' : (data.kind === 'Prière' ? 'Prière' : 'Vœu');
      wishSheet_().appendRow([new Date(), safe_(data.name, 80) || 'Anonyme', kind, message, presence]);
      return json_({ ok: true });
    }

    const sh = sheet_();
    const values = sh.getDataRange().getValues();
    const id = String(data.id || '').slice(0, 60);

    if (data.action === 'reserve') {
      const name = safe_(data.name, 80);
      if (!id || !name) return json_({ ok: false, error: 'missing' });
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][1]) === id && values[i][6] === STATUS_ON) {
          return json_({ ok: false, error: 'taken' });
        }
      }
      sh.appendRow([new Date(), id, safe_(data.label, 120), name,
                    safe_(data.contact, 120), safe_(data.token, 64), STATUS_ON]);
      return json_({ ok: true });
    }

    if (data.action === 'cancel') {
      const token = String(data.token || '');
      if (!id || !token) return json_({ ok: false, error: 'missing' });
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][1]) === id && values[i][6] === STATUS_ON && String(values[i][5]) === token) {
          sh.getRange(i + 1, 7).setValue(STATUS_OFF);
          return json_({ ok: true });
        }
      }
      return json_({ ok: false, error: 'not_found' });
    }

    return json_({ ok: false, error: 'bad_action' });
  } finally {
    lock.releaseLock();
  }
}
