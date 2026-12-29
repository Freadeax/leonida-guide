// Lesende Übersicht über Register-Kandidaten (Vorbereitung developer-catalog, P2).
// Aufruf:  node tools/register_summary.mjs [research-Ordner] [--json]
// Liest research/*-register-*/**/*.json und research/source-audit-2026-12-29/cards-*.json,
// prüft Minimalregeln und zählt Einträge je Datei. Importiert nichts, schreibt nichts,
// bewertet keinen Wahrheitsgehalt. Exit 1, sobald eine Datei eine Regel verletzt.
//
// Minimalregeln je Datei:
//   1. gültiges JSON-Objekt
//   2. status ist ein nicht leerer Text (Kandidaten sollen "review-required" tragen → sonst Warnung)
//   3. sources ist ein nicht leeres Objekt
//   4. nirgends ein Koordinatenfeld mit Wert (p, g, lat, lng, … ) und kein position ≠ null
//   5. Kartenvarianten: "variant" ist ein Grundfarben-Slug ohne Tonzusatz (red statt deep-red, blue statt
//      navy-blue/light-blue, orange statt bright-orange) und die id endet auf "." + variant (außer bei variant "unresolved"). Die wörtliche
//      Bezeichnung je Quelle gehört nach variant_as_named. Redaktionelle Regel, keine Aussage über das Spielmenü.
// Tolerant: Einträge dürfen unter cards, entries, items, hoops, jumps oder weapons stehen.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const CONTAINERS = Object.freeze(['cards', 'entries', 'items', 'hoops', 'jumps', 'weapons']);
export const KOORDINATENFELDER = Object.freeze(['p', 'g', 'x', 'y', 'z', 'lat', 'lng', 'lon', 'latitude', 'longitude', 'coords', 'coordinates', 'koordinaten', 'xy', 'pos']);
export const TONZUSAETZE = Object.freeze(['deep', 'navy', 'bright', 'light', 'dark', 'dusty', 'pale']);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Liefert einen Fehlertext oder null. Einträge ohne Textfeld "variant" werden nicht geprüft.
export function variantenfehler(eintrag) {
  if (!eintrag || typeof eintrag !== 'object' || typeof eintrag.variant !== 'string') return null;
  const v = eintrag.variant;
  if (!SLUG.test(v)) return 'variant "' + v + '" ist kein Slug';
  if (TONZUSAETZE.includes(v.split('-')[0]) && v.includes('-')) return 'variant "' + v + '" trägt einen Tonzusatz; Grundfarbe verwenden';
  if (v !== 'unresolved' && typeof eintrag.id === 'string' && !eintrag.id.endsWith('.' + v)) return 'id "' + eintrag.id + '" endet nicht auf variant "' + v + '"';
  return null;
}
const istObjekt = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Sucht verbotene Felder in beliebiger Tiefe. Schlüssel unter "sources" sind frei gewählte
// Quellen-IDs und werden als Namen nicht geprüft (ihr Inhalt schon).
function koordinatenfunde(wert, wo, funde, freieSchluessel = false) {
  if (Array.isArray(wert)) wert.forEach((v, i) => koordinatenfunde(v, wo + '[' + i + ']', funde));
  else if (istObjekt(wert)) for (const [k, v] of Object.entries(wert)) {
    const hier = wo ? wo + '.' + k : k;
    if (!freieSchluessel) {
      if (KOORDINATENFELDER.includes(k.toLowerCase()) && v !== null) funde.push(hier);
      if (k === 'position' && v !== null) funde.push(hier);
    }
    koordinatenfunde(v, hier, funde, k === 'sources' && wo === '');
  }
}

export function checkRegister(data) {
  const fehler = [], warnungen = [];
  if (!istObjekt(data)) return {ok: false, fehler: ['kein JSON-Objekt'], warnungen, status: null, quellen: 0, quellen_gelesen: null, behaelter: null, eintraege: 0, weitere_behaelter: {}};
  if (typeof data.status !== 'string' || !data.status.trim()) fehler.push('status fehlt');
  else if (data.status !== 'review-required') warnungen.push('status ist "' + data.status + '", erwartet "review-required"');
  const quellen = istObjekt(data.sources) ? Object.values(data.sources) : null;
  if (!quellen || !quellen.length) fehler.push('sources fehlt oder ist leer');
  if (data.mode !== undefined && data.mode !== 'story') warnungen.push('mode ist nicht "story"');
  const funde = [];
  koordinatenfunde(data, '', funde);
  if (funde.length) fehler.push('Koordinaten-/Positionsfeld mit Wert: ' + funde.slice(0, 5).join(', ') + (funde.length > 5 ? ' (+' + (funde.length - 5) + ')' : ''));
  const vorhanden = CONTAINERS.filter(k => Array.isArray(data[k]));
  // Andere Listen auf oberster Ebene werden nur genannt, nicht als Einträge gezählt.
  const andere = Object.fromEntries(Object.entries(data).filter(([k, v]) => !CONTAINERS.includes(k) && Array.isArray(v) && v.length && v.every(istObjekt)).map(([k, v]) => [k, v.length]));
  if (!vorhanden.length) warnungen.push('keine Eintragsliste gefunden (' + CONTAINERS.join(', ') + ')' + (Object.keys(andere).length ? '; andere Listen: ' + Object.entries(andere).map(([k, n]) => k + ' ' + n).join(', ') : ''));
  const varianten = vorhanden.flatMap(k => data[k]).map(variantenfehler).filter(Boolean);
  if (varianten.length) fehler.push('Varianten-Slug: ' + varianten.slice(0, 3).join('; ') + (varianten.length > 3 ? ' (+' + (varianten.length - 3) + ')' : ''));
  const behaelter = vorhanden[0] ?? null;
  const zaehleRead = art => quellen ? quellen.filter(q => istObjekt(q) && q.read === art).length : 0;
  return {
    ok: !fehler.length, fehler, warnungen,
    status: typeof data.status === 'string' ? data.status : null,
    quellen: quellen?.length ?? 0,
    quellen_gelesen: quellen ? {page: zaehleRead('page'), snippet: zaehleRead('snippet'), andere: quellen.length - zaehleRead('page') - zaehleRead('snippet')} : null,
    behaelter,
    eintraege: behaelter ? data[behaelter].length : 0,
    weitere_behaelter: Object.fromEntries(vorhanden.slice(1).map(k => [k, data[k].length])),
    andere_listen: andere,
  };
}

export function checkText(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { return {ok: false, fehler: ['kein gültiges JSON: ' + e.message], warnungen: [], status: null, quellen: 0, quellen_gelesen: null, behaelter: null, eintraege: 0, weitere_behaelter: {}}; }
  return checkRegister(data);
}

function jsonDateien(ordner) {
  return fs.readdirSync(ordner, {withFileTypes: true}).flatMap(d => {
    const p = path.join(ordner, d.name);
    return d.isDirectory() ? jsonDateien(p) : d.isFile() && d.name.endsWith('.json') ? [p] : [];
  });
}
export function findFiles(research) {
  const dateien = [];
  for (const d of fs.readdirSync(research, {withFileTypes: true})) {
    if (d.isDirectory() && /-register-/.test(d.name)) dateien.push(...jsonDateien(path.join(research, d.name)));
  }
  const pilot = path.join(research, 'source-audit-2026-12-29');
  if (fs.existsSync(pilot)) dateien.push(...fs.readdirSync(pilot).filter(n => /^cards-.*\.json$/.test(n)).map(n => path.join(pilot, n)));
  return dateien.sort();
}

export function summarize(research) {
  const dateien = findFiles(research).map(p => ({datei: path.relative(research, p).split(path.sep).join('/'), ...checkText(fs.readFileSync(p, 'utf8'))}));
  return {
    schema: 'leonida.research.register-summary/v1',
    notice: 'Zählung und Formprüfung von Kandidatendateien. Kein Import, keine Aussage über Richtigkeit oder Vollständigkeit.',
    dateien_gesamt: dateien.length,
    dateien_ok: dateien.filter(d => d.ok).length,
    eintraege_gesamt: dateien.reduce((n, d) => n + d.eintraege, 0),
    dateien,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2), json = args.includes('--json');
    const ordner = args.find(a => !a.startsWith('--')) ?? fileURLToPath(new URL('../research', import.meta.url));
    const r = summarize(ordner);
    if (json) console.log(JSON.stringify(r, null, 1));
    else {
      for (const d of r.dateien) {
        console.log((d.ok ? 'OK    ' : 'FEHLER') + ' ' + d.datei + ' · ' + d.eintraege + ' Einträge' + (d.behaelter ? ' (' + d.behaelter + ')' : '') + ' · ' + d.quellen + ' Quellen' + (d.quellen_gelesen ? ' (gelesen ' + d.quellen_gelesen.page + ', Suchtreffer ' + d.quellen_gelesen.snippet + ')' : '') + ' · status ' + (d.status ?? '–'));
        for (const f of d.fehler) console.log('       Fehler: ' + f);
        for (const w of d.warnungen) console.log('       Hinweis: ' + w);
      }
      console.log(r.dateien_ok + ' von ' + r.dateien_gesamt + ' Dateien ohne Fehler · ' + r.eintraege_gesamt + ' Einträge · nichts importiert');
    }
    if (r.dateien_ok !== r.dateien_gesamt) process.exitCode = 1;
  } catch (e) { console.error('Register-Übersicht: ' + e.message); process.exitCode = 1; }
}
