# Leonida 13 · Kompass

[Startseite](https://freadeax.github.io/leonida-guide/) · [Tagestour](https://freadeax.github.io/leonida-guide/#hundert) · [Fahrzeugverkauf](https://freadeax.github.io/leonida-guide/#autos) · [Meldungen](https://freadeax.github.io/leonida-guide/#tipps)

Stand 21. Dezember 2026. Persönliche Prüfungen gehören zum lokalen Profil. Ein Export unter Optionen enthält die eigenen Notizen und Bewertungen. Auf einem zweiten Gerät muss das Profil importiert werden. Der Guide liest keine Konsolendaten.

## Einstieg

1. **Eine Route für 30 Minuten planen.** Unter Sammeln eine Gruppe, den Startpunkt, die Zeit und die Minuten pro Fund wählen. Die Vorschau folgt der nächsten erreichbaren Station und kürzt die Folge bis zum Zeitlimit. Sie addiert für jeden Fund den Weg zwischen Straße und Kartenpunkt in beide Richtungen mit 1,4 m/s. Verkehr, Hindernisse und Tauchen fehlen im Modell. Wer zum Start zurückfahren möchte, setzt den Haken vor der Berechnung. Die Übernahme ersetzt die Tour. Die Haken bleiben erhalten.
2. **Den letzten Abschnitt finden.** Im Ortsblatt stehen Kartenausschnitt, Straßenpunkt und die Richtung ab der Straße. „Umgebung“ wechselt den Maßstab. Der Straßenpunkt bezieht sich auf den Standardmodus. Abweichende Filter können zu einem anderen Zugang führen. Beispiel [Ichiro in Gold](https://freadeax.github.io/leonida-guide/?place=k-ichiro-gold#fundorte). Für [Drake in Silber](https://freadeax.github.io/leonida-guide/?place=kl-drake#fundorte) fehlt ein Straßenanschluss.
3. **Spätere Ingame-Prüfung.** Start → Deine nächste Runde → Prüfliste. Zuerst verschobene und neu verortete Einträge aufrufen. Nach der Prüfung Position bestätigen, Abweichung melden oder „Nicht gefunden“ wählen. In die Ortsnotiz gehören Build, Plattform, Kapitel, Spielfigur, tatsächliche Koordinaten und erreichbarer Eingang. „Offen“ entfernt die Bewertung. Abweichungen und erfolglose Suchen werden bei neuen automatischen Sammeltouren ausgelassen. Bereits gesetzte Sammelhaken und manuell gespeicherte Stopps bleiben bestehen.
4. **Eine Einnahme prüfen.** Unter Geld oder Autos die Werte eintragen und „Szenarien vergleichen“ öffnen. 80, 100 und 120 Prozent variieren das Angebot nach dem Schadensabzug beziehungsweise den Ertrag. Bonus, Beschaffung und Reparatur bleiben pro Durchgang gleich. Einmalkosten werden einmal abgezogen. Pausen liegen nur zwischen den Durchgängen. Randy zählt als einmaliger Auftrag. Die Bandbreite ist eine Modellannahme.
5. **Patchhinweise eingrenzen.** Unter Tipps nach Version und Plattform filtern. Der Filter 930.087.001 verwendet den Bezug zum [Rockstar-Hinweis vom 8. Dezember](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s). Ein redaktionelles Datum allein belegt keine Spielversion.

## Datenprüfung

| Messung | Atlas 12 | Kompass 13 |
|---|---:|---:|
| Einträge | 1.723 | 1.723 |
| Mit eigener Position | 1.642 | 1.682 |
| Anteil | 95,3 % | 97,6 % |
| Ohne eigene Position | 81 | 41 |
| Möglicher Straßenanschluss | 1.504 | 1.544 |
| Ab Jasons Haus in beiden Richtungen per Auto erreichbar | nicht erhoben | 1.508 |
| Mit Bildverweis im Datensatz | 353 | 492 |

Die 1.682 verorteten Datensätze teilen sich 1.564 unterschiedliche Koordinatenpaare. 1.458 sind ungefähre Gebiete oder Community-Punkte, 44 beziehen sich auf die Nähe eines Kartenankers, 180 auf den Kartenanker selbst. Eine präzise Position des Gebäudes garantiert keine Position im Innenraum. Die 41 übrigen Einträge umfassen unter anderem Varianten, Zufallsereignisse und Gruppen. Es gibt keinen pauschalen Ersatz durch Gebietsmitten.

**[Orts- und Straßenregister](../research/compass.csv)** · 40 Positionen ergänzt, 109 Bestandszeilen neu zugeordnet, davon 103 um mindestens 100 m verschoben. Frühere Koordinaten bleiben in der Anwendung bei verschobenen Einträgen nachvollziehbar. Auffällig war Pawn & Gun in Crosstown mit dem alten Kartenanker der Filiale Port Gellhorn. Die Spalten Auto, Fuß und Rad verwenden 0 für fehlenden Zugang, 1 für einen Straßenpunkt ohne gesicherten Rundweg ab Jasons Haus und 2 für den berechenbaren Rundweg. Ein leeres Feld bedeutet fehlende Koordinaten. Im Fahrmodus bleiben 36 der 1.544 Zugänge ohne Rundweg. Für Fuß und Rad ist das Modell stark eingeschränkt. Bei jeweils 1.543 Straßenpunkten sind nur 108 bzw. 100 Rundwege ab diesem Start möglich, weil das Netz Schnellstraßen und Rampen ausklammert und eigenständige Fußwege fehlen. Keine künstlichen Verbindungen über Wasser oder zwischen übereinanderliegenden Straßen.

**[Kartenvergleich](../research/compass-comparison.csv)** · Für 483 Einträge existiert eine direkte Referenz zu Open GTA 6 Map. 449 liegen maximal zwei Meter vom gerundeten Referenzpunkt entfernt. Bei 34 beträgt der Abstand mehr als zwei Meter und bis zu 83,9 m. Eine aus derselben Karte übernommene Position kann mit ihr übereinstimmen, ohne unabhängig bestätigt zu sein. 1.091 weitere Punkte haben lediglich einen räumlichen Nachbarn im 100-m-Radius, 108 keinen. Der Nachbar kann ein beliebiger anderer Gegenstand sein. Diese Suche verschiebt keine Marker.

**[Quellenabrufe](../research/compass-sources.csv)** · 1.260 verschiedene Adressen nach Entfernen von Fragmenten, einschließlich direkter Bildseiten, alternativer Links und der bisherigen 666 Quellen-URLs. 1.164 HTTP-200-Antworten, davon eine ohne Titel oder Bildsignatur. Alle 125 Flamingo-Bildadressen lieferten JPEG-Daten. 96 Abrufe blieben ohne HTTP 200. Bei 20 der 22 ausgefallenen Ortsseiten gibt es einen alternativen Link zur selben ID. Die zwei übrigen sind als nicht erreichbar markiert. Erreichbarkeit mit curl und Weiterleitungen geprüft, TLS-Zertifikate in der Testumgebung ungeprüft. Ein Abruf belegt weder die inhaltliche Richtigkeit noch die Unabhängigkeit der Quelle. Bei einer Wiederholung zählt der letzte Abruf pro Adresse.

## Inhaltliche Stichproben und Grenzen

- [Ranchers](https://libertycity.net/map/gta6/3394-animal-crackers-ranchers.html) verbindet Log Jam und Golf Tour. Die Karte führt zum Startbereich von Log Jam.
- [Drake](https://sunsetguides.com/gta-6/guides/find-drake-silver-card/) ist über das Inselcamp auffindbar. [Noah Marcus](https://gtajim.com/locations/place/card-liberty-city-penetrators-009/) liegt laut Guide in der Garage am Billardtisch.
- [Laki Maivia](https://gtajim.com/locations/place/card-los-santos-pounders-014/) bleibt wegen abweichender Angaben zum Raum offen. [Mamba GT](https://www.powerpyx.com/gta-6-find-cars-for-wyman-walkthrough-all-wyman-car-locations/) wird über den Teich identifiziert, weil sich die Nummern unterscheiden.
- [GTABase](https://www.gtabase.com/gta-6/weapons/dazzler-dw-9) und [GX Companion](https://gtacompanion.com/gta6/collectibles/unique-weapon/) helfen bei der Zuordnung von Waffenvarianten. Alte interne IDs bleiben erhalten.
- [GTA Jim](https://gtajim.com/) nutzt teilweise dieselben Datensätze wie Open GTA 6 Map. Eine zusätzliche Beschreibung oder ein zweiter Link zählt nicht automatisch als unabhängige Vermessung. Die vollständige redaktionelle Einzelprüfung, eigene Aufnahmen und Tests auf der Konsole bleiben offen.

## Reproduzieren

1. Im Repository mit Node ab 22 `node tools/compass.mjs` ausführen. Das erzeugt die Zugangsdaten und das Straßenregister. Die Suche läuft auf dem gerichteten Straßennetz und auf dessen Umkehrung.
2. `python3 tools/compare_compass.py /pfad/zu/locations.json` erzeugt den Ortsvergleich mit dem Snapshot von [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) mit 9.651 Datensätzen. SHA-256 des Inputs ist `26686f6dbec5a73ad4f2a1eaff04692257e1a03e67544abd79a4a3b2c48230fa`. X = 32x − 16384, Y = 16384 − 32y. Die Positionsauswahl in compass-data.js ist redaktionell festgelegt.
3. `python3 -m unittest discover -s tests`, `npm run check` und `npm run check:webkit` ausführen. Details zur Vorversion in [Atlas 12](ATLAS.md).

Kartendaten von [gtadb.org und Mitwirkenden](https://github.com/rolux/gtageolib) und [fbritoferreira, Open GTA 6 Map](https://github.com/fbritoferreira/gta6), jeweils [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Auszüge konvertiert, gerundet und um berechnete Zugänge ergänzt. Externe Fundbilder bleiben beim Anbieter.
