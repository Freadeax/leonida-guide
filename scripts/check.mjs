import "./road-check.mjs";
import {checkGuide} from "./guide-check.mjs";
import { checkRoutes } from "./route-check.mjs";
import {checkMap} from "./map-check.mjs";
// npm run check – läuft vor jedem Merge.
// 1 Syntax  2 Datentests  3 Build  4 Größenbudget  5 Browser  6 Offline (nur eigene Dateien)  6b Start ohne Netz  7 Barrierefreiheit
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import vm from "node:vm";

const fehler = [], warnungen = [];
const schritt = (n) => console.log(`\n▶ ${n}`);
const ok = (t) => console.log(`  ✓ ${t}`);
const fail = (t) => { fehler.push(t); console.log(`  ✗ ${t}`); };
const warn = (t) => { warnungen.push(t); console.log(`  ! ${t}`); };

// Reihenfolge wie in index.html (nachtrag.js ergänzt Orte, lage.js setzt die geprüften Positionen)
const DATEN = ["data.js", "gebiete.js", "funde.js", "community.js", "orte.js", "positionen.js", "data-en.js", "nachtrag.js", "lage.js", "sammelziele.js", "dezember.js","atlas-data.js","field-notes.js","compass-data.js","ortsbezug.js","access.js"];
const alleDateien = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f); return statSync(p).isDirectory() ? alleDateien(p) : [p];
});

/* 1 ─ Syntax (das Projekt hat kein TypeScript; geprüft wird jede JS-Datei) */
schritt("Syntax");
for (const f of readdirSync("public").filter((f) => f.endsWith(".js"))) {
  try { execFileSync(process.execPath, ["--check", join("public", f)], { stdio: "pipe" }); }
  catch (e) { fail(`${f}: ${e.stderr.toString().split("\n").slice(0, 4).join(" ")}`); }
}
for (const f of alleDateien("public/tiles")) { try { JSON.parse(readFileSync(f, "utf8")); } catch { fail(`${f}: kein gültiges JSON`); } }
if (!fehler.length) ok("alle JS- und JSON-Dateien gültig");

/* 2 ─ Datentests */
schritt("Datentests");
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const f of DATEN) {
  const p = join("public", f);
  if (!existsSync(p)) { fail(`${f} fehlt`); continue; }
  try { vm.runInContext(readFileSync(p, "utf8"), ctx, { filename: f }); } catch (e) { fail(`${f} lädt nicht: ${e.message}`); }
}
const LH = ctx.LH;
if (!LH || !Array.isArray(LH.ORTE)) fail("LH.ORTE fehlt");
else {
  const ids = new Map();
  for (const o of LH.ORTE) {
    if (!o.id) fail(`Ort ohne id: ${o.n}`);
    else if (ids.has(o.id)) fail(`doppelte id: ${o.id}`);
    ids.set(o.id, o);
    if (!o.n) fail(`Ort ${o.id} ohne Namen`);
    if (o.p && (!Array.isArray(o.p) || o.p.length !== 2 || o.p.some((z) => !Number.isFinite(z)))) fail(`Ort ${o.id}: ungültige Koordinaten`);
    if (o.k && LH.KATEGORIEN && !LH.KATEGORIEN.some((k) => k.id === o.k)) fail(`Ort ${o.id}: unbekannte Kategorie ${o.k}`);
    for (const q of o.src || []) if (LH.QUELLEN && !LH.QUELLEN[q]) fail(`Ort ${o.id}: unbekannte Quelle ${q}`);
  }
  for (const [ziel, ortIds] of Object.entries(LH.SAMMELZIELE)) {
    const anzahl = LH.HUNDERT.find(r => r[0] === ziel)?.[4];
    if (ortIds.length !== anzahl || new Set(ortIds).size !== anzahl) fail(ziel + ": unvollständige Fundortliste");
    for (const id of ortIds) if (!ids.has(id)) fail(ziel + ": unbekannter Fundort " + id);
  }
  if (LH.FLAMINGO_ROUTE.length !== 125) fail("Flamingo-Route: 125 Fundorte erwartet");
  const scanZiele = Object.values(LH.SCAN_GRUPPEN).flat();
  if (new Set(scanZiele).size !== 108 || scanZiele.some(id => !ids.has(id))) fail("WAiNK: ungültige Zuordnungen");
  const zugeordnet = new Set();
  for (const [region, id] of LH.FLAMINGO_ROUTE) {
    if (!region || (id && (!ids.has(id) || zugeordnet.has(id)))) fail("Flamingo-Route: ungültiger Eintrag " + region);
    if (id) zugeordnet.add(id);
  }
  if(zugeordnet.size!==125||LH.FLAMINGO_ROUTE.some(([,id],i)=>ids.get(id)?.field?.nr!==i+1||!ids.get(id)?.p))fail("Flamingo-Suchgebiete fehlen");
  if([...scanZiele,...Object.values(LH.SAMMELZIELE).flat()].some(id=>!ids.get(id)?.p))fail("Sammelposition fehlt");
  if(new Set(LH.REQUEST_CARS.map(c=>c[0])).size!==19)fail("Fahrzeugliste prüfen");
  const verweise = [];
  (function lauf(x, pfad) {
    if (Array.isArray(x)) x.forEach((v, i) => lauf(v, `${pfad}[${i}]`));
    else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) {
      if (k === "at" && typeof v === "string") verweise.push([pfad, v]); else lauf(v, `${pfad}.${k}`);
    }
  })(LH, "LH");
  const kaputt = verweise.filter(([, v]) => !ids.has(v));
  kaputt.forEach(([p, v]) => fail(`${p}: Verweis auf unbekannten Ort „${v}“`));
  if (!kaputt.length) ok(`${ids.size} Orte, ${verweise.length} Verweise, keine doppelten IDs`);
}
const idx = JSON.parse(readFileSync("public/tiles/index.json", "utf8"));
const fehlend = idx.packs.filter((p) => !existsSync(`public/tiles/${p}.json`));
fehlend.forEach((p) => fail(`Kachelpaket fehlt: ${p}`));
if (!fehlend.length) ok(`${idx.packs.length} Kachelpakete vollständig`);
// Positionen müssen in allen nativen Zoomstufen ein lokales Bild erreichen.
const keys = new Map();
let checked = 0;
for (const o of LH.ORTE.filter(o => o.p)) {
  const [x,y] = o.p;
  for(let z=0;z<=6;z++) {
    const u=Math.floor((512+x/32)*2**z/256), v=Math.floor((512-y/32)*2**z/256);
    const pack=z<=3 ? "base" : "z"+z+"_"+(u>>4)+"_"+(v>>4);
    if(!keys.has(pack)){
      const path="public/tiles/"+pack+".json";
      const tiles=existsSync(path)?JSON.parse(readFileSync(path,"utf8")):{};
      keys.set(pack,new Set(Object.keys(tiles).filter(k=>{
        const value=tiles[k];
        return value && (value[0]!=="@" || tiles[value.slice(1)]);
      })));
    }
    if(!keys.get(pack).has([z,u,v].join())) fail(o.id+" Kachel fehlt bei Zoom "+z);
    else checked++;
  }
}
ok(checked+" Zuordnungen zu lokalen Kacheln");
const html = readFileSync("public/index.html", "utf8");
if (!/CC BY 4\.0/.test(html + readFileSync("public/tiles/index.json", "utf8"))) fail("Lizenzhinweis gtadb (CC BY 4.0) fehlt");

/* 2b ─ Bilinguale Inventur, Roadmap und Recherche-Register */
schritt("Wartung, Orchestrator und Recherche");
for (const [file,args] of [["tools/site_inventory.mjs",[]],["tools/orchestrator.mjs",["check"]],["tools/coverage.mjs",[]],["tools/developer_export.mjs",["--check"]],["tools/developer_catalog.mjs",["--check"]]]) {
  try { execFileSync(process.execPath,[file,...args],{stdio:"pipe"}); ok(file); }
  catch(e) { fail(file+": "+String(e.stderr||e.message).slice(0,600)); }
}
try {
  const scriptTags=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for(const [,attrs,code] of scriptTags) if(!/\bsrc=/.test(attrs)) new vm.Script(code,{filename:"index.html"});
  ok("Inline-JavaScript gültig");
} catch(e){fail("index.html: "+e.message);}

/* 3 ─ Build */
schritt("Build");
try { execFileSync(process.execPath, ["scripts/build.mjs"], { stdio: "inherit" }); ok("dist/ erzeugt"); }
catch { fail("Build fehlgeschlagen"); }

/* 4 ─ Größenbudget (Cloudflare Pages Free: 20.000 Dateien, 25 MiB je Datei) */
schritt("Größenbudget");
const BUDGET = { dateiMax: 25 * 1024 * 1024, dateiWarn: 5 * 1024 * 1024, anzahl: 20000, gesamt: 150 * 1024 * 1024, code: 5 * 1024 * 1024 };
const dist = existsSync("dist") ? alleDateien("dist") : [];
let gesamt = 0, code = 0;
for (const f of dist) {
  const g = statSync(f).size; gesamt += g;
  if ([".js", ".html", ".css"].includes(extname(f)) && !/leaflet/.test(f)) code += g;
  if (g > BUDGET.dateiMax) fail(`${f}: ${(g / 1048576).toFixed(1)} MiB > 25 MiB`);
  else if (g > BUDGET.dateiWarn) warn(`${f}: ${(g / 1048576).toFixed(1)} MiB (groß)`);
}
if (dist.length > BUDGET.anzahl) fail(`${dist.length} Dateien > ${BUDGET.anzahl}`);
if (gesamt > BUDGET.gesamt) fail(`gesamt ${(gesamt / 1048576).toFixed(0)} MiB > 150 MiB`);
if (code > BUDGET.code) fail(`Programm + Daten ${(code / 1048576).toFixed(2)} MiB > 5 MiB`);
ok(`${dist.length} Dateien · ${(gesamt / 1048576).toFixed(1)} MiB gesamt · Programm + Daten ${(code / 1024).toFixed(0)} KiB`);

/* 5–7 ─ Browser, Offline, Barrierefreiheit */
let pw = null;
try { pw = await import("playwright"); } catch {
  try { const { createRequire } = await import("node:module"); pw = createRequire(import.meta.url)(join(execFileSync("npm", ["root", "-g"]).toString().trim(), "playwright")); } catch {}
}
if (!pw) fail("Playwright nicht installiert – Browser-, Offline- und Barrierefreiheitsprüfung übersprungen (npm i -D playwright && npx playwright install chromium)");
else {
  const TYP = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
  const server = createServer((req, res) => {
    const pfad = join("dist", decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
    if (!pfad.startsWith("dist") || !existsSync(pfad)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYP[extname(pfad)] || "application/octet-stream" }); res.end(readFileSync(pfad));
  }).listen(0);
  const URL = `http://127.0.0.1:${server.address().port}/`;
  const nav = html.match(/const VIEWS = (\[[\s\S]*?\n\]);/);
  if (!nav) throw new Error("Navigation fehlt");
  const views = [...nav[1].matchAll(/\["(\w+)", "[^"]+", "[^"]*"\]/g)].map((m) => m[1]);
  const engine = process.argv.includes("--webkit") ? "webkit" : "chromium";
  let browser;
  try { browser = await pw[engine].launch(engine === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}); }
  catch (e) {
    fail(engine + " konnte nicht starten: " + e.message.split("\n")[0]);
    server.close();
    console.log(`\n✗ ${fehler.length} Fehler, ${warnungen.length} Warnungen · Browser/Offline/Barrierefreiheit nicht geprüft`);
    process.exit(1);
  }
  const geraete = [["PC", { viewport: { width: 1400, height: 900 } }], ["iPad", pw.devices["iPad Pro 11"]], ["iPhone", pw.devices["iPhone 14"]]];

  schritt("Browser · " + engine);
  for (const [name, opt] of geraete) for (const lang of ["de", "en"]) {
    const c = await browser.newContext(opt); const p = await c.newPage(); const err = [];
    p.on("pageerror", (e) => err.push(e.message));
    await p.addInitScript((l) => localStorage.setItem("leonida-lang", l), lang);
    try { await checkGuide(p,URL); } catch(e) { fail(name+"/"+lang+" Guide "+e.stack.slice(0,600)); await p.evaluate(()=>localStorage.removeItem("leonida-helper-v3")); }
    { // Routenprüfung ohne Service Worker (wie privater Modus): nur so ist „erster Aufruf ohne Netz“ eindeutig. Mit Service Worker: Schritt „Start ohne Netz“.
      const cr = await browser.newContext({ ...opt, serviceWorkers: "block" }); const pr = await cr.newPage();
      pr.on("pageerror", (e) => err.push(e.message));
      await pr.addInitScript((l) => localStorage.setItem("leonida-lang", l), lang);
      try { await checkRoutes(pr,URL); } catch(e) { fail(name+"/"+lang+" Routen "+e.stack.slice(0,600)); }
      await cr.close();
    }
    await p.goto(URL + "?check=map#karte"); await p.waitForTimeout(2500);
    // v11: Pins (.kx-pin) und Zahl-Cluster (.marker-cluster) aus karte2.js; dazu alle Einträge mit Kartenposition
    const sichtbar = await p.$$eval(".kx-pin, .marker-cluster", (x) => x.length);
    const pins = await p.evaluate(() => (window.LH && LH.ORTE || []).filter((o) => o.p).length);
    try { await checkMap(p,URL); } catch(e) { fail(name+"/"+lang+" Karte "+e.stack.slice(0,550)); }
    for (const v of views) { await p.evaluate((v) => { location.hash = v; }, v); await p.waitForTimeout(150); }
    await p.evaluate(() => { location.hash = "tipps"; });
    await p.waitForSelector("#tip-filter", {state:"attached",timeout:5000});
    await p.fill("#tip-filter","Power Play");
    const result = await p.evaluate(() => {
      const shown = [...document.querySelectorAll("[data-report]")].filter(r => !r.hidden);
      const old = JSON.stringify(S);
      for (const done of [null, []]) importieren(JSON.stringify({done, mv:2}));
      const intact = old === JSON.stringify(S);
      const valid = {name:"Test",done:{"m:m4-6":1},eigen:[{id:"e123",n:"Test",x:1,y:2}]};
      importieren(JSON.stringify({profil:valid}));
      return {filter:shown.length===1 && shown[0].textContent.includes("Power Play"), intact,
        migrated:!!P().done["m:m4-7"] && P().eigen.length===1,
        sources: [...LH.GLITCHES,...LH.BUGS,...LH.TIPPS,...LH.PATCHES].every(o => (o.src||[]).every(k=>LH.QUELLEN[k])),
        status:LH.GLITCHES.length === 23 && LH.GLITCHES.filter(g=>g.status==="behoben").length>=4,
        profile:LH.TIPPS[0][0] === (LANG==="en" ? "Criminal profile" : "Verbrecherprofil"),
        saves:LH.BUGS.some(b=>b.src?.includes("rs930") && /autosave|auto.save/i.test(b[0])),
        old: !LH.TIPPS.some(t=>t.src?.includes("n92f6a4"))};
    });
    for (const [test,value] of Object.entries(result)) if (!value) fail(name+"/"+lang+": "+test);
    if (err.length) fail(`${name}/${lang}: JS-Fehler: ${err.slice(0, 3).join(" | ")}`);
    else if (pins < 50) fail(`${name}/${lang}: nur ${pins} Punkte auf der Karte`);
    else if (!sichtbar) fail(`${name}/${lang}: keine Pins/Cluster sichtbar`);
    else ok(`${name}/${lang}: ${pins} Punkte (${sichtbar} Marker sichtbar), ${views.length} Ansichten ohne Fehler`);
    await c.close();
  }

  schritt("Offline (nur eigene Dateien)");
  {
    const c = await browser.newContext(geraete[1][1]); const p = await c.newPage(); const fremd = [], err = []; let kacheln = 0;
    await c.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith(URL) || u.startsWith("data:")) return r.continue(); fremd.push(u); return r.abort(); });
    p.on("pageerror", (e) => err.push(e.message));
    p.on("response", (r) => { if (/\/tiles\/.+\.json/.test(r.url()) && r.ok()) kacheln++; });
    await p.goto(URL + "#karte"); await p.waitForTimeout(3000);
    if (err.length) fail(`Offline: JS-Fehler: ${err[0]}`);
    else if (!kacheln) fail("Offline: keine Kachelpakete geladen");
    else ok(`Karte lädt ohne fremde Server (${kacheln} Kachelpakete)`);
    if (fremd.length) warn(`fremde Anfragen blockiert: ${[...new Set(fremd.map((u) => new URL(u).host))].join(", ")}`);
    await c.close();
  }

  /* Start ohne Netz: Seite einmal laden, Server abschalten, neu laden. Dazu eine neue Fassung einspielen.
     Geprüft unter einem Unterpfad (wie GitHub Pages) und an der Wurzel (wie Vercel). */
  schritt("Start ohne Netz · " + engine);
  for (const [wo, basis] of [["Unterpfad", "/leonida-guide/"], ["Wurzel", "/"]]) {
    const lage = { aus: false, neu: false };
    const srv = createServer((req, res) => {
      if (lage.aus) return req.socket.destroy();
      const roh = decodeURIComponent(req.url.split("?")[0]);
      if (!roh.startsWith(basis)) { res.writeHead(404); return res.end(); }
      const pfad = join("dist", roh.slice(basis.length - 1).replace(/\/$/, "/index.html"));
      if (!pfad.startsWith("dist") || !existsSync(pfad)) { res.writeHead(404); return res.end(); }
      let inhalt = readFileSync(pfad);
      if (lage.neu && pfad === join("dist", "sw.js")) inhalt = inhalt.toString().replace(/const FASSUNG = "[^"]*"/, 'const FASSUNG = "pruefung2"');
      if (lage.neu && pfad === join("dist", "index.html")) inhalt = inhalt.toString().replace("<head>", '<head><meta name="lh-pruefung" content="2">');
      res.writeHead(200, { "content-type": TYP[extname(pfad)] || "application/octet-stream", "cache-control": "no-cache" }); res.end(inhalt);
    }).listen(0);
    const U = `http://127.0.0.1:${srv.address().port}${basis}`;
    const c = await browser.newContext(geraete[2][1]); const p = await c.newPage(); const err = [];
    p.on("pageerror", (e) => err.push(e.message));
    const fassungen = () => p.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("leonida-shell-")));
    const gesteuert = () => p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
    try {
      await p.goto(U + "#karte");
      if (!(await p.evaluate(() => LeonidaOffline.kann))) throw new Error("Browser ohne Service Worker");
      await p.evaluate(() => LeonidaOffline.bereit()); await gesteuert();
      await p.reload(); await p.waitForSelector("#v-karte.on"); await p.waitForTimeout(2500); // Kartenpakete der Startansicht merken
      const liste = JSON.parse(readFileSync("dist/sw.js", "utf8").match(/const DATEIEN = (\[.*?\]);/)[1]);
      const fehlt = await p.evaluate(async (liste) => {
        const c = await caches.open((await caches.keys()).find((k) => k.startsWith("leonida-shell-")));
        const out = []; for (const f of liste) if (!(await c.match(new URL(f, document.baseURI).href))) out.push(f); return out;
      }, liste);
      if (fehlt.length) throw new Error("nicht gespeichert: " + fehlt.slice(0, 4).join(", "));

      lage.aus = true;
      await p.reload(); await p.waitForSelector("#v-karte.on", { timeout: 15000 }); await p.waitForTimeout(2000);
      const ohne = await p.evaluate(async (strassen) => ({
        orte: (window.LH && LH.ORTE || []).length, pakete: KACHEL.cache.size, pins: document.querySelectorAll(".kx-pin, .marker-cluster").length,
        strassen: await fetch(strassen).then((r) => r.ok && r.json()).then((j) => !!j).catch(() => false),
        worker: await fetch("road-worker.js?v=x").then((r) => r.ok).catch(() => false),
      }), readdirSync("dist").find((f) => /^roads-.*\.json$/.test(f)));
      await p.evaluate(() => { P().tour = ["jason-haus", "kl-chips"]; gehe("tour"); RENDER.tour(); });
      await p.waitForSelector("#road-report strong", { timeout: 15000 }); // Route rechnet nach Neustart ohne Netz
      for (const v of views) { await p.evaluate((v) => { location.hash = v; }, v); await p.waitForTimeout(100); }
      await p.waitForSelector("#off-programm[data-bereit=true]", { state: "attached", timeout: 5000 });
      if (ohne.orte < 50 || !ohne.pins) throw new Error("ohne Netz keine Orte/Pins");
      if (!ohne.pakete) throw new Error("ohne Netz kein Kartenpaket aus dem Speicher");
      if (!ohne.strassen || !ohne.worker) throw new Error("ohne Netz fehlen Straßennetz oder Routenrechner");

      // neue Fassung: mit Netz sofort sichtbar, danach auch ohne Netz, alter Speicher entfernt
      lage.aus = false; lage.neu = true;
      await p.goto(U + "?neu=1#start");
      if (!(await p.$('meta[name="lh-pruefung"]'))) throw new Error("neue Fassung kommt mit Netz nicht sofort an");
      await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
      for (let i = 0; ; i++) {
        const k = await fassungen();
        if (k.length === 1 && k[0] === "leonida-shell-pruefung2") break;
        if (i > 120) throw new Error("neue Fassung wurde nicht übernommen");
        await p.waitForTimeout(250);
      }
      lage.aus = true;
      await p.reload(); await p.waitForSelector("#v-start.on", { timeout: 15000 });
      if (!(await p.$('meta[name="lh-pruefung"]'))) throw new Error("ohne Netz erscheint nach Aktualisierung die alte Fassung");
      const karte = await p.evaluate(async () => (await (await caches.open("leonida-tiles-v1")).keys()).length);
      if (!karte) throw new Error("gespeicherte Kartenpakete sind nach der Aktualisierung weg");

      // ganze Karte auf Wunsch speichern und wieder löschen
      lage.aus = false;
      await p.evaluate(() => LeonidaOffline.allesSpeichern());
      const voll = await p.evaluate(() => LeonidaOffline.stand());
      if (!voll.alle || voll.da !== voll.alle) throw new Error(`ganze Karte: nur ${voll.da} von ${voll.alle} Paketen gespeichert`);
      await p.evaluate(() => LeonidaOffline.karteLoeschen());
      if ((await p.evaluate(() => LeonidaOffline.stand())).da) throw new Error("gespeicherte Karte ließ sich nicht löschen");
      if (err.length) throw new Error("JS-Fehler: " + err[0]);
      ok(`${wo}: Neustart ohne Netz mit ${ohne.orte} Orten, ${ohne.pakete} Kartenpaketen, Route berechnet; neue Fassung übernommen; ganze Karte (${voll.alle} Pakete) gespeichert und gelöscht`);
    } catch (e) { fail(`Start ohne Netz (${wo}): ${e.message.split("\n")[0]} ${(await fassungen().catch(() => [])).join(",")}`); }
    await c.close(); srv.closeAllConnections?.(); srv.close();
  }

  schritt("Barrierefreiheit");
  {
    const c = await browser.newContext(geraete[0][1]); const p = await c.newPage();
    await p.goto(URL + "#karte"); await p.waitForTimeout(1500);
    const probleme = [];
    for (const v of ["karte", ...views]) {
      await p.evaluate((v) => { location.hash = v; }, v); await p.waitForTimeout(150);
      probleme.push(...(await p.evaluate((v) => {
        const sichtbar = (el) => el.offsetParent !== null || el.getClientRects().length > 0;
        const name = (el) => (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || el.getAttribute("alt") || "").trim();
        const out = [];
        if (!document.documentElement.lang) out.push("html ohne lang");
        if (!document.querySelector('meta[name="viewport"]')) out.push("kein viewport-meta");
        document.querySelectorAll("button, a[href], [role=button]").forEach((el) => { if (sichtbar(el) && !name(el)) out.push(`${v}: Bedienelement ohne Namen (${el.outerHTML.slice(0, 60)})`); });
        document.querySelectorAll("input:not([type=hidden]):not([hidden]), select, textarea").forEach((el) => {
          if (!sichtbar(el)) return;
          const lbl = el.id && document.querySelector(`label[for="${el.id}"]`);
          if (!lbl && !el.closest("label") && !el.getAttribute("aria-label") && !el.getAttribute("placeholder") && !el.getAttribute("title")) out.push(`${v}: Feld ohne Beschriftung (${el.outerHTML.slice(0, 60)})`);
        });
        document.querySelectorAll("img:not([alt])").forEach((el) => out.push(`${v}: Bild ohne alt`));
        return out;
      }, v)));
    }
    const eindeutig = [...new Set(probleme)];
    if (eindeutig.length) eindeutig.slice(0, 15).forEach(fail); else ok("Sprache, Viewport, Namen für Bedienelemente, Feldbeschriftungen, Bild-Alternativtexte");
    await c.close();
  }
  await browser.close(); server.close();
}

console.log(`\n${fehler.length ? "✗" : "✓"} ${fehler.length} Fehler, ${warnungen.length} Warnungen`);
process.exit(fehler.length || warnungen.length ? 1 : 0);
