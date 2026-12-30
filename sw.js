/* Leonida – Start ohne Netz (Service Worker).
   Der Build (scripts/build.mjs) trägt Dateiliste und Fassung ein; ohne Build bleibt die Liste leer
   und es werden nur angesehene Kartenpakete gemerkt.
   - Mit Netz kommt die Seite immer frisch vom Server. Dateien mit Inhalts-Hash (?v=…) dürfen aus dem
     Speicher kommen, weil sich ihr Inhalt unter derselben Adresse nie ändert.
   - Ohne Netz kommt die zuletzt vollständig gespeicherte Fassung aus dem Speicher.
   - Kartenpakete (tiles/…) ändern sich nie unter gleichem Pfad: einmal geladen, bleiben sie gespeichert.
   Alle Adressen sind relativ zum Ablageort dieser Datei (GitHub Pages im Unterpfad, Vercel an der Wurzel). */
const DATEIEN = ["./","MarkerCluster.css?v=614dea0a98","access.js?v=512b9886f7","atlas-data.js?v=49ac428006","atlas.js?v=ba5eccfe5b","business.js?v=464675e6d4","collections.js?v=ded1580950","community.js?v=75717b4495","compass-data.js?v=eff45dbad3","compass.js?v=a94d3c026c","data-en.js?v=e83729eb43","data.js?v=4a69087966","dezember.js?v=6d21c4fcf5","domain-core.js?v=b7493745fc","field-notes.js?v=25a247d6e3","fortschritt.js?v=12b1881136","funde.js?v=46e588e469","gebiete.js?v=7d24089a6b","guide.css?v=c2850efdf5","guide.js?v=43f0d2a607","i18n-en.js?v=516ac0eff7","i18n.js?v=f270792cc6","karte.css?v=b4e80b4bf0","karte2.js?v=42adfe760c","kartenwerkzeuge.js?v=879bd744bc","koordinaten.js?v=4df710e674","lage.js?v=86548e12de","leaflet.css?v=a783710282","leaflet.js?v=db49d009c8","leaflet.markercluster.js?v=1e4e1d2297","legende.js?v=1786218148","nachtrag.js?v=92e5731908","navigation.js?v=cc0735125d","offline.js?v=34bff1771a","orte.js?v=7ce8a234ca","ortsbezug.js?v=bc99ca7b6b","positionen.js?v=65c8875ce4","reports.js?v=b99fe6b380","road-worker.js","roads-20261217.json","sammelziele.js?v=60629cd3cd","schnell.js?v=e5ea47464a","symbole.js?v=e8a4d9d0bd","tiles/index.json","vice.css?v=a89fa59cef","build.json"];
const FASSUNG = "e1cac0b2fef3";
const PROGRAMM = "leonida-shell-" + FASSUNG;
const KARTE = "leonida-tiles-v1";
const ORT = self.registration.scope;
const WARTEN = 4000;

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const neu = await caches.open(PROGRAMM);
  const alt = (await caches.keys()).filter((k) => k.startsWith("leonida-shell-") && k !== PROGRAMM);
  for (const datei of DATEIEN) {
    const url = new URL(datei, ORT).href;
    if (await neu.match(url)) continue;
    let antwort = null;
    // unveränderte Dateien aus der vorigen Fassung übernehmen statt neu zu laden
    if (url.includes("?v=")) for (const k of alt) { antwort = await (await caches.open(k)).match(url); if (antwort) break; }
    if (!antwort) {
      antwort = await fetch(url, { cache: "no-cache" });
      if (!antwort.ok) throw new Error(datei + ": HTTP " + antwort.status);
    }
    await neu.put(url, antwort);
  }
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("leonida-shell-") && k !== PROGRAMM) await caches.delete(k);
  await self.clients.claim();
})()));

async function gespeichert(url) {
  const c = await caches.open(PROGRAMM);
  return (await c.match(url)) || (await c.match(url, { ignoreSearch: true }));
}

// Netz zuerst; der Speicher springt ein bei Fehler, Serverfehler oder wenn das Netz zu lange braucht
async function netzZuerst(anfrage, schluessel) {
  const netz = fetch(anfrage);
  netz.catch(() => {});
  const alt = await gespeichert(schluessel);
  if (!alt) return netz;
  try {
    const antwort = await Promise.race([netz, new Promise((_, nein) => setTimeout(nein, WARTEN))]);
    return antwort.ok ? antwort : alt;
  } catch { return alt; }
}

async function kartenpaket(anfrage, ereignis) {
  const c = await caches.open(KARTE);
  const da = await c.match(anfrage.url);
  if (da) return da;
  const antwort = await fetch(anfrage);
  if (antwort.ok && antwort.status === 200) {
    const kopie = antwort.clone();
    // an das Ereignis binden, damit der Browser den Service Worker nicht vor dem Schreiben beendet;
    // voller Speicher darf die Karte nicht stören
    ereignis.waitUntil(c.put(anfrage.url, kopie).catch(() => {}));
  }
  return antwort;
}

self.addEventListener("fetch", (e) => {
  const anfrage = e.request;
  if (anfrage.method !== "GET" || !anfrage.url.startsWith(ORT)) return;
  const url = new URL(anfrage.url);
  const pfad = url.pathname.slice(new URL(ORT).pathname.length);
  if (pfad === "sw.js") return;
  if (anfrage.mode === "navigate") {
    if (pfad === "" || pfad === "index.html") e.respondWith(netzZuerst(anfrage, ORT));
    return;
  }
  if (pfad.startsWith("tiles/") && pfad !== "tiles/index.json") return e.respondWith(kartenpaket(anfrage, e));
  e.respondWith((async () => {
    if (url.search.startsWith("?v=")) {
      const genau = await (await caches.open(PROGRAMM)).match(anfrage.url);
      if (genau) return genau;
    }
    return netzZuerst(anfrage, anfrage.url);
  })());
});
