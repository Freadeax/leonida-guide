# Leonida Guide · Oberfläche und Module

## Orientierung (Oberfläche v14 „Vice“, 29.12.2026)

Ohne Fragment öffnet die Seite die Übersicht. Alle bisherigen Direktlinks (`#missionen`, `#fundorte` …) bleiben erhalten.

Die Navigation hat vier feste Ziele (Start, Karte, Suche, Meine Tour) und drei Sammelbereiche:

| Sammelbereich | Reiter in der Kopfleiste |
| --- | --- |
| Story | Missionen, Fortschritt, 100 %, Trophäen |
| Welt | Fundorte, Geld, Autos & Lager, Jagd & Angeln, Fahndung |
| Wissen | Tresore & Codes, Cheats, Tipps & Glitches, Neu & Patches |

- PC und iPad quer (ab 900 px Breite): schmale Leiste links, immer gleich, auch in der Karte. Unten in der Leiste steht der Spielstand.
- iPad hochkant (600–899 px): untere Leiste mit festen Zielen, Sammelbereichen und Spielstand.
- Handy: untere Leiste mit Start, Karte, Suche, Meine Tour, Mehr. „Mehr“ zeigt alle Bereiche und den Sprachwechsel.
- Innerhalb eines Sammelbereichs wechseln die Reiter unter bzw. in der Kopfleiste zwischen den Ansichten.

### Schneller bewegen und arbeiten (v14.1, `public/schnell.js`)

| Hilfe | Wo | Was sie tut |
| --- | --- | --- |
| Sprungfenster | Lupe in der Kopfleiste, Strg/⌘+K, `/` | Springt zu Bereichen, Orten und Missionen; leer zeigt es „Zuletzt geöffnet“ und „Zuletzt besucht“. Die letzte Zeile übergibt die Eingabe an die volle Suche. |
| Zurück | Pfeil in der Kopfleiste | Geht zur vorherigen Ansicht, ohne Verlauf zum Start. |
| Leseposition | automatisch | Jede Ansicht steht beim Zurückkommen wieder an derselben Stelle (bis zum Neuladen). |
| Inhalt | Arbeitsleiste unten rechts, Taste I | Liste der Abschnitte der Seite; zugeklappte Gruppen werden beim Sprung geöffnet. |
| Nächstes offen | Arbeitsleiste, Taste N | Springt zum nächsten nicht abgehakten Eintrag unterhalb der aktuellen Stelle. |
| Nach oben | Arbeitsleiste | Ersetzt den früheren Knopf `.to-top`. |
| Weitermachen | Startseite | Zuletzt besuchte Bereiche und zuletzt geöffnete Orte. |
| Tasten 1–7 | PC | Ziele der Leiste von oben nach unten. |

In der Karte bleibt die Kopfleiste absichtlich ausgeblendet, damit die Karte die volle Höhe behält. Stattdessen gibt es dort zwei kleine Bauteile aus `schnell.js`:

| Hilfe | Wo | Was sie tut |
| --- | --- | --- |
| Zurück | Pfeil links neben der Kartensuche | Erscheint nur, wenn man aus einer anderen Ansicht in die Karte gekommen ist, und geht dorthin zurück. |
| Springen | Arbeitsleiste der Karte | Öffnet das Sprungfenster (wie Strg/⌘+K). |
| Nächstes offen | Arbeitsleiste der Karte, Taste N | Öffnet den nächstgelegenen eingeblendeten, noch nicht gefundenen Ort ab der Kartenmitte; jeder weitere Druck nimmt den nächsten. Filter der Legende und Spoilerschutz gelten. |
| Ganze Karte | Arbeitsleiste der Karte | Schließt das Ortsfenster und zeigt ganz Leonida. |

Ab 1100 px Breite steht die Arbeitsleiste der Karte beschriftet unten rechts neben den Zoomknöpfen. Darunter (iPad hochkant, Handy) sind es drei runde Knöpfe über den Zoomknöpfen, die keine zusätzliche Zeile belegen. Solange das Koordinatenfeld offen ist und bei sehr niedriger Fensterhöhe (unter 510 px) ist sie ausgeblendet.

`schnell.js` umhüllt `zeige`, `guideBar`, `detail` und `RENDER.start` und muss deshalb nach `compass.js` und vor dem Startaufruf geladen werden. Der Verlauf steht in `localStorage` unter `leonida-verlauf` (höchstens acht Bereiche und acht Orte) und gehört nicht zum Spielstand oder Export.

Gestaltung: `public/vice.css` lädt als letztes Stylesheet und legt Farben (`--bg`, `--pink`, `--tuerkis`, `--glow`), die Überschriftenschrift (`--display`, nur Systemschriften) und alle Bauteile fest. Bewegung gibt es nur in der Navigation. Ältere Regeln in `index.html`, `guide.css` und `karte.css` regeln weiter die Anordnung; Farb- und Formänderungen gehören nach `vice.css`.

| Ansicht | Einsatz |
| --- | --- |
| [Start](https://freadeax.github.io/leonida-guide/#start) | Nächste offene Pflichtmission nach Reihenfolge der Guide-Liste, vier Fortschrittsanzeigen, Schnellzugriffe und letzter Datennachtrag. |
| [Suche](https://freadeax.github.io/leonida-guide/#suche) | Fundorte, Missionen, Codes, Cheats, Tipps einschließlich Bugs und Glitches, Patches, Fahrzeug- und Lagertipps, Jagdtiere, 100-%-Ziele und Trophäen. Die Suche versteht auch X/Y und Rasterfelder. |
| [Meine Tour](https://freadeax.github.io/leonida-guide/#tour) | Orte merken, sortieren, abhaken, auf der Karte anzeigen oder entfernen. Die Notiz gehört zum aktiven Guide-Profil. |
| [Fortschritt](https://freadeax.github.io/leonida-guide/#bilanz) | Kapitel und Fundortkategorien öffnen. Die vier Zähler verwenden die bestehenden Haken und die manuell gepflegte 100-%-Liste. |
| [Alle Bereiche](https://freadeax.github.io/leonida-guide/#mehr) | Vollständiges Verzeichnis und Sprachwechsel. |

## Hinweise zur Benutzung

- Missionen, Stand festlegen: Kapitel wählen, eine Mission abhaken oder in einer aufgeklappten Mission „Bis hierher erledigt“. Ein Haken in Kapitel 3 belegt alle Hauptaufgaben aus Prolog, Kapitel 1 und 2. Optionale Aufgaben bleiben offen, weil sie verpasst worden sein können. „Letzten Schritt zurücknehmen“ macht genau einen Schritt rückgängig. Das Kapitel lässt sich nicht unter den Stand der Haken stellen. Logik: `public/fortschritt.js`, Tests `tests/fortschritt.test.mjs`, Browserprüfung am Ende von `scripts/guide-check.mjs`.
- Missionen, Ordnung: je Kapitel „Hauptaufgaben“ und „Optionale Aufgaben“ getrennt mit eigenen Zählern; „Spielreihenfolge“ zeigt die frühere durchgehende Liste. Die Wahl wird gespeichert (`S.einst.mReihe`).
- Strg+K bzw. Cmd+K öffnet die Suche. Mehrere Wörter dürfen an unterschiedlichen Stellen im Eintrag vorkommen. Ein Klick öffnet den passenden Eintrag. Esc im Suchfeld entfernt Suchtext und Kategorie.
- Die Suchergebnisse schließen bei aktivem Spoilerschutz spätere Missionen und verborgene Story-Trophäen aus. Freitexte anderer Module können Handlungshinweise enthalten.
- „Zur Tour“ steht im Kartenfenster, in den Ortsdetails und bei Fundorten in der Suche bereit. Bei „Tour auf Karte“ steht die Zahl für die Reihenfolge. Ein Plus kennzeichnet mehrere Stopps mit identischen Koordinaten. Antippen öffnet die Auswahl.
- [Straßenrouten](ROUTING.md) zeigen Etappen, Zufahrten und Abzweigungen. Luftlinie bleibt als eigener Modus verfügbar.
- Haken für Tour und Fundorte sind identisch. Entfernen eines Stopps behält den Haken bei. Unter Spielstand lassen sich Tour und Notiz mit dem Profil exportieren und importieren. Der Guide liest keine Konsolenspielstände aus.

## Wartung

Die Routen stehen in `public/index.html`. `public/guide.js` ergänzt die Ansichten, die Suchziele und die Kartenebene. `public/guide.css` definiert das Layout, `public/vice.css` das Erscheinungsbild. Die Sammelbereiche stehen in `groups` in `public/guide.js`; ein Navigationsknopf mit `data-hub` gilt für alle Ansichten seines Bereichs. Das Panorama ist eine lokale SVG-Grafik ohne externe Abfragen. Das bestehende Speicherformat erhält die optionalen Felder `tour` (Liste von Orts-IDs) und `notiz` (Text). Ältere Exporte bleiben lesbar.

Die Browserprüfungen in `scripts/guide-check.mjs` und `scripts/map-check.mjs` prüfen unter anderem Navigation, Haken, Suchtreffer, Tourreihenfolge, Neuladen, Kartenwechsel und Profilimport.
