// Ingame-Prüfprotokoll (Roadmap-Aufgabe ingame-verification, P3). Nur lesend.
// Aufruf:  node tools/ingame_report.mjs BERICHT.json [public]
// Prüft eine Berichtsdatei gegen devkit/ingame-report.schema.json (gleiche Regeln, hier ohne
// Abhängigkeit nachgebaut) UND gegen die IDs im Bestand. Gibt eine Zusammenfassung aus.
// Importiert nichts, ändert keinen Status, schreibt keine Datei.
// Exit 0 = gültig · 1 = Formatfehler oder unbekannte ID · 2 = gültig, aber Widersprüche zur Durchsicht.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const SCHEMA = 'leonida.ingame-report/v1';
export const PLATTFORMEN = Object.freeze(['PS5', 'PS5 Pro', 'Xbox Series X', 'Xbox Series S', 'sonstige', 'unbekannt']);
export const FIGUREN = Object.freeze(['Jason', 'Lucia', 'beide', 'unbekannt']);
export const STATUS = Object.freeze(['bestaetigt', 'abweichend', 'nicht-gefunden', 'offen']);
const FELDER = ['fund_id', 'datum', 'plattform', 'spielversion', 'figur', 'kapitel', 'status', 'abweichung', 'positionsbeleg'];
const KOPF = ['schema', 'mode', 'beispiel', 'hinweis', 'meldungen'];
const istObjekt = v => v && typeof v === 'object' && !Array.isArray(v);

function echtesDatum(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
// Freitext: kurz, sachlich, ohne Kontaktangaben, Links oder Koordinatenpaare.
function textFehler(v, max) {
  if (typeof v !== 'string' || !v.trim()) return 'leer';
  if (v.length > max) return 'länger als ' + max + ' Zeichen';
  if (v.includes('@')) return 'enthält @ (keine Kontakt- oder Kontonamen)';
  if (/https?:\/\/|www\./i.test(v)) return 'enthält einen Link';
  if (/-?\d{3,5}(?:[.,]\d+)?\s*[,;/|]\s*-?\d{3,5}/.test(v)) return 'enthält ein Koordinatenpaar (bitte in Worten oder als Rasterfeld beschreiben)';
  return null;
}

// Reine Prüfung. ids = Set der bestehenden Guide-IDs. heute (JJJJ-MM-TT) optional gegen Zukunftsdaten.
export function validate(bericht, ids, {heute = null} = {}) {
  const fehler = [];
  if (!istObjekt(bericht)) return {fehler: ['Bericht ist kein JSON-Objekt'], meldungen: []};
  for (const k of Object.keys(bericht)) if (!KOPF.includes(k)) fehler.push('Unbekanntes Feld im Kopf: ' + k);
  if (bericht.schema !== SCHEMA) fehler.push('schema muss "' + SCHEMA + '" sein');
  if (bericht.mode !== 'story') fehler.push('mode muss "story" sein');
  if (typeof bericht.beispiel !== 'boolean') fehler.push('beispiel muss true oder false sein');
  if ('hinweis' in bericht && (typeof bericht.hinweis !== 'string' || bericht.hinweis.length > 300)) fehler.push('hinweis: Text bis 300 Zeichen');
  if (!Array.isArray(bericht.meldungen)) return {fehler: [...fehler, 'meldungen muss eine Liste sein'], meldungen: []};
  if (bericht.meldungen.length > 500) fehler.push('höchstens 500 Meldungen je Datei');
  const gesehen = new Set();
  bericht.meldungen.forEach((m, i) => {
    const wo = 'Meldung ' + (i + 1) + (istObjekt(m) && typeof m.fund_id === 'string' ? ' (' + m.fund_id + ')' : '');
    const f = t => fehler.push(wo + ': ' + t);
    if (!istObjekt(m)) return f('kein Objekt');
    for (const k of Object.keys(m)) if (!FELDER.includes(k)) f('unbekanntes Feld "' + k + '" (keine Koordinaten, Namen oder Zusatzfelder)');
    for (const k of FELDER) if (!(k in m)) f('Feld "' + k + '" fehlt (unbekannt = null)');
    if (typeof m.fund_id !== 'string' || !/^[a-zA-Z0-9._-]+$/.test(m.fund_id)) f('fund_id ungültig');
    else if (!ids.has(m.fund_id)) f('fund_id gibt es im Bestand nicht');
    if (!echtesDatum(m.datum)) f('datum braucht JJJJ-MM-TT');
    else if (heute && m.datum > heute) f('datum liegt in der Zukunft');
    if (!PLATTFORMEN.includes(m.plattform)) f('plattform: ' + PLATTFORMEN.join(' | '));
    if (!FIGUREN.includes(m.figur)) f('figur: ' + FIGUREN.join(' | '));
    if (!STATUS.includes(m.status)) f('status: ' + STATUS.join(' | '));
    for (const [k, max] of [['spielversion', 40], ['kapitel', 60], ['abweichung', 500], ['positionsbeleg', 500]]) {
      if (m[k] === null || !(k in m)) continue;
      const t = textFehler(m[k], max);
      if (t) f(k + ' ' + t);
    }
    if (m.status === 'abweichend' && (m.abweichung === null || m.abweichung === undefined)) f('status abweichend braucht eine sachliche abweichung');
    const key = [m.fund_id, m.datum, m.plattform, m.figur, m.status].join('|');
    if (gesehen.has(key)) f('doppelte Meldung');
    gesehen.add(key);
  });
  return {fehler, meldungen: fehler.length ? [] : bericht.meldungen};
}

// Zusammenfassung. Ändert nichts; "bestaetigt" hier ist eine Meldung, kein Status im Bestand.
export function summary(bericht, meldungen) {
  const zaehle = (feld, werte) => Object.fromEntries(werte.map(w => [w, meldungen.filter(m => m[feld] === w).length]));
  const jeId = new Map();
  for (const m of meldungen) jeId.set(m.fund_id, [...(jeId.get(m.fund_id) ?? []), m]);
  const widersprueche = [...jeId].filter(([, ms]) => new Set(ms.map(m => m.status).filter(s => s !== 'offen')).size > 1)
    .map(([id, ms]) => ({fund_id: id, status: [...new Set(ms.map(m => m.status))].sort()})).sort((a, b) => a.fund_id < b.fund_id ? -1 : 1);
  return {
    schema: 'leonida.ingame-report-summary/v1',
    beispiel: bericht.beispiel,
    notice: bericht.beispiel
      ? 'Musterdatei ohne echte Prüfung. Zählt nicht als Beleg.'
      : 'Eigene Meldungen eines Spielers. Kein automatischer Import, keine Statusänderung im Bestand; Übernahme nur nach redaktioneller Durchsicht.',
    meldungen: meldungen.length,
    funde: jeId.size,
    nach_status: zaehle('status', STATUS),
    nach_plattform: zaehle('plattform', PLATTFORMEN),
    ohne_spielversion: meldungen.filter(m => m.spielversion === null).length,
    mit_positionsbeleg: meldungen.filter(m => m.positionsbeleg !== null).length,
    zur_durchsicht: meldungen.filter(m => m.status === 'abweichend' || m.status === 'nicht-gefunden')
      .map(m => ({fund_id: m.fund_id, status: m.status, datum: m.datum, plattform: m.plattform, spielversion: m.spielversion, abweichung: m.abweichung})),
    widersprueche,
    im_bestand_geaendert: 0,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [datei, site = 'public'] = process.argv.slice(2);
    if (!datei || datei.startsWith('--')) throw Error('Aufruf: ingame_report.mjs BERICHT.json [public]');
    let bericht;
    try { bericht = JSON.parse(fs.readFileSync(datei, 'utf8')); } catch (e) { throw Error('Datei nicht lesbar oder kein gültiges JSON: ' + e.message); }
    const {snapshot} = await import('./site_inventory.mjs');
    const ids = new Set(snapshot(site).de.places.map(o => o.id));
    const r = validate(bericht, ids, {heute: new Date().toISOString().slice(0, 10)});
    if (r.fehler.length) { console.error('Ingame-Bericht ungültig (' + r.fehler.length + '):\n- ' + r.fehler.join('\n- ')); process.exitCode = 1; }
    else { const s = summary(bericht, r.meldungen); console.log(JSON.stringify(s, null, 1)); if (s.widersprueche.length) process.exitCode = 2; }
  } catch (e) { console.error('Ingame-Bericht: ' + e.message); process.exitCode = 1; }
}
