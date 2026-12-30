// Baut die Seite: public/ → dist/
// - kopiert alle Dateien unverändert
// - versieht Skripte und Styles in index.html mit einem Inhalts-Hash (?v=…),
//   damit Browser nach jedem Update sofort die neue Fassung laden
// - trägt in dist/sw.js die Dateiliste für den Start ohne Netz ein (alles außer den Kartenpaketen)
// - schreibt dist/build.json mit Commit und Zeit (zum Abgleich nach dem Deploy)
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { join } from "node:path";

const SRC = "public", OUT = "dist";
const hash = (datei) => createHash("sha256").update(readFileSync(join(SRC, datei))).digest("hex").slice(0, 10);

function commit() {
  if (process.env.CF_PAGES_COMMIT_SHA) return process.env.CF_PAGES_COMMIT_SHA;
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try { return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); }
  catch { return "unbekannt"; }
}

rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });

let html = readFileSync(join(SRC, "index.html"), "utf8");
html = html.replace(/(src|href)="([\w.-]+\.(?:js|css))(?:\?v=[^"]*)?"/g, (m, attr, datei) =>
  existsSync(join(SRC, datei)) ? `${attr}="${datei}?v=${hash(datei)}"` : m);
writeFileSync(join(OUT, "index.html"), html);

const alle = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
const pakete = alle(join(SRC, "tiles")).filter((f) => !f.endsWith("index.json"));
const build = { commit: commit(), zeit: new Date().toISOString(), branch: process.env.CF_PAGES_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || null,
  karte: { pakete: pakete.length, bytes: pakete.reduce((s, f) => s + statSync(f).size, 0) } };
writeFileSync(join(OUT, "build.json"), JSON.stringify(build, null, 2) + "\n");

// Start ohne Netz: Liste aller Dateien außer den Kartenpaketen; Skripte und Styles mit demselben ?v=… wie in index.html
if (existsSync(join(SRC, "sw.js"))) {
  const mitHash = new Map([...html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))\?v=([0-9a-f]{10})"/g)].map((m) => [m[1], m[2]]));
  const dateien = alle(SRC).map((f) => f.slice(SRC.length + 1).split("\\").join("/"))
    .filter((f) => !(f.startsWith("tiles/") && f !== "tiles/index.json") && !["sw.js", "_headers", "index.html"].includes(f)).sort();
  const liste = ["./", ...dateien.map((f) => mitHash.has(f) ? `${f}?v=${mitHash.get(f)}` : f), "build.json"];
  const fassung = createHash("sha256").update(html).update(readFileSync(join(SRC, "sw.js")));
  for (const f of dateien) fassung.update(f).update(hash(f));
  let sw = readFileSync(join(SRC, "sw.js"), "utf8");
  const setze = (marke, wert) => {
    const muster = new RegExp(`/\\*${marke}\\*/[\\s\\S]*?/\\*ENDE\\*/`);
    if (!muster.test(sw)) throw new Error(`sw.js: Marke ${marke} fehlt`);
    sw = sw.replace(muster, () => JSON.stringify(wert));
  };
  setze("LISTE", liste); setze("FASSUNG", fassung.digest("hex").slice(0, 12));
  writeFileSync(join(OUT, "sw.js"), sw);
}
console.log(`Build fertig: ${OUT}/ · Commit ${build.commit.slice(0, 7)}`);
