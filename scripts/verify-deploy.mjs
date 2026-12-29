// Vergleicht nach dem Deploy die Build-ID der Live-Seiten mit origin/main.
// Aufruf: npm run verify-deploy                    (GitHub Pages und Vercel)
//         npm run verify-deploy -- https://adresse (nur diese Adresse; auch per DEPLOY_URL)
import { execSync } from "node:child_process";
const ZIELE = ["https://freadeax.github.io/leonida-guide", "https://leonida-guide-eight.vercel.app"];
const eine = process.argv[2] || process.env.DEPLOY_URL;
const ziele = (eine ? [eine] : ZIELE).map((u) => u.replace(/\/$/, ""));
const lokal = execSync("git rev-parse origin/main 2>/dev/null || git rev-parse HEAD").toString().trim();
let fehler = 0;
for (const url of ziele) {
  try {
    const r = await fetch(`${url}/build.json`, { cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const live = await r.json();
    const gleich = live.commit === lokal;
    if (!gleich) fehler++;
    console.log(`${gleich ? "✓" : "✗"} live ${String(live.commit).slice(0, 7)} (${live.zeit}) · erwartet ${lokal.slice(0, 7)} · ${url}`);
  } catch (e) { fehler++; console.error(`✗ ${url}/build.json: ${e.message}`); }
}
process.exit(fehler ? 1 : 0);
