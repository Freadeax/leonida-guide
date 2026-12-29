import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {snapshot} from '../tools/site_inventory.mjs';
import {prioritaet, loadAudit} from '../tools/position_audit.mjs';

const x = snapshot('public');
const lade = lang => {
  const window = {LANG: lang, LH: {ORTE: x.de.places.map(({id, p}) => ({id, p}))}};
  vm.runInNewContext(readFileSync('public/ortsbezug.js', 'utf8'), {window});
  return JSON.parse(JSON.stringify(window.LH.ORTSBEZUG));
};
const de = lade('de'), en = lade('en'), orte = new Map(x.de.places.map(o => [o.id, o]));

test('Jeder Eintrag ohne Position hat eine geklärte oder offene Lage, positionierte nicht', () => {
  for (const o of x.de.places) assert.equal(!!o.lage, !o.p, o.id);
  assert.ok(Object.keys(de).every(id => orte.has(id)));
});

test('Lage, Verweis und Rollen sind gültig und tragen keine Koordinaten', () => {
  for (const [id, b] of Object.entries(de)) {
    if (b.lage) {
      assert.ok(['ohne-ort', 'mehrere', 'verweis', 'offen'].includes(b.lage), id);
      assert.equal(b.lage === 'verweis', !!b.at, id);
      assert.ok(b.grund.trim(), id);
      if (b.at) assert.ok(b.at !== id && orte.get(b.at)?.p, id);
    }
    for (const w of b.wege) {
      assert.ok(['start', 'ziel', 'zugang', 'orientierung'].includes(w.rolle) && w.text.trim(), id);
      if (w.at) assert.ok(orte.get(w.at)?.p, id);
    }
    assert.ok(!/"[pgxy]":|\d{3,}\s*,\s*-?\d{3,}/.test(JSON.stringify(b)), id);
  }
});

test('DE und EN haben dieselbe Struktur und eigene Texte', () => {
  const struktur = b => JSON.stringify([b.lage, b.at, b.wege.map(w => [w.rolle, w.at])]);
  assert.deepEqual(Object.keys(de), Object.keys(en));
  for (const id of Object.keys(de)) {
    assert.equal(struktur(de[id]), struktur(en[id]), id);
    if (de[id].grund) assert.notEqual(de[id].grund, en[id].grund, id);
  }
});

test('Verweis-Flamingos sind keine Mitglieder des 125er-Zählers', () => {
  const gezaehlt = new Set(x.de.refGroups.flamingos);
  for (const [id, b] of Object.entries(de)) if (b.lage) assert.ok(!gezaehlt.has(id), id);
});

test('Audit: geklärte Lage rutscht nach hinten, Quellenstreit nicht', () => {
  assert.equal(prioritaet(['ohne-position'], 1, 'mehrere'), 5);
  assert.equal(prioritaet(['ohne-position'], 1, 'offen'), 1);
  assert.equal(prioritaet(['ohne-position', 'quellen-uneins'], 1, 'verweis'), 1);
  const z = loadAudit('public').zahlen;
  assert.equal(Object.values(z.ohne_position_nach_lage).reduce((a, b) => a + b, 0), z.ohne_position);
  assert.equal(z.ohne_position_nach_lage.ungeklaert, 0);
});
