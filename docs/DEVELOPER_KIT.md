# Leonida Developer Kit

**Zielkorrektur 27.12.2026:** Leonida ist ein Helfer und eine wiederverwendbare Wissens-/Datengrundlage für spätere eigenständige Anwendungen, Module oder Mods. Es ist **keine RP-Verwaltungssoftware**. Keine Charakterprofile, Serverberufe, Serverwirtschaft oder Fraktionsverwaltung im Produkt. Auch keine automatische Extraktion fremder Spielassets, keine Spielmodifikation und keine erfundene GTA-VI-Mod-API.

## Was bereits funktioniert

`tools/developer_export.mjs` liest den tatsächlichen zweisprachigen Guide-Bestand über die geprüfte Wartungsinventur. Es greift weder auf installierte Spiele noch auf externe Kartendatenbanken zu. Der Export funktioniert unabhängig von Online oder einer eventuell später verfügbaren Modding-Plattform.

```sh
# Eingabedaten prüfen, nichts schreiben
npm run devkit -- --check

# Einzelnen Guide-Datensatz als JSON ausgeben
npm run devkit -- --id jason-haus

# Mehrere bestehende IDs oder eine gesamte Kategorie
npm run devkit -- --id jason-haus --id paynspray-laperle
npm run devkit -- --category samm --positioned --output /tmp/leonida-collectibles.json

# Bestehende Guide-Datensätze, explizit vollständig
npm run devkit -- --all --output /tmp/leonida-reference.json

# Unabhängiger Consumer (Beispiel)
node devkit/sample-consumer.mjs /tmp/leonida-reference.json
node devkit/module-contract.mjs devkit/sample-module.json /tmp/leonida-reference.json
```

Der Export enthält eindeutige unveränderte Legacy-IDs und Namensraum-ID, DE/EN-Namen und Typen, Kategorie, Gebiet, verknüpfte Orts-ID, Kartenkoordinate, Genauigkeitsstatus, Quellen und deren bisherigen Prüfstatus. Filter dürfen kombiniert werden; `--all` ist explizit. Neue Ausgabedateien müssen außerhalb des Projekts liegen; existierende Dateien werden nicht überschrieben. Ohne `--output` schreibt das Werkzeug JSON auf stdout (bei Skripten direkt `node tools/developer_export.mjs ...` oder `npm run --silent devkit -- ...` benutzen).

### Vertrag und Grenzen

- [Exportschema v1](../devkit/guide-export.schema.json) und [Modulmanifest (Planungsvertrag)](../devkit/module-manifest.schema.json) definieren die Schnittstelle, nicht GTA-VI-APIs. Die Laufzeitvalidierung im Exportwerkzeug kontrolliert zusätzlich IDs, Quellenverweise, Struktur, Koordinaten und SHA-256 des Record-/Quellinhalts. Der Hash ist ein Änderungsfingerabdruck, keine Signatur oder Echtheitsprüfung.
- Die Export-ID `leonida:place:<bestehende-ID>` ist stabil und **kein** Modelname, Hash, Spawnname oder Rockstar-Identifier. `engineReference` und `gameVersion` sind derzeit `null`.
- Nur das Kartenreferenzsystem ist nachgewiesen. X/Y beziehen sich auf das bestehende Guide-Raster; Z ist unbekannt. `map-anchor` bedeutet Kartenanker, nicht präzise Engine-/Spawnkoordinate. Keine GPS-Daten und keine automatische Umrechnung in eine imaginäre Mod-API.
- Quellen bleiben erhalten; ein alter HTTP-Audit ist keine aktuelle Faktenprüfung. Bei ausgewählten Datensätzen werden nur benötigte Quellen beigelegt. Ortsverweise können auf außerhalb des gefilterten Exports befindliche Guide-IDs zeigen.
- Quell- und Lizenzhinweise (GTADB CC BY 4.0, Guide-Repository und zugehörige externe Quellen) bleiben im Bundle; keine pauschale Lizenz für Spielassets oder Fremdinhalte. Keine Kacheln, Meshes, Audio, Animationen, Texturen, Spielskripte, Level-Geometrien oder Spielstand-/Nutzerdaten im Paket.
- Das JSON ist ein **Referenzdatenexport**. Keine künstliche Mod-Freigabe, keine Spielintegration und kein Download fremder Dateien.

## Ausbau in Phasen

1. **Datenkern:** Story-Register vervollständigen; eindeutige Entitäten (z. B. Fahrzeug, Gegenstand, Fundort, Gebäude-Referenz) von Vorkommen trennen; Belege und Version pro Feld; unbekannt bleibt null.
2. **Developer Catalog:** Such- und Filter-API, taxonomische Kategorien, Export einzelner Entity- und Location-Datensätze, CSV/JSON-Adapter, Änderungshistorie, optional eigenständige Schema-/Versionierungswerkzeuge. Lizenz- und Herkunftsmetadaten pro Datensatz/Asset. Keine Inhalte aus einer fremden Kartendatenbank neu abgreifen.
3. **Modul-Entwicklung:** Eigene unabhängige Werkzeuge mit gemeinsamem Vertrag (z. B. Marker-/Routenplaner, Fahrzeug- oder Item-Referenz, Editor mit Datenvalidierung, Testfixture-Generator). Export validieren, dann in das eigene Projekt einbinden. Der Modulmanifest-Vertrag wird bereits durch `devkit/module-contract.mjs` validiert. Ein eigenständiges Datenmodul kann passende Referenzdaten konsumieren; fehlende Kategorien oder native Koordinaten blockieren die Kompatibilität, Runtime-Adapter bleiben unabhängig von vorhandenen URLs ausdrücklich gesperrt. Exit 2 bedeutet Kompatibilitätsblocker, Exit 1 ungültiges Format.
4. **Spätere Runtime-Adapter:** Erst wenn offizielle oder verlässlich dokumentierte zulässige Plattform/Runtime, Version, Koordinatensystem und Schnittstelle tatsächlich existieren. Exportdaten auf dokumentierte Engine-IDs abbilden, nur mit konkreten Belegen bzw. autorisierten eigenen Dateien. Adapter getrennt je Runtime; keine Story-/Online-Vermischung, kein RP-Verwaltungssystem. Keine automatischen Spielaktionen, kein Auslesen gesperrter Dateien, keine DRM-/Anti-Cheat-Umgehung.

Für eigene bzw. zur Nutzung freigegebene 3D-Modelle kann später ein reines Referenz-/Assetmanifest mit Lizenz, Provenienz und Dateipfad ergänzt werden. Es werden keine GTA-Modelle nachgebaut oder aus Spielarchiven extrahiert.

## Prüfnachweis 27.12.2026

- 7 Exporttests + 6 Modulvertragstests, sämtliche 57 Node-/Python-Unit-Tests grün.
- Vollständiger Referenzexport: 1723 Datensätze, 1682 mit Guide-Position, 390 benötigte Quelleneinträge. Das Gesamtquellenregister hat 752 Schlüssel; nicht alle werden von Orten referenziert.
- JSON-Schemata (Draft 2020-12) geprüft und mit vollständigem Export/Beispielmanifest validiert; Beispielconsumer kompatibel. Kein Spiel-/Runtime-Test.
- Chromium 152: sechs Geräte-/Sprachkombinationen, 19 Ansichten pro Kombination, Karte, Offline und Barrierefreiheit: 0 Fehler/0 Warnungen. WebKit-Executable fehlt; keine Freigabe zur Veröffentlichung.

## Developer Catalog v1 – technische Vorbereitung (28.12.2026)

Der [Katalogvertrag](../devkit/developer-catalog.schema.json) kapselt den unveränderten Guide-Export v1 (`guide.records` = Guide-Vorkommen, keine gezählten einzigartigen Spielobjekte) und ergänzt explizite Entitäten sowie referenzielle Links. Drei bewusst kleine Beispiele aus vorhandenen Guide-Daten (`entity-registry.json`): Jasons Haus, Foiled (zwei Lesestellen) und '64 Mamba GT (Fahrzeugreferenz, keine Schrottteile als Fahrzeugvorkommen). Der Link `alternate-copy` dokumentiert die bestehende redaktionelle Zuordnung, nicht eine neue unabhängige Ingame-Bestätigung. Alle anderen Guide-Einträge bleiben ohne Entitätszuordnung, statt Namen automatisch zusammenzuführen.

```sh
npm run catalog -- --check
node tools/developer_catalog.mjs --all > /tmp/leonida-catalog.json
node tools/developer_catalog.mjs --id c-foiled > /tmp/leonida-foiled.json
node devkit/catalog-sample-consumer.mjs /tmp/leonida-catalog.json
# Der vorhandene Modulvertrag konsumiert weiterhin catalog.guide im v1-Format.
```

Vertrag: Eigene stabile ID `leonida:entity:<id>`; Vorkommen behalten `leonida:place:<id>`. Jede Zuordnung verweist auf die exakten bisherigen DE/EN-Namen und Quellen; eine umbenannte oder entfernte Guide-ID blockiert den Export bis zur redaktionellen Nachprüfung. Filter behalten Entity-ID und nur die ausgewählten Vorkommen samt Quellen. Feldquellen für Name und Art übernehmen ausschließlich die verknüpften Legacy-Quellen; sie sind kein erneuter Recherchebeleg. Lizenz, Spielversion und Engine-Referenz bleiben `null`, Karte bleibt Guide-Raster. Der Katalogfingerabdruck deckt Guide, Entitäten und Statistik ab. JSON Schema und JS-Vertragsvalidierung ergänzen einander; der JS-Check erzwingt insbesondere referenzielle Integrität, Quellenabschluss und Fingerabdruck. Der Gesamtbestand besitzt 1.723 Guide-Vorkommen, 1.682 positioniert; 3 Beispielentitäten mit 4 zugeordneten und 1.719 noch unzugeordneten Vorkommen. Diese P2-Vorbereitung erzeugt keine neuen Spielinhalte und ist keine P2-Freigabe.

## Developer Catalog v2 – aus den Registern gebaut (29.12.2026)

Der Katalog v2 wird **aus den Registern gebaut** statt von Hand gepflegt. Die Register unter `research/` bleiben die einzige Stelle, an der Inhalte geändert werden; ein kleiner Übersetzer je Register (`devkit/register-adapters.mjs`) bringt die Einträge in eine gemeinsame Form. v1 bleibt unverändert daneben bestehen. Der Katalog wird bei Bedarf erzeugt, nicht eingecheckt und berührt `public/` nicht.

```sh
npm run catalog:v2 -- --check
node tools/developer_catalog_v2.mjs --all > /tmp/leonida-catalog-v2.json                      # nur Verzeichnis (wie v1)
node tools/developer_catalog_v2.mjs --all --include-candidates > /tmp/leonida-catalog-v2.json # mit Register-Kandidaten
node devkit/catalog-v2-sample-consumer.mjs /tmp/leonida-catalog-v2.json
```

Drei Bausteine ([Schema v2](../devkit/developer-catalog-v2.schema.json), Vertragsprüfung `devkit/catalog-v2-contract.mjs`):

| Baustein | Inhalt |
|---|---|
| Entität | `id`/`uid`, `kind` (grobe Art), `subtype` (z. B. `card`), `name` DE/EN, `group` (Kartensatz), `variant`, `verification`, `grade`, `origin` |
| Vorkommen | `type: "guide"` = Verweis auf einen bestehenden Guide-Datensatz (`leonida:place:<id>`), oder `type: "candidate"` = Gebiet und Ortsbeschreibung DE/EN aus dem Register, `position` immer `null` |
| Beleg | `evidence[]` je Kandidaten-Vorkommen, verweist auf `sources[]` (`research:<Schlüssel>`) mit Leseart und Abrufdatum |

Regeln:

- **Kennungen:** Die Register-ID wird unverändert übernommen (`leonida:entity:story.card.<set>.<name>.<variante>`), es gibt keine zweite umgeformte Kennung. Die v1-Kennungen bleiben gültig. Verbindlich werden die Kennungen erst, wenn ein eigenständiges Modul sie nutzt; davor ist Philipps Zustimmung einzuholen.
- **Prüfstand:** Verzeichnis-Entitäten `legacy-guide-reference`, Register-Entitäten `candidate-read`. `ingame-reported` ist vorgesehen, wird aber noch von keinem Übersetzer vergeben. Ohne `--include-candidates` enthält der Export keine Kandidaten.
- **Alt-IDs:** `legacy_ids` des Registers werden zu Guide-Vorkommen mit `relation: "register-match"`. Das ist die Zuordnung des Registers, keine redaktionelle Entscheidung über `reference`/`alternate-copy`. Eine Alt-ID, die im Bestand fehlt, bricht den Lauf ab.
- **Unbekannt bleibt leer:** `license`, `engineReference`, `gameVersion` sind `null`; kein Kandidat erhält eine Position; die Belegstufe (`grade`) wird unverändert übernommen. Konflikte stehen als Anzahl je Register in `registers[]`, entschieden wird im Register.
- Neue Orte gelangen weiterhin nur über den Wartungskern v0.3 in den Guide, nicht über den Katalog.

Stand nach Schritt 2 (alle vier Register, gemessen auf `main` e6fe4b7): 909 Entitäten (3 Verzeichnis, 480 Karten, 100 Körbe, 130 Sprünge, 66 Waffen, 130 Waffenvarianten), 276 mit Guide-Vorkommen, 289 Guide-Verweise auf 256 verschiedene Guide-Datensätze, 928 Kandidaten-Vorkommen, 127 Recherchequellen aus 21 Registerdateien. Zwei Übersichtsdateien ohne Einträge (`sets-overview.json`, `collections.json`) haben bewusst keinen Übersetzer. Folgeschritte: Wirtschaftsdaten als eigener Baustein „Aussage“; Filter, CSV und Beispielmodul. Das ist keine P2-Freigabe.

### Besonderheiten je Register (Schritt 2)

| Register | Entität | Vorkommen | Hinweis |
|---|---|---|---|
| Körbe (`hoop`) | ein Korb, `kind: activity-reference`, Gruppe = County | ein Kandidat mit Gebiet und Ortsbeschreibung DE/EN | Körbe haben keinen Eigennamen: der Name wird aus Gebiet und Ortsmarke gebildet (`nameDerived: true`). Die Ortsmarke steht im Register nur einmal und wird in DE und EN gleich übernommen. |
| Sprünge (`stuntjump`) | ein Sprung, Name = Ingame-Name | ein Kandidat; `locator` = Startpunkt, falls eine Quelle ihn nennt, sonst `null` (22 Sprünge) | Richtung, Landung und Zusatzaufgabe bleiben im Register. |
| Waffen (`weapon`, `weapon-variant`) | Grundwaffe und jede Variante je eine Entität; Variante verweist über `attributes.baseEntityId` auf die Grundwaffe; Gruppe = Waffenklasse | der Erwerb als Kandidat ohne Gebiet (`region: null`, `occurrenceKind: acquisition-<art>`) | Preis und Erwerbsart stehen in `attributes`. |

- Ein Kandidaten-Vorkommen hat mindestens Gebiet oder Ortsbeschreibung; beides zugleich darf nicht fehlen.
- Belege der Körbe nennen die Art der Zuordnung des Registers (`match-basis`, `match-eindeutig`, `match-ausschluss`, `match-unsicher`); „kein Eintrag“ ist kein Beleg.
- Alt-IDs behalten die Einstufung des Registers in `match` (`eindeutig`, `unsicher`, `sammelnotiz`). Nur `eindeutig` ist eine feste Zuordnung.
- Quellenkürzel wie `pp` kommen in mehreren Registern mit verschiedenen Seiten vor. Bei Körben und Sprüngen trägt die Quellen-ID deshalb den Bereich (`research:hoop.pp`, `research:stuntjump.pp`).

### Aussagen (Schritt 3, Wirtschaft)

Wirtschaftsdaten sind keine Dinge mit Fundort, sondern Aussagen über Preise, Bedingungen und Grenzen. Der Katalog führt sie in `claims[]` neben den Entitäten; Quelle ist `research/economy-catalog-2026-12-29/economy.json`, Übersetzer `adaptEconomy`.

| Feld | Inhalt |
|---|---|
| `id` / `uid` | Register-ID unverändert, `leonida:claim:<id>` (z. B. `leonida:claim:eco.randy.payout`) |
| `topic` | Art laut Register (`randy-mission`, `free-vehicle-sale`, `fence`, …); Randy-Kette und freie Verkäufe bleiben getrennt |
| `statement`, `condition`, `limit` | Text DE/EN |
| `amountUsd` | `{min, max, unit, openEnded}` für Spannen, Obergrenzen und Einzelwerte; sonst `null` |
| `amountInRegisterOnly` | `true`, wenn das Register eine Tabelle oder Beispielliste nennt, die der Katalog nicht vereinfacht |
| `sourcePatch`, `platform`, `glitchDependent`, `evidenceLevel`, `conflicts` | unverändert aus dem Register; `conflicts` ist die Anzahl der dort vermerkten Widersprüche |
| `evidence[]` | gelesene Seiten (`read`) und reine Suchtreffer (`snippet`) getrennt |
| `subjectEntityId` | Verweis auf eine Entität, heute überall `null`: für Händler und Fahrzeuge der Wirtschaft gibt es noch keine Entitäten |

Beträge sind Angaben der Quellen, keine bestätigten Werte. Die in `research/economy-resolution-2026-12-29/` geklärten Widersprüche betreffen die App-Texte; der Katalog liest weiterhin die ursprünglichen Aussagen und deren Konfliktvermerke. Eine Quelle darf statt einer Webadresse auf eine Prüfdatei im Repo zeigen (`research/…`).

Stand nach Schritt 3 (`main` 9ee517c): 31 Aussagen, davon 9 mit übernommenem Betrag, 4 mit Betrag nur im Register, 18 mit Konfliktvermerk; zusammen mit den Registern 909 Entitäten und 148 Recherchequellen aus 22 Dateien.

### Auswahl und CSV (Schritt 4)

```sh
npm run --silent catalog:v2 -- --select --subtype card --group story.cardset.vice-city-narcos > /tmp/narcos.json
npm run --silent catalog:v2 -- --select --subtype hoop --subtype stuntjump --not-in-guide --format csv-entities > /tmp/offen.csv
npm run --silent catalog:v2 -- --select --topic fence --format csv-claims > /tmp/hehler.csv
node devkit/catalog-v2-sample-consumer.mjs /tmp/narcos.json
```

Filter: `--kind`, `--subtype`, `--group` (Gruppen-ID), `--verification`, `--id` (Entität oder Aussage), `--topic` (Aussagen), `--in-guide` / `--not-in-guide`. Alle Bedingungen müssen zutreffen; derselbe Filter mehrfach bedeutet „eines davon“. Filter auf Entitäten wählen keine Aussagen und umgekehrt. Eine unbekannte Kennung bricht ab.

Die JSON-Ausgabe ist ein eigenes kleines Dokument (`leonida.developer-catalog-selection/v2`, `devkit/catalog-v2-select.mjs`): die gewählten Entitäten und Aussagen unverändert, genau die von ihnen zitierten Quellen, der Fingerabdruck des Katalogs, aus dem sie stammt, und ein eigener Fingerabdruck. Guide-Datensätze sind nicht eingebettet; Guide-Vorkommen verweisen über `leonida:place:<id>` auf den Guide-Export. `validateSelection` prüft Zählung, Quellenabschluss und Fingerabdruck ohne den vollen Katalog.

CSV hat eine Zeile je Entität (`csv-entities`, Vorkommen gezählt, erstes Gebiet) oder je Aussage (`csv-claims`); Einzelheiten zu Vorkommen und Belegen stehen nur im JSON. Zeilenende CRLF, Felder mit Komma, Anführungszeichen oder Umbruch in Anführungszeichen.
