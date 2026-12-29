# Changelog

## 2026-12-29
- Übergabe nachgeführt: `docs/handoff/state.json` (`current`, Aufgabenstatus, Läufe bis PR #37, offene Oberflächenpunkte) und der Kurzstand in `docs/handoff/STATE.md` stehen auf 14.3.0 und main `4ecc39d`. Vermerkt ist, dass Pages noch den Stand `a5f6ad7` ausliefert. Keine Änderung an App oder Daten.
- Oberflächenreste: Die englische Fassung zeigt keine eigenen deutschen Sätze mehr (Trophäen-Hinweis, Fahndung, Code-Beschriftungen, Nachträge in Ortsdetails, ein Stuntsprung-Name, eigene Zusätze in Quellennamen); bei Orten mit mehreren Nachträgen geht keiner mehr verloren. Seitentitel deutscher Quellen bleiben. Formulare neu geordnet: Verkaufs- und Sparrechner in beschriftete Schritte (stehen jetzt unter den Methoden bzw. Verkaufshinweisen), Spielstand mit getrenntem Sichern und Einlesen, „Haken zurücksetzen“ eingeklappt, Entwicklerdaten am Ende. README nennt keine alte Versionsnummer mehr.
- Ortsbezug (Leonida 14.3.0, Aufgabe `map-quality`): Jeder der 41 Einträge ohne Kartenpunkt sagt jetzt, warum (5 ohne festen Ort, 9 mit mehreren Orten, 10 mit Verweis auf einen kartierten Ort, 17 offen). Start, Ziel und Zugang stehen getrennt vom Kartenpunkt in der Ortsansicht (`public/ortsbezug.js`, DE/EN, Tests). Fünf Ortsangaben berichtigt, u. a. Farm Fix Meth Lab ≠ McKittrick Farm und Garagencode 2727 beim Moses-Auftrag (Widerspruch zu Randys Liste vermerkt) (Batch `map-quality-2026-12-29`). Kein neuer Pin, keine Kachel geändert.
- Routenplaner: Zu Fuß und mit dem Rad lässt sich bei zwei Stopps „Andere Zufahrt am Ziel suchen“ einschalten (Standard aus). Der Planer nimmt dann einen verbundenen Straßenpunkt im Umkreis von 180 m und kennzeichnet den Rest als ungeprüften Zuweg. Neu sind „Was das Modell nicht weiß“, genauere Meldungen bei fehlender Verbindung, „Erneut versuchen“ bei Netzausfall und die Erreichbarkeit mit Auto, zu Fuß und Rad im Ortsblatt. Der geprüfte Router-Kandidat ersetzt `public/road-worker.js`; Standardrouten rechnen unverändert (Audit byteidentisch). Neue Tests `tests/routing.test.mjs` und `scripts/route-check.mjs`. Keine Änderung an Straßendaten, Orten oder Kacheln.
- Widersprüche in der Wirtschaft geklärt (`research/economy-resolution-2026-12-29/`, mit unabhängiger Gegenprüfung): Moses meist 1.000–3.000 $, Ladenüberfälle ab Kapitel 2 mit 100–3.000 $, Juweliere 1.000–25.000 $ je Laden, Randys Lohn je Modell plus Zustandsbonus statt „30.000 $+“, Zahlung nach dem Cartel Heist 100.000–150.000 $. Geändert: `public/data.js`, `public/data-en.js`, drei Tipps in `public/community.js`, neue Quellen. Keine IDs, Positionen oder Karten geändert.
- Basketball-Register nach der Zweitprüfung berichtigt (`research/basketball-register-2026-12-29/`): sieben zu starke Einstufungen herabgesetzt, pindrop.gg als gelesene Seite ergänzt, Herkunft einzelner Ortsdetails vermerkt, Kennzahlen neu gerechnet (80 statt 82 Körbe auf mindestens zwei Seiten eindeutig). Neuer Test hält Kennzahlen und Einträge zusammen. Alle 100 IDs unverändert, kein Import, keine Position, keine Änderung an der App.
- Neue Prüfung `npm run registers:legacy` (`tools/legacy_links.mjs`, lesend): gleicht die Alt-IDs der Register-Kandidaten mit dem Bestand ab. Stand: 295 Zuordnungen ohne falsche ID; alle 250 alten Einträge (130 Waffen, 106 Karten, 11 Stuntsprünge, 3 Körbe) sind zugeordnet oder im Register als offen vermerkt. Kein Import, keine Änderung an der App.
- Vercel als zweiter Auslieferungsweg parallel zu GitHub Pages: `vercel.json` (Build, Header, Kachel-Caching, `gh-pages` ausgenommen), Commit und Zweig von Vercel in `build.json`, `npm run verify-deploy` prüft beide Seiten, Ablauf in `docs/VERCEL.md`. GitHub Pages bleibt unverändert Hauptseite. Keine Änderung an App oder Daten.
- Übergabe auf den Stand 14.2.0 gebracht: `docs/handoff/STATE.md` beginnt mit einem Kurzstand und der zeitlichen Reihenfolge der Nachträge, `docs/handoff/state.json` führt den aktuellen Stand unter `current` (Version, SHAs, Aufgabenstatus, nächste Schritte). Keine Änderung an App oder Daten.
- Missionen (Leonida 14.2.0): Story-Stand wird aus den Haken abgeleitet (`public/fortschritt.js`, reine Funktionen mit Tests). Ein Haken in einem späteren Kapitel hakt alle Hauptaufgaben der Kapitel davor ab; optionale Aufgaben nie. Drei Wege zum Festlegen: Kapitel wählen, Mission abhaken, „Bis hierher erledigt“; der letzte Schritt lässt sich zurücknehmen. Das Kapitel gehört jetzt zum Spielstand (`kap` im Profil) und stellt sich selbst ein. Kapitel zeigen Hauptaufgaben und optionale Aufgaben getrennt (umschaltbar auf Spielreihenfolge), dazu Filter Alle/Hauptaufgaben/Optionale. Bestehende Spielstände werden einmalig nach derselben Regel ergänzt (`mv: 3`).
- Schnellzugriff (Leonida 14.1.0, `public/schnell.js`): Sprungfenster (Lupe in der Kopfleiste, Strg/⌘+K oder `/`) zu Bereichen, Orten und Missionen mit „Zuletzt geöffnet“; Zurück-Knopf in der Kopfleiste; jede Ansicht merkt sich die Leseposition; Arbeitsleiste unten rechts mit „Inhalt“ (Sprung zu Abschnitten), „Nächstes offen“ (nächster nicht abgehakter Eintrag) und „Nach oben“; „Weitermachen“ auf der Startseite; Tasten 1–7, N, I am PC. Verlauf liegt getrennt vom Spielstand unter `leonida-verlauf`. Keine Datenänderung.
- Stunt-, Waffen- und Karten-Register nach der Zweitprüfung nachgezogen (`research/stunt-register-2026-12-29/`, `research/weapon-register-2026-12-29/`, `research/card-register-2026-12-29/`): neu gelesene Seiten als Quellen, fünf fehlende Stunt-Gebiete ergänzt und eines als ungeklärt markiert, Waffenvarianten 130 statt 10 auf mindestens zwei Herausgebern, zwei Waffen-Kandidaten-IDs auf „Spangled“ umgestellt, uneinige Schreibweisen und Fundorte als Konflikt geführt, „Legends of Ratface“ von Grad C auf B, Corkers Farbe ↔ Albumplatz durch drei weitere Seiten gestützt. Kein Import, keine Position, keine Ingame-Prüfung, keine Änderung an der App.
- Zweitprüfung der vier P1-Register durch unabhängige Prüfer (`research/zweitpruefung-2026-12-29/`): Gate `research-evidence` für Karten, Körbe, Stunts und Waffen bestanden (Kandidatenstatus, mit Einschränkungen); 479 von 480 Kartenidentitäten bestätigt. Farb-Slugs im Kartenregister vereinheitlicht (Grundfarbe ohne Tonzusatz, 42 Kandidaten-IDs umbenannt), neue Regel und Tests in `tools/register_summary.mjs`. Keine Änderung an der App, kein Import.
- Oberfläche v14 „Vice“ (Leonida 14.0.0): neues Erscheinungsbild im GTA-VI-Stil (`public/vice.css`: Nachtviolett, Pink-Orange-Verlauf, schmale kursive Versalschrift ohne externe Schriften), Navigation von 18 Einträgen auf vier feste Ziele (Start, Karte, Suche, Meine Tour) plus drei Sammelbereiche Story, Welt, Wissen mit Reitern in der Kopfleiste; gleiche Leiste auf PC, iPad und Handy (iPad hochkant zeigt die Sammelbereiche unten). Startseite aufgeräumt (Mission, Suche, Spielstand, nächste Runde, Bereiche), Listen als Karten, Filter als einzeilige Wischleiste, Karte und Legende im neuen Stil. Keine Datenänderung, alle Direktlinks bleiben.
- P1-Register als Recherche-Kandidaten (nichts importiert, keine Positionen, keine Änderung an der App): Sammelkarten 480/480 in 18 Sets mit 105 zugeordneten Alt-IDs, Basketballkörbe 100/100, Stuntsprünge 130/130, Grundwaffen 66/66 mit 130 Varianten, Gegenprüfung der Sammlungen. Vier Aufgaben stehen auf `review`; die unabhängige Abnahme der Belege fehlt noch. Ordner `research/*-register-2026-12-29/`.
- Vorbereitungen: Positions-Audit (`npm run audit:positions`, 41 ohne Position bestätigt), Wirtschaft (31 Einzelclaims, 9 Widersprüche zum Bestand), Routing-Kandidat erneut geprüft mit Integrationsplan, Überführungsplan für den Developer Catalog, Register-Übersicht (`npm run registers`).
- Ingame-Prüfprotokoll: Schema, Prüfwerkzeug (`npm run ingame`) und Anleitung `docs/INGAME_PROTOKOLL.md`. Es liegt noch keine echte Spielprüfung vor.
- Glitch „Xbox Series X: 30-fps-Grenze per Quick Resume“ steht jetzt auf „behoben“ (Rockstar, 30.11.: falsche Bildrate nach dem Fortsetzen korrigiert), DE/EN, Quelle Rockstar Support.
- Quellen- und Patchprüfung (`source-audit`, abgeschlossen): Rockstar-Stand 08.12.2026 bestätigt, Glitch-/Fehlerstatus mit Belegen, alle 96 Adressen ohne HTTP 200 erneut geprüft (70 erreichbar, keine Quelle verschwunden), Kandidat für das Kartenregister „Los Santos Panic“ (24 Identitäten, keine Positionen). Neues Lesewerkzeug `tools/source_recheck.mjs` mit Tests. Keine Änderung an App, Spielinhalten oder Kartenpunkten.

## 2026-12-28
- Projektgedächtnis und plattformneutrale KI-Übergabe: AGENTS.md, vollständiger Ausgangs-Dateiindex, Produkt-/Modul-/Recherche-/Rollenregister, Recovery- und Abnahmeabläufe; Release-Status anhand PR #22 und Live-Build nachgeführt. Keine Änderungen an Spielinhalten, öffentlicher App oder Runtime.
- Git-Zugriff über vorhandene CA wiederhergestellt, Chromium und WebKit lokal startbar; Playwright gepinnt, Preflight und ausfallsicherer Main-/Pages-Release-Guard ergänzt.
- Developer Catalog v1 als unabhängige Vorbereitung: stabile Entitäts-IDs, explizite Vorkommensverknüpfungen, selektiver Export, Quellenreferenzen, Schema, Prüfungen und Consumer; keine neuen Spieldaten/Positionen.

## 2026-12-27
- Zielkorrektur im Draft: statt persönlicher RP-Verwaltung ein unabhängiger Developer Kit mit selektivem, versioniertem DE/EN-JSON-Referenzexport, Schema, Modulmanifest und getestete Kompatibilitätsprüfung; keine nativen Engine-IDs, Koordinaten oder fremden Assets erfinden.
- Wartungsentwurf: Orchestrator und Abnahme-Gates, zunächst entworfene RP-Verwaltungsmodelle (in der Zielkorrektur ersetzt), Wartungskern v0.3, vollständige DE/EN-Inventur und Recherche-Zielregister. Keine neuen ungeprüften Spielinhalte oder Kartenpins.
- Kartenlegende sprachneutral korrigiert: alle 125 nummerierten Flamingos und Fahrzeughehler erscheinen in DE/EN in derselben Gruppe. Regressionstest ergänzt; Gesamtaudit im Wartungshandbuch festgehalten.

## 2026-12-21
- [Kompass 13](docs/COMPASS.md) mit 40 zusätzlichen Positionen, Straßen- und Quellenvergleich, Tagestouren mit Rückfahrt, persönlichen Ortsprüfungen, neuen Fundhinweisen, Wirtschaftsszenarien, Versionsfilter und aktualisierter Oberfläche.

## 2026-12-20
- Atlas 12 mit direkter Startsuche, 125 nummerierten Flamingo-Gebieten, 224 ergänzten Ortspositionen, Kartenausschnitten, Bildverweisen, Freischaltmissionen, Verkaufs- und Budgetplanung, erweitertem Spoilerschutz und vier weiteren Reiseprofilen. [Methodik](docs/ATLAS.md).
- 100-Prozent-Checkliste um Sammeltouren mit Straßenzugang und einzelne Flamingo-Haken erweitert. Fehlerberichte nach Plattform, Patchhinweisen und Einzelbelegen filterbar.
- Straßenrouten mit Wegbeschreibung, Zwischenstopp-Optimierung und Filtern. Merkliste, Ortsnotizen, Sammelzielfilter und teilbare Ortslinks ergänzt. Kartengenauigkeit und Quellenlage getrennt. [Anleitung und Datenquellen](docs/ROUTING.md).
- Neue Startseite, gemeinsame Suche, Tour mit Kartenebene und Notiz sowie Fortschritt nach Kapitel und Kategorie. Navigation, Ortsdetails, mobile Listen und längere Nachschlagebereiche überarbeitet. Profilexport und Browserprüfungen erweitert.
- Karte v12 mit zentraler X/Y-Projektion, Raster, Ortslinks, Messwerkzeugen und bearbeitbaren Markierungen. Getrennte Genauigkeitsstufen, überlagerte Treffer und Profilwechsel werden geprüft.
- Patch vom 8. Dezember, Verbrecherprofil, Glitch-Status, Quellen und Suche ergänzt. Englische Doppelungen und Import ungültiger Spielstände korrigiert. Browserprüfungen erweitert.

## 2026-12-08
- Die Checkliste verknüpft alle 33 Unterwasserfunde und 15 Jagdaufträge mit bestehenden Fundorten. County-Routen führen zu 125 Flamingos. Hinweise für WAiNK, Waffen und Fahrzeugverkauf ergänzt und den Jagdtext korrigiert. Veröffentlichung prüft Python, Chromium und WebKit.

## 2026-12-05
- Liberty City Swingers: Ichiro Yamada in Bronze, Silber und Gold getrennt erfasst. Der bestehende Fortschrittsschlüssel für Silber und die Kartenkacheln bleiben unverändert.

## 2026-12-04
- v9.13: Alle 35 Ziele der 100-%-Liste abgeglichen, WAiNK auf 108 korrigiert und Rockstar-Update 930.087.001 vom 30.11. zweisprachig ergänzt. 43 zuvor fehlende Cheat-Eingabefolgen ergänzt. Zwei Trophäennamen und den DETONATED-Quellenlink korrigiert.
- Wartungskern v0.2 ins Repository übernommen: Nachtragsinventur, zweisprachige Batch-Prüfung, Vorschau mit lesbarem Diff und SHA-256-Bericht sowie Integrationstests am aktuellen Datenstand. Spieldaten und Kartenkacheln unverändert.

## 2026-11-30
- Nachtrag v9.12 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 52 neue Orte (33 Kokain-Flamingos → 94/125 Fundstellen, v. a. Vice City, Kelly/Lummox/Leonard County; Magazin Nr. 27 „Law and Litigation in Leonida“ + 15 Zweitexemplare; 2 No-Flusher-Tags; Papa Audacity/DacityCoin), 37 Ergänzungen (15 Waffenfundorte, 5 Kenton-Wracks als Unterwasser-Entdeckung, Brets Decks 5/7–11 mit Gebiet, 9 WAiNK-Lagen, Buchtausch 2), 11 Tipps, 9 Verpassbares, 14 Bugs mit Workarounds, 1 Auto-, 2 Lager-, 7 Jagd-Infos; Patch-Stand unverändert 01.002.002; 58 neue ungefähre Pins. Cache-Stand `?v=118`.

## 2026-11-29
- Nachtrag v9.11 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 12 neue Orte (Brets Decks 12–15, 6 Kokain-Flamingos in Port Gellhorn → 61/125, 2 Zweitexemplare Magazine), 20 Ergänzungen (Waffenfundorte u. a. Midlife Crisis VF5, Russo's 1992, Furry DW-9; WAiNK-Lagen; Flamingo Cottonmouth Lake), 8 Tipps, 1 Glitch, 4 Verpassbares, 1 Auto-, 8 Jagd-Infos; 16 neue ungefähre Pins. `nachtrag.py` ergänzt jetzt auch frühere Nachtrags-Orte. Cache-Stand `?v=117`.
- Größenbudget „Programm + Daten“ von 1,5 MiB auf 5 MiB angehoben (`scripts/check.mjs`, `CLAUDE.md`), damit tägliche Nachträge wieder vollen Umfang haben.
- Nachtrag v9.10 aus dem Artifact übernommen (`nachtrag.js`): Brets Decks 8–11 (Tiere, Fundhinweise, Lohn; ohne Kartenpunkt), 1 Bug (Grafik nach 01.002.002 schlechter, mit Workarounds), Patch-Stand 29.11. (weiter 01.002.002). Mini-Nachtrag wegen Größenbudget. Cache-Stand `?v=116`.

## 2026-11-28
- Nachtrag v9.9 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 8 neue Orte (4 Kokain-Flamingos → 55/125: Key Lento Surfside Dr, Port Gellhorn gelber Bungalow, Washburn Ave, Wohnwagenpark gegenüber La Cascara; Brets Decks 4–7 mit Tieren und Lohn), 3 Tipps (Beutetaschen-Geld-Glitch, Rennen neu starten, Geldautomat mit Haftbombe), 1 Auto-Info (Beschlagnahme im Fahndungsgebiet), Patch-Stand 28.11. (weiter 01.002.002); 4 neue ungefähre Pins. Bewusst kleiner Nachtrag wegen Größenbudget. Cache-Stand `?v=115`.

## 2026-11-27
- Nachtrag v9.8 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 51 neue Orte (22 Unterwasser-Entdeckungen – Wracks, Flugzeuge, Coral Farm, Underwater Hotel, Kadaver u. a.; 9 Flamingos → 51/125; 4 WAiNK-Scans → 85/112; 4 Peewees-Plakate; 12 Schrottteile + '72 Deviant für Wymans Klassiker), 13 Ergänzungen (5 Galeonen mit Gebiet, Waffenfundorte u. a. Low Point Nipper .38, Wymans Questreihe), 20 Tipps, 2 Verpassbares, 1 Glitch + 1 Glitch-Status, 1 Bug, 3 Auto-, 2 Jagd-Infos, Patch-Stand 27.11.; 50 neue ungefähre Pins. Neuer Untertyp „Peewees-Plakat“ (`symbole.js`, `legende.js`, `i18n-en.js`). Cache-Stand `?v=114`.

## 2026-11-26
- Nachtrag v9.7 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 92 neue Orte (51 WAiNK-Scans, 12 No-Flusher-Tags, 6 Unterwasser-Entdeckungen inkl. BURG-Stationen, 3 Flamingos, 18 Autos mit Fundort, 2 Easter Eggs), 18 Ergänzungen (Kenton-Wracks, Fundwege für CPD Moreland 850, Tyrone's W-10, Convict Kalinga .50 u. a.), 16 Tipps, 5 Verpassbares, 4 Bugs, Auto-/Lager-/Jagd-Infos, Patch-Stand 26.11.; 73 neue ungefähre Pins. Neuer Untertyp „Unterwasser-Entdeckung“ (`symbole.js`, `legende.js`, `i18n-en.js`). Cache-Stand `?v=113`.

## 2026-11-24 (2)
- Nachtrag v9.6: 12 neue Magazine/Bücher/Comics (u. a. 4 in Jasons Haus, nur Kapitel 1; RX Men, Trigger Happy, Drive Shaft mit Tresor-Code 5399, Pêche, Endowed, Ratface, Manly Gaze), Ort für „The Cowboy's Prayer Is to Die Young“.
- Kartenpunkte geprüft (`lage_verbessern.py`): 9 Punkte an gtadb-Orte gesetzt (Sunrise RV Park ×3 genau; Apollo Aggregates, Manatee Motel, Dawson Dam, Archipelago, Arcadia Towers ×2 in der Nähe), 26 bisher punktlose Einträge mit ungefährem Punkt (Hyde Island, Little Hardin Island, Frampton/Zephyr Islands, Catalan Key, Bluegrass, Starfish Island, Vespucci/Rialto Islands u. a.). Cache-Stand `?v=112`.

## 2026-11-24
- Nachtrag v9.5 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): Patch 01.002.002 (23.11.) mit Patchnotes, Glitch-Status nach dem Patch, 12 neue Orte (Easter Eggs, Trophäen-Orte, Russo-Mysterium), 22 BASE-Sprünge mit Absprungstelle, Tipps, Bugs, Verpassbares, Auto-, Lager- und Jagd-Infos; 13 neue ungefähre Pins. Cache-Stand `?v=111`.

## 2026-11-23
- Nachtrag v9.4 aus dem Artifact übernommen (`nachtrag.js`, `lage.js`): 27 neue Orte (13 Flamingos → 39/125, 8 Easter Eggs, 6 Randy-Autos), 4 Ergänzungen, Tipps, Bugs, Verpassbares, Auto-Verkaufswerte; 24 neue ungefähre Pins über `lage_ergaenzen.py`.

## 2026-11-22
- Stand v11 aus dem Artifact übernommen: interaktive Karte mit Spiel-Legende (`karte2.js`, `legende.js`, `symbole.js`, Leaflet.markercluster), geprüfte/ungefähre Positionen (`lage.js`, `positionen.js`), tägliche Nachträge (`nachtrag.js`, 1.347 Einträge).
- GitHub Pages ist jetzt der Hauptweg, ohne GitHub Actions: `npm run publish` prüft `main` mit `npm run check` und schiebt die gebaute Seite in den Zweig `gh-pages`; Actions-Workflow entfernt; `verify-deploy` zeigt auf GitHub Pages.
- `npm run check` an v11 angepasst (neue Datendateien, Pins/Cluster statt `.pin`).
- Barrierefreiheit: Beschriftungen für Stadtfilter, 100-%-Zähler und Export-Feld wieder ergänzt (DE/EN).

## 2026-11-21
- Umbau auf Projektstandard: Seite in `public/`, `npm run build` → `dist/` (Node 22), `npm run check` (Syntax, Datentests, Build, Größenbudget, Browser PC/iPad/iPhone DE+EN, Offline, Barrierefreiheit), Build-ID in `build.json` + `npm run verify-deploy`, GitHub-Pages-Workflow, `CLAUDE.md`.
- Barrierefreiheit: Beschriftungen für Stadtfilter, 100-%-Zähler und Export-Feld.
- Repo angelegt: Grundgerüst für Cloudflare Pages (`_headers`, README, Changelog).
- Stand v7.1 aus dem Artifact übernommen (inkl. `community.js` und allen 132 Kachelpaketen).
