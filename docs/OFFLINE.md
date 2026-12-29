# Start ohne Netz

Stand 29.12.2026. Vorher hieß „offline“ nur: Die Seite lädt nichts von fremden Servern (eigene Kacheln, eigenes Leaflet). Ein Neuladen ohne Netz ging nicht. Seitdem speichert ein Service Worker (`public/sw.js`, angemeldet von `public/offline.js`) die App im Browser.

## Was ohne Netz geht
| Teil | Größe | Wann gespeichert |
|---|---|---|
| App, alle Inhalte, Routenrechner und Straßennetz | ca. 5,1 MiB | beim ersten Besuch von selbst |
| Angesehene Kartenteile | je Paket 0,1–3 MiB | beim Ansehen von selbst |
| Ganze Karte (131 Pakete) | ca. 82 MiB | nur auf Wunsch: Spielstand → „Ohne Netz nutzen“ → „Ganze Karte speichern“ |

Ohne gespeichertes Kartenpaket bleibt der Kartenausschnitt leer; Punkte, Suche, Listen und Routen arbeiten trotzdem. Die ganze Karte wird nicht ungefragt geladen, weil 82 MiB auf iPhone und iPad viel sind. Das Speichern lässt sich anhalten und fortsetzen; „Gespeicherte Karte löschen“ gibt den Platz frei. Spielstände liegen getrennt davon (`localStorage`) und werden nie mit gelöscht.

## Aktualisierung
- Mit Netz kommt `index.html` immer vom Server. Ein neuer Stand ist also wie bisher sofort sichtbar, ohne Knopf und ohne zweites Neuladen. Der Speicher springt nur ein, wenn der Server nicht antwortet oder länger als vier Sekunden braucht.
- Skripte und Styles tragen einen Inhalts-Hash (`?v=…`). Nur solche Adressen dürfen direkt aus dem Speicher kommen.
- `scripts/build.mjs` schreibt Dateiliste und Fassung in `dist/sw.js`. Ändert sich eine Datei, ändert sich die Fassung; der Browser legt die neue Fassung vollständig an, übernimmt unveränderte Dateien aus der alten und löscht die alte erst danach. Bricht das Laden ab, bleibt die alte vollständige Fassung in Gebrauch.
- Kartenpakete überleben Aktualisierungen, weil sie unter gleichem Pfad nie geändert werden (Regel in `CLAUDE.md`). Ein neuer Kartenstand unter neuem Pfad wird als neu erkannt; „Ganze Karte speichern“ räumt Pakete alter Stände weg.
- `public/sw.js` ohne Build hat eine leere Liste und merkt sich nur Kartenpakete.

## Zwei Adressen
Alle Adressen im Service Worker sind relativ zu seinem Ablageort. Pages (Unterpfad `/leonida-guide/`) und Vercel (Wurzel) brauchen deshalb keine eigene Einstellung. Jede Adresse hat ihren eigenen Speicher, wie schon bei den Spielständen. Browser laden `sw.js` selbst am HTTP-Cache vorbei; `vercel.json` musste nicht geändert werden.

## Grenzen
- Safari (iPhone, iPad, Mac) kann den Speicher einer Seite nach etwa sieben Tagen ohne Besuch leeren. Zum Home-Bildschirm hinzugefügte Seiten sind davon ausgenommen. Die App weist darauf hin und bittet den Browser um dauerhaften Speicher, sobald die ganze Karte gespeichert wird.
- Privater Modus und sehr alte Browser haben keinen Service Worker; die App läuft dort wie bisher nur mit Netz.
- Der Browser nennt freien Speicher nur geschätzt. Reicht er nicht, bricht das Speichern der Karte mit einem Hinweis ab und behält die bereits gespeicherten Teile.

## Prüfung
`npm run check` und `npm run check:webkit`, Schritt „Start ohne Netz“: jeweils unter einem Unterpfad und an der Wurzel wird die Seite geladen, der Server abgeschaltet und neu geladen (Orte, Pins, Kartenpaket, Straßennetz, eine berechnete Route, alle Ansichten). Danach wird eine neue Fassung eingespielt (mit Netz sofort sichtbar, anschließend auch ohne Netz, alter Speicher entfernt, Kartenpakete erhalten) und die ganze Karte gespeichert und gelöscht. Nicht geprüft: echtes iPhone oder iPad, Verhalten bei tatsächlich vollem Gerätespeicher, die Sieben-Tage-Regel von Safari. Die Routenprüfung aus `scripts/route-check.mjs` läuft bewusst ohne Service Worker, weil sie den ersten Aufruf ohne Netz und „Erneut versuchen“ prüft; mit Service Worker tritt dieser Fall nach dem ersten Besuch nicht mehr auf.
