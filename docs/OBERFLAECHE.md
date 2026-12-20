# Leonida Guide · Oberfläche und Module

## Orientierung

Ohne Fragment öffnet die Seite die Übersicht. Alle bisherigen Direktlinks bleiben erhalten. Auf dem Handy führt die untere Leiste zu Start, Karte, Suche, Meine Tour und Mehr. Am Desktop stehen die Module in einer gruppierten Seitenleiste. Die Kartenansicht verkleinert die Navigation, damit die Karte möglichst viel Platz erhält.

| Ansicht | Einsatz |
| --- | --- |
| [Start](https://freadeax.github.io/leonida-guide/#start) | Nächste offene Pflichtmission nach Reihenfolge der Guide-Liste, vier Fortschrittsanzeigen, Schnellzugriffe und letzter Datennachtrag. |
| [Suche](https://freadeax.github.io/leonida-guide/#suche) | Fundorte, Missionen, Codes, Cheats, Tipps einschließlich Bugs und Glitches, Patches, Fahrzeug- und Lagertipps, Jagdtiere, 100-%-Ziele und Trophäen. Die Suche versteht auch X/Y und Rasterfelder. |
| [Meine Tour](https://freadeax.github.io/leonida-guide/#tour) | Orte merken, sortieren, abhaken, auf der Karte anzeigen oder entfernen. Die Notiz gehört zum aktiven Guide-Profil. |
| [Fortschritt](https://freadeax.github.io/leonida-guide/#bilanz) | Kapitel und Fundortkategorien öffnen. Die vier Zähler verwenden die bestehenden Haken und die manuell gepflegte 100-%-Liste. |
| [Alle Bereiche](https://freadeax.github.io/leonida-guide/#mehr) | Vollständiges Verzeichnis und Sprachwechsel. |

## Hinweise zur Benutzung

- Strg+K bzw. Cmd+K öffnet die Suche. Mehrere Wörter dürfen an unterschiedlichen Stellen im Eintrag vorkommen. Ein Klick öffnet den passenden Eintrag. Esc im Suchfeld entfernt Suchtext und Kategorie.
- Die Suchergebnisse schließen bei aktivem Spoilerschutz spätere Missionen und verborgene Story-Trophäen aus. Freitexte anderer Module können Handlungshinweise enthalten.
- „Zur Tour“ steht im Kartenfenster, in den Ortsdetails und bei Fundorten in der Suche bereit. Bei „Tour auf Karte“ steht die Zahl für die Reihenfolge. Ein Plus kennzeichnet mehrere Stopps mit identischen Koordinaten. Antippen öffnet die Auswahl.
- Die Verbindungslinien sind Luftlinien zwischen den vorhandenen Koordinaten. Ein Eintrag ohne Kartenposition oder Anker unterbricht die Linie. Die Distanz erscheint nur bei durchgehender Zuordnung. Gestrichelte Umrandungen bezeichnen ungefähre oder nahe Positionen.
- Haken für Tour und Fundorte sind identisch. Entfernen eines Stopps behält den Haken bei. Unter Spielstand lassen sich Tour und Notiz mit dem Profil exportieren und importieren. Der Guide liest keine Konsolenspielstände aus.

## Wartung

Die Routen stehen in `public/index.html`. `public/guide.js` ergänzt die Ansichten, die Suchziele und die Kartenebene. `public/guide.css` definiert das Layout. Das Panorama ist eine lokale SVG-Grafik ohne externe Abfragen. Das bestehende Speicherformat erhält die optionalen Felder `tour` (Liste von Orts-IDs) und `notiz` (Text). Ältere Exporte bleiben lesbar.

Die Browserprüfungen in `scripts/guide-check.mjs` und `scripts/map-check.mjs` prüfen unter anderem Navigation, Haken, Suchtreffer, Tourreihenfolge, Neuladen, Kartenwechsel und Profilimport.
