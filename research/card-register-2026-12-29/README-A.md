# Kartenregister · Helfer „Karten A“ · 29.12.2026

**Aufgabe:** Roadmap `card-register` (480 Sammelkarten-Varianten in 18 Sets), Anteil A: die ersten 9 der 17 Sets ohne „Los Santos Panic“, alphabetisch nach englischem Namen (wörtlich sortiert, „The Legends of Ratface“ steht unter T).
**Status:** 9 von 9 Sets als Identitätsregister erfasst, `review-required`. Nichts importiert, keine Positionen, keine Änderung an `public/`. Keine Ingame-Prüfung.

Vorbild und Format: `research/source-audit-2026-12-29/cards-los-santos-panic.json`. Zusätzliche Felder in diesen Dateien: `album_no_source`, `read_pages_naming_identity`, `unlock_conditions` (Set-Ebene), `occurrence_kind` bei Zusatzfundorten, `note_de`, `second_review` (eingearbeitete Befunde der Zweitprüfung) und – nur bei Los Santos Corkers – `album_no_link`.

## 1. Kennzahlen je Set

| Set | Datei | Soll laut PowerPyx | gelistet | davon ≥2 gelesene Seiten | Karten mit Alt-ID (IDs) | Karten mit Mehrfachfundort | Konflikte | nicht zugeordnete Alt-Einträge |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| America’s Next Top Hooker | `cards-americas-next-top-hooker.json` | 24 | 24 | 24 | 5 (5) | 2 | 7 | 0 |
| Backyard Wrestling | `cards-backyard-wrestling.json` | 12 | 12 | 12 | 4 (5) | 4 | 4 | 1 |
| Delights Dancers | `cards-delights-dancers.json` | 18 | 18 | 18 | 7 (7) | 4 | 6 | 2 |
| Ed Comics Universe | `cards-ed-comics-universe.json` | 36 | 36 | 36 | 6 (6) | 1 | 6 | 0 |
| Jack of Hearts Dancers | `cards-jack-of-hearts-dancers.json` | 36 | 36 | 36 | 8 (8) | 0 | 7 | 1 |
| Liberty City Penetrators | `cards-liberty-city-penetrators.json` | 24 | 24 | 24 | 7 (7) | 1 | 5 | 1 |
| Liberty City Swingers | `cards-liberty-city-swingers.json` | 24 | 24 | 24 | 7 (7) | 2 | 6 | 1 |
| Liberty City Wrath | `cards-liberty-city-wrath.json` | 24 | 24 | 24 | 3 (3) | 0 | 5 | 1 |
| Los Santos Corkers | `cards-los-santos-corkers.json` | 24 | 24 | 24 | 6 (6) | 1 | 4 | 1 |
| **Summe Anteil A** | 9 Dateien | **222** | **222** | **222** | **53 (54)** | **15** | 50 | 8 |

„Konflikte“ zählt die Einträge im Feld `conflicts`, einschließlich des je Set gleichen Vermerks zur fehlenden Unabhängigkeit. Die Summe der Sollzahlen (222) plus Los Santos Panic (24) plus die 8 Sets des zweiten Helfers (234) ergibt 480.

## 2. Was gelesen wurde

„Gelesen“ heißt: Seite am 29.12. über den Abrufdienst abgerufen und als strukturierter Auszug ausgewertet (kein Rohtext abgelegt). Bei allen PowerPyx-Seiten und zwei The-Click-Seiten lieferte der Dienst eine Zwischenspeicher-Kopie vom 28.12.; das steht je Quelle unter `retrieval_note`.

| Set | PowerPyx | The Click | NoobFeed | Vandal | nur Suchtreffer |
|---|---|---|---|---|---|
| America’s Next Top Hooker | gelesen, 24/24 | gelesen, 24/24 | gelesen, 24/24 | gelesen, 21/24 | Push Square (1 Karte) |
| Backyard Wrestling | gelesen, 12/12 | gelesen, 12/12 | gelesen, 12/12 | – | Push Square, Dexerto |
| Delights Dancers | gelesen, 18/18 | gelesen, 18/18 | gelesen, 18/18 | gelesen, 14/18 | Push Square (5 Karten) |
| Ed Comics Universe | gelesen, 36/36 | gelesen, 36/36 | gelesen, 36/36 | gelesen, 28/36 | Push Square (5 Karten) |
| Jack of Hearts Dancers | gelesen, 36/36 | gelesen, 36/36 | gelesen, 36/36 | – | Push Square (9 Karten) |
| Liberty City Penetrators | gelesen, 24/24 | gelesen, 24/24 | gelesen, 24/24 | – | Push Square (1 Karte) |
| Liberty City Swingers | gelesen, 24/24 | gelesen, 24/24 | gelesen, 24/24 | – | The Tab, Game Checklists |
| Liberty City Wrath | gelesen, 24/24 | gelesen, 24/24 | gelesen, 24/24 | – | – |
| Los Santos Corkers | gelesen, 24/24 (ohne Farben) | gelesen, 24/24 | gelesen, 24/24 | – | – (ActuGaming und Push Square in der Zweitprüfung gelesen) |

Setliste und Sollzahlen: [PowerPyx-Übersicht](https://www.powerpyx.com/gta-6-all-collectible-card-sets-locations/) (gelesen; 18 Sets, 480 Karten, 15 Sets für 100 %), deckungsgleich mit `research/coverage-targets.json`. Rockstar selbst veröffentlicht keine Kartenliste; eine offizielle Quelle gibt es für diese Aufgabe nicht.

## 3. Was „≥2 gelesene Seiten“ hier bedeutet – und was nicht

- Jede der 222 Identitäten (Name + Variante) steht auf mindestens zwei gelesenen Seiten, fast immer auf drei.
- **Unabhängigkeit ist nicht belegt.** Keine Seite beschreibt ihre Erhebung. The Click und NoobFeed benutzen dieselben Farbnamen und fast durchgehend dieselben Gebietsangaben; NoobFeed hat beim Piloten selbst den Abgleich mit einer veröffentlichten Liste genannt. Grad B ist daher nur „von zwei Redaktionsseiten genannt“.
- **Albumnummern** stammen im Register fast nur von PowerPyx. Die [Zweitprüfung](../zweitpruefung-2026-12-29/karten/README-karten-a.md) hat sie für alle neun Sets auf mindestens einer weiteren Seite wiedergefunden, bei Ed Comics Universe mit einer Abweichung (Vandal).
- **Farbnamen sind nicht vereinheitlicht belegt.** PowerPyx schreibt meist „Blue/Red/Orange“ (bei Liberty City Swingers „Navy Blue/Deep Red“), The Click und NoobFeed „Navy Blue/Deep Red/Bright Orange/Light Blue“. Die Slugs sind seit der Vereinheitlichung vom 29.12.2026 Grundfarben ohne Tonzusatz (`red`, `blue`, `orange`; zuvor folgten sie The Click/NoobFeed); wie das Spiel die Varianten nennt, ist nicht geprüft. Alle Schreibweisen stehen je Karte unter `variant_as_named`.

## 4. Wichtigste Konflikte und Auffälligkeiten

1. **Los Santos Corkers: Zuordnung Albumplatz ↔ Farbe ist durch weitere Seiten gestützt.** Sie war zunächst über das Gebiet abgeleitet. In der Zweitprüfung nennen ActuGaming, Conquest Capped und AllThings.How für alle 18 Karten (7–24) Platz und Farbe zusammen, ohne Abweichung. Zwei davon lagen nur als gespeicherte Kopie vor; dass die Seiten unabhängig sind, ist nicht belegt.
2. **Haupt- und Ausweichorte sind je Seite vertauscht:** Kalvyn, Chastity (Hooker), J.D. Wild (Backyard), Vicki, Amber (Delights), Victor Maravilla (Corkers), Juan Carlos Garcia, Garth Buxton (Swingers), D'Angelou Miles (Penetrators). Alle genannten Orte stehen als getrennte Vorkommen im Register; welcher Ort gesichert ist, bleibt offen.
3. **Vandal weicht ab:** Perla und Cleo (Delights) liegen dort in Key Lento statt in Balsero bzw. am Kalaga Reservoir; Crystal (Hooker) in Port Gellhorn mit eigener Zugangsbedingung; bei Ed Comics führt Vandal „General Surgeon (blau)“ auf Platz 16 statt 4.
4. **Gebietsnamen streuen** (Zone, Insel, Landmarke oder County): z. B. Beverly Silber (südliches Vice-Dale vs. „Bluegrass“), Noah Marcus Gold (Mile Zero Air Station vs. Riquezas Keys), Malena Lila (Buckskin Swamp vs. Emerald Springs), Ricardo Zamudio (Balsero vs. Emerald Springs bei NoobFeed). Nicht vereinheitlicht.
5. **Seiteninterne Widersprüche:** The Click bei Pricilla Pace Gold und Vaccerine Orange (Tabelle ≠ Fließtext); NoobFeed-Einleitung zu Jack of Hearts nennt 24 statt 36 Karten.

## 5. Freischaltbedingungen (nur was die Seiten nennen)

| Karte | Bedingung | Seiten |
|---|---|---|
| Vicki (Delights) | Motel-Exemplar nur in Kapitel 2, bis „Checking Out“; Dach in Southside bleibt | The Click, NoobFeed, PowerPyx (nur Dach) |
| Officer XXX / Jason (Delights) | nach „Afternoon Delight“ (Kap. 2), sobald der Club in Kapitel 3 wieder öffnet | PowerPyx, The Click, NoobFeed, Vandal |
| Harley (Delights) | im Club; bis Ende Kapitel 2 und später wieder | PowerPyx, The Click |
| Crystal (Delights) | Tür braucht Snap Gun (Kap. 3, „Yasmani's Jewelry Jobs“) | PowerPyx |
| Victor Maravilla (Corkers) | Motelküche nur in Kapitel 2; Ersatz in Ambrosia | The Click, NoobFeed, PowerPyx (nur Ambrosia) |
| Ichiro Yamada Silber (Swingers) | Mitnahme in Kapitel 5, „Doggie Bag“; Zugang außerhalb der Mission ungesichert | The Click, NoobFeed |
| Garth Buxton (Swingers) | Ort wird in „Puff Puff Pass“ besucht | PowerPyx, The Click |
| Anthony Poke II Dunkelrot (Wrath) | Zugang über Lucias durch die Story freigeschaltetes Zimmer oder Tür im Fitnessstudio | PowerPyx |
| Lexi Campbell Gold (Jack of Hearts) | Snap Gun für den Eingang, Karte im Tresor | The Click, NoobFeed |
| Crystal (Hooker) | Haus erst nach mehreren Besuchen offen | nur Vandal |

Allgemein laut PowerPyx-Übersicht: verschlossene Türen und Garagen erst nach Kapitel 3 („Yasmani's Jewelry Jobs“), gelbe Container erst nach „Meet the Heders“. Tresorcodes wurden nicht übernommen.

## 6. Alt-ID-Zuordnung

Geprüft wurden `public/community.js`, `funde.js`, `nachtrag.js`, `data.js`, `orte.js` nach Setnamen und Kartennamen. 54 bestehende Orts-IDs sind 53 Karten zugeordnet; jede ID kommt genau einmal vor und existiert in `public/`.

- **Zugeordnet trotz abweichendem Fundort** (Identität eindeutig, Ort widersprüchlich, jeweils mit `note_de`): Kalvyn, Chastity, Amber, D'Angelou Miles, Juan Carlos Garcia, Kadisha Pink, Victor Maravilla.
- **Zwei Alt-IDs für eine Karte:** J.D. Wild (`c-karte-11-j-d-wild-grayson-backyard-wrest` und `k-jd`) – mögliche Dublette im Bestand.
- **Bewusst nicht zugeordnet** (`legacy_unmapped`):
  - `v9-1571dc22` Chico Bonez – Hauptort „Garage in Belville“ steht auf keiner gelesenen Seite.
  - `k-malena` – Alt-Eintrag ohne Farbe; der Ort passt nur zu Malena (Pink).
  - Sammelorte ohne 1:1-Bezug: `kl-badger` (Thelma), `kl-karten-rusty` (D'Angelou Miles), `kl-mitte` (Juan Carlos Garcia, Dartanyon Pearson), `starlet` (Vicki, Victor Maravilla).
- **Auffälligkeiten im Bestand** (nichts geändert, nur gemeldet): `c-karte-5-amber-delights-dancers` hat das Gebiet „Port Gellhorn“, das zu keiner Quelle passt; der Bestand nennt die Farben „Rot/Blau“ wie PowerPyx; Schreibweisen „Monali$a“ und „Ri Ri“ weichen leicht ab.

## 7. Grenzen

- Keine Ingame-Prüfung, keine Plattform- oder Versionsangabe in den Guides.
- Ausgewertet wurden strukturierte Auszüge des Abrufdiensts, nicht der Rohtext. Einzelne Schreibweisen und Kurzbeschreibungen können vom Seitentext abweichen; vor einem Import Stichproben am Original nehmen.
- Push Square und ActuGaming (außer für Los Santos Corkers, dort in der Zweitprüfung gelesen), Dexerto, gta.wiki, The Tab, Magic Game World, finalboss.io, mapmaster.io: nur Suchtreffer, nicht gelesen. Keine Seite hat den Abruf gesperrt.
- Vandal nur für drei Sets gelesen (dort 63 von 78 Plätzen gefüllt); für die übrigen sechs Sets nicht gesucht.
- YouTube und Reddit nicht ausgewertet. GameStar, GIGA und GamesRadar tauchten in den Suchen zu diesen Sets nicht mit Kartenlisten auf.
- Ortsbeschreibungen sind eigene Kurzfassungen (DE/EN) ohne Koordinaten; Eigennamen von Geschäften wurden meist weggelassen.

## 8. Nächster kleinster Schritt

1. Erledigt 29.12.2026: Los Santos Corkers, Albumplatz und Farbe bestätigt (Zweitprüfung).
2. Je Set drei Stichproben am PowerPyx-Original (Name, Nummer, Gebiet) gegen den Auszug prüfen.
3. Erledigt 29.12.2026 als redaktionelle Festlegung: Slug ist die Grundfarbe ohne Tonzusatz (siehe README.md, Punkt 2). Offen bleibt der Blick ins Album im Spiel; ergibt er andere Bezeichnungen, werden die Slugs erneut angepasst.
4. Dubletten im Bestand prüfen: J.D. Wild, D'Angelou Miles, Juan Carlos Garcia.

## 9. Prüfungen in diesem Lauf

| Prüfung | Ergebnis |
|---|---|
| JSON gültig (`node -e JSON.parse`) für alle 9 Dateien | bestanden |
| Albumnummern je Set lückenlos 1…Soll, IDs eindeutig | bestanden |
| Jede Alt-ID existiert in `public/*.js` und ist nur einmal vergeben (innerhalb Anteil A) | bestanden |
| Alle Quellverweise zeigen auf einen Eintrag in `sources` | bestanden |
| Keine Position/Koordinate in den Dateien (`position: null`) | bestanden |
| `npm`-Tests, Build | nicht ausgeführt (keine Änderung an Code oder `public/`) |
| Abgleich der Alt-IDs mit den 8 Dateien des zweiten Helfers (Stand 02:46 Uhr) | bestanden: 99 Alt-IDs über alle 17 Dateien, keine doppelt vergeben |
