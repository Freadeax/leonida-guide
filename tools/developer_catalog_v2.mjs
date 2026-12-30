// Katalog v2 bauen (nur lesend). Aufruf:
//   node tools/developer_catalog_v2.mjs --check                      Prüfen, Kennzahlen ausgeben
//   node tools/developer_catalog_v2.mjs --all [--include-candidates] JSON auf stdout
//   node tools/developer_catalog_v2.mjs --select --subtype card --format csv-entities   Auswahl als JSON oder CSV
// --check schließt die Kandidaten aus den Registern immer ein. Schreibt nichts ins Projekt.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {snapshot} from './site_inventory.mjs';
import {buildExport} from './developer_export.mjs';
import {findFiles} from './register_summary.mjs';
import {buildCatalogV2} from '../devkit/catalog-v2-contract.mjs';
import {adapterFor} from '../devkit/register-adapters.mjs';
import {selectCatalog, entitiesCsv, claimsCsv} from '../devkit/catalog-v2-select.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** Liest alle Register, für die es einen Übersetzer gibt; die übrigen werden nur gezählt. */
export function readRegisters(research = path.join(root, 'research')) {
  const adapted = [], skipped = [];
  // Die Wirtschaftsdaten liegen außerhalb der Register-Ordner, die register_summary zählt.
  const economy = fs.readdirSync(research, {withFileTypes: true}).filter(d => d.isDirectory() && /^economy-catalog-/.test(d.name)).map(d => path.join(research, d.name, 'economy.json')).filter(p => fs.existsSync(p));
  for (const abs of [...findFiles(research), ...economy].sort()) {
    const file = path.relative(path.dirname(research), abs).split(path.sep).join('/');
    const adapter = adapterFor(file);
    if (!adapter) { skipped.push(file); continue; }
    adapted.push(adapter.adapt(JSON.parse(fs.readFileSync(abs, 'utf8')), file));
  }
  return {adapted, skipped};
}

export function build({includeCandidates = false, site = path.join(root, 'public'), research} = {}) {
  let revision = {commit: null, workingTreeDirty: null};
  try {
    const git = (...a) => execFileSync('git', ['-C', site, ...a], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
    revision = {commit: git('rev-parse', 'HEAD'), workingTreeDirty: !!git('status', '--porcelain')};
  } catch {}
  const full = buildExport(snapshot(site), {all: true}, revision);
  const registry = JSON.parse(fs.readFileSync(path.join(root, 'devkit/entity-registry.json'), 'utf8'));
  const {adapted, skipped} = readRegisters(research);
  return {bundle: buildCatalogV2(full, registry, adapted, {includeCandidates}), skipped};
}

const USAGE = `Usage:
  catalog:v2 --check
  catalog:v2 --all [--include-candidates]
  catalog:v2 --select [--kind K] [--subtype S] [--group ID] [--verification V] [--id ID] [--topic T] [--in-guide | --not-in-guide] [--format json|csv-entities|csv-claims]
Auswahl schließt Kandidaten immer ein; Filter dürfen mehrfach stehen.`;

export function parseArgs(argv) {
  const o = {mode: null, includeCandidates: false, format: 'json', filter: {}};
  const multi = {'--kind': 'kind', '--subtype': 'subtype', '--group': 'group', '--verification': 'verification', '--id': 'id', '--topic': 'topic'};
  const args = [...argv];
  while (args.length) {
    const a = args.shift();
    if (['--check', '--all', '--select'].includes(a)) { if (o.mode) throw Error(USAGE); o.mode = a.slice(2); }
    else if (a === '--include-candidates') o.includeCandidates = true;
    else if (a === '--in-guide' || a === '--not-in-guide') { if (o.filter.inGuide != null) throw Error(USAGE); o.filter.inGuide = a === '--in-guide'; }
    else if (a === '--format' || multi[a]) {
      const v = args.shift();
      if (!v || v.startsWith('--')) throw Error('Wert fehlt: ' + a);
      if (a === '--format') { if (!['json', 'csv-entities', 'csv-claims'].includes(v)) throw Error('Unbekanntes Format: ' + v); o.format = v; }
      else (o.filter[multi[a]] ??= []).push(v);
    } else throw Error(USAGE);
  }
  if (!o.mode || (o.mode !== 'select' && (Object.keys(o.filter).length || o.format !== 'json')) || (o.mode !== 'all' && o.includeCandidates)) throw Error(USAGE);
  return o;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const o = parseArgs(process.argv.slice(2));
    const {bundle, skipped} = build({includeCandidates: o.mode !== 'all' || o.includeCandidates});
    if (o.mode === 'check') console.log('Developer Catalog v2 OK: ' + JSON.stringify({...bundle.stats, registers: bundle.registers.length, registersWithoutAdapter: skipped.length}));
    else if (o.mode === 'all') console.log(JSON.stringify(bundle, null, 2));
    else {
      const sel = selectCatalog(bundle, o.filter);
      process.stdout.write(o.format === 'csv-entities' ? entitiesCsv(sel.entities) : o.format === 'csv-claims' ? claimsCsv(sel.claims) : JSON.stringify(sel, null, 2) + '\n');
    }
  } catch (e) { console.error('Developer Catalog v2: ' + e.message); process.exitCode = 1; }
}
