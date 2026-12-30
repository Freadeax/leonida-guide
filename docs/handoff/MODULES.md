# Funktions- und Werkzeugregister

Der [maschinenlesbare Index](module-index.json) enthält alle am Ausgangscommit versionierten Dateien (einschließlich Kachelpaketen) und die Zuordnung zu Funktionsgruppen. Nicht alle Dateien sind ausführbare Module. Die folgenden Aufgaben und Befehle sind projektspezifisch; keine externen Assistenten oder Services sind fest eingebaut.

## 1. Produktmodule (public/)

| Modul | Dateien relativ zu public/ | Zweck / Grenzen |
|---|---|---|
| App und lokale Profile | index.html, guide.js, guide.css | Navigation, Start, Suche, Detailseiten, Profilexport/-import; keine Konsolenanbindung; localStorage leonida-helper-v3 und leonida-lang |
| Inhalte und Übersetzung | data.js, data-en.js, i18n.js, i18n-en.js, gebiete.js, orte.js, funde.js, community.js, nachtrag.js, dezember.js | DE/EN Guide-Daten, Quellen, Missionen, Codes/Cheats, Sammelobjekte, Orte, Nachträge; Ladefolge aus index.html maßgeblich |
| Kartenkern | karte2.js, karte.css, kartenwerkzeuge.js, legende.js, symbole.js, koordinaten.js, positionen.js, lage.js | Leaflet, Markercluster, Raster, X/Y, Messung, Marker, Genauigkeit, Legende, Gebiet/Anker |
| Lokale Drittbibliotheken/Kacheln | leaflet.js, leaflet.css, leaflet.markercluster.js, MarkerCluster.css, tiles/ | Offline-Karte aus JSON-Paketen; Lizenzen und unveränderliche Pfade |
| Atlas/Kompass | atlas-data.js, atlas.js, compass-data.js, compass.js, field-notes.js | Ortsblätter, Bildlinks, Karten-/Quellenvergleich, individuelle Prüfliste, positionsbezogene Hinweise |
| Routen und Zugang | navigation.js, road-worker.js, roads-20261217.json, access.js | Graphsuche, Profile, Straßen-/Wasserzugänge, Optimierung; Modellwerte, keine Spielnavigation |
| Sammlungen und Touren | sammelziele.js, collections.js, guide.js, compass.js | 100%-Liste, individuelle Haken, Tagestouren, Zeit und Rückkehr; keine automatische Spielstandmessung |
| Wirtschaft | business.js, compass.js, data.js | Geld-, Fahrzeug-, Lagerplanung, Szenarien; Eingaben und Modellannahmen unterscheiden |
| Problemmeldungen | reports.js, nachtrag.js, dezember.js | Bugs, Glitches, Patchfilter, Plattform- und Versionshinweise |
| Kontextgrenzen | domain-core.js | lesende Modus-/Entwicklerstatus-Registry; keine Online-/RP-Verwaltung |
| Hosting | _headers, ../vercel.json | GitHub Pages (Hauptseite, ignoriert `_headers`) und parallel Vercel mit Headern aus `vercel.json`; siehe [Vercel](../VERCEL.md) |

Siehe [Oberfläche](../OBERFLAECHE.md), [Karte](../KARTE.md), [Atlas](../ATLAS.md), [Kompass](../COMPASS.md), [Routing](../ROUTING.md).

## 2. Recherche, Qualität, Datenaufbereitung und Orchestrierung

Alle Befehle ab Repo-Root. Lesend bedeutet keine Änderung des versionierten Bestands; Ausgaben bei Bedarf in temporäre Dateien umleiten.

| Werkzeug | Aufruf / Input | Output / Sicherheit |
|---|---|---|
| site_inventory.mjs | npm run inventory | DE/EN-Bestand, Typen, Kachel-/Legendendaten; lesend |
| maintenance_snapshot.mjs | node tools/maintenance_snapshot.mjs public | Tatsächliche Datenladefolge und Overlay-Snapshot, nur vertrauenswürdiger Checkout |
| maintenance_v3.py | npm run inventory:v3; python3 tools/maintenance_v3.py inspect --site public --id ID | Fingerprint aller public-Dateien und konkrete Datensatzwerte |
| maintenance_v3.py | plan / stage mit --site public --batch DATEI, stage zusätzlich --output NEUES_VERZEICHNIS | validiert v0.3, Dubletten/Quellen/Positionen, externe Kandidaten mit Bericht; Exit 2 = Review nötig; keine Publikation |
| inventory.py, maintenance.py, stage.py | siehe ../MAINTENANCE.md | Legacy v0.2; nur historische Nachträge, nicht für neue Recherche |
| coverage.mjs | npm run coverage | redaktionelle Sollzahlen und technische Altzeilen, keine kanonische Verifikation |
| orchestrator.mjs | npm run orchestrate -- check / plan --max 4 --prepare / review --report DATEI --output NEU | Abhängigkeiten/Gates, Rollen und Review-Kandidat; keine KI-Aufrufe oder autonome Ausführung |
| source_recheck.mjs | node tools/source_recheck.mjs --csv WIEDERVORLAGE.csv --bundle EXPORT.json [--output NEU.json] | ordnet manuell geprüfte Quellenadressen den Quellen-IDs und Vorkommen zu; kein Netzabruf, Erreichbarkeit ist kein Wahrheitsbeleg |
| position_audit.mjs | npm run audit:positions [-- --output NEU.json] | listet Vorkommen ohne Position, mit uneinigen Quellen oder ohne Modell-Zugang samt Prioritätsstufe; setzt keine Position |
| register_summary.mjs | npm run registers | liest die Register-Kandidaten unter research/, prüft Form und Verbot von Koordinatenfeldern, zählt; prüft keinen Wahrheitsgehalt |
| legacy_links.mjs | npm run registers:legacy | gleicht Alt-IDs der Register-Kandidaten mit dem Bestand ab; lesend, Exit 1 bei unbekannter oder doppelt vergebener ID; bewertet nicht die inhaltliche Richtigkeit |
| ingame_report.mjs | npm run ingame -- BERICHT.json | prüft einen Ingame-Bericht gegen devkit/ingame-report.schema.json und vorhandene Fund-IDs; importiert nichts, ändert keinen Status |
| compass.mjs | node tools/compass.mjs | berechnet access.js und compass.csv aus vorhandenem Graph; nur isoliert ausführen und Diff prüfen |
| compare_compass.py | python3 tools/compare_compass.py /pfad/zu/locations.json | historischer lizenzierter Snapshot-Abgleich; kein Scraper, keine neue Übernahme ohne Rechte/Review |
| build_atlas.mjs | node tools/build_atlas.mjs /pfad/zu/locations.json | historischer Atlas-Generator mit redaktioneller Zuordnung; keine fremden Kartenregister neu abgreifen |
| build_roads.py | python3 tools/build_roads.py /pfad/zu/gtageolib/data | historischer fest gehashter lizenzierter Input; erzeugt lokalen Graph, nie künstliche Verbindungen |
| routing-quality.mjs | node tools/routing-quality.mjs . | lesender Routing-Audit; optional --worker KANDIDAT; keine neuen Marker |

Weitere Eingaben/Artefakte: research/SCHEMA.md, candidate-evidence.json, coverage-targets.json, roadmap.json, compass.csv, compass-comparison.csv, compass-sources.csv, atlas-offene-orte.csv, atlas-quellen-2026-12-20.csv, historische Markdown-/CSV-Dateien, routing/audit-results.json, Kandidatenworker/Regressionsskripte. Historische Berichte sind unverändert zu interpretieren, Kandidaten bleiben außerhalb public/.

## 3. Developer Kit

| Datei / Aufruf | Aufgabe |
|---|---|
| tools/developer_export.mjs / npm run devkit -- --check | geprüfter v1-Referenzexport; --id, --category, --type, --positioned, --all; --output nur neue Datei außerhalb Repo |
| devkit/guide-export.schema.json | Vertrag Export v1 |
| devkit/module-manifest.schema.json, module-contract.mjs, sample-module.json | unabhängiger Modulvertrag; node devkit/module-contract.mjs devkit/sample-module.json /tmp/guide.json; Exit 2 inkompatibel, Exit 1 Formatfehler |
| devkit/sample-consumer.mjs | eigenständiger Beispielconsumer |
| tools/developer_catalog.mjs / npm run catalog -- --check | Guide plus explizite Entities und Vorkommenslinks, selektiver Export; JSON stdout |
| devkit/entity-registry.json, developer-catalog.schema.json, catalog-contract.mjs, catalog-sample-consumer.mjs | redaktionelle Entity-Zuordnungen, Schema, Vertragsprüfung und Consumer; keine native Mod-API |
| tools/developer_catalog_v2.mjs / npm run catalog:v2 -- --check, devkit/catalog-v2-contract.mjs, register-adapters.mjs, developer-catalog-v2.schema.json, catalog-v2-sample-consumer.mjs | Katalog v2 (Karten, Körbe, Sprünge, Waffen, Wirtschaftsaussagen; Auswahl und CSV über `--select`, devkit/catalog-v2-select.mjs): aus den Registern gebaut, Entität/Vorkommen/Beleg, Kandidaten ohne Position; v1 bleibt gültig |

Export nicht in public ablegen. Siehe [Developer Kit](../DEVELOPER_KIT.md) und [Domain Architecture](../DOMAIN_ARCHITECTURE.md).

## 4. Prüf- und Release-Werkzeuge

| Werkzeug | Aufgabe |
|---|---|
| scripts/preflight.mjs | npm run preflight: tatsächlicher Start beider Browser |
| scripts/check.mjs | npm run check (Chromium) / npm run check:webkit: Syntax, Daten, Build, Browser, Offline, A11y und Größenbudget |
| public/sw.js / public/offline.js | Start ohne Netz: Service Worker und Einstellung „Ohne Netz nutzen“; Liste und Fassung setzt scripts/build.mjs; siehe docs/OFFLINE.md |
| scripts/guide-check.mjs / map-check.mjs / route-check.mjs | Guide/UI/Profile/Navigation, Kartenintegration, Routenprofile mit Netzausfall; über Hauptsuite |
| scripts/road-check.mjs | node scripts/road-check.mjs: Graph-/Routingregression, A* vs. Dijkstra |
| tests/*.test.mjs und tests/test_*.py | npm run test:unit: Vertrags-, Orchestrator-, Coverage-, Wartungs-, Staging-, Domain-, Release-Guard-Tests |
| scripts/build.mjs | npm run build: public → dist, Inhalts-Hashes und Build-ID |
| scripts/release-guard.mjs / publish.mjs | npm run publish: sauberer aktueller origin/main, Pflichtprüfungen, Pages-Fast-forward |
| scripts/verify-deploy.mjs | npm run verify-deploy: öffentliche Build-ID von Pages und Vercel mit origin/main vergleichen |

Keine GitHub Actions aktivieren. Node-/Python-/Git-/Browser-Recovery siehe [Release-Umgebung](../RELEASE_ENVIRONMENT.md). Browserlauf nicht durch Preflight oder Syntaxcheck ersetzen.
