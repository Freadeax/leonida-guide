import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {snapshot} from '../tools/site_inventory.mjs';
import {buildExport} from '../tools/developer_export.mjs';
import {summarize} from '../tools/register_summary.mjs';
import {readRegisters} from '../tools/developer_catalog_v2.mjs';
import {buildCatalogV2, validateCatalogV2, CATALOG_V2} from '../devkit/catalog-v2-contract.mjs';
import {buildCatalog} from '../devkit/catalog-contract.mjs';
import {adaptCards, adapterFor} from '../devkit/register-adapters.mjs';

const url = p => new URL(p, import.meta.url);
const full = buildExport(snapshot(url('../public/').pathname), {all: true});
const registry = JSON.parse(readFileSync(url('../devkit/entity-registry.json')));
const {adapted, skipped} = readRegisters();
const all = buildCatalogV2(full, registry, adapted, {includeCandidates: true});
const cards = all.entities.filter(e => e.subtype === 'card');

test('ohne Kandidaten entspricht v2 dem handgepflegten Verzeichnis von v1', () => {
  const plain = buildCatalogV2(full, registry, adapted);
  const v1 = buildCatalog(full, full, registry);
  assert.equal(plain.schema, CATALOG_V2);
  assert.deepEqual(plain.entities.map(e => e.uid), v1.entities.map(e => e.uid));
  assert.equal(plain.stats.guideLinks, v1.stats.links);
  assert.equal(plain.stats.candidateEntities, 0);
  assert.deepEqual([plain.registers, plain.sources], [[], []]);
  assert.deepEqual(plain.guide, full);
});

test('jede Karte der Register wird genau eine Entität mit unveränderter Kennung', () => {
  const dateien = summarize(url('../research/').pathname).dateien ?? null;
  const erwartet = adapted.reduce((n, a) => n + a.register.entries, 0);
  assert.equal(cards.length, erwartet);
  assert.ok(cards.length > 0 && cards.every(e => e.id.startsWith('story.card.') && e.uid === 'leonida:entity:' + e.id));
  assert.equal(new Set(cards.map(e => e.id)).size, cards.length);
  assert.ok(cards.every(e => e.verification === 'candidate-read' && e.group?.id.startsWith('story.cardset.')));
  assert.equal(all.registers.length, adapted.length);
  assert.ok(skipped.every(f => !adapterFor(f)));
  if (dateien) assert.equal(adapted.length + skipped.length, dateien.length);
});

test('Kandidaten tragen Belege, aber nie Position, Lizenz oder technische Namen', () => {
  const kandidaten = cards.flatMap(e => e.occurrences.filter(o => o.type === 'candidate'));
  assert.equal(kandidaten.length, all.stats.candidateOccurrences);
  assert.ok(kandidaten.every(o => o.position === null && o.evidence.length > 0));
  assert.ok(all.entities.every(e => e.license === null && e.engineReference === null && e.gameVersion === null));
  const quellen = new Set(all.sources.map(s => s.id));
  assert.ok(kandidaten.every(o => o.evidence.every(v => quellen.has(v.sourceId))));
});

test('Alt-IDs der Register werden zu Verweisen auf bestehende Ratgeber-Einträge', () => {
  const ids = new Set(full.records.map(r => r.id));
  const links = cards.flatMap(e => e.occurrences.filter(o => o.type === 'guide'));
  assert.ok(links.length > 0 && links.every(o => ids.has(o.guideId) && o.relation === 'register-match'));
  assert.equal(all.stats.mappedGuideOccurrences + all.stats.unmappedGuideOccurrences, full.stats.records);
});

test('Vertrag weist verfälschte Kataloge zurück', () => {
  const i = all.entities.findIndex(e => e.subtype === 'card' && e.occurrences.some(o => o.type === 'guide'));
  const c = e => e.occurrences.find(o => o.type === 'candidate'), g = e => e.occurrences.find(o => o.type === 'guide');
  for (const mod of [
    b => { c(b.entities[i]).position = {x: 1, y: 2}; },
    b => { c(b.entities[i]).evidence = []; },
    b => { c(b.entities[i]).evidence[0].sourceId = 'research:unbekannt'; },
    b => { g(b.entities[i]).guideId = 'gibt-es-nicht'; },
    b => { g(b.entities[i]).relation = 'reference'; },
    b => { b.entities[i].uid = 'leonida:entity:anders'; },
    b => { b.entities[i].verification = 'ingame-reported'; },
    b => { b.entities[i].engineReference = 'prop_card_01'; },
    b => { b.entities[i].license = 'MIT'; },
    b => { b.entities.push(b.entities[i]); },
    b => { b.registers[0].entries++; },
    b => { b.stats.entities++; },
    b => { b.contentSha256 = '0'.repeat(64); },
  ]) { const b = structuredClone(all); mod(b); assert.throws(() => validateCatalogV2(b)); }
});

test('Übersetzer lehnt Register mit Position, fehlender Sprache oder unbekannter Quelle ab', () => {
  const basis = () => ({set: {id: 'story.cardset.x', name: 'X'}, sources: {s: {name: 'S', url: 'https://example.org/'}}, items: [{id: 'story.card.x.a.single', name: 'A', occurrences: [{region: 'R', locator_de: 'd', locator_en: 'e', position: null, source_refs: [{source: 's'}]}]}]});
  assert.equal(adaptCards(basis(), 'f').entities.length, 1);
  for (const mod of [d => { d.items[0].occurrences[0].position = [1, 2]; }, d => { d.items[0].occurrences[0].locator_en = ''; }, d => { d.items[0].occurrences[0].source_refs[0].source = 'x'; }, d => { d.items[0].occurrences[0].source_refs = []; }, d => { delete d.set; }]) {
    const d = basis(); mod(d); assert.throws(() => adaptCards(d, 'f'));
  }
});

test('gleiches Ergebnis bei wiederholtem Lauf', () => {
  assert.equal(buildCatalogV2(full, registry, readRegisters().adapted, {includeCandidates: true}).contentSha256, all.contentSha256);
});
