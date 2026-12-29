import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {validate, summary, SCHEMA, PLATTFORMEN, FIGUREN, STATUS} from '../tools/ingame_report.mjs';

const pfad = p => fileURLToPath(new URL(p, import.meta.url));
const lies = p => JSON.parse(fs.readFileSync(pfad(p), 'utf8'));
const ids = new Set(['jason-haus', 'c-foiled']);
const m = o => ({fund_id: 'jason-haus', datum: '2026-12-20', plattform: 'PS5', spielversion: '1.03', figur: 'Jason', kapitel: 'Kapitel 2', status: 'bestaetigt', abweichung: null, positionsbeleg: null, ...o});
const b = (...meldungen) => ({schema: SCHEMA, mode: 'story', beispiel: false, meldungen});
const fehler = (...meldungen) => validate(b(...meldungen), ids, {heute: '2026-12-29'}).fehler;

test('gültige Meldung wird angenommen, unbekannt bleibt null', () => {
  assert.deepEqual(fehler(m({})), []);
  assert.deepEqual(fehler(m({spielversion: null, kapitel: null, plattform: 'unbekannt', figur: 'unbekannt', status: 'offen'})), []);
});

test('unbekannte Fund-ID, falsches Datum und fehlende Felder werden abgelehnt', () => {
  assert.match(fehler(m({fund_id: 'gibt-es-nicht'}))[0], /im Bestand nicht/);
  assert.match(fehler(m({datum: '2026-02-30'}))[0], /JJJJ-MM-TT/);
  assert.match(fehler(m({datum: '2027-01-01'}))[0], /Zukunft/);
  const ohne = m({}); delete ohne.kapitel;
  assert.match(fehler(ohne)[0], /"kapitel" fehlt/);
  assert.match(fehler(m({status: 'sicher'}))[0], /status/);
  assert.match(fehler(m({plattform: 'PC'}))[0], /plattform/);
});

test('keine Koordinaten, Zusatzfelder, Links oder Kontaktangaben', () => {
  for (const k of ['p', 'x', 'lat', 'lng', 'koordinaten', 'name', 'notiz']) assert.match(fehler(m({[k]: 1}))[0], /unbekanntes Feld/);
  assert.match(fehler(m({positionsbeleg: 'bei -2354, -5532'}))[0], /Koordinatenpaar/);
  assert.match(fehler(m({positionsbeleg: 'siehe https://example.org/clip'}))[0], /Link/);
  assert.match(fehler(m({status: 'abweichend', abweichung: 'frag spieler@example.org'}))[0], /@/);
  assert.deepEqual(fehler(m({positionsbeleg: 'Rasterfeld J18, unter den Dielen im Schlafzimmer'})), []);
});

test('abweichend braucht eine sachliche Abweichung; Dubletten fallen auf', () => {
  assert.match(fehler(m({status: 'abweichend'}))[0], /braucht eine sachliche abweichung/);
  assert.deepEqual(fehler(m({status: 'abweichend', abweichung: 'Kiste steht an der Nordwand, nicht an der Südwand.'})), []);
  assert.match(fehler(m({}), m({}))[0], /doppelte Meldung/);
});

test('Kopf wird geprüft', () => {
  assert.ok(validate({...b(), mode: 'online'}, ids).fehler.some(f => /mode/.test(f)));
  assert.ok(validate({...b(), autor: 'x'}, ids).fehler.some(f => /Unbekanntes Feld/.test(f)));
  assert.ok(validate({schema: SCHEMA, mode: 'story', meldungen: []}, ids).fehler.some(f => /beispiel/.test(f)));
  assert.ok(validate([], ids).fehler.length);
});

test('Zusammenfassung zählt, meldet Widersprüche und ändert nichts', () => {
  const bericht = b(m({}), m({datum: '2026-12-21', plattform: 'Xbox Series X', status: 'nicht-gefunden', spielversion: null}), m({fund_id: 'c-foiled', status: 'offen'}));
  const r = validate(bericht, ids, {heute: '2026-12-29'});
  assert.deepEqual(r.fehler, []);
  const s = summary(bericht, r.meldungen);
  assert.equal(s.meldungen, 3); assert.equal(s.funde, 2);
  assert.deepEqual(s.nach_status, {bestaetigt: 1, abweichend: 0, 'nicht-gefunden': 1, offen: 1});
  assert.equal(s.ohne_spielversion, 1);
  assert.deepEqual(s.widersprueche, [{fund_id: 'jason-haus', status: ['bestaetigt', 'nicht-gefunden']}]);
  assert.equal(s.zur_durchsicht.length, 1);
  assert.equal(s.im_bestand_geaendert, 0);
});

test('Schema und Werkzeug nennen dieselben Werte', () => {
  const s = lies('../devkit/ingame-report.schema.json'), p = s.$defs.meldung.properties;
  assert.equal(s.properties.schema.const, SCHEMA);
  assert.deepEqual(p.plattform.enum, PLATTFORMEN);
  assert.deepEqual(p.figur.enum, FIGUREN);
  assert.deepEqual(p.status.enum, STATUS);
  assert.deepEqual(s.$defs.meldung.required, Object.keys(p));
  assert.equal(s.$defs.meldung.additionalProperties, false);
  for (const k of ['p', 'g', 'x', 'y', 'lat', 'lng']) assert.ok(!(k in p));
});

test('Beispieldatei: gültig gegen den echten Bestand, als Muster gekennzeichnet, behauptet nichts', () => {
  const bsp = lies('../research/ingame/beispiel-bericht.json');
  assert.equal(bsp.beispiel, true);
  assert.ok(bsp.meldungen.every(x => x.status === 'offen'));
  const aus = JSON.parse(execFileSync(process.execPath, [pfad('../tools/ingame_report.mjs'), pfad('../research/ingame/beispiel-bericht.json'), pfad('../public')], {encoding: 'utf8'}));
  assert.equal(aus.beispiel, true);
  assert.match(aus.notice, /Musterdatei/);
  assert.equal(aus.nach_status.bestaetigt, 0);
  assert.equal(aus.im_bestand_geaendert, 0);
});

test('Kommandozeile: kaputte Datei endet mit Exit 1', () => {
  const r = spawnSync(process.execPath, [pfad('../tools/ingame_report.mjs'), pfad('../package.json'), pfad('../public')], {encoding: 'utf8'});
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ungültig/);
});
