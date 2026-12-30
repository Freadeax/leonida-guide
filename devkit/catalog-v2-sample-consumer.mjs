// Beispiel für ein unabhängiges Modul: liest einen Katalog v2 und zählt nach Unterart und Prüfstand.
import {readFileSync} from 'node:fs';
import {validateCatalogV2} from './catalog-v2-contract.mjs';
import {validateSelection, SELECTION_V2} from './catalog-v2-select.mjs';
try {
  if (process.argv.length !== 3) throw Error('Usage: node devkit/catalog-v2-sample-consumer.mjs catalog.json');
  const catalog = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  // Nimmt den vollen Katalog oder eine Auswahl (--select); beide tragen entities und claims in derselben Form.
  const selection = catalog.schema === SELECTION_V2;
  if (selection) validateSelection(catalog); else validateCatalogV2(catalog);
  const groups = {};
  for (const e of catalog.entities) {
    const g = groups[e.subtype ?? e.kind] ??= {entities: 0, candidates: 0, inGuide: 0, candidateOccurrences: 0};
    g.entities++;
    if (e.verification === 'candidate-read') g.candidates++;
    if (e.occurrences.some(o => o.type === 'guide')) g.inGuide++;
    g.candidateOccurrences += e.occurrences.filter(o => o.type === 'candidate').length;
  }
  const claimsByTopic = {};
  for (const c of catalog.claims) claimsByTopic[c.topic] = (claimsByTopic[c.topic] ?? 0) + 1;
  console.log(JSON.stringify({schema: catalog.schema, stats: selection ? catalog.counts : catalog.stats, groups, claimsByTopic}, null, 2));
} catch (e) { console.error(e.message); process.exitCode = 1; }
