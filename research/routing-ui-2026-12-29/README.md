# routing-ui · Kandidatenprüfung und Integrationsplan · 29.12.2026

**Status:** Vorbereitung zur Roadmap-Aufgabe `routing-ui` (P2). Kein Eingriff in `public/`. Der Kandidat `research/routing/road-worker.candidate.js` bleibt ein nicht ausgelieferter Entwurf. Routen sind Modellrechnungen, keine Ingame-Wegprüfung.

> **Nachtrag 29.12.2026:** Schritte 1–4 und 6 des Plans sind umgesetzt (in einem gemeinsamen PR, ein Commit je Teil). Offen sind WebKit, Schritt 5 (echtes Gerät) und Schritt 7 (Boot). Der Text darunter ist der Stand vor der Umsetzung.

## Was heute gelaufen ist

Alle Kommandos vom Repo-Wurzelverzeichnis, Node v22.24.0, Bestand dieses Checkouts.

| # | Kommando | Exit | Dauer | Ergebnis |
|---:|---|---:|---:|---|
| 1 | `node tools/routing-quality.mjs .` | 0 | ca. 5 s | Zahlen siehe unten; byteidentisch zu `research/routing/audit-results.json` vom 27.12. |
| 2 | `node research/routing/current-limitations-regression.mjs .` | 0 | < 1 s | „Baseline limitations reproduced; no repo files written“ |
| 3 | `node scripts/road-check.mjs` | 0 | < 1 s | „Routing OK · 65 483 Knoten · 72 902 Straßenabschnitte“ |
| 4 | `node --check research/routing/road-worker.candidate.js` | 0 | < 1 s | Syntax in Ordnung |
| 5 | `node research/routing/alternative-access-regression.mjs .` | 0 | ca. 1 s | „Alternative access regression passed (opt-in only; no graph modifications)“ |
| 6 | `node tools/routing-quality.mjs . --worker research/routing/road-worker.candidate.js` | 0 | ca. 5 s | Ausgabe identisch zu Lauf 1 |

Nicht gelaufen (`not-run`): `npm run check`, `npm run check:webkit`, jede Browser- oder Mobilprüfung, jede Ingame-Prüfung. Sie waren nicht Teil dieses Auftrags.

### Zahlen aus Lauf 1 (und unverändert in Lauf 6)

Grundlage: 72.902 Straßenabschnitte, 65.483 Knoten, 1.723 Einträge, 1.682 mit Position.

| Modus | Zugelassene Kanten | Zugang ≤ 180 m | Von Jason | Nach Jason | Beides | Alternativer Zugang mit Rundweg | A*-Vergleiche | Abweichung zu `access.js` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Auto (`fast`) | 72.902 | 1.544 | 1.512 | 1.508 | 1.508 | 6 | 24 | 0 |
| Fuß (`walk`) | 64.218 | 1.543 | 108 | 108 | 108 | 11 | 24 | 0 |
| Rad (`cycle`) | 64.218 | 1.543 | 105 | 103 | 100 | 9 | 24 | 0 |

Boot: 2.167.176 Wasserzellen, 1.640 zusammenhängende Flächen, größte 2.032.853 Zellen; 1.342 Einträge mit Wasserpunkt ≤ 220 m, davon 361 an der größten Fläche, 156 an einer kleineren mit Alternative an der größten.

Kandidaten-Regression (Lauf 5), Beispiel Jason → `kl-chips`: bisheriger Zugang 29,61 m vom Ort, ohne Verbindung zu Fuß/Rad; alternativer Punkt auf Lemon St 34,65 m vom Ort, 1.688,62 m Weg auf vorhandenen Abschnitten. Der 34,65-m-Zuweg selbst ist nicht geprüft.

Prüfsummen (SHA-256, zum Wiedererkennen des Stands):

| Datei | SHA-256 |
|---|---|
| `public/roads-20261217.json` | `36310c899a194473a1226afc9ea9726fd62258fd1d51c57b725414278bd4d9ac` |
| `public/road-worker.js` | `7e9d43140789c836813a42328dc78789282d6d180d091c4c92a8e5586394c77c` |
| `research/routing/road-worker.candidate.js` | `720d8da6bea2fd151b38036072a194608a3780093812ad18818db2933d65a806` |
| `public/access.js` | `512b9886f7e6d2f589cf197fa1058d76d1cb69d4f7a547ea2e5145bebc535ad5` |

### Was diese Läufe belegen – und was nicht

- Belegt: Der Kandidat ist auf dem aktuellen Bestand lauffähig. Im Standardverhalten rechnet er im Audit dieselben Zahlen wie der ausgelieferte Worker (Lauf 6 = Lauf 1). Der Bestand hat sich seit dem Audit vom 27.12. nicht routingrelevant verändert.
- Belegt: Die Opt-in-Funktion `alternativeAccess:true` findet im Regressionsbeispiel den erwarteten zweiten Straßenpunkt, ohne Kanten hinzuzufügen.
- Nicht belegt: Verhalten im Browser, auf iPad/iPhone, Laufzeit und Speicher mobil, Darstellung des zusätzlichen Zuwegs. Der Kandidat unterscheidet sich vom ausgelieferten Worker in 34 Diff-Zeilen (324 → 346 Zeilen); `public/navigation.js` sendet `alternativeAccess` nirgends.
- Nicht belegt: dass ein alternativer Zugang im Spiel begehbar ist.

## Was zur Integration fehlt

| Thema | Stand heute | Lücke |
|---|---|---|
| **Abbiegen** | Hinweise (links/rechts/wenden/Kreisverkehr/Rampe) entstehen aus Winkeln und Namen in `navigation.js`. | Keine Abbiegeverbote in den Daten (`docs/ROUTING.md`). Ohne neue lizenzierte Quelldaten nicht lösbar; nur kennzeichnen, nichts erfinden. Parallele Fahrbahnen, Brücken, Tunnel: falsche Zufahrt möglich. |
| **Einbahn** | Richtungen aus Fahrspuren (`flags`), in `road-check.mjs` getestet. Fuß ignoriert Richtungen. | Kein eigener Test, dass der Kandidat mit `alternativeAccess` Einbahnrichtungen im Rad-/Auto-Fall einhält (Kandidat greift nur bei Fuß/Rad; Rad-Richtung ausdrücklich abdecken). |
| **Reichweite** | Zugangssuche fest 180 m (Straße) bzw. 220 m (Wasser); Wasser-A* bricht bei 350.000 Zellen mit `limit` ab. | Kein einstellbarer Wert, keine Anzeige „Zuweg x m ungeprüft“ für den alternativen Punkt, kein UI-Text DE/EN für `limit` mit Empfehlung Zwischenstopp. |
| **Unzugängliche Orte** | 138 positionierte Einträge ohne Autozugang, 36 ohne belegten Rundweg (siehe `research/map-quality-2026-12-29/`). Planer meldet „Keine Verbindung“. | Keine Erklärung im Ortsblatt, warum (Insel, Wasser, Privatgelände), kein Vorschlag für anderes Profil. `access.js`-Status wird nicht als Jason-Referenzmodell ausgewiesen. |
| **Routenprofile** | Schnellste Fahrt, kürzeste Strecke, Fuß, Rad, Boot, Helikopter/Luftlinie; Filter ohne Schnellstraßen/Feldwege/Privatwege. | Fuß/Rad erreichen nur 108/100 Orte im Rundweg, weil Geh- und Radwege in den Daten fehlen – das Profil wirkt vollständiger, als es ist. Kein kombiniertes Profil (Auto bis Ufer, dann Boot). Mehrstopptouren und Optimierung kennen `alternativeAccess` nicht. |
| **Mobil-Abnahme** | `guide-check.mjs` prüft eine Tour (Jason → La Perle, 8,47 km) im Browser. | Keine Messung von Ladezeit/Speicher des 3,1-MB-Graphen plus Kandidat auf iPad/iPhone, keine WebKit-Abnahme des Kandidaten, keine Bedienprüfung der neuen Schalter mit Touch. |
| **Offline** | Graph wird bei Bedarf geladen. | Verhalten des Workers ohne Netz nach erstem Laden nicht eigens geprüft. |
| **Texte** | – | DE/EN-Texte für: alternativer Zugang (gestrichelt, ungeprüft), Referenzmodell, `limit`, „kein Zugang im Modell“. |

## Integrationsplan in kleinen Schritten

Jeder Schritt ist ein eigener kurzer Zweig mit eigenem PR. Kein Schritt beginnt, bevor das Gate des vorigen grün ist. Reihenfolge = aufsteigendes Risiko.

| Schritt | Inhalt | Dateien | Gate (muss grün sein) |
|---:|---|---|---|
| 0 | Voraussetzung: `economy-catalog` laut Roadmap erledigt oder Abhängigkeit vom Orchestrator bewusst gelöst. Audit-Zahlen mit Prüfsummen (oben) als Ausgangswert festhalten. | `research/roadmap.json` (Orchestrator) | `npm run orchestrate -- check` |
| 1 | **Nur Transparenz, kein neues Routing.** Im Ortsblatt Auto/Fuß/Rad-Status getrennt und als „Modell ab Jasons Haus“ benennen; bei Status 0 Hinweis „kein Straßenpunkt im Modell“ statt stiller Lücke. | `public/navigation.js`, `i18n-en.js` | `npm run test:unit`, `npm run check` (Chromium 0/0), `npm run check:webkit` |
| 2 | **Regressionen ins Pflichtprogramm.** `current-limitations-regression` und `alternative-access-regression` als Unit-Test einbinden, formuliert als „Kandidat ändert Standardverhalten nicht“ statt als feste Zahl 108. Zusatztest: Rad-Alternative respektiert Fahrtrichtung. | `tests/routing-candidate.test.mjs` (neu) | `npm run test:unit` |
| 3 | **Worker tauschen, Funktion aus.** Kandidat ersetzt `public/road-worker.js`; `navigation.js` sendet weiterhin kein `alternativeAccess`. Erwartung: Audit byteidentisch (Lauf 6 = Lauf 1), `access.js` 0 Abweichungen. | `public/road-worker.js` | `node tools/routing-quality.mjs .` identisch zum Ausgangswert, `node scripts/road-check.mjs`, `npm run check`, `check:webkit`, Größenbudget |
| 4 | **Opt-in-Schalter für Zwei-Punkt-Routen Fuß/Rad.** Standard aus. Ergebnis mit `alternativeAccess:true` zeigt den Zuweg gelb gestrichelt mit Text „ungeprüfter Zuweg, x m“. DE/EN. Mehrstopp, Optimierung und `access.js` bleiben unverändert. | `public/navigation.js`, `i18n-en.js`, `scripts/guide-check.mjs` (Fall `kl-chips`) | wie Schritt 3, plus neuer Browserfall auf PC, iPad, iPhone in DE und EN |
| 5 | **Mobil-Abnahme.** Auf echtem iPad und iPhone: Graph laden, Zwei-Punkt-Route mit und ohne Schalter, Dauer und Bedienbarkeit notieren. Ergebnis als Evidenz in der Roadmap. | nur Protokoll | Abnahme durch Philipp am Gerät; ohne sie bleibt der PR Draft |
| 6 | **`limit`-Meldung und Reichweite sichtbar.** Text für Abbruch der Wassersuche mit Empfehlung Zwischenstopp; 180 m/220 m als erklärter Modellwert im Hilfetext. Kein neuer Regler. | `public/navigation.js`, `i18n-en.js` | `npm run check`, `check:webkit` |
| 7 | **Boot: Gewässerwahl** (eigene Aufgabe, erst nach Schritt 5). Alternative Uferprojektion im selben Gewässer, lokale Gewässer bleiben erhalten. Vorher Speicher/Laufzeit der Komponentenmarkierung mobil messen (3 Mio. Zellen). | `public/road-worker.js` | eigener Audit-Vergleich, Schritt-5-Abnahme erneut |
| – | **Nicht geplant ohne neue Daten:** Abbiegeverbote, Geh- und Radwege, Tore. Nur mit nachweislich lizenzierter, versionierter Quelle; bis dahin als Grenze im Hilfetext. | – | – |

Rückweg bei jedem Schritt: Der vorige Worker liegt unverändert im Git-Verlauf; Schritt 3 ist ein reiner Dateitausch und lässt sich mit einem Revert zurücknehmen.

## Grenzen dieses Dokuments

- Kein Browser, kein WebKit, kein Gerät: alle Aussagen zur Oberfläche stammen aus dem Lesen von `public/navigation.js`, nicht aus einem Lauf.
- „Reichweite“ ist hier als Reichweite der Zugangssuche (180 m/220 m) und als Suchlimit gelesen. Falls damit etwas anderes gemeint ist (z. B. Tank- oder Tagesreichweite), fehlt dafür jede Datengrundlage im Bestand.
- Die Zahlen gelten für die oben genannten Prüfsummen. Nach jeder Änderung an Orten oder Graph neu messen.
