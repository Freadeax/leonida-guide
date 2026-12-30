import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {snapshot} from '../tools/site_inventory.mjs';
import {buildExport} from '../tools/developer_export.mjs';
import {summarize} from '../tools/register_summary.mjs';
import {readRegisters} from '../tools/developer_catalog_v2.mjs';
import {buildCatalogV2, validateCatalogV2, CATALOG_V2} from '../devkit/catalog-v2-contract.mjs';
import {buildCatalog} from '../devkit/catalog-contract.mjs';
import {adaptCards, adaptHoops, adaptStunts, adaptWeapons, adaptEconomy, adapterFor} from '../devkit/register-adapters.mjs';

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
  assert.deepEqual([plain.registers, plain.sources, plain.claims], [[], [], []]);
  assert.deepEqual(plain.guide, full);
});

test('jede Karte der Register wird genau eine Entität mit unveränderter Kennung', () => {
  const dateien = summarize(url('../research/').pathname).dateien ?? null;
  const erwartet = adapted.filter(a => a.register.subtype === 'card').reduce((n, a) => n + a.register.entries, 0);
  assert.equal(cards.length, erwartet);
  assert.ok(cards.length > 0 && cards.every(e => e.id.startsWith('story.card.') && e.uid === 'leonida:entity:' + e.id));
  assert.equal(new Set(cards.map(e => e.id)).size, cards.length);
  assert.ok(cards.every(e => e.verification === 'candidate-read' && e.group?.id.startsWith('story.cardset.')));
  assert.equal(all.registers.length, adapted.length);
  assert.ok(skipped.every(f => !adapterFor(f)));
  // Die Wirtschaftsdatei liegt außerhalb der Register-Ordner und kommt zusätzlich dazu.
  if (dateien) assert.equal(adapted.filter(a => a.register.subtype !== 'economy-claim').length + skipped.length, dateien.length);
});

test('Kandidaten tragen Belege, aber nie Position, Lizenz oder technische Namen', () => {
  const kandidaten = all.entities.flatMap(e => e.occurrences.filter(o => o.type === 'candidate'));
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
  assert.ok(i >= 0);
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
    b => { const o = c(b.entities[i]); o.region = null; o.locator = null; },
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

test('Körbe, Sprünge und Waffen: jeder Registereintrag wird genau eine Entität', () => {
  const lies = p => JSON.parse(readFileSync(url('../research/' + p)));
  const hoops = lies('basketball-register-2026-12-29/hoops.json'), jumps = lies('stunt-register-2026-12-29/jumps.json'), weapons = lies('weapon-register-2026-12-29/weapons.json');
  const von = t => all.entities.filter(e => e.subtype === t);
  assert.deepEqual(von('hoop').map(e => e.id).sort(), hoops.entries.map(e => e.id).sort());
  assert.deepEqual(von('stuntjump').map(e => e.id).sort(), jumps.entries.map(e => e.id).sort());
  assert.deepEqual(von('weapon').map(e => e.id).sort(), weapons.weapons.map(w => w.id).sort());
  assert.deepEqual(von('weapon-variant').map(e => e.id).sort(), weapons.weapons.flatMap(w => w.variants.map(v => v.id)).sort());
  // Körbe haben keinen Eigennamen: der Name ist abgeleitet und so gekennzeichnet.
  assert.ok(von('hoop').every(e => e.nameDerived && e.kind === 'activity-reference' && e.occurrences.filter(o => o.type === 'candidate').length === 1));
  assert.ok(von('stuntjump').every(e => !e.nameDerived && e.group.id.startsWith('story.county.')));
  // Jede Variante verweist auf eine vorhandene Grundwaffe.
  const basis = new Set(von('weapon').map(e => e.id));
  assert.ok(von('weapon-variant').every(e => basis.has(e.attributes.baseEntityId) && e.id.startsWith(e.attributes.baseEntityId + '.variant.')));
  assert.ok(von('weapon').every(e => e.attributes.baseEntityId === null));
  assert.equal(new Set(all.entities.map(e => e.id)).size, all.entities.length);
  assert.ok(all.entities.every(e => e.id.length <= 96));
});

test('Quellen gleichen Kürzels aus verschiedenen Registern bleiben getrennt', () => {
  const pp = all.sources.filter(s => /^research:(hoop|stuntjump)\.pp$/.test(s.id));
  assert.equal(pp.length, 2);
  assert.notEqual(pp[0].url, pp[1].url);
});

test('Übersetzer für Körbe, Sprünge und Waffen lehnen Positionen und unbekannte Quellen ab', () => {
  const q = {s: {name: 'S', url: 'https://example.org/'}};
  const hoop = () => ({sources: q, entries: [{id: 'story.hoop.mariana-x', county: 'mariana', area: 'A', landmark: 'L', locator: {de: 'd', en: 'e'}, match: {s: 'basis'}, position: null}]});
  const jump = () => ({sources: q, entries: [{id: 'story.stuntjump.mariana-x', name: 'X', county: 'mariana', listed_in: ['s'], position: null}]});
  const weapon = () => ({sources: q, weapons: [{id: 'story.weapon.x', name: 'X', class: 'pistol', acquisition: {kind: 'purchase', de: 'd', en: 'e'}, src: ['s'], variants: [{id: 'story.weapon.x.variant.y', name: 'Y', acquisition: {kind: 'world'}, src: ['s']}]}]});
  assert.equal(adaptHoops(hoop(), 'f').entities.length, 1);
  assert.equal(adaptStunts(jump(), 'f').entities[0].occurrences[0].locator, null);
  const w = adaptWeapons(weapon(), 'f').entities;
  assert.deepEqual([w.length, w[0].occurrences.length, w[1].occurrences.length, w[1].attributes.baseEntityId], [2, 1, 0, 'story.weapon.x']);
  for (const [adapt, basis, mods] of [
    [adaptHoops, hoop, [d => { d.entries[0].position = [1, 2]; }, d => { d.entries[0].match = {s: 'kein-eintrag'}; }, d => { d.entries[0].match = {x: 'basis'}; }, d => { d.entries[0].county = 'nirgendwo'; }, d => { d.entries[0].locator.en = ''; }]],
    [adaptStunts, jump, [d => { d.entries[0].position = {x: 1}; }, d => { d.entries[0].listed_in = []; }, d => { d.entries[0].listed_in = ['x']; }, d => { delete d.entries[0].name; }]],
    [adaptWeapons, weapon, [d => { d.weapons[0].src = []; }, d => { d.weapons[0].variants[0].src = ['x']; }, d => { delete d.weapons[0].class; }]],
  ]) for (const mod of mods) { const d = basis(); mod(d); assert.throws(() => adapt(d, 'f')); }
});

test('Wirtschaft: jede Aussage des Registers wird genau eine Aussage mit Belegen', () => {
  const eco = JSON.parse(readFileSync(url('../research/economy-catalog-2026-12-29/economy.json')));
  assert.deepEqual(all.claims.map(c => c.id), eco.claims.map(c => c.id).sort());
  assert.equal(all.stats.claims, eco.claims.length);
  const quellen = new Set(all.sources.map(s => s.id));
  assert.ok(all.claims.every(c => c.uid === 'leonida:claim:' + c.id && c.verification === 'candidate-read' && c.subjectEntityId === null && c.evidence.length > 0 && c.evidence.every(v => quellen.has(v.sourceId))));
  // Jeder Betrag des Registers ist entweder übernommen oder als „nur im Register“ gekennzeichnet.
  for (const c of eco.claims) { const k = all.claims.find(x => x.id === c.id); assert.equal(c.amount_usd != null, k.amountUsd !== null || k.amountInRegisterOnly, c.id); }
  const randy = all.claims.find(c => c.id === 'eco.randy.payout');
  assert.deepEqual(randy.amountUsd, {min: 30000, max: 35000, unit: 'per car', openEnded: false});
  // Aussagen sind keine Entitäten und verändern deren Zahl nicht.
  assert.ok(all.entities.every(e => !e.id.startsWith('eco.')));
});

test('Vertrag und Übersetzer weisen verfälschte Aussagen zurück', () => {
  for (const mod of [
    b => { b.claims[0].evidence = []; },
    b => { b.claims[0].evidence[0].sourceId = 'research:unbekannt'; },
    b => { b.claims[0].uid = 'leonida:claim:anders'; },
    b => { b.claims[0].verification = 'ingame-reported'; },
    b => { b.claims[0].subjectEntityId = 'gibt.es.nicht'; },
    b => { b.claims.find(c => c.amountUsd).amountUsd.min = 1e9; },
    b => { b.claims.find(c => c.amountUsd).amountInRegisterOnly = true; },
    b => { b.claims.push(b.claims[0]); },
    b => { b.stats.claims++; },
  ]) { const b = structuredClone(all); mod(b); assert.throws(() => validateCatalogV2(b)); }
  const basis = () => ({sources: {s: {name: 'S', url: 'https://example.org/'}}, claims: [{id: 'eco.x', topic: 't', claim: {de: 'd', en: 'e'}, amount_usd: {usd: 5, unit: 'once'}, src_read: ['s'], src_snippet: []}]});
  assert.deepEqual(adaptEconomy(basis(), 'f').claims[0].amountUsd, {min: 5, max: 5, unit: 'once', openEnded: false});
  for (const mod of [d => { d.claims[0].src_read = []; }, d => { d.claims[0].src_read = ['x']; }, d => { d.claims[0].claim.en = ''; }, d => { d.claims[0].amount_usd = {min: 9, max: 1, unit: 'u'}; }, d => { delete d.claims[0].topic; }]) {
    const d = basis(); mod(d); assert.throws(() => adaptEconomy(d, 'f'));
  }
});

test('gleiches Ergebnis bei wiederholtem Lauf', () => {
  assert.equal(buildCatalogV2(full, registry, readRegisters().adapted, {includeCandidates: true}).contentSha256, all.contentSha256);
});
