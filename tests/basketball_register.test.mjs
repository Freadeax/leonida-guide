// Basketball-Register: Kennzahlen müssen aus den Einträgen folgen, nicht von Hand gesetzt sein.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const reg = JSON.parse(fs.readFileSync(new URL('../research/basketball-register-2026-12-29/hoops.json', import.meta.url), 'utf8'));
const {entries, stats, sources, match_legend: legende} = reg;
const COUNTIES = {mariana: 18, 'vice-dale': 49, leonard: 14, kelly: 14, lummox: 5};
// Nummernblöcke der PowerPyx-Liste (nur Fremdnummern, keine Identität)
const PP_BLOCK = {mariana: [1, 18], 'vice-dale': [19, 67], leonard: [68, 81], kelly: [82, 95], lummox: [96, 100]};
const zaehle = filter => {
  const z = Object.fromEntries(Object.keys(COUNTIES).map(c => [c, entries.filter(e => e.county === c && filter(e)).length]));
  return {...z, total: Object.values(z).reduce((a, b) => a + b, 0)};
};
const fest = e => ['eindeutig', 'ausschluss'].includes(e.match.pp);
const eintrag = id => entries.find(e => e.id === 'story.hoop.' + id);

test('100 Körbe mit eindeutigen IDs, County-Summen, nichts als Position oder Ingame-Beleg gesetzt', () => {
  assert.equal(new Set(entries.map(e => e.id)).size, 100);
  assert.deepEqual(zaehle(() => true), {...COUNTIES, total: 100});
  assert.ok(entries.every(e => e.position === null && e.ingame_verified === false));
});

test('Einstufungen: nur Werte der Legende, bestätigende Seiten aus basis + eindeutig', () => {
  for (const e of entries) {
    for (const [quelle, wert] of Object.entries(e.match)) {
      assert.ok(sources[quelle], `${e.id}: Quelle ${quelle} fehlt`);
      assert.ok(legende[wert], `${e.id}: unbekannte Einstufung ${wert}`);
    }
    assert.equal(e.pages_read_confirming, Object.values(e.match).filter(w => w === 'basis' || w === 'eindeutig').length, e.id);
  }
});

test('Kennzahlen folgen aus den Einträgen', () => {
  assert.deepEqual(stats['confirmed_by_2plus_read_pages_eindeutig'], zaehle(e => e.pages_read_confirming >= 2));
  assert.deepEqual(stats['confirmed_by_3plus_read_pages_eindeutig'], zaehle(e => e.pages_read_confirming >= 3));
  assert.deepEqual(stats['single_page_only_or_weaker'], zaehle(e => e.pages_read_confirming < 2));
  assert.deepEqual(stats['pp_ordinal_firm(eindeutig+ausschluss)'], zaehle(fest));
  assert.equal(stats.with_conflict_note, entries.filter(e => e.conflict).length);
  const belegt = new Set(entries.filter(fest).flatMap(e => e.source_ordinals.pp));
  for (const [c, [von, bis]] of Object.entries(PP_BLOCK)) {
    const offen = [];
    for (let n = von; n <= bis; n++) if (!belegt.has(n)) offen.push(n);
    assert.deepEqual(stats.pp_ordinals_not_firmly_assigned[c], offen, c);
  }
});

test('Befunde der Zweitprüfung vom 29.12.2026 sind übernommen', () => {
  for (const id of ['lummox-tallaloko-boatyard-wall', 'vice-dale-starfish-north-garage', 'vice-dale-starfish-north-court',
    'mariana-kl-peach-palm-garage', 'mariana-kl-barnacle-backyard', 'vice-dale-balsero-bare-with-me'])
    assert.equal(eintrag(id).match.click, 'ausschluss', id);
  const wohnwagen = eintrag('kelly-pg-tanglewood-trailer');
  assert.equal(wohnwagen.match.pp, 'unsicher');
  assert.equal(wohnwagen.source_ordinals.pp, undefined);
  assert.deepEqual(wohnwagen.candidates_unsicher, {pp: [93]});
  assert.equal(sources.pindrop.read, 'page');
});
