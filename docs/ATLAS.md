# Leonida 12 · Atlas

[Start](https://freadeax.github.io/leonida-guide/) · [Suche](https://freadeax.github.io/leonida-guide/#suche) · [Karte](https://freadeax.github.io/leonida-guide/#karte) · [Sammeln](https://freadeax.github.io/leonida-guide/#hundert) · [Garage](https://freadeax.github.io/leonida-guide/#autos)

Stand 20. Dezember 2026. Leonida ist ein unabhängiger Guide. Ein Profil hält die eigenen Einträge in diesem Browser fest. Es gibt keine Verbindung zu einem Konsolenspielstand.

## Drei Wege durch den Guide

1. **Einen Fund finden.** Auf der Startseite „Flamingo #12“ antippen. Der Treffer öffnet eine Karte und einen Bildlink. Die Schaltfläche „Umgebung“ wechselt von der Nahansicht mit 100-m-Maßstab zur Übersicht mit 400-m-Maßstab. Für die Orientierung ist Norden oben. Beim nächsten offenen Fund derselben Gruppe steht die Luftlinie. Die Fahrt berechnet „Meine Tour“.
2. **Ein Sammelziel abschließen.** Auf der 100-%-Seite eine Gruppe wählen. Der Planer nimmt offene Haken mit Straßenzugang in die Vorschau. Auf Wunsch lässt sich ein niedrigerer manueller Zähler auf den Stand der einzelnen Haken anheben. Aus einer Zahl allein lässt sich kein Besuch an einem bestimmten Ort ableiten.
3. **Einen Verkauf prüfen.** Unter Autos & Lager Käufer und Angebot einstellen. Der Missionsknopf führt zur Voraussetzung. Ein Haken belegt, was im Guide markiert wurde. Aus dem Missionsdetail geht es zurück zum jeweiligen Käufer. Ein Bildlink führt zur Fahrzeugquelle. Unter Geld lassen sich Ziel, Reserve und Ertrag vergleichen. Die Zahlen werden im aktiven Profil gespeichert.

## Abgrenzung von Fundorten

| Umfang | Ergebnis |
| --- | ---: |
| Einträge mit dauerhafter ID | 1.723 |
| Mit eigener Position | 1.642 |
| Darunter mit möglichem Straßenanschluss im Standardmodus | 1.504 |
| Einträge mit externem Bildverweis | 353 |
| Ohne eigene Koordinate | 81 |
| Davon mit Verweis auf einen anderen Eintrag | 6 |

Die Zählung bezieht sich auf Datensätze. Ein Gebäude kann mehrere Funde enthalten. Ältere unnummerierte Flamingo-Hinweise bleiben erhalten, da bestehende Spielstände auf diese IDs verweisen können. Sie können einen bereits nummerierten Fund beschreiben. Für den Flamingo-Zähler gelten ausschließlich die 125 Nummern. Andere Marker, Quellen und private Notizen beeinflussen den Zähler nicht.

### Koordinaten und Bildquellen

[Open GTA 6 Map von fbritoferreira](https://github.com/fbritoferreira/gta6) stellt die Ortsdaten unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) bereit. Für den Import wurden Namen normalisiert, eindeutige Treffer ausgewählt und zusätzliche Zuordnungen einzeln hinterlegt. In der bereits vorhandenen Ortsliste kamen 224 Positionen hinzu. Bei bestehenden Positionen akzeptiert der Bildabgleich maximal 90 m Differenz. Der Datenimport speichert Namen, IDs, Referenzen und gerundete Punkte. Spielbilder bleiben bei den verlinkten Anbietern.

Die Transformation lautet X = 32x − 16384 und Y = 16384 − 32y. Mit `node tools/build_atlas.mjs /pfad/zu/locations.json` erzeugt man die Auswahl neu. Der Hash des eingelesenen Datenstands steht in der ersten Zeile von `public/atlas-data.js`. Vor dem Übernehmen eines anderen Stands die Treffer einzeln prüfen. Eine Namensgleichheit kann bei mehrfach vorhandenen Läden irreführen.

Die Ortsansicht verwendet die vorhandenen GTADB-Kacheln und zeichnet den Zielpunkt sowie einen Maßstab darüber. Die Richtung zum nächsten bekannten Kartenanker ist bei 20 bis 1.000 m Abstand verfügbar und wird vom Anker zum Fund berechnet. Ein Kreis markiert das Zentrum des Suchgebiets. Höhe, Eingänge, Innenräume und Hindernisse sind darin nicht enthalten.

### Die 125 Nummern

Nummerierung und öffentliche Bildverweise folgen [PowerPyx](https://www.powerpyx.com/gta-6-all-cocaine-flamingo-locations/). In 117 Übersichtsbildern wurde das Wasser anhand der Farbkanäle vom Land abgegrenzt. Für den mittleren Bildausschnitt wurden die Küsten mit dem 10-m-Geländeraster von [gtadb.org and all contributors](https://github.com/rolux/gtageolib) unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) verglichen. Das Verfahren setzt einen zentrierten Kartenzeiger, Nordausrichtung und einen einheitlichen Maßstab von ungefähr 5,59 Spielmetern je Bildpixel voraus. Für die blassen Belpoint-Karten wurde die Farbschwelle angepasst. Die höchste normierte Korrelation lieferte eine Schätzung für die Bildmitte. Der Wert ist keine Wahrscheinlichkeit.

Bei 75 Nummern wurde ein Punkt aus Open GTA 6 Map innerhalb von 40 m als gerundeter Vergleichspunkt verwendet. Die Zahl der dortigen Markierungen weicht von der nummerierten Liste ab. Nähe allein beweist keine eindeutige Identität. Die übrigen Einträge verwenden die aus dem Bild bestimmte Position oder ein gemeinsames Gebiet. Die Nummern 34, 37, 49, 100, 106, 108, 115 und 122 verwenden jeweils die Lage des vorherigen Fundes anhand der Beschreibung. Auch einzelne weitere Markierungen überlagern sich. Es ergeben sich 115 verschiedene Koordinaten. Alle 125 bleiben als ungefähr gekennzeichnet. Die Kartenpositionen sind keine vor Ort bestätigten Spielmessungen.

Alte Haken der Form `flamingo:2` werden einmal auf die passende Orts-ID übertragen. Die bereits direkt verknüpften 21 IDs bleiben erhalten. Die bisherige Reihenfolge darf bei einer Aktualisierung nicht stillschweigend neu nummeriert werden.

## Routenprofile

| Auswahl | Modell | Grenze |
| --- | --- | --- |
| Auto | Zeit nach Straßensegment oder minimale Entfernung | Kein Verkehr, keine Live-Position |
| Zu Fuß | 1,4 m/s, beide Richtungen, keine Schnellstraßen | Straßen als Annäherung an Gehwege |
| Fahrrad | 5 m/s, auf Feldwegen 3 m/s, Fahrtrichtung beachten | Keine separaten Radwege |
| Boot | 12 m/s, A* über acht benachbarte Wasserzellen, Zugang bis 220 m | Tiefgang, Schleusen, Brückenhöhe und Strömung fehlen |
| Helikopter | 45 m/s direkt zwischen zwei Punkten | Keine Prüfung von Hindernissen und Landeplätzen |
| Luftlinie | Abstand ohne Reisezeit | Keine Wegeführung |

Alle Geschwindigkeiten außerhalb des Auto-Straßennetzes sind Annahmen. Die Bootssuche schneidet keine diagonalen Landecken ab und begrenzt die Suche auf 350.000 entdeckte Zellen je Etappe. Bei Abbruch einen Zwischenhalt wählen. Die automatische Sammlung arbeitet mit Straßenkosten und wechselt für andere Verkehrsmittel zur schnellen Autofahrt. Für eine Bootstour die Ziele selbst hinzufügen. Die Reihenfolgeoptimierung unterstützt Straßenprofile. [Technische Grundlagen](ROUTING.md)

## Geld und Fahrzeuge

Das Netto besteht aus dem um den prozentualen Abzug geminderten Angebot zuzüglich Bonus, abzüglich Beschaffungs- und Reparaturkosten. Als fehlender Betrag gilt Kaufziel plus Reserve abzüglich Bargeld, mindestens null. Wiederholungen werden bei positivem Netto auf volle Durchgänge aufgerundet. Für Randy zeigt die App stattdessen den Stand nach einem Einzelverkauf. Zeitaufwand und Preise sind Eingaben. Sie bleiben beim Modellwechsel für Vergleiche erhalten. Kontostand und Verkaufshaken werden unabhängig geführt. Die Liste enthält 19 Kandidaten aus einer Community-Karte. Entscheidend ist die aktuelle Wunschliste im Spiel.

## Spoiler und persönliche Daten

Spätere Missionen und Story-Trophäen werden mit einem neutralen Knopf dargestellt und lassen sich einzeln aufdecken. Unter Spielstand & Einstellungen kann man zusätzlich Orte späterer Kapitel auf der Karte und in der Suche ausblenden. Bei gemeinsamer Nutzung eines Geräts beachten, dass die Anzeigeeinstellungen browserweit gelten. Beiträge ohne Kapitelangabe, Patchtexte und externe Seiten können weiterhin Spoiler enthalten. Der Export enthält Notizen, eigene Orte und Planerwerte. Für einzelne öffentliche Orte die Funktion „Ortslink kopieren“ verwenden.

[Quellenprüfung und Vergleich mit anderen Guides](../research/atlas-2026-12-20.md)
