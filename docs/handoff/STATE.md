# Kurzstand · 29.12.2026 (Abend)

Dieser Abschnitt ist der Einstieg. Darunter folgen der Ausgangsstand vom 28.12. und die Nachträge der einzelnen Läufe; sie stehen nicht in zeitlicher Reihenfolge. Zeitlich: Nachtrag source-audit (PR #24) → 2 (PR #25) → 3 (PR #26) → 4 (PR #27) → 5 (PR #28) → 6 (PR #29) → 7 (Basketball-Register).

- Version 14.3.0. main `5f047d8` (nach PR #31 bis #42 und #44), kein weiterer offener PR außer dem Übergabe-PR #43. `gh-pages` `e462d55`, dessen `build.json` nannte am 30.12. um 01:10 UTC noch `4ecc39d`; die Veröffentlichung von `5f047d8` war angekündigt, Vercel baut main selbst. Am Stand `5f047d8` ausgeführt: `npm run test:unit` (109 Node, 37 Python, grün), `npm run check` in Chromium (0 Fehler, 0 Warnungen), `npm run inventory` (1.786 Vorkommen, 1.682 mit Position, 778 Quellenschlüssel); `check:webkit` in dieser Sitzung nicht. `map-quality` steht auf `review`, `routing-ui` auf `in_progress`. Die beiden folgenden Punkte beschreiben den Stand 14.2.0 vom Nachmittag des 29.12.
- Stand 14.2.0 (Nachmittag): main `0dbea69`, `gh-pages` `ad4c7ba`; `build.json` der Live-Seite nennt `0dbea69`. Kein offener PR. Dieser Stand gilt vor dem Übergabe-PR, der nur `docs/handoff` und `CHANGELOG.md` ändert; SHAs danach neu lesen.
- Am 29.12. auf `0dbea69` erneut ausgeführt: `npm run test:unit` (68 Node, 29 Python, grün), `npm run inventory` (1.723 Vorkommen, 1.682 mit Position, 41 ohne), Roadmap-Check (17 Aufgaben, gültig). `npm run check` (Chromium) und `npm run check:webkit` (WebKit 26.5) am Stand des Übergabe-PRs: je 0 Fehler, 0 Warnungen, 6 Profile × 19 Ansichten. Nicht geprüft: echtes iPad/Handy, Ingame.
- Aufgaben laut `research/roadmap.json`: sechs `done`; `card-register`, `basketball-register`, `stunt-register`, `weapon-register` auf `review` (Gate `research-evidence` bestanden, Gate `inventory` nicht gelaufen); `map-quality`, `economy-catalog`, `developer-catalog`, `routing-ui`, `ingame-verification` auf `todo`; `online-data-compatibility`, `runtime-adapters` blockiert.
- Nächste Schritte: siehe Ende von Nachtrag 4. Die Empfehlungen der Prüfer sind für Stunts, Waffen und Karten übernommen (eigener Nachtrag unter Nachtrag 4), Basketball in PR #31; danach Alt-ID-Zuordnung als v0.3-Batches.
- Offene Punkte der Oberfläche: siehe Nachträge 3, 5 und 6.
- Der Squash-Commit von PR #29 trägt im Titel „14.1.0“; die Version ist 14.2.0.
- Gemergte Zweige liegen noch auf GitHub und sind von Hand zu löschen (aus der Claude-Umgebung nicht möglich).
- Maschinenlesbar: [state.json](state.json), Feld `current`.

# Geprüfter Ausgangsstand · 28.12.2026

## Git und Veröffentlichung

- Repository: [Freadeax/leonida-guide](https://github.com/Freadeax/leonida-guide), öffentlich, MIT für eigenen Code, separate Drittquelllizenzen.
- App: Leonida 13.0.0; statische Web-App, Node >=22 / Python >=3.10 für Wartung, Leaflet lokal, Playwright 1.62.1 ausschließlich Entwicklung.
- Ausgangs-main: [f7c4f27](https://github.com/Freadeax/leonida-guide/commit/f7c4f27f5ec69ed7286da9efe8f19ad1c7eaf9c1), Tree `1f5b9ef36a79e1ef6f810d5b3c127f93bf46f4fd`.
- [PR #22](https://github.com/Freadeax/leonida-guide/pull/22) wurde gemergt. PR dokumentiert den vollständig getesteten Head 1174a09, identischen Tree nach Squash-Merge, erneute Abnahme auf main und Veröffentlichung.
- Pages: `44915c37e0c1bb433f0cc36e390d24a88d78427b`; [Live-Build](https://freadeax.github.io/leonida-guide/build.json) verweist auf f7c4f27. `npm run verify-deploy` am unveränderten Checkout bestätigte diesen Stand erneut. Keine offenen PRs bei Aufnahme.
- PR #22 belegt 64/64 Unit-Tests (35 Node, 29 Python), Chromium 158.0.8127.0 und WebKit 26.5 je 0 Fehler/0 Warnungen, 6 Geräte-/Sprachprofile × 19 Ansichten, Offline/A11y, 173 Build-Dateien / 87,4 MiB. Unit-Tests am Ausgangs-main in dieser Sitzung erneut grün. Browserwerte sind historische, commitgebundene Belege, keine Bewertung eines neuen Heads.
- Der vorherige Roadmap-Status `release-acceptance=review` war eine Vor-Deploy-Momentaufnahme. Die beendete Freigabe wird mit dem PR- und Live-Beleg nachgetragen. Nächste freigegebene Aufgabe: P1 `source-audit`.

## Inhalt und Datenqualität (Ausgangsbestand; keine Ingame-Bestätigung)

| Metrik | Stand | Interpretation |
|---|---:|---|
| Guide-Vorkommen | 1.723 | keine Anzahl einzigartiger Spielobjekte |
| eigene Kartenposition | 1.682 (97,6 %) | Guide-Raster, nicht native Engine-Koordinate |
| ohne eigene Position | 41 | kein Ersatzpunkt |
| Quellenschlüssel / im Export referenziert | 752 / 390 | verschiedene Nenner |
| Ortsverweise | 81 | technische Referenzen |
| Kartenpakete / Pin-Zoom-Zuordnungen | 131 / 11.774 | Integrität, nicht Genauigkeit |
| Autozugang / Rundweg ab Jason | 1.544 / 1.508 | Modell, keine reale Weggarantie |
| Straßenknoten / -segmente | 65.483 / 72.902 | versionierter Snapshot |
| Developer Catalog | 3 Entitäten, 4 Vorkommenslinks | 1.719 bewusst ohne Zuordnung |
| Historischer URL-Audit | 1.260 URLs; 96 ohne HTTP 200 | keine neue Abrufprüfung; HTTP != Wahrheit |

Quellen: PR #22, [Kompass](../COMPASS.md), [Developer Kit](../DEVELOPER_KIT.md), [Routing-Audit](../../research/routing/README.md). Inventuren wiederholen, nach Änderungen mit frischem SHA archivieren. Alte Berichte können andere Zahlen enthalten.

## Offene Arbeit

- P1: aktuelle Quellen/Versionen, Kartenvarianten, Basketball, Stunts, Waffen/Sammlungen und fehlende/unsichere Positionen. Ziele 480 Karten, 100 Körbe, 130 Sprünge sind redaktionelle Sollregister, keine fertig validierten Objektlisten.
- P2: Wirtschaft (Randy getrennt von freien Verkäufen), fachlich vollständiger Catalog, Routenprofile/alternative Zugänge und mobilfreundliche Oberfläche. Der Router-Kandidat in research/routing und die drei Recherchekandidaten sind nicht produktive Freigaben.
- P3: überprüfbares Ingame-Protokoll; Online-Daten und Runtime-Adapter weiterhin explizit blockiert, solange separate zulässige Plattformbelege fehlen. Keine RP-Serververwaltung.
- Ingame-Prüfung durch Spieler bleibt eigenständige Abnahme, getrennt von technischen Tests.

## Nachtrag 29.12.2026 · Lauf `source-audit` (abgeschlossen mit PR #24)

- main `8705411` (PR #23, nur Dokumentation) ist veröffentlicht: `gh-pages` `cba1ea5`, `build.json` nennt `8705411`. Keine offenen PRs oder Issues bei Aufnahme.
- Patchstand offiziell bestätigt: letzte Rockstar-Änderung 08.12.2026, kein neueres Update. Die App war beim Patchstand bereits aktuell.
- Ergebnisse, Quellen, offene Punkte: [research/source-audit-2026-12-29](../../research/source-audit-2026-12-29/README.md). Alle 96 Adressen geprüft: 70 erreichbar, keine Guide-Quelle verschwunden; 22 fehlende Ortsseiten bei gta6.fbritoferreira.com haben in der App einen Ersatzlink. Karten-Pilot Los Santos Panic als Kandidat (24 Identitäten, je mindestens zwei gelesene Seiten, keine Positionen).
- Neues Lesewerkzeug `tools/source_recheck.mjs` mit vier Unit-Tests.
- Umgebung dieses Laufs: Chromium vorhanden (`/opt/pw-browsers/chromium-1243`, per `CHROMIUM_PATH`), WebKit 26.5 nach Freigabe von `cdn.playwright.dev` per `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright install webkit` installiert; beide Browser am PR-Stand bestanden. Die Live-Seite ist aus der Shell nicht erreichbar; Veröffentlichung über `build.json` im Zweig `gh-pages` prüfen.
- `source-audit` ist `done`. Nächste Aufgabe: `card-register` (Pilot Los Santos Panic liegt als Kandidat vor). Main- und Pages-SHA nach dem Merge neu von GitHub lesen.

## Nachtrag 29.12.2026 (2) · Lauf mit fünf parallelen Helfern

Basis main `88df8a9`. Fünf Helfer liefen tatsächlich parallel (Karten A, Karten B, Körbe und Stunts, Waffen und Wirtschaft, Werkzeuge); jeder schrieb nur in eigene Ordner, der Orchestrator hat integriert. Keine Änderung an `public/`, kein Import, keine Position gesetzt, keine Ingame-Prüfung.

| Aufgabe | Status | Ergebnis | Wichtigste offene Punkte |
|---|---|---|---|
| card-register | review | 480/480 Identitäten in 18 Sets, 105 Alt-IDs, 15-Set-Rechnung 372 | Unabhängigkeit nicht belegt; Ratface 36× Grad C; Farbe↔Platz bei Corkers/Pounders abgeleitet; Farb-Slugs vereinheitlichen |
| basketball-register | review | 100/100, 82 auf ≥2 gelesenen Seiten eindeutig | 55 PowerPyx-Nummern offen; 31 Körbe in Mehrkorb-Anlagen nicht einzeln beschrieben |
| stunt-register | review | 130/130 Namen in vier Listen | Ortsdetails bei 106 Sprüngen nur von einer schwachen Seite |
| weapon-register | review | 66/66 Grundwaffen, 130/130 Varianten | Bestand führt nur 3 Grundwaffen; 8 Varianten fehlen; Schreibweisen im Spielmenü prüfen |
| map-quality | todo (vorbereitet) | Positions-Audit, 41 ohne Position bestätigt | etwa ein Dutzend davon hat keinen sinnvollen Einzelort; kein Feld für Start/Ziel/Zugang |
| economy-catalog | todo (vorbereitet) | 31 Claims, 9 Widersprüche zum Bestand | kein Guide nennt einen Patchstand |
| developer-catalog | in_progress | Catalog v2 aus den Registern: 909 Entitäten, 928 Kandidaten-Vorkommen, 31 Aussagen, Auswahl und CSV | hängt an economy-catalog; Gate research-evidence offen; Kennungen vor erstem Modul von Philipp bestätigen lassen |
| routing-ui | todo (vorbereitet) | Kandidat erneut geprüft, Plan in sieben Schritten | nicht integriert, kein Browserlauf |
| ingame-verification | todo (vorbereitet) | Protokoll, Schema, Werkzeug, Anleitung | keine echte Spielprüfung vorhanden |

Stichprobe des Orchestrators: Backyard Wrestling 12/12 Namen gegen PowerPyx (gespeicherte Kopie vom 28.12.) deckungsgleich; alle 480 Karten-IDs eindeutig, alle 105 Alt-IDs im Bestand vorhanden, keine doppelt vergeben. Das ersetzt keine unabhängige Abnahme: Gate `research-evidence` steht bei allen vier Registern auf `not-run`.

Nächste Schritte in dieser Reihenfolge: (1) Zweitprüfung der vier Register durch einen Prüfer, der die Erstellung nicht gesehen hat; (2) Farb-Slugs festlegen; (3) Alt-ID-Zuordnung und Schreibfehler im Bestand als kleine v0.3-Batches; (4) Grundwaffen als Listeneinträge ohne Karte; (5) Widersprüche Wirtschaft im Bestand klären. Abrufhinweis: Der Seitenabruf lieferte teils gespeicherte Kopien vom 25.–28.12.

## Nachtrag 29.12.2026 (4) · Zweitprüfung der vier P1-Register, Farb-Slugs

Basis `origin/main` `c42960f`. Arbeitsweise: Aufgaben, Prüfnachweise und Reviews wurden lokal mit PAIEF geführt (fünf Aufgaben, je `npm run test:unit`, Roadmap-Check und `npm run check` mit Chromium am Aufgabenstand). Keine Änderung an `public/`, kein Import, keine Position, keine Ingame-Prüfung.

- Vier Prüfer, die die Erstellung nicht gesehen haben, haben die Quellseiten neu abgerufen; ein fünfter, getrennter Reviewer hat die Berichte gegen die Register gegengelesen (erst „fail“, nach Korrektur „pass“). Übersicht: [research/zweitpruefung-2026-12-29](../../research/zweitpruefung-2026-12-29/README.md).
- Gate `research-evidence` steht bei `card-register`, `basketball-register`, `stunt-register`, `weapon-register` jetzt auf `pass` – für den Kandidatenstatus, mit den dort genannten Einschränkungen (zusammenfassender Abrufdienst, überwiegend gespeicherte Kopien, Unabhängigkeit der Seiten nicht belegt). Alle vier bleiben `review`: Gate `inventory` ist `not-run`. In der Roadmap steht der neue Beleg hinter dem alten `not-run`-Eintrag desselben Gates; maßgeblich ist der jüngste.
- Karten: 479 von 480 Identitäten auf mindestens zwei selbst gelesenen Seiten bestätigt; offen Manatees Platz 9. Corkers Farbe ↔ Albumplatz und Club de Fútbol Platz 5 (Teal) gestützt, für Ratface liegt eine zweite lesbare Seite vor (Grad neu zu bewerten), Pounders weiter abgeleitet.
- Farb-Slugs vereinheitlicht: `variant` ist die Grundfarbe ohne Tonzusatz (`red`, `blue`, `orange`); 42 Karten-IDs in sieben Sets haben eine neue Endung. `npm run registers` und ein Unit-Test lehnen Tonzusätze ab. Die Regel ist redaktionell; die Bezeichnung im Spiel ist nicht geprüft.
- Waffen: Die Kennzahl „nur 10 Varianten auf zwei Seiten“ im Register ist falsch (130). Mehrere Schreibweisen (Spangled/Sprangled, BZI/DZI, Hauners/Haunser, WCR1/WCR-1) sind vor dem Einfrieren von IDs am Spielmenü zu klären.

Nächste Schritte in dieser Reihenfolge: (1) Empfehlungen der Prüfer in die vier Register übernehmen, je Register ein kleiner Zweig; (2) Alt-ID-Zuordnung und Schreibfehler im Bestand als v0.3-Batches, damit Gate `inventory` laufen kann; (3) Grundwaffen als Listeneinträge ohne Karte; (4) Widersprüche Wirtschaft im Bestand klären; (5) Schreibweisen und Farbnamen im Spiel prüfen.

## Nachtrag 29.12.2026 · Stunt-, Waffen- und Karten-Register nachgezogen

Basis `origin/main` `a5f6ad7`, zeitlich nach Nachtrag 6. Schritt (1) aus Nachtrag 4 für diese drei Register; das Basketball-Register läuft getrennt in PR #31. Lokal mit PAIEF geführt (je Register `npm run test:unit`, Roadmap-Check, `npm run registers`), gegengelesen von einem getrennten Prüfer mit anderem Modell gegen die Berichte der Zweitprüfung, nicht gegen die Webseiten.

- Stunts: Gebiete für Saputka River, Key Lento Bridge West/East und Richard Barebone Overpass North/South ergänzt; Starlet Motel Construction ist jetzt ungeklärt. Thundergulf/Thundergolf bleibt offen. IDs unverändert.
- Waffen: Varianten auf mindestens zwei Herausgebern 130 statt 10. Zwei Kandidaten-IDs heißen jetzt `…spangled-vatra` und `…star-spangled-556`. BZI/DZI, Hauners/Haunser, VOM/Vom und WCR1/WCR-1 bleiben bis zum Blick ins Spielmenü offen, ebenso der Erwerb von Little Friend W-10, Raul's 1922 und Mossy Mediator.
- Karten: „Legends of Ratface“ Grad B (zweite Seite gelesen, Unabhängigkeit nicht belegt); offen bleiben Manatees Platz 9, die Schreibweise George/Georgie Macklerath und die abgeleitete Farbe ↔ Albumplatz bei Pounders.
- Status aller drei bleibt `review`: Gate `inventory` ist `not-run`. Kein Import, keine Position, keine Ingame-Prüfung. Nächster Schritt: Alt-ID-Zuordnung als v0.3-Batches.

## Nachtrag 29.12.2026 (7) · Vercel parallel zu GitHub Pages

- Auftrag Philipp: Vercel direkt starten, beide Wege vollständig bedienen, bis Vercel sauber läuft; erst danach über eine Abschaltung von Pages nachdenken.
- Vercel-Projekt `leonida-guide` ist mit dem Repo verbunden; https://leonida-guide-eight.vercel.app lieferte main `a5f6ad7` aus (`build.json` gelesen). Pages unverändert.
- Einstellungen in `vercel.json`, Ablauf und Abnahmeliste in [VERCEL.md](../VERCEL.md). Keine Änderung an App, Daten oder Karte.

## Wiederaufnahme
Bei neuem Arbeitsstand GitHub Main-/Pages-SHAs und offene PRs erneut feststellen. Den hier genannten Release niemals als automatisch gleich dem neuesten Main interpretieren. Die Roadmap ist die aktive Aufgabenliste, der Statusbericht dokumentiert den geprüften Ausgangspunkt.

## Nachtrag 29.12.2026 (3) · Oberfläche v14 „Vice“

- Auftrag Philipp: kompletter Neuaufbau von Oberfläche, Aussehen und Bedienung im GTA-VI-Stil, auf PC, iPad und Handy gleich gut.
- Umgesetzt: `public/vice.css` (neu, lädt zuletzt), Navigation mit vier festen Zielen und drei Sammelbereichen (`groups`, `navBauen`, `guideBar`, `hubCards` in `public/guide.js`; `data-hub` in `zeige()` in `public/index.html`), Startseite und „Alle Bereiche“ neu geordnet. Version 14.0.0. Keine Daten-, Karten- oder Routenänderung.
- Geprüft am PR-Stand: `npm run test:unit` (59 Node, 29 Python), `npm run check` (Chromium) und `npm run check:webkit` (WebKit 26.5) je 0 Fehler, 0 Warnungen, 6 Profile × 19 Ansichten. Sichtprüfung per Bildschirmfoto auf 1440×900, 820×1180 und 390×844 in DE und EN.
- Nicht geprüft: echtes iPad/Handy, Bedienung mit Finger im Spielalltag. Roadmap-Aufgabe `routing-ui` (Routenprofile, Offline) bleibt `todo`; dieser Lauf deckt nur deren Oberflächenteil ab.
- Offene Gestaltungspunkte: Formulare in Geld/Autos und Spielstand nur farblich angepasst, nicht neu angeordnet; Englisch enthält weiter einzelne deutsche Sätze (z. B. Spoiler-Hinweis in Missionen).
- Einzelheiten: `docs/OBERFLAECHE.md`.

## Nachtrag 29.12.2026 (5) · Schnellzugriff v14.1

- Rückmeldung Philipp zu v14: Richtung gut, es fehlten Hilfen, um sich auf der Seite besser zu bewegen und zu arbeiten.
- Umgesetzt in `public/schnell.js` (neu) und `public/vice.css`: Sprungfenster, Zurück-Knopf, gemerkte Leseposition, Arbeitsleiste (Inhalt, Nächstes offen, Nach oben), „Weitermachen“ auf der Startseite, Tasten am PC. Version 14.1.0. Keine Daten-, Karten- oder Routenänderung.
- Tests: `scripts/guide-check.mjs` prüft Leseposition, Zurück, Inhalt und Sprungfenster in allen sechs Profilen.
- Nicht geprüft: echtes iPad/Handy. In der Karte gibt es weder Kopfleiste noch Arbeitsleiste; dort hilft nur Strg/⌘+K bzw. die Kartensuche.
- Einzelheiten: `docs/OBERFLAECHE.md`, Abschnitt „Schneller bewegen und arbeiten“.

## Nachtrag 29.12.2026 (6) · Missionen: Stand und Aufgabenstruktur (14.2.0)

- Auftrag Philipp: Stand leichter festlegen (Aufgabe in Kapitel 3 erledigt ⇒ alle Hauptaufgaben aus Kapitel 1 und 2 fertig), Aufgaben besser gliedern.
- Umgesetzt: `public/fortschritt.js` (neu, vor dem Hauptskript geladen), Missionsansicht in `public/index.html` neu (`missionsStand`, `missionenAbhaken`, `standAbgleichen`), `mArt` in `visitMission` (`public/guide.js`). Keine Änderung an Missionsdaten oder IDs.
- Datenmodell: Profil erhält `kap` (1–6) und `mv: 3`. `S.einst.kapitel` bleibt der Wert, den Karte, Atlas und Suche lesen, und wird bei jedem Profilwechsel aus `kap` und den Haken gesetzt. Export enthält `kap`, Import übernimmt es.
- Annahme, nicht belegt: Die Reihenfolge innerhalb eines Kapitels folgt der Quellenliste; parallele Missionsstränge sind dort nicht abgebildet. Deshalb zieht ein einzelner Haken nur frühere Kapitel nach, „Bis hierher erledigt“ ist eine bewusste Wahl des Spielers.
- Offen: „verschiedene Möglichkeiten“ einer Mission (Entscheidungen, Enden) stehen weiter nur als Tricktext in `LH.MISSION_TIPPS`. Ein eigenes Feld dafür braucht belegte Daten je Mission.

## Nachtrag 29.12.2026 · Oberflächenreste (nach PR #28/#29)

- Deutsche Reste in Englisch beseitigt. Gesucht per Browser-Durchlauf in EN über alle Ansichten, Ortsdetails und Suchtreffer, verglichen mit DE. Eigene deutsche Zusätze in Quellennamen stehen als `I18N_QUELLEN` in `public/i18n-en.js`; Seitentitel deutscher Quellen bleiben.
- Formulare in Geld, Autos und Spielstand neu geordnet (`public/business.js`, `public/index.html`, `public/vice.css`). Keine Änderung an Rechenlogik, Speicherformat, IDs oder Positionen.
- README-Link ohne Versionsnummer.

## Nachtrag 29.12.2026 (7) · map-quality: Ortsbezug (14.3.0)

- Basis main `a5f6ad7`. Umgesetzt: `public/ortsbezug.js` (Lage der 41 Einträge ohne Position; Start, Ziel, Zugang), Anzeige in der Ortsansicht (`public/compass.js`), fünf Korrekturen über den Wartungskern v0.3. Kein neuer Pin, keine Kachel geändert. `ortsbezug.js` gehört zur festen Datenladefolge (nach `compass-data.js`, vor `access.js`).
- Geprüft: 73 Node- und 29 Python-Tests, `npm run check` mit Chromium 0 Fehler/0 Warnungen (6 Profile × 19 Ansichten). WebKit in dieser Umgebung nicht installierbar (`cdn.playwright.dev` gesperrt), deshalb bleibt der PR bis zur Abnahme ein Entwurf.
- `map-quality` steht auf `review`: Gate `research-evidence` ist nach Zweitprüfung und drei Korrekturen bestanden (`research/zweitpruefung-map-quality-2026-12-29/`); offen bleibt die Abhängigkeit `weapon-register`. Nächster kleiner Schritt: die 17 offenen Lagen, zuerst Tyrone 2 und Kyle 3. Einzelheiten: `research/ortsbezug-2026-12-29/`.

## Nachtrag 29.12.2026 · `routing-ui`: Router-Kandidat eingebaut

- Umgesetzt: Schritte 1–4 und 6 aus [routing-ui-2026-12-29](../../research/routing-ui-2026-12-29/README.md). `public/road-worker.js` enthält den Kandidaten, `public/navigation.js` den Schalter „Andere Zufahrt am Ziel suchen“ (Fuß/Rad, zwei Stopps, Standard aus), `public/compass.js` die Erreichbarkeit je Profil im Ortsblatt. Keine Änderung an Straßendaten, Orten oder Kacheln.
- Geprüft: Routing-Audit byteidentisch zum 27.12.; Unit-Tests; `npm run check` mit Chromium auf PC, iPad und iPhone in DE und EN, darunter Netzausfall vor und nach dem ersten Laden.
- Nicht geprüft: WebKit (Download in der Cloud-Umgebung gesperrt), echtes iPad/iPhone, Ingame.
- Offen: Schritt 5 (Abnahme am Gerät), danach Schritt 7 (Gewässerwahl Boot). Neuladen der Seite ohne Netz bräuchte einen Service Worker und ist nicht Teil dieser Änderung.
- Bei jeder Änderung an `road-worker.js` die Kennung `?v=` in `navigation.js` erhöhen; der Build versieht nur Dateien aus `index.html` mit Hashes.

## Nachtrag 29.12.2026 (7) · Widersprüche in der Wirtschaft

- Neun Widersprüche und der Zweifel zu Southside Storage entschieden, mit Gegenprüfung durch einen getrennten Prüfer: [research/economy-resolution-2026-12-29](../../research/economy-resolution-2026-12-29/README.md).
- App-Texte in `data.js`, `data-en.js`, `community.js` korrigiert. Keine Ingame-Prüfung.
- Offen: Listeneinträge in `nachtrag.js` nennen weiter Pauschalen (Wartung 0.3 korrigiert keine Listeneinträge), Art-Feld für den Katalog, Glitch-Status Rote Scheune. `economy-catalog` bleibt `todo` (Abhängigkeit `map-quality`).

## Nachtrag 29.12.2026 (7) · Basketball-Register berichtigt

- Basis `origin/main` `a5f6ad7`. Erster Teil von Schritt (1) aus Nachtrag 4: Empfehlungen der Zweitprüfung in `basketball-register` übernommen. Karten, Stunts und Waffen stehen noch aus.
- Sieben Einstufungen herabgesetzt (sechs `match.click`, eine `match.pp`), pindrop.gg als gelesene Seite ergänzt, Kennzahlen neu: 80 auf ≥2 Seiten, 40 auf ≥3 Seiten eindeutig, 44 PowerPyx-Nummern fest, 56 offen. Alle 100 IDs unverändert.
- `tests/basketball_register.test.mjs` rechnet die Kennzahlen aus den Einträgen nach. Keine neue Recherche, keine Änderung an `public/`, kein Import, keine Position, keine Ingame-Prüfung. Gate `inventory` bleibt `not-run`, Status `review`.

## Nachtrag 29.12.2026 (8) · Karte: Zurück und Arbeitsleiste

- Letzter offener Punkt aus Nachtrag 5: Die Kopfleiste bleibt in der Karte absichtlich ausgeblendet (volle Höhe für die Karte). Neu in `public/schnell.js` und `public/vice.css`: Zurück-Knopf neben der Kartensuche (nur wenn man aus einer anderen Ansicht kommt) und Arbeitsleiste der Karte mit „Springen“, „Nächstes offen“ (Taste N) und „Ganze Karte“. `public/karte2.js` gibt dafür `KARTE.sichtbar` frei.
- Ab 1100 px beschriftet neben den Zoomknöpfen, darunter drei runde Knöpfe über den Zoomknöpfen. Keine Animation, keine Daten- oder Routenänderung, Version bleibt 14.3.0.
- Tests: `scripts/guide-check.mjs` prüft Zurück und alle drei Knöpfe in den sechs Profilen. Nicht geprüft: echtes iPad/Handy.
- Einzelheiten: `docs/OBERFLAECHE.md`, Abschnitt „Schneller bewegen und arbeiten“.

## Nachtrag 30.12.2026 · Waffennamen berichtigt, Gate inventory belegt

- Basis `origin/main` `9ee517c`. Batch `research/batches-v3/2026-12-29-waffennamen-schreibfehler.json` über `tools/maintenance_v3.py plan` und `stage` erzeugt; `public/nachtrag.js` und `research/compass.csv` stammen aus dem Staging, nichts von Hand.
- Zehn Korrekturen, nur Namen und Verweise im Text: acht Duke-Varianten „1992“ zu „1922“, „Brontasaurus Bat“ zu „Buntosaurus Bat“, Text von `n-outlaw-s-cabin`. Die IDs behalten die alte Schreibweise (`waffe-…-1992`, `waffe-brontasaurus-bat`), damit Haken der Nutzer erhalten bleiben.
- Belegt durch PowerPyx und KeenGamer (Grad B). Nicht belegt: Unabhängigkeit der beiden Seiten. Nicht geprüft: Schreibweise im Spielmenü. Beides steht im Beleg des Batches.
- Nicht in diesem Batch: „Throttler Vero“ in der Waffenliste der Gangs in `public/gebiete.js` (kein Ortseintrag, der Wartungskern erfasst das Feld nicht).
- Gate `inventory` für Waffen, Karten, Körbe und Stunts: neue Nachweise mit Zahlen in `research/roadmap.json`, Ergebnis weiter `not-run`, weil kein Registereintrag importiert ist.

## Nachtrag 29.12.2026 (8) · Inhaltliche Lücken, Grundwaffen, Listenkorrekturen

- Basis `origin/main` `d7b19ea` (nach PR #31 bis #42; beide Batches nach dem Merge von PR #42 mit neuer Basissumme neu erzeugt). Geprüft wurden die Zweifel aus der Stand-Notiz vom 30.11. am aktuellen Bestand; mehrere waren schon erledigt: Alle 125 Flamingos sind nummeriert und haben ein Suchgebiet, Weißfuchs (Deck 15) steht bei Emerald Springs, die Sammelgruppe der No-Flusher-Tags zählt 15.
- Wartung 0.3 korrigiert jetzt Texte vorhandener Listeneinträge des Nachtrags (`list_corrections` in `tools/maintenance_v3.py`, Regeln in `research/SCHEMA.md`, Tests in `tests/test_maintenance_v3.py`). Nicht freigegeben: Einträge aus Basisdateien, Glitch-Status, `jagd`, `patches`. `npm run inventory:v3` zählt zusätzlich die Liste `verpassbar`.
- Batch `luecken-korrekturen-2026-12-29` (6 Ortskorrekturen, 2 Listenkorrekturen): DWNPLY's K17 (Club VYB, „Headliners“, verpassbar), `w-nf1` als Dublette benannt, Hinweise an Positano Towers und Hathaway Apartments berichtigt, Brets Decks 4 und 6 mit den im Spiel markierten Gebieten, Randy-Pauschale im Auto-Eintrag, „Bad Driver!“ optional.
- Batch `grundwaffen-2026-12-29` (63 neue Orte ohne Position): alle Standardwaffen, die der Bestand nicht einzeln führte. 1.786 Vorkommen, 1.682 mit Position, 104 ohne; jeder neue Eintrag hat einen Ortsbezug in `public/ortsbezug.js`. Die Alt-IDs stehen in `research/weapon-register-2026-12-29/weapons.json`.
- Belege: PowerPyx, GTABase, MetaForge, allthings.how, Push Square und Game Rant am 29.12. direkt abgerufen und gelesen. Die Grundwaffen stützen sich nur auf die direkt gelesene PowerPyx-Seite (Sicherheit `e`): Name, Klasse, Kauf bei Ammu-Nation, 50 von 66 für 100 %. Preise und Freischaltbedingungen aus KeenGamer und Alcast stehen nur im Waffenregister und nicht in der App, weil beide Seiten in diesem Lauf nicht abrufbar waren und ihre Unabhängigkeit nicht belegt ist. Nichts ist im Spiel geprüft.
- Nach der Durchsicht von PR #44: Listenkorrekturen prüfen Umbenennungen jetzt gegen den ganzen Laufzeitbestand (auch Basisdateien) und lassen eine unveränderte Sprache zu; der Ortsbezug der Grundwaffen verspricht nicht mehr jede Filiale.
- Offen geblieben: Welcher der beiden Tags (Positano Towers oder Hathaway Apartments) mit „No Flusher Tag 1“ gemeint war; der Eintrag lässt sich in 0.3 nicht löschen. Die K17 behält ihren alten ungefähren Kartenpunkt, eine belegte Position des Club VYB fehlt. Status der Scheunen-Schleife bleibt „unklar“: Suchtreffer widersprechen sich (beendet seit 30.11. gegen weiter nutzbar), gelesen wurde dazu nichts. 73 ältere unnummerierte Flamingo-Hinweise bleiben, zehn davon ohne Position. Southside Storage war in PR #33 geklärt.
- Herstellernamen DZI/BZI, Haunser/Hauners, VOM/Vom Feuer und WCR1/WCR-1 sind weiter am Spielmenü zu klären; die sechs betroffenen Einträge folgen der Schreibweise von PowerPyx, ihre IDs enthalten den strittigen Teil nicht.
