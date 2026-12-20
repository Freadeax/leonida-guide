# Straßenrouten und Fundorte

Stand 20. Dezember 2026 · [Tour öffnen](https://freadeax.github.io/leonida-guide/#tour) · [Fundorte öffnen](https://freadeax.github.io/leonida-guide/#fundorte)

## Eine Tour fahren

1. Zwei Orte über „Zur Tour“ hinzufügen. Mit „Auf Karte wählen“ lässt sich die Kartenmitte auch als eigener Punkt übernehmen.
2. Unter „Meine Tour“ die schnellste Fahrt, die kürzeste Strecke oder die Luftlinie wählen. Die drei Straßenfilter lassen sich kombinieren. „Nur offene Stopps“ überspringt abgehakte Orte.
3. Bei vier bis 25 Stopps kann der Planer die Zwischenstopps neu sortieren. Dafür alle Stopps einblenden und einen Straßenmodus wählen. Start und Ziel bleiben fest. Erst „Übernehmen“ ersetzt die Reihenfolge.
4. Eine Etappe öffnen und eine Abzweigung antippen. Auf der Karte führt „Gesamtroute“ zur Übersicht zurück. Rosa folgt Straßen, gelb gestrichelt zeigt im Straßenmodus den Abstand zum Netz. Im Modus Luftlinie verbinden gestrichelte Linien direkt die Stopps.
5. Bei einer Lücke die Filter lockern oder einen erreichbaren Parkplatz am Ufer als eigenen Stopp setzen. Eine Teilsumme umfasst nur berechnete Etappen.

Die Zeit ist eine Schätzung aus den Geschwindigkeiten der Straßendaten. Verkehr, Beschleunigung, Ampeln, Abbiegeverbote ohne Daten, gesperrte Tore und Fußwege fehlen. Der Guide kennt die aktuelle Spielerposition nicht. Hinweise entstehen aus Winkeln, Straßennamen und Rampen. Insbesondere an parallelen Fahrbahnen, Brücken und Tunneln kann bei einem zweidimensionalen Ziel die falsche Zufahrt gewählt werden.

## Wie andere Helfer Informationen aufbereiten

Verglichen wurden öffentlich beschriebene Funktionen und Datenmodelle. Die internen Algorithmen der Websites sind daraus nur teilweise ersichtlich.

| Vorbild | Beobachtung | Umsetzung in Leonida |
| --- | --- | --- |
| [Vice Atlas](https://www.vice-atlas.com/briefings/gta6-interactive-map-guide/) | Merken, abhaken und Notizen pro Pin, Links zu Orten | Drei getrennte Zustände. Ein Ortslink teilt die öffentliche ID. Eigene Punkte bleiben im Profil. |
| [GameMapa](https://gamemapa.com/en/gta-6/guides/gta-6-interactive-map/) | Fortschrittsfilter, offene Punkte und Checkliste | Karte und Fundorte filtern nach tatsächlich verknüpften Sammelzielen. Das ist eine Teilmenge der 100-Prozent-Aufgaben. |
| [GTA PRO](https://gtapro.io/) | Themenbereiche, Abschlussstatus und lokale Sicherung | Ortsdetails führen zu Aktionen, die Sicherung umfasst Tour, Merkliste und Ortsnotizen. |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) | Identifizierbare Datensätze mit Medienbelegen | Verweise verwenden vorhandene Orts-IDs. Keine Übernahme fremder Screenshots. |
| [GetLeonida](https://getleonida.com/en/gta-6/news/our-interactive-leonida-map-is-live/) | Kennzeichnung unsicherer Positionen und unterschiedliche Wege für Auto und Flug | Kartenanker, ungefähre Lage und Quellenlage bleiben getrennt. Luftlinie ist ein eigener Modus. |
| [GTA Codex](https://www.gtacodex.com/guides/how-to-use-the-gta-6-interactive-map) | Wegbeschreibung mit Straßennamen | Anklickbare Abzweigungen führen zum jeweiligen Abschnitt auf der Karte. |
| [LetVR](https://letvr.com/gta6-map/routes/) | Stopps umordnen und Route umkehren | Zwischenstopps nach gerichteten Fahrtkosten sortieren. Auch beim Umkehren neu berechnen. |

## Datenfluss und Grenzen

Die vorhandenen Ortsdaten liefern ID, Koordinaten oder einen verknüpften Anker, Ortsbeschreibung, Quellen und gegebenenfalls Kapitel. Die Zahl der Quellen sagt nichts über die Genauigkeit des Kartenpunkts aus. Eigene Notizen fließen in die lokale Suche ein. Merkliste und Erledigt-Status sind unabhängig. Ein exportiertes Profil enthält auch private Notizen und eigene Koordinaten. Zum Teilen eines einzelnen Fundorts „Ortslink kopieren“ verwenden.

Die Filter „Sammelziele“ und „Mit Sammelziel verknüpft“ lesen IDs aus SAMMELZIELE, SCAN_GRUPPEN und FLAMINGO_ROUTE. Die Filter ändern keine Zähler. Ältere Profile benötigen keine Konvertierung. Die optionalen Profilfelder heißen bookmarks und placeNotes.

## Straßendaten und Nachbau

© [gtadb.org and all contributors](https://github.com/rolux/gtageolib/tree/c79b8b458c16ca8e2a7dc1b31cd84b53c0a030b6/data), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aus routes.json und terrain_10m.bin vom 17.12.2026 entsteht mit `python3 tools/build_roads.py /pfad/zu/gtageolib/data` eine lokale, gefilterte und gerundete Ableitung. Der Konverter prüft beide SHA-256-Werte. Die Lizenz der Quelldaten gilt auch für das Datenpaket.

- 65.483 Knoten und 72.902 Abschnitte. Koordinaten in Dezimetern gespeichert. X nach Osten, Y nach Norden und Z nach oben. Der Browser lädt etwa 3,1 MB erst bei Bedarf.
- Nur gemeinsame Knoten verbinden Straßen. Fahrspuren bestimmen erlaubte Richtungen. Wasser-, Bahn-, Fahrrad- und Flugfeldverbindungen sowie gesperrte Klassen werden ausgefiltert. Straßenpunkte werden auf Segmente projiziert und in Fahrtrichtung eingefügt.
- Die Zugangssuche prüft bis 180 m Entfernung. Ein 10-m-Raster verwirft längere Wasserquerungen näherungsweise. Privat- und Schnellstraßenzugänge werden bei der Auswahl schwächer gewichtet. Bei 1.210 von 1.314 positionierten Orten ergab sich im Standardmodus ein möglicher Zugang. Er garantiert keine durchgehende Verbindung.
- Der Web Worker berechnet einzelne Etappen mit A*. Für die Reihenfolge erstellt Dijkstra eine gerichtete Kostenmatrix. Bis zwölf Stopps wird die beste Reihenfolge per dynamischer Programmierung ermittelt. Bei 13 bis 25 Stopps sucht eine Heuristik durch Umkehren von Teilfolgen nach Verbesserungen. Sie kann bessere oder erreichbare Folgen übersehen.
- `node scripts/road-check.mjs` vergleicht A* mit Dijkstra und prüft unter anderem Einbahnstraßen, Kreuzungen ohne Verbindung, Filter, Wasser, fehlende Ziele und beide Optimierungsverfahren. Jasons Haus bis La Perle ergibt ca. 8,47 km in 339 Sekunden oder 7,86 km in 365 Sekunden. Das sind Modellwerte.
