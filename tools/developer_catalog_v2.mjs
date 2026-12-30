// Katalog v2 bauen (nur lesend). Aufruf:
//   node tools/developer_catalog_v2.mjs --check                      Prüfen, Kennzahlen ausgeben
//   node tools/developer_catalog_v2.mjs --all [--include-candidates] JSON auf stdout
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

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = new Set(process.argv.slice(2));
    const known = ['--check', '--all', '--include-candidates'];
    if (!args.size || [...args].some(a => !known.includes(a)) || args.has('--check') === args.has('--all')) throw Error('Usage: catalog:v2 --check | --all [--include-candidates]');
    const check = args.has('--check');
    const {bundle, skipped} = build({includeCandidates: check || args.has('--include-candidates')});
    if (check) console.log('Developer Catalog v2 OK: ' + JSON.stringify({...bundle.stats, registers: bundle.registers.length, registersWithoutAdapter: skipped.length}));
    else console.log(JSON.stringify(bundle, null, 2));
  } catch (e) { console.error('Developer Catalog v2: ' + e.message); process.exitCode = 1; }
}
