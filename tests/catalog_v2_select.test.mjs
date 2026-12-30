import test from 'node:test';
import assert from 'node:assert/strict';
import {build, parseArgs} from '../tools/developer_catalog_v2.mjs';
import {selectCatalog, validateSelection, entitiesCsv, claimsCsv, SELECTION_V2} from '../devkit/catalog-v2-select.mjs';

const {bundle} = build({includeCandidates: true});
const zeilen = text => text.trimEnd().split('\r\n');

test('ohne Filter enthält die Auswahl alle Entitäten, Aussagen und genau die zitierten Quellen', () => {
  const s = selectCatalog(bundle);
  assert.equal(s.schema, SELECTION_V2);
  assert.equal(validateSelection(s), true);
  assert.deepEqual([s.counts.entities, s.counts.claims], [bundle.entities.length, bundle.claims.length]);
  assert.equal(s.catalogSha256, bundle.contentSha256);
  assert.ok(s.sources.length <= bundle.sources.length && s.sources.length > 0);
});

test('Filter nach Unterart, Gruppe, Prüfstand und Guide-Bezug', () => {
  const karten = selectCatalog(bundle, {subtype: 'card'});
  assert.equal(karten.counts.entities, bundle.entities.filter(e => e.subtype === 'card').length);
  assert.equal(karten.counts.claims, 0);
  const gruppe = karten.entities[0].group.id;
  const satz = selectCatalog(bundle, {subtype: ['card'], group: gruppe});
  assert.ok(satz.counts.entities > 0 && satz.entities.every(e => e.group.id === gruppe));
  const imGuide = selectCatalog(bundle, {subtype: 'card', inGuide: true}), ohne = selectCatalog(bundle, {subtype: 'card', inGuide: false});
  assert.equal(imGuide.counts.entities + ohne.counts.entities, karten.counts.entities);
  assert.ok(imGuide.entities.every(e => e.occurrences.some(o => o.type === 'guide')));
  const verzeichnis = selectCatalog(bundle, {verification: 'legacy-guide-reference'});
  assert.deepEqual([verzeichnis.counts.entities, verzeichnis.counts.claims, verzeichnis.counts.sources], [bundle.stats.registryEntities, 0, 0]);
  const zwei = selectCatalog(bundle, {subtype: ['hoop', 'stuntjump']});
  assert.equal(zwei.counts.entities, bundle.entities.filter(e => ['hoop', 'stuntjump'].includes(e.subtype)).length);
  for (const s of [karten, satz, imGuide, verzeichnis, zwei]) assert.equal(validateSelection(s), true);
});

test('Aussagen nach Thema; Kennungen wählen Entität oder Aussage', () => {
  const randy = selectCatalog(bundle, {topic: 'randy-mission'});
  assert.ok(randy.counts.claims > 0 && randy.claims.every(c => c.topic === 'randy-mission'));
  assert.equal(randy.counts.entities, 0);
  const e = bundle.entities.find(x => x.subtype === 'weapon'), c = bundle.claims[0];
  const beide = selectCatalog(bundle, {id: [e.id, c.id]});
  assert.deepEqual([beide.entities.map(x => x.id), beide.claims.map(x => x.id)], [[e.id], [c.id]]);
  assert.throws(() => selectCatalog(bundle, {id: 'gibt.es.nicht'}), /Unbekannte Kennung/);
  assert.throws(() => selectCatalog(bundle, {farbe: 'rot'}), /Unbekannter Filter/);
});

test('Auswahl ist wiederholbar und weist Verfälschungen zurück', () => {
  const a = selectCatalog(bundle, {subtype: 'hoop'});
  assert.equal(selectCatalog(bundle, {subtype: ['hoop']}).contentSha256, a.contentSha256);
  for (const mod of [
    s => { s.entities.pop(); },
    s => { s.sources.pop(); },
    s => { s.sources.push({...s.sources[0], id: 'research:zusatz'}); },
    s => { s.entities[0].occurrences.find(o => o.type === 'candidate').position = {x: 1, y: 2}; },
    s => { s.entities[0].name.de = 'anders'; },
    s => { s.catalogSha256 = 'x'; },
    s => { s.filter.subtype = 'hoop'; },
  ]) { const s = structuredClone(a); mod(s); assert.throws(() => validateSelection(s)); }
});

test('CSV: eine Zeile je Eintrag, Sonderzeichen korrekt maskiert', () => {
  const s = selectCatalog(bundle, {subtype: 'hoop'});
  const z = zeilen(entitiesCsv(s.entities));
  assert.equal(z.length, s.counts.entities + 1);
  assert.ok(z[0].startsWith('uid,kind,subtype,name_de,name_en'));
  assert.ok(z.slice(1).every(r => r.startsWith('leonida:entity:story.hoop.')));
  const probe = entitiesCsv([{...s.entities[0], name: {de: 'A, "B"', en: 'C\nD'}}]);
  assert.ok(probe.includes('"A, ""B""","C\nD"'));
  const k = zeilen(claimsCsv(bundle.claims));
  assert.equal(k[0].split(',').length, 19);
  assert.ok(claimsCsv(bundle.claims.filter(c => c.id === 'eco.randy.payout')).includes(',30000,35000,per car,false,false,'));
});

test('Kommandozeile: gültige und ungültige Aufrufe', () => {
  assert.deepEqual(parseArgs(['--select', '--subtype', 'card', '--subtype', 'hoop', '--in-guide', '--format', 'csv-entities']), {mode: 'select', includeCandidates: false, format: 'csv-entities', filter: {subtype: ['card', 'hoop'], inGuide: true}});
  assert.equal(parseArgs(['--check']).mode, 'check');
  assert.equal(parseArgs(['--all', '--include-candidates']).includeCandidates, true);
  for (const bad of [[], ['--check', '--all'], ['--check', '--subtype', 'card'], ['--all', '--format', 'csv-claims'], ['--select', '--format', 'xml'], ['--select', '--kind'], ['--select', '--in-guide', '--not-in-guide'], ['--select', '--include-candidates'], ['--unbekannt']]) assert.throws(() => parseArgs(bad));
});
