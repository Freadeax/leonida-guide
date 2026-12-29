# Leonida-Karte v12

## Karte benutzen

- In die Suche einen Ortsnamen, einen Code, ein Paar wie `-2354, -5532`, ein Rasterfeld wie `J18` oder einen GTADB-Link wie `https://map.gtadb.org/#VI,-2354,-5532,5` eingeben. Eingabe öffnet den ersten Treffer. Bei einer Feldsuche liegt das Ziel in der Feldmitte.
- Unten links zeigt die Karte das Feld und die X/Y-Werte der Kartenmitte. Antippen öffnet die Werkzeuge. Am PC wird die Mausposition separat angezeigt.
- Zum Messen die Karte unter dem Fadenkreuz positionieren und „Messen“ wählen. Zum nächsten Punkt ziehen und bei Bedarf mit „+ Punkt“ eine Ecke setzen. Die Anzeige summiert die geraden Abschnitte. Der Winkel des letzten Abschnitts beginnt im Norden und steigt im Uhrzeigersinn. „Beenden“ löscht die Messung. Es gibt keine Straßenführung oder feste Umrechnung in Meter.
- „Kartenlink“ kopiert die Kartenmitte und den Zoom. Der Link enthält keine Namen, Notizen, Filter oder Spielstände. Unter „Nächste sichtbare Orte“ stehen bis zu fünf Treffer gemäß den aktiven Filtern, sortiert nach Luftlinie von der Kartenmitte.
- Über „Punkt setzen“ die Mitte speichern oder mit dem Plus oben einen Ort antippen. Unter „Details“ lassen sich Name, Koordinaten und Notiz ändern. Eigene Punkte gehören zum aktiven lokalen Profil. Vor dem Browserwechsel den Spielstand exportieren.
- Eine Zahl bündelt mehrere Treffer. Bei höchstem Zoom fächert Antippen die Gruppe auf. Verbindungslinien zeigen, zu welcher Stelle die versetzten Symbole gehören.
- Gestrichelte Umrandungen bezeichnen ungefähre Gebietspositionen, gelbe Punkte am Rand die Umgebung eines Ankers. Der Filter „Nur Kartenanker und eigene Punkte“ blendet beide Gruppen aus. Ein Kartenanker kann ein Gebäude bezeichnen. Die genaue Stelle des Gegenstands steht in der Beschreibung.

## Koordinaten und Prüfumfang

Das Format der gespeicherten Werte bleibt unverändert. `p=[x,y]` und eigene Felder `x,y` sind kartesische GTADB-Koordinaten. X wächst nach Osten, Y nach Norden. Leaflet erhält `[y,x]`. Das Spiel verwendet hier keine geografischen Breitengrade. Die Bildprojektion ist `u=(512+x/32)*2^z`, `v=(512-y/32)*2^z`. Die Kachelindizes entstehen durch Abrunden der Pixelwerte geteilt durch 256. Die lokalen Pakete liefern Stufen 0 bis 6. Die Ansicht von −2 bis 8 skaliert an den Rändern die vorhandenen Bilder.

Das eigene Suchraster läuft von A bis R nach Osten und von 01 bis 23 nach Süden. Die 414 Felder sind je 1.000 Einheiten breit und hoch. X liegt in [−12000,6000), Y in [−11000,12000). Bei hoher Vergrößerung erscheinen Hilfslinien im Abstand von 100 Einheiten. Die Feldgrenze gehört jeweils zur östlichen bzw. nördlichen Zelle. Der Nullpunkt liegt in M12. Jasons Haus liegt in J18.

Stand 20.12.2026 haben 1.314 von 1.619 Einträgen eine eigene Position. 181 referenzieren einen Anker, 50 liegen in dessen Nähe und 1.083 sind Näherungen. Es gibt 1.205 verschiedene Koordinatenpaare. 15 der übrigen 305 Einträge verweisen direkt auf einen positionierten Ort. Die Umstellung ändert keine Fundkoordinaten.

`scripts/map-check.mjs` prüft Projektion und Rückweg bei fünf Zoomwerten, alle Feldmitten, Suchformate, Messung, eigene Punkte, Filter, Fortschritt und Links. `scripts/check.mjs` prüft zusätzlich 9.198 Zuordnungen zu lokalen Kacheln. Diese Tests bestätigen die technische Zuordnung. Für eine genauere Fundposition sind zusätzliche Spielbelege nötig.

## Ortsbezug: Lage, Start, Ziel, Zugang

`public/ortsbezug.js` trennt vier Dinge, die nicht dasselbe sind: den Kartenpunkt (`p`), den Straßenpunkt des Modells (`access`), die Lage eines Eintrags ohne Kartenpunkt (`lage`) und die Rollen Start, Ziel, Zugang und Orientierung (`wege`). Die Datei enthält nie Koordinaten.

- `lage` bekommt jeder Eintrag ohne eigene Position und nur dieser: `ohne-ort`, `mehrere`, `verweis` (mit `at` auf einen kartierten Eintrag) oder `offen`.
- `wege` nur eintragen, wenn die Rolle in einer Quelle des Eintrags steht. `at` nur, wenn der Ort im Bestand kartiert ist, sonst bleibt es beim Text.
- Bekommt ein Eintrag über den Wartungskern eine Position, seine `lage` hier entfernen. `tests/ortsbezug.test.mjs` prüft das und die Gleichheit von DE und EN.
