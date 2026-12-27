# Leonida-Wartungskern v0.2

Der Wartungskern arbeitet mit Python ab 3.10 ohne zusätzliche Python-Pakete.
Für die JavaScript-Syntaxprüfung der Vorschau wird Node.js benötigt.

```sh
python tools/maintenance.py inventory --site public
python tools/maintenance.py plan --site public --batch /pfad/zur/recherche.json
python tools/stage.py --site public --batch /pfad/zur/recherche.json --output /tmp/leonida-vorschau
python -m unittest discover -s tests -v
npm run inventory
npm run check
npm run check:webkit
```

Statt des Verzeichnisses akzeptieren Inventur, Planung und Staging auch eine
ZIP, die `nachtrag.js` und `lage.js` im Archivstamm enthält. Die Inventur prüft nur
die markierten Nachtragsdaten. Gemeldete Übersetzungs-, Quellen- und
Dublettenbefunde sind Prüfkandidaten, keine bestätigten Fehler.

Das Staging erzeugt in einem **neuen Verzeichnis außerhalb der Quelldaten**
eine Kandidatendatei (`nachtrag.js`), eine lesbare Änderungsansicht
(`changes.diff`, kein anwendbarer Git-Patch) und einen Prüfbericht mit
SHA-256-Werten (`report.json`). Es ändert weder die Quelldateien noch `lage.js`
oder die Kartenkacheln und veröffentlicht nichts.

Das [Rechercheformat](../research/SCHEMA.md) verlangt redaktionell geprüfte
Belege und DE/EN-Texte. Neue Orte, Koordinaten und Verweise sind noch nicht
freigegeben. Keine Quellen automatisch als bestätigt behandeln, keine
fremden Kartendatenbanken kopieren und keine Pins erfinden.

Die Gesamtinventur liest Basisdaten und Nachträge in der Ladefolge der App. Sie zählt typisierte Einträge, meldet unbekannte Quellen und prüft Verweise der Sammelrouten. Ein Karteneintrag entspricht nicht automatisch einem eigenen Sammlerstück.

Vor dem Merge: Python-Tests sowie Browserprüfungen mit Chromium und WebKit,
**0 Fehler und 0 Warnungen**. Bei fehlenden Prüfungen bleibt der PR ein
Entwurf. Veröffentlichungen nur vom geprüften `main` mit `npm run publish`,
anschließend mit `npm run verify-deploy` verifizieren. Kein Force-Push,
keine GitHub Actions, kein Cloudflare.


## Gesamtprüfung 27. Dezember 2026 · Kompass 13

Geprüfter Ausgangspunkt: `840dcaba5062f78e9d4954586da57970dd8ea375` (main),
`ed0b0830fcb926a16b2e2eafa9af7cc294725a66` (gh-pages). Der GitHub-Build
nennt den richtigen main-Commit; alle 170 anderen public-Dateien sind
blob-identisch, index.html unterscheidet sich nur durch Build-Hash-Parameter.
Der öffentliche HTTP-Endpunkt und die vollständige Browserabnahme konnten in
diesem Lauf nicht erreicht bzw. gestartet werden.

**Prüfergebnis (nicht mit einer vollständigen npm-Abnahme verwechseln):**
- Alle öffentlichen JS-Dateien und Inline-Skripte syntaktisch in einer
  isolierten ECMAScript-Laufzeit geprüft; Datenskripte in echter Ladefolge
  mit minimalen DOM-/Speicher-Stubs in DE und EN ausgeführt.
- 1.723 eindeutige Orts-IDs, 81 gültige Ortsverweise, keine fehlenden
  Quellenreferenzen an Orten. Alle 1.723 Zeilen des Kompass-Ortsregisters
  stimmen bei Koordinaten, Genauigkeit und Straßenstatus mit der Laufzeit überein.
- 131 Kachelpakete direkt von GitHub gelesen und geparst; 18.245 Kachelschlüssel,
  11.774 Orts-/Zoom-Zuordnungen (Zoom 0–6), keine fehlenden Zuordnungen oder
  ungültigen Aliasziele. Keine Kacheln verändert.
- Alle 36 Assertions der vorhandenen Routing-Prüfung in isolierter JS-Laufzeit
  mit dem Original-Straßengraphen durchlaufen (65.483 Knoten, 72.902 Abschnitte).
  1.544 Ortspositionen mit Autozugang, 1.508 mit Rundweg ab Jasons Haus;
  Fuß- und Radrundwege nur bei 108 bzw. 100.
- Vor der Korrektur: 106 Abweichungen zwischen den Sprachversionen der
  Kartenlegende (104 nachträglich erzeugte Flamingos und 2 Fahrzeughehler).
  Mit der Korrektur: 0 Abweichungen im Vergleich aller 1.723 Orte; alle 125
  Flamingos verwenden in DE/EN dieselbe Legendenzeile. Neuer Browser-
  Regressionstest in scripts/map-check.mjs; ausstehende Playwright-Abnahme.

**Inhaltliche Lücken (Priorität für Folgearbeiten):**
1. 41 Datensätze ohne eigene Koordinate (40 ohne Ortsverweis), darunter drei
   Waffen, alte Flamingo-Hinweise und einzelne Stunts. Nicht pauschal Pins
   setzen. Von 1.682 Positionen sind 1.458 ungefähr, 44 in Ankernähe und 180
   Kartenanker; keine Ingame-Bestätigung. 125 nummerierte Flamingos sind
   vollständig verknüpft, aber weiterhin Suchgebiete (115 Koordinatenpaare).
2. 100-%-Checkliste: 35 Ziele vorhanden. 33 Unterwasserfunde, 15 Bret-Decks
   und 108 WAiNK-Orte sind verknüpft. Andere Gruppen fehlen als vollständige
   Einzelregister: 106 Datensätze vom Typ Sammelkarte (480 im Spiel,
   Gruppenhinweise zusätzlich), drei Basketballkorb-Einträge (100 im Spiel),
   zehn einzeln verortete Stuntsprünge (130 im Spiel), neben 202
   Unter-Brücken-, 40 Messerflug- und 25 BASE-Sprung-Einträgen. Die
   Kartenzählungen allein belegen keine vollständige Abdeckung. Abgleich:
   [PowerPyx 100-%-Checkliste](https://www.powerpyx.com/gta-6-100-completion-checklist-guide/),
   [Stuntsprünge](https://www.powerpyx.com/gta-6-all-stunt-jump-locations/).
3. 173 Orte ohne eigenes Beschreibungsfeld, alle mit Lagebeschreibung;
   1.382 Orte als Einzelquelle, 321 als mehrere Quellen, 20 als Quellen
   uneins markiert. 752 Quellenschlüssel (684 verschiedene URL ohne
   Fragmente); das vorhandene Quellenregister vom 21.12. enthält 1.260
   URLs, 96 ohne HTTP 200, darunter 21 HTTP 404. Alte Abrufdaten sind keine
   neue Link- oder Inhaltsprüfung. Nachvollziehbaren Beleg pro Aussage
   ergänzen, insbesondere bei Cheats, Trophäen, Jagd, Missionen und
   Fortschrittsregeln; manche davon haben nur Sammelquellen.
4. 12 Patch-/Berichtzeilen, 7 ohne Versionsnummer; 4 von 23 Glitches
   als behoben, 19 unklar. [Rockstar-Hinweis vom 8.12.](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s)
   ist am Prüftag weiterhin der neueste auffindbare offizielle Hinweis.
   Patch-Versionen und redaktionelle Meldungen getrennt führen. Die alte
   19er-Community-Fahrzeugliste nicht als bestätigte Randy-Liste nutzen:
   [PowerPyx-Video vom 6.12.](https://www.youtube.com/watch?v=69ejzwBQ070)
   führt 16 Pflichtfahrzeuge auf; weitere Kandidaten separat prüfen.
5. Wartungskern v0.2 blockiert neue Orte, Koordinaten und Bestandskorrekturen.
   Die 38 Importkennungen im Nachtrag sind nicht vollständig durch
   originale Recherche-JSONs im Repository reproduzierbar. Ältere
   Generatoren (nachtrag.py, lage_ergaenzen.py u. a.) fehlen. Neue
   Werkzeugversion mit Gesamtdaten-Migration, dauerhafter Belegablage,
   Schema-/Dubletten-/Positionsvalidierung und Staging entwickeln.
   Keine fremde Kartendatenbank neu abgreifen oder Koordinaten erfinden.

**Freigabe:** Python-Tests, `npm run check` (Chromium), `npm run check:webkit`,
Build und Live-HTTP-Prüfung bleiben Pflicht. Die ausgewählte Ausführungsumgebung
ist beim Start gescheitert. Keine Behauptung einer vollständigen Abnahme.
Keine Veröffentlichung, solange diese Checks ausstehen.

## 27.12.2026 – Entwicklungsrunde (weiterhin Draft PR #22)

- Lokaler Checkout von Draft-Head auf Basis `main` 840dcaba; Live-Build-ID entsprach am Prüftag weiterhin 840dcaba. Die veröffentlichte Karte wurde tatsächlich geöffnet (1682 Kartenpositionen); der Legendefix dieses PRs ist dort noch nicht live.
- [Orchestrator](ORCHESTRATOR.md), [Wartungskern v0.3](MAINTENANCE_V3.md), [Modusarchitektur](DOMAIN_ARCHITECTURE.md) und [Recherche-Backlog](RESEARCH_BACKLOG.md) ergänzen die alte v0.2-Wartung. Keine Karten- oder Spielstandmigration; Lesestatus für die drei Spielmodi in Einstellungen, Online und RP deaktiviert.
- Vollständige Inventur nutzt jetzt die tatsächliche bilinguale Ladefolge (vorher unterzählte das alte Inventurwerkzeug 104 Orte). 1723 Orte, 1682 mit Position, 41 ohne; 752 Quellenschlüssel; 0 DE/EN-Legendendifferenzen im Entwurf. Die genauere Typinventur zeigt 11 Stuntsprung-Zeilen, davon 9 mit Position, einschließlich separater Gruppennotiz und eines punktlosen Orts. Frühere Zählung mit zehn verorteten Sprüngen korrigiert.
- `npm run test:unit`: 27 Node- und 29 Python-Tests bestanden. `npm run check` und `npm run check:webkit`: Routing, Syntax, DE/EN-Inventur, 131 Kachelpakete, 11774 Zoomzuordnungen, Roadmap, Recherche, Build und Größenbudget bestanden. Die ersten beiden Prüfungen endeten jeweils mit 1 Fehler, 0 Warnungen wegen fehlender Browser-Executables. Danach Chromium 152.0.7977.0 aus dem Paket `@sparticuz/chromium@152.0.0` über die konfigurierte npm-Registry isoliert verfügbar gemacht. `CHROMIUM_PATH=/tmp/chromium npm run check`: **0 Fehler, 0 Warnungen** (Exit 0), PC/iPad/iPhone DE+EN, 19 Ansichten, Karten-/Guide-Regression, Offline und Barrierefreiheit bestanden. WebKit fehlt weiterhin (1 Fehler, 0 Warnungen), auch nach Downloadversuch. Keine Veröffentlichung.
- Recherche: 3 Kandidaten ohne Koordinate, 0 neue veröffentlichte Orte/Pins. Keine Änderung an Kacheln, bestehenden Spielstands-IDs, `nachtrag.js` oder `lage.js`.
- P2-Routinganalyse nur vorbereitet (nicht im ausgelieferten Worker): [Audit und Kandidat](../research/routing/), weitere Abnahme nach den P1-Story-Registern.

### Zielkorrektur: Developer Kit (gleicher Draft)

Der Auftrag wurde präzisiert: RP-Verwaltung (Charakter-, Server- und Wirtschaftsverwaltung) ist nicht gewünscht. Die nicht veröffentlichte Architektur wurde entsprechend auf lesende Story-/Online-Kontexte und den unabhängigen [Developer Kit](DEVELOPER_KIT.md) umgestellt. Der Export prüft 1723 Guide-Datensätze, 1682 Positionen und 390 von Ortsdaten referenzierte Quellen. Eigene und belegte Guide-Daten werden selektierbar, nicht Spielassets oder angebliche Native-IDs. Keine Änderung an Story-Spielständen, Kartenpunkten oder Kacheln. Die vorangehenden Testergebnisse sind historische Ergebnisse des älteren Drafts. **Neue Abnahme:** 28 Node- und 29 Python-Tests (57/57), beide JSON-Schemata per Draft-2020-12-Validator am tatsächlichen Export und Beispielmanifest geprüft, eigenständiger Modul-Consumer kompatibel. Chromium 152.0.7977.0: `npm run check` 0 Fehler/0 Warnungen, alle sechs Geräte-/Sprachprofile inklusive Karten-, Guide-, Offline- und Barrierefreiheitsprüfungen. `npm run check:webkit` 1 Fehler/0 Warnungen (Browser-Executable fehlt); kein Merge/Publish. Build 173 Dateien, 87.4 MiB. Tagesautomation auf Developer Kit umgestellt.
