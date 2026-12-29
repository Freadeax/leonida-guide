import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkRegister, checkText, findFiles, summarize, variantenfehler, CONTAINERS} from '../tools/register_summary.mjs';

const quelle = {name: 'Q', url: 'https://example.org/', accessed_at: '2026-12-29', read: 'page'};
const gut = o => ({schema: 'x', mode: 'story', status: 'review-required', sources: {q1: quelle}, items: [{id: 'a', position: null}], ...o});

test('gültiger Kandidat: Zählung, Quellenarten, position:null erlaubt', () => {
  const r = checkRegister(gut({sources: {q1: quelle, q2: {...quelle, read: 'snippet'}}}));
  assert.equal(r.ok, true); assert.equal(r.eintraege, 1); assert.equal(r.behaelter, 'items');
  assert.deepEqual(r.quellen_gelesen, {page: 1, snippet: 1, andere: 0});
  assert.deepEqual(r.warnungen, []);
});

test('jede tolerierte Listenform wird gezählt', () => {
  for (const k of CONTAINERS) {
    const d = gut({}); delete d.items; d[k] = [{id: 1}, {id: 2}, {id: 3}];
    const r = checkRegister(d);
    assert.equal(r.behaelter, k); assert.equal(r.eintraege, 3); assert.equal(r.ok, true);
  }
  const ohne = gut({}); delete ohne.items;
  const r = checkRegister(ohne);
  assert.equal(r.ok, true); assert.equal(r.eintraege, 0); assert.match(r.warnungen[0], /keine Eintragsliste/);
  const fremd = checkRegister({...ohne, standard_weapons: [{id: 1}, {id: 2}], conflicts: []});
  assert.equal(fremd.eintraege, 0); assert.deepEqual(fremd.andere_listen, {standard_weapons: 2});
  assert.match(fremd.warnungen[0], /standard_weapons 2/);
});

test('Minimalregeln: status, sources, JSON', () => {
  assert.match(checkRegister(gut({status: undefined})).fehler[0], /status/);
  assert.match(checkRegister(gut({sources: {}})).fehler[0], /sources/);
  assert.match(checkRegister(gut({sources: undefined})).fehler[0], /sources/);
  assert.match(checkText('{kaputt').fehler[0], /kein gültiges JSON/);
  assert.equal(checkText('[]').ok, false);
  const r = checkRegister(gut({status: 'done'}));
  assert.equal(r.ok, true); assert.match(r.warnungen[0], /review-required/);
});

test('Koordinaten in beliebiger Tiefe werden abgelehnt, Quellen-ID "p" nicht', () => {
  for (const k of ['p', 'g', 'lat', 'lng', 'coords', 'x', 'y']) {
    const r = checkRegister(gut({items: [{id: 'a', occurrences: [{[k]: [1, 2]}]}]}));
    assert.equal(r.ok, false, k); assert.match(r.fehler[0], /Koordinaten/);
  }
  assert.equal(checkRegister(gut({items: [{id: 'a', position: [1, 2]}]})).ok, false);
  assert.equal(checkRegister(gut({items: [{id: 'a', lat: null, position: null}]})).ok, true);
  assert.equal(checkRegister(gut({sources: {p: quelle}})).ok, true);
  assert.equal(checkRegister(gut({sources: {q1: {...quelle, lat: 1}}})).ok, false);
});

test('Dateisuche und Zusammenfassung in einem temporären Ordner', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'leo-register-'));
  try {
    const w = (p, v) => { fs.mkdirSync(path.dirname(path.join(tmp, p)), {recursive: true}); fs.writeFileSync(path.join(tmp, p), typeof v === 'string' ? v : JSON.stringify(v)); };
    w('card-register-2026-12-29/a.json', gut({cards: [{}, {}], items: undefined}));
    w('card-register-2026-12-29/sub/b.json', gut({}));
    w('weapon-register-2026-12-29/kaputt.json', '{');
    w('weapon-register-2026-12-29/README.md', '# kein JSON');
    w('source-audit-2026-12-29/cards-x.json', gut({}));
    w('source-audit-2026-12-29/patch-audit.json', {egal: true});
    w('routing/audit-results.json', {egal: true});
    assert.deepEqual(findFiles(tmp).map(p => path.relative(tmp, p).split(path.sep).join('/')),
      ['card-register-2026-12-29/a.json', 'card-register-2026-12-29/sub/b.json', 'source-audit-2026-12-29/cards-x.json', 'weapon-register-2026-12-29/kaputt.json']);
    const r = summarize(tmp);
    assert.equal(r.dateien_gesamt, 4); assert.equal(r.dateien_ok, 3); assert.equal(r.eintraege_gesamt, 4);
    assert.equal(r.dateien.find(d => d.datei.endsWith('kaputt.json')).ok, false);
  } finally { fs.rmSync(tmp, {recursive: true, force: true}); }
});

test('echter Pilot Los Santos Panic besteht die Minimalregeln', () => {
  const p = fileURLToPath(new URL('../research/source-audit-2026-12-29/cards-los-santos-panic.json', import.meta.url));
  const r = checkText(fs.readFileSync(p, 'utf8'));
  assert.deepEqual(r.fehler, []);
  assert.equal(r.status, 'review-required');
  assert.equal(r.behaelter, 'items');
  assert.equal(r.eintraege, JSON.parse(fs.readFileSync(p, 'utf8')).items.length);
  assert.ok(r.quellen >= 2);
});

test('Varianten-Slugs: Grundfarbe ohne Tonzusatz, id endet auf variant', () => {
  assert.equal(variantenfehler({id: 'story.card.s.n.red', variant: 'red'}), null);
  assert.equal(variantenfehler({id: 'story.card.s.n.single', variant: 'single'}), null);
  assert.equal(variantenfehler({id: 'ohne-variante'}), null);
  for (const v of ['deep-red', 'navy-blue', 'bright-orange', 'light-blue']) assert.match(variantenfehler({id: 'story.card.s.n.' + v, variant: v}), /Tonzusatz/);
  assert.match(variantenfehler({id: 'story.card.s.n.deep-red', variant: 'red'}), /endet nicht/);
  assert.match(variantenfehler({id: 'x.Red', variant: 'Red'}), /kein Slug/);
  assert.equal(variantenfehler({id: 'story.card.s.n.slot-9', variant: 'unresolved'}), null);
  const r = checkRegister(gut({items: [{id: 'story.card.s.n.deep-red', variant: 'deep-red', position: null}]}));
  assert.equal(r.ok, false); assert.match(r.fehler[0], /Varianten-Slug/);
});

test('Kartenregister im Repo: kein Varianten-Slug mit Tonzusatz, keine doppelten IDs, 480 Karten in 18 Dateien', () => {
  const research = fileURLToPath(new URL('../research', import.meta.url));
  const karten = findFiles(research).filter(p => /cards-.*\.json$/.test(p));
  assert.equal(karten.length, 18);
  const ids = new Set(); let n = 0;
  for (const p of karten) for (const it of JSON.parse(fs.readFileSync(p, 'utf8')).items) {
    assert.equal(variantenfehler(it), null, path.basename(p) + ' ' + it.id);
    assert.equal(ids.has(it.id), false, 'doppelte id ' + it.id); ids.add(it.id); n++;
  }
  assert.equal(n, 480);
});
