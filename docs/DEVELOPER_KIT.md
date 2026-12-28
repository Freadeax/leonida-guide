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
