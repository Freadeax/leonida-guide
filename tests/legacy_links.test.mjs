import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pruefe, sammleLinks} from '../tools/legacy_links.mjs';
import {findFiles} from '../tools/register_summary.mjs';
import {snapshot} from '../tools/site_inventory.mjs';

const orte = [{id: 'k1', typ: 'Sammelkarte', n: 'K1'}, {id: 'k2', typ: 'Sammelkarte', n: 'K2'}, {id: 'h1', typ: 'Basketballkorb', n: 'H1'}, {id: 'w1', typ: 'MP', k: 'waffe', n: 'W1'}, {id: 'ort', typ: null, k: 'samm', n: 'Ort'}];
const lauf = (...eintraege) => pruefe([{datei: 'x.json', data: {entries: eintraege}}], orte);

test('sammelt Text-IDs, Objekte mit Einstufung und Waffenvarianten', () => {
  assert.deepEqual(sammleLinks({entries: [{id: 'a', legacy_ids: ['k1', {id: 'h1', match: 'unsicher'}]}], weapons: [{id: 'w', legacy_ids: [], variants: [{name: 'V', legacy_ids: ['w1']}]}]}),
    [{id: 'k1', match: 'eindeutig', ziel: 'a'}, {id: 'h1', match: 'unsicher', ziel: 'a'}, {id: 'w1', match: 'eindeutig', ziel: 'w / V'}]);
});
test('erfundene oder leere Alt-IDs sind Fehler', () => {
  assert.deepEqual(lauf({id: 'a', legacy_ids: ['gibt-es-nicht']}).unbekannt.map(u => u.id), ['gibt-es-nicht']);
  assert.equal(lauf({id: 'a', legacy_ids: [{match: 'eindeutig'}]}).ok, false);
});
test('Einzelobjekt nur einmal fest; unsichere Kandidaten, Sammelorte und Waffenfundorte dürfen mehrfach stehen', () => {
  assert.deepEqual(lauf({id: 'a', legacy_ids: ['k1']}, {id: 'b', legacy_ids: ['k1']}).mehrfach, [{id: 'k1', ziele: ['a', 'b']}]);
  const u = {id: 'h1', match: 'unsicher'};
  assert.equal(lauf({id: 'a', legacy_ids: [u, 'ort', 'w1']}, {id: 'b', legacy_ids: [u, 'ort', 'w1']}).ok, true);
});
test('Bestand ohne Zuordnung wird genannt, ausdrücklich offene getrennt', () => {
  const r = pruefe([{datei: 'x.json', data: {items: [], legacy_unmapped: [{legacy_id: 'k1'}]}}], orte);
  assert.deepEqual(r.arten.Sammelkarte.im_register_als_offen.map(o => o.id), ['k1']);
  assert.deepEqual(r.arten.Sammelkarte.ohne_vermerk.map(o => o.id), ['k2']);
});
test('Register im Repo: keine falschen Alt-IDs, kein Alt-Eintrag ohne Zuordnung oder Vermerk', () => {
  const wurzel = fileURLToPath(new URL('..', import.meta.url));
  const register = findFiles(path.join(wurzel, 'research')).map(p => ({datei: path.basename(p), data: JSON.parse(fs.readFileSync(p, 'utf8'))}));
  const r = pruefe(register, snapshot(path.join(wurzel, 'public')).de.places);
  assert.deepEqual([r.unbekannt, r.mehrfach], [[], []]);
  for (const [art, a] of Object.entries(r.arten)) assert.deepEqual(a.ohne_vermerk, [], art);
});
