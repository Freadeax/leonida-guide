# Leonida Guide – Regeln für die Arbeit im Repo

Projektsprache ist Deutsch. Statische Web-App (Karte + Ratgeber zu GTA VI / Leonida), läuft auf PC, iPad und Handy.

**Erster Einstieg:** [AGENTS.md](AGENTS.md) und [KI-Übergabe](docs/handoff/README.md). Vor Arbeitsbeginn Remote-SHAs, Roadmap und letzte tatsächliche Tests überprüfen.

## 1. Aufbau
- `public/` – die Seite selbst (wird unverändert ausgeliefert): `index.html`, Karte (`karte2.js`, `legende.js`, `symbole.js`, `lage.js`, `positionen.js`), Inhalte (`data.js`, `gebiete.js`, `funde.js`, `community.js`, `orte.js`, `nachtrag.js`), Englisch (`data-en.js`, `i18n.js`, `i18n-en.js`), Leaflet + markercluster, `tiles/`, `_headers`.
- `nachtrag.js` und `lage.js` werden von Werkzeugen erzeugt (eigene Werkzeuge und Schema im GitHub-Repo, siehe `docs/MAINTENANCE.md`) – nicht von Hand ändern. Nach Nachträgen `lage.js` neu bauen.
- `scripts/build.mjs` – baut `public/` → `dist/`, hängt Inhalts-Hashes an Skripte/Styles (`?v=…`) und schreibt `dist/build.json` (Commit + Zeit).
- `public/sw.js` + `public/offline.js` – Start ohne Netz (siehe `docs/OFFLINE.md`). Der Build trägt Dateiliste und Fassung in `dist/sw.js` ein; im Service Worker nur relative Adressen.
- `scripts/check.mjs` – alle Prüfungen (siehe 2).
- `scripts/verify-deploy.mjs` – vergleicht nach dem Deploy die Build-ID der Live-Seite mit dem Commit.
- `dist/` wird nie eingecheckt.

## 2. Prüfungen
- `npm run check` läuft vor jedem Merge: Syntax (JS + JSON), Datentests (eindeutige IDs, gültige Koordinaten, Kategorien, Quellen, alle `at`-Verweise, vollständige Kachelpakete, Lizenzhinweis), Build, Größenbudget, Browser (PC, iPad, iPhone, jeweils DE und EN, alle Ansichten ohne JS-Fehler), Offline (Karte lädt nur aus eigenen Dateien) und Barrierefreiheit (Sprache, Viewport, Namen für Bedienelemente, Feldbeschriftungen, Alt-Texte).
- Größenbudget: je Datei ≤ 25 MiB (Cloudflare-Grenze, Warnung ab 5 MiB), ≤ 20.000 Dateien, gesamt ≤ 150 MiB, Programm + Daten ohne Leaflet und Kacheln ≤ 5 MiB (bis 29.11.2026: 1,5 MiB; angehoben auf Wunsch von Philipp, GitHub Pages liefert gzip aus → ca. 1–1,5 MB Übertragung).
- Browserprüfungen brauchen Playwright (`npm ci && npx playwright install chromium`). Fehlendes Playwright bricht die Abnahme ab. Vor dem Merge auch `npm run check:webkit` ausführen. Für beide Browser: `npx playwright install --with-deps chromium webkit`; `npm run preflight` prüft den tatsächlichen Start, ersetzt aber keine Pflichtabnahme. Siehe `docs/RELEASE_ENVIRONMENT.md`.

## 3. Bereitstellung: GitHub Pages und Vercel parallel (ohne GitHub Actions)
- Seit 29.12.2026 auf Wunsch von Philipp zweigleisig: Pages bleibt Hauptseite, Vercel läuft vollständig mit. Pages nicht abschalten oder umleiten, bis Philipp das entscheidet. Einzelheiten und Abnahmeliste: `docs/VERCEL.md`.
- Vercel: https://leonida-guide-eight.vercel.app – baut jeden Stand von `main` automatisch, jeder andere Zweig (außer `gh-pages`) bekommt einen Vorschau-Link. Einstellungen stehen in `vercel.json`. Deshalb gilt: nur vollständig geprüfte Stände nach `main`.
- Live: https://freadeax.github.io/leonida-guide/ (Seite liegt unter einem Unterpfad → nur relative Pfade verwenden).
- Keine GitHub Actions. Pages liefert den Zweig `gh-pages` aus (Settings → Pages → Source „Deploy from a branch“ → `gh-pages` / root).
- `gh-pages` enthält nur die gebaute Seite (`dist/` + `.nojekyll`) und wird nie von Hand bearbeitet.
- Veröffentlichen: nach dem Merge auf `main` → `npm run publish` (prüft sauberen Stand, läuft `npm run check`, schiebt `dist/` nach `gh-pages` (nur aktueller sauberer `origin/main`; kein Branch-Override, keine verwaiste Ersatz-Deployment-Branch bei Fetch-Fehler)). Bei rotem Check wird nichts veröffentlicht.
- Danach: `npm run verify-deploy` – prüft Pages und Vercel; die Build-ID beider Seiten muss dem Commit auf `main` entsprechen.
- Kachelpakete nie überschreiben, geänderte Kacheln nur unter neuem Pfad (z. B. `tiles/v2/`). `public/_headers` wirkt nur bei Cloudflare Pages (früheres Projekt `leonida-helfer`, nicht mehr Hauptweg); auf Vercel gelten die Header aus `vercel.json`.

## 4. Git
- Roadmap und Rollen: `docs/ORCHESTRATOR.md`, `research/roadmap.json`. Vor Merge zusätzlich `npm run test:unit`; bei fehlenden Pflichtprüfungen Draft erhalten.
- `main` ist der einzige dauerhafte Zweig und immer startbar.
- Ablauf: kurzer Zweig von `origin/main` → Änderung → `npm run check` → PR → Merge → Zweig sofort löschen → `npm run publish` von `main`.
- `gh-pages` ist ein reiner Auslieferungszweig (kein Arbeitszweig).
- Jede Änderung bekommt eine Zeile in `CHANGELOG.md`.
- Originalmaterial (Rohrecherche, Screenshots, fremde Texte) kommt nie in den Build und nicht in dieses Repo.

## 5. Inhalte
- Neue Orte und Korrekturen: geprüfter Wartungskern v0.3 mit Staging; DE/EN, Beleg und stabile ID. `community.js`, `funde.js`, `positionen.js` bleiben außer begründeten Korrekturen unverändert. Kein direktes Editieren von `nachtrag.js` oder `lage.js`.
- Jede Angabe mit Quelle (`src` → Schlüssel in `LH.QUELLEN`) und Sicherheit (`q`: `m` mehrere Quellen, `e` eine Quelle, `u` uneins).
- Lizenzhinweis zu gtadb (CC BY 4.0) in der App nie entfernen.
