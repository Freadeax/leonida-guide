# Rechercheformat

## Aktives Schema v0.3

Ein Batch enthält **eigene, zweisprachige, konkrete Angaben**, keine kopierten
Artikel, fremden Kartenregister, Rohscreenshots oder geratenen Koordinaten.
Die Verarbeitung erfolgt wie beschrieben in [Wartung 0.3](../docs/MAINTENANCE_V3.md).

JSON-Wurzel:

| Feld | Typ und Regel |
| --- | --- |
| `schema_version` | Ganzzahl `3` |
| `batch_id` | Eindeutige stabile Kennung (Buchstaben/Ziffern, Punkt/Bindestrich/Unterstrich; maximal 128 Zeichen); kein Replay |
| `date` | ISO-Datum YYYY-MM-DD |
| `base_site_sha256` | SHA-256 aus aktueller Werkzeug-Inventur |
| `sources` | Objekt nach Quellen-ID; mindestens eine, sämtliche Quellen werden verwendet |
| `entries` | Objekt nach Nachtragskategorie (auch leer bei reinen Korrekturen) |
| `corrections` | Optionale Liste Ortskorrekturen |
| `positions` | Optionale Liste Positionsänderungen |
| `list_corrections` | Optionale Liste Textkorrekturen an Listeneinträgen des Nachtrags |
| `duplicate_reviews` | Optionales Objekt `review_id: begruendeter Prüfvermerk` aus dem Planbericht |

### Quelle

Jede Quelle benötigt `name`, öffentliche HTTPS-`url`, `grade` (A:
Primärbeleg, B: tatsächlich unabhängig bestätigt), `accessed` (Abrufdatum),
`kind` (official/editorial/video/community/own-test), `platform`,
`version`, `locator` (Fundabschnitt oder Videozeitstempel) und
`evidence` (eigene präzise Belegbeschreibung). Optional `published` als
ISO-Datum. Falls Plattform oder Version nicht gesichert sind, ausdrücklich
`unknown` angeben; keine Behauptung über ungesicherte Versionen daraus ableiten.
Unsichere Stufen C/D verbleiben außerhalb freigegebener Batches.
Ein Community-Bericht ist nicht automatisch Grad B. Quellen-ID-Kollisionen
mit abweichendem Namen/URL werden abgelehnt. Vollständige Metadaten verbleiben
in der Batchdatei; der bestehende UI-Quellenbestand erhält Name und URL.

### Neue Einträge

Jeder Eintrag enthält die unten angegebenen Textfelder auf Deutsch und in
`en` mit exakt denselben Schlüsseln, sowie `src` (Liste der Batch-Quellen-IDs).
Keine zusätzlichen willkürlichen Felder. Für die Quellenlage `q` gilt:
`e` Einzelbeleg, `m` mehrere Belege, `u` widersprüchliche Belege.
Bei `m/u` verlangt das Werkzeug mindestens zwei Quellhosts; dies allein
ist noch kein Nachweis unabhängiger Quellen.

| Kategorie | DE/EN-Textfelder | Weitere Angaben |
| --- | --- | --- |
| orte | n, r, t | id, k, typ, q; optional at |
| tipps | thema, t | — |
| glitches | n, t | q, status (aktiv/behoben/unklar); optional at |
| bugs | n, loesung | schwere (kritisch/mittel/gering), plattform |
| autos, lager | titel, text | q; optional at |
| patches | inhalt | version, datum, plattform |

Für einen neuen Ort sind bestehender `k`- und `typ`-Wert Pflicht. `id`
wird nie wieder geändert. `at` kann eine existierende oder gemeinsam
gestagte Orts-ID referenzieren, nicht sich selbst oder einen Kreis. Kein
`p` oder `g` in den Einträgen – Positionen werden separat belegt.
`verpassbar`/`jagd` und Änderungen vorhandener Listeneinträge werden
vorerst nicht automatisch importiert (siehe Wartungsdoku).

### Korrektur eines vorhandenen Orts

- `id`: bestehende stabile ID
- `fields`: zu ersetzende DE-Textfelder aus n/r/t
- `en`: dieselben Felder mit EN-Übersetzung
- `src`: IDs neuer/zusätzlicher Batch-Belege
- `reason`: konkrete Korrekturbegründung
- `expected`: Objekt `{"de": {...}, "en": {...}, "src": [...]}` mit den
  **bisherigen** Textfeldwerten (exakt dieselben Schlüssel) und Quellen-IDs
  aus `inspect`, damit kein fremder Zwischenstand überschrieben wird.

Evidenzergänzung ohne Textänderung: leere `fields` und `en`, aber mindestens
eine tatsächlich neue Quellenreferenz. Kein ID-/Typ-/Kategorie-Wechsel.

### Korrektur eines vorhandenen Listeneintrags

Nur für Einträge, die `public/nachtrag.js` selbst trägt, und nur in den Listen
`tipps`, `bugs`, `autos`, `lager` und `verpassbar`. Einträge aus Basisdateien
(`data.js`, `community.js`), Glitches (Statuszusammenführung nach Namen), `jagd`
und `patches` bleiben gesperrt.

- `section`: eine der fünf Listen
- `fields`: zu ersetzende DE-Textfelder (tipps: thema/t, bugs: n/loesung,
  autos/lager: titel/text, verpassbar: n/t)
- `en`: dieselben Felder mit EN-Übersetzung
- `src`: IDs der Batch-Belege; sie werden an die bisherigen Quellen angehängt
- `reason`: konkrete Korrekturbegründung
- `expected`: `{"de": {...}, "en": {...}, "src": [...]}` mit **allen** Textfeldern
  des Eintrags in beiden Sprachen und seinen bisherigen Quellen. Genau ein
  Nachtragseintrag muss so lauten, sonst bricht der Lauf ab.

Der Eintrag behält Platz, `neu`-Datum und alte Quellen und erhält das Feld
`korrigiert` mit dem Batchdatum. Die Prüfung nach dem Staging verlangt, dass in
DE und EN genau dieser eine Eintrag anders lautet und sonst keine Liste länger,
kürzer oder verändert ist. Für `verpassbar` zeigt die Laufzeit keine Quellen;
die Belege stehen dann nur in der Batchdatei.

### Positionen

- `id`: existierende oder neue Orts-ID
- `p`: Integerpaar [X,Y] im aktuellen Spielraster; kein GPS
- `g`: 0 = ungefähres Gebiet, 1 = in der Ankernähe, 2 = ausgewiesener Kartenanker
- `method`: visual-match, landmark-anchor oder ingame
- `evidence`: eigener konkreter Text, wie die Koordinaten aus dem Beleg
  nachvollzogen wurden (keine Schätzung aus einer bloßen Ortsbeschreibung)
- `src`: belegende Batch-Quellen-IDs
- `expected`: bisherige `{"p":[X,Y], "g":1}` oder
  `{"p":null,"g":null}` ohne vorherige Position
- `anchor`: benannter Kartenanker bei `g=2` (Methode landmark-anchor).
- `region`: Gebietsname, Pflicht bei `g=0`.

Die Kacheln müssen für alle Zoomstufen 0–6 existieren. Ein exakter Kartenanker
ist nicht gleichbedeutend mit einer bestätigten Ingame-Fundposition. Staging
baut die Straßenzugänge neu im temporären Verzeichnis auf. Überschreibt eine
spätere Datenebene die gewünschte Position, wird der Batch abgebrochen.

## Legacy-Schema v0.2

Vorhandene alte Batches bleiben unverändert und werden nicht als 0.3
umdeklariert. Format: `batch_id`, `date`, `sources` (name, url, grade,
accessed, evidence), `entries` nach Kategorie mit `en` und `src`.
Keine Koordinaten/at-Verweise, keine neuen Orte oder Bestandskorrekturen in 0.2.
Die älteren Werkzeuge sind nur für dieses alte Format vorgesehen.
