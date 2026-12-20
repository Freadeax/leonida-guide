// npm run inventory -- [public] : Inventur der tatsächlich gemeinsam geladenen Ortsdaten
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const site = process.argv[2] || "public";
const html = readFileSync(join(site, "index.html"), "utf8");
const sources = [...html.matchAll(/<script src="([\w.-]+\.js)(?:\?[^"]*)?"/g)].map(m => m[1]);
const dataFiles = new Set(["data.js", "gebiete.js", "funde.js", "community.js", "orte.js", "positionen.js", "data-en.js", "nachtrag.js", "lage.js", "sammelziele.js", "dezember.js"]);
const ctx = vm.createContext({});
ctx.window = ctx;
for (const name of sources.filter(name => dataFiles.has(name))) {
  vm.runInContext(readFileSync(join(site, name), "utf8"), ctx, { filename: name });
  dataFiles.delete(name);
}
if (dataFiles.size) throw new Error("Fehlende Datenskripte: " + [...dataFiles].join(", "));
const { ORTE, QUELLEN, SAMMELZIELE, SCAN_GRUPPEN, FLAMINGO_ROUTE } = ctx.LH;
const typen = {};
const fehlendeQuellen = [];
const doppelteIds = [];
const ids = new Set();
for (const ort of ORTE) {
  if (ids.has(ort.id)) doppelteIds.push(ort.id);
  ids.add(ort.id);
  const typ = ort.typ || ort.k;
  typen[typ] ??= { eintraege: 0, mitPosition: 0 };
  typen[typ].eintraege++;
  if (ort.p) typen[typ].mitPosition++;
  for (const quelle of ort.src || []) {
    if (!Object.hasOwn(QUELLEN, quelle)) fehlendeQuellen.push([ort.id, quelle]);
  }
}
const fehlendeZiele = Object.values({ ...SAMMELZIELE, ...SCAN_GRUPPEN }).flat().filter(id => !ids.has(id));
const verknuepft = FLAMINGO_ROUTE.filter(([, id]) => id && ids.has(id)).length;
console.log(JSON.stringify({ orte: ORTE.length, quellen: Object.keys(QUELLEN).length, typen,
  flamingos: { routenpositionen: FLAMINGO_ROUTE.length, verknuepft },
  scans: Object.values(SCAN_GRUPPEN).flat().length, unterwasser: SAMMELZIELE.h16.length, decks: SAMMELZIELE.h32.length,
  doppelteIds, fehlendeQuellen, fehlendeZiele }, null, 2));
if (doppelteIds.length || fehlendeQuellen.length || fehlendeZiele.length) process.exitCode = 1;
