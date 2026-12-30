/* Leonida – Start ohne Netz (Service Worker).
   Der Build (scripts/build.mjs) trägt Dateiliste und Fassung ein; ohne Build bleibt die Liste leer
   und es werden nur angesehene Kartenpakete gemerkt.
   - Mit Netz kommt die Seite immer frisch vom Server. Dateien mit Inhalts-Hash (?v=…) dürfen aus dem
     Speicher kommen, weil sich ihr Inhalt unter derselben Adresse nie ändert.
   - Ohne Netz kommt die zuletzt vollständig gespeicherte Fassung aus dem Speicher.
   - Kartenpakete (tiles/…) ändern sich nie unter gleichem Pfad: einmal geladen, bleiben sie gespeichert.
   Alle Adressen sind relativ zum Ablageort dieser Datei (GitHub Pages im Unterpfad, Vercel an der Wurzel). */
const DATEIEN = /*LISTE*/[]/*ENDE*/;
const FASSUNG = /*FASSUNG*/"dev"/*ENDE*/;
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
