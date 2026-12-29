import test from 'node:test';
import assert from 'node:assert/strict';
import {audit, gruendeFuer, prioritaet, relevanz, loadAudit, GRUENDE, SCHEMA} from '../tools/position_audit.mjs';
import {snapshot, inventory} from '../tools/site_inventory.mjs';

const ort = (o) => ({id: 'x', k: 'geheim', typ: null, n: 'X', r: null, p: [0, 0], g: 2, at: null, q: 'm', src: ['a', 'b'], access: [2, 2, 2, 4, '', 0, 0], ...o});

test('Gründe: fehlende Position, Quellenlage, Zugang und Lage bleiben getrennt', () => {
  assert.deepEqual(gruendeFuer(ort({})), []);
  assert.deepEqual(gruendeFuer(ort({p: null, g: null, access: null, q: 'e'})), ['ohne-position', 'ein-beleg']);
  assert.deepEqual(gruendeFuer(ort({q: 'u', access: [0, 0, 0], g: 0})), ['quellen-uneins', 'kein-autozugang', 'lage-ungefaehr']);
  assert.deepEqual(gruendeFuer(ort({access: [1, 1, 1], g: 1})), ['autozugang-ohne-rundweg', 'lage-nahe-anker']);
  assert.deepEqual(gruendeFuer(ort({access: null})), ['zugang-nicht-berechnet']);
});

test('Relevanz: 100 % vor Waffen vor übrigem', () => {
  const gruppe = new Set(['in-gruppe']);
  assert.equal(relevanz(ort({id: 'in-gruppe'}), gruppe).stufe, 1);
  assert.equal(relevanz(ort({k: 'samm'}), gruppe).stufe, 1);
  assert.equal(relevanz(ort({k: 'aktiv', typ: 'Stuntsprung'}), gruppe).stufe, 1);
  assert.equal(relevanz(ort({k: 'waffe', typ: 'Pistole'}), gruppe).stufe, 2);
  assert.equal(relevanz(ort({k: 'dienst', typ: 'Tankstelle'}), gruppe).stufe, 3);
});

test('Prioritätsregel ist fest und nachvollziehbar', () => {
  assert.equal(prioritaet(['ohne-position'], 1), 1);
  assert.equal(prioritaet(['quellen-uneins', 'lage-ungefaehr'], 2), 2);
  assert.equal(prioritaet(['ohne-position', 'ein-beleg'], 3), 3);
  assert.equal(prioritaet(['kein-autozugang', 'ein-beleg'], 1), 4);
  assert.equal(prioritaet(['lage-ungefaehr', 'ein-beleg'], 1), 5);
});

test('Audit sortiert, zählt und gibt keine Koordinaten aus', () => {
  const r = audit([
    ort({id: 'ok'}),
    ort({id: 'tank', k: 'dienst', p: null, g: null, access: null, q: 'e', r: 'Lummox County'}),
    ort({id: 'flam', k: 'samm', typ: 'Kokain-Flamingo', p: null, g: null, access: null}),
    ort({id: 'waffe', k: 'waffe', q: 'u'}),
    ort({id: 'jagd', k: 'aktiv', p: null, g: null, access: null, at: 'ok'}),
    ort({id: 'insel', access: [0, 0, 0, 0, '', 0, 0], g: 0}),
  ], {groups: {}, flamingos: []}, {date: '2026-12-29'});
  assert.equal(r.schema, SCHEMA);
  assert.equal(r.status, 'review-required');
  assert.deepEqual(r.eintraege.map(e => e.id), ['flam', 'waffe', 'tank', 'jagd', 'insel']);
  assert.equal(r.zahlen.ohne_position, 3);
  assert.equal(r.zahlen.ohne_position_mit_verweis, 1);
  assert.equal(r.zahlen.ohne_befund, 1);
  assert.equal(r.zahlen.pro_grund['kein-autozugang'], 1);
  const jagd = r.eintraege.find(e => e.id === 'jagd');
  assert.equal(jagd.position.verweis_ziel_positioniert, true);
  assert.equal(jagd.zugang, null);
  assert.equal(jagd.rolle_im_bestand, null);
  // Keine Koordinatenfelder und keine Zahlenpaare in der Ausgabe.
  const verboten = new Set(['p', 'g', 'x', 'y', 'lat', 'lng', 'coords', 'koordinaten']);
  (function walk(v) {
    if (Array.isArray(v)) { assert.ok(!(v.length === 2 && v.every(n => typeof n === 'number')), 'Zahlenpaar in Ausgabe'); v.forEach(walk); }
    else if (v && typeof v === 'object') for (const [k, w] of Object.entries(v)) { if (k !== 'gruende') assert.ok(!verboten.has(k), 'Koordinatenfeld ' + k); walk(w); }
  })(r.eintraege);
});

test('Echter Bestand: Zahl ohne Position stimmt mit der Inventur überein', () => {
  const x = snapshot('public'), inv = inventory(x), r = loadAudit('public');
  assert.equal(r.zahlen.ohne_position, inv.orte - inv.positionen);
  assert.equal(r.bestand.eintraege, inv.orte);
  assert.equal(r.bestand.mit_position, inv.positionen);
  assert.equal(r.zahlen.gelistet + r.zahlen.ohne_befund, inv.orte);
  assert.equal(r.zahlen.pro_grund['quellen-uneins'], x.de.places.filter(o => o.q === 'u').length);
  assert.equal(r.zahlen.pro_grund['ein-beleg'], x.de.places.filter(o => o.q === 'e').length);
  assert.equal(Object.values(r.zahlen.pro_prioritaet).reduce((a, b) => a + b, 0), r.zahlen.gelistet);
  assert.ok(r.eintraege.every(e => e.gruende.every(g => Object.hasOwn(GRUENDE, g)) && e.prioritaet >= 1 && e.prioritaet <= 5));
  assert.ok(r.eintraege.filter(e => !e.position.vorhanden).every(e => e.zugang === null && e.position.lage_art === null));
  assert.match(r.bestand.sha256_orte, /^[a-f0-9]{64}$/);
});
