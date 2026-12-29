# Kartenregister · Anteil „Karten B“ · 29.12.2026

**Aufgabe:** Roadmap `card-register` (P1, Rolle research), Sets 10–17 der alphabetischen Liste ohne „Los Santos Panic“. **Ausführung:** Claude (ein Recherche-Helfer, Websuche und Seitenabruf). **Status:** Kandidaten, `review-required`. Nichts importiert, keine Positionen, keine Änderung an `public/`. Kein Git.

Vorbild für Format und Tonfall: `research/source-audit-2026-12-29/cards-los-santos-panic.json`. Nur Story-Modus.

## 1. Ziel und Abgrenzung

Identitätsregister je Karte: Set, Albumplatz, Name, Farb-/Seltenheitsvariante, Gebiet als Text, Quellen je Variante, Alt-IDs aus dem Bestand. Die Ortstexte sind eigene Kurzbeschreibungen der von der Quelle genannten Fakten (DE/EN). Koordinaten wurden weder geraten noch aus fremden Karten übernommen.

Sortierung der 17 Sets wörtlich nach englischem Namen („The Legends of Ratface“ unter T). Mein Anteil, Plätze 10–17: Los Santos Pounders, Nine1Nine Dancers, Right Wing: America's Hero, The Legends of Ratface, Vice City Club de Fútbol, Vice City Flamingos, Vice City Manatees, Vice City Narcos. Die Sortierfrage (Artikel „The“ mitzählen oder nicht) hat sich erledigt: Helfer A hat ebenso sortiert, am Ende dieses Laufs lagen im Ordner Dateien für alle 17 Sets, darunter `cards-los-santos-corkers.json`. Kein Set fehlt, keines ist doppelt. Den Inhalt der Dateien von Helfer A habe ich nicht geprüft.

## 2. Kennzahlen je Set

„Gelesen“ heißt: Seite am 29.12. abgerufen und ausgewertet. „Nicht erkennbar abhängig“ zählt Seiten nicht mit, die erkennbar von PowerPyx abschreiben. Grad B = mindestens zwei gelesene, nicht erkennbar voneinander abhängige Seiten nennen dieselbe Identität (Name und Variante); Grad C = nur eine Quellenkette oder Variante ungeklärt. Echte Unabhängigkeit ist bei keinem Set belegt.

| Set | Soll laut Quelle | gelistet | mit ≥2 gelesenen Seiten | davon nicht erkennbar abhängig | Grad B / C | Alt-IDs zugeordnet | Karten mit Mehrfachfundort | gelesene Seiten | Konflikte (Kurzfassung) |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Los Santos Pounders | 24 | 24 | 24 | 24 | 24 / 0 | 6 (+1 offen) | 0 | PowerPyx, NoobFeed, The Click¹ | Farben nur aus Zweitquellen; Topolski Bronze Hamlet vs. Bluegrass |
| Nine1Nine Dancers | 36 | 36 | 36 | 36 | 36 / 0 | 8 (+2 offen) | 0 | PowerPyx, NoobFeed, The Click | „Red“ vs. „Deep Red“; „Georgina“; Gebietsnamen |
| Right Wing: America's Hero | 36 | 36 | 36 | 36 | 36 / 0 | 5 (+0 offen) | 1 | PowerPyx, NoobFeed², The Click | Kartentitel im Album offen; Right Wing Rot an zwei Orten; Platz 24 ohne Farbe bei PowerPyx |
| The Legends of Ratface | 36 | 36 | 36 | 36 | 36 / 0 | 5 (+0 offen) | 0 | PowerPyx, NoobFeed², GAMES.GG², The Click³ | Platz 15 Gebäudebeschreibung; Gebietsnamen Platz 1 und 9 |
| Vice City Club de Fútbol | 30 | 30 | 30 | 30 | 30 / 0 | 6 (+1 offen) | 1 | PowerPyx, NoobFeed, The Click¹, Vandal (Zweitprüfung) | Platz 5 White vs. Teal; Kasimu an zwei Orten; Badge Teal |
| Vice City Flamingos | 24 | 24 | 24 | 24 | 24 / 0 | 6 (+1 offen) | 1 | PowerPyx, NoobFeed, The Click, GAMES.GG | „Blue“ vs. „Light Blue“; Charlie Spears Zweit-/Drittfundort |
| Vice City Manatees | 24 | 24 | 24 | 24 | 23 / 1 | 7 (+1 offen) | 0 | PowerPyx, NoobFeed², The Click | Platz 9 Variante ungeklärt (Standard vs. Dusty Pink) |
| Vice City Narcos | 24 | 24 | 24 | 24 | 24 / 0 | 2 (+0 offen) | 1 | PowerPyx, NoobFeed, The Click | Namensschreibweisen bei PowerPyx; Bryson Powers an zwei Orten |
| **Summe** | **234** | **234** | **234** | **234** | **233 / 1** | **45 (+6 offen)** | **4** | | |

¹ The Click über das Abrufwerkzeug gelesen: Die Antwort fasst die Tabelle zusammen (Pounders) bzw. stammt aus einer gespeicherten Kopie vom 26.12. (Club de Fútbol). Der direkte Download zeigte eine Warteseite und wurde nicht umgangen. Kein wörtlicher Tabellenabgleich.
² Erkennbar von PowerPyx abhängig: NoobFeed führt Right Wing und Ratface in exakt der PowerPyx-Routenreihenfolge (36 von 36 Positionen gleich, maschinell verglichen), Manatees in Albumreihenfolge mit PowerPyx-nahen Formulierungen. GAMES.GG übernimmt bei Ratface Platznummern, Gebietsnamen und weitgehend die Ortsbeschreibung.
³ Erst in der [Zweitprüfung](../zweitpruefung-2026-12-29/karten/README-karten-b.md) gelesen; dadurch Grad C → B.

Sollzahlen stammen aus der PowerPyx-Übersicht und stehen zusätzlich auf jeder der acht Einzelseiten. Namen und Farben aller 234 Einträge wurden per Skript gegen die gespeicherten Seiten von PowerPyx, NoobFeed, The Click und GAMES.GG abgeglichen (bei The Click Pounders/Club gegen die Abrufantwort). Einzige verbleibende Abweichung: Club de Fútbol Platz 5 (siehe unten).

## 3. Was gelesen wurde

- **PowerPyx**, acht Einzelguides: vollständig, mit Albumnummern. Bei Pounders ohne Farben.
- **NoobFeed**, acht Guides: vollständig, mit Farben, ohne Albumnummern (Ausnahme Manatees).
- **The Click**: Nine1Nine, Right Wing, Flamingos, Manatees, Narcos direkt gelesen; Pounders und Club de Fútbol über das Abrufwerkzeug; Ratface erst in der Zweitprüfung lesbar.
- **GAMES.GG**: Ratface und Flamingos.
- **Nur Suchtreffer** (in den Dateien als `"read":"snippet"`): Push Square (alle sechs gefundenen Seiten sind „work in progress“ mit 1–7 Karten), Dexerto-Wiki, Vandal (außer Club de Fútbol, in der Zweitprüfung gelesen), ActuGaming, Beebom, GIGA, BeatCop.
- **Übersicht** `gta-6-all-collectible-card-sets-locations`: über das Abrufwerkzeug aus einer gespeicherten Kopie vom 28.12.

## 4. Konflikte, die eine Entscheidung brauchen

1. **Pounders – Farben:** PowerPyx nennt keine. Die Zuordnung Farbe ↔ Albumplatz ist aus dem Ortsabgleich mit NoobFeed und den Platzbereichen bei The Click abgeleitet (Muster Silber/Dunkelrot/Gelb und Bronze/Silber/Gold). Suchtreffer von Dexerto und ActuGaming (fünf Karten) passen dazu. Kein Guide nennt Platz und Farbe zusammen für alle 18 Variantenkarten.
2. **Club de Fútbol Platz 5 (Oskar Wolff):** PowerPyx „White“, NoobFeed und The Click „Teal“ am selben Ort, Vandal (in der Zweitprüfung gelesen) Nummer 05 „turquesa“. Register: Teal nach Mehrheit der Seiten, im Spiel nicht geprüft.
3. **Manatees Platz 9 (Tusi Taufua, Tequesta):** PowerPyx ohne Farbe, NoobFeed „Standard“, The Click „Dusty Pink“, Mobalytics „Pink“ (Zweitprüfung). Keine Seite nennt Platz 9 und Pink zusammen. Register: Variante `unresolved`, Grad C.
4. **Right Wing – Kartentitel:** Die Guides benennen Team-Karten beschreibend. Laut The Click und Dexerto-Suchtreffern zeigt das Album teils eigene Titel („Red White & Boom“ für Platz 35, dazu „Burning Desire“, „Right Vs. Left“). Welche Titel im Spiel stehen, ist offen.
5. **Farbnamen:** „Red“/„Deep Red“ (Nine1Nine, Pounders), „Pink“/„Dusty Pink“ (Club, Manatees), „Blue“/„Light Blue“ (Flamingos), „White“/„Standard“/ohne Angabe für Einzelkarten. Das Register führt je Quelle die wörtliche Bezeichnung unter `variant_as_named`; die Anzeige im Spiel ist nicht belegt.
6. **Namensschreibweisen:** PowerPyx schreibt bei Narcos „Leroy Rock“ (Plätze 23/24), „Dylan Eequiel Mack Jr.“, „Branco Roncevic“, bei Nine1Nine einmal „Georgina“, bei Right Wing „Preident Blunt“. Bei Manatees steht „George Macklerath“ (drei Seiten) gegen „Georgie“ (Mobalytics, Magic Game World). Register folgt jeweils der Mehrheit der gelesenen Seiten.
7. **Gebietsnamen** weichen zwischen den Seiten häufig ab (z. B. Vinewood Beach/Waning Sands, Rialto Islands/Casanova Island, Tequesta/Salton, Washington Beach/Washington Island). Nicht vereinheitlicht; Details je Datei unter `conflicts`.

## 5. Mehrfachfundorte und Bedingungen

Getrennt als zweites `occurrence` geführt, jeweils nur von The Click genannt:

| Set | Platz | Karte | Zweiter Fundort | Bedingung laut Quelle |
|---|---:|---|---|---|
| Vice City Narcos | 1 | Bryson Powers | Starlet Motel, Waschküche | nur vor der Mission „Checking Out“; danach Ersatz an der Rettungsschwimmerhütte |
| Vice City Flamingos | 3 | Charlie Spears | Key Lento, gelbe Box auf einer Veranda | keine genannt |
| Vice City Club de Fútbol | 3 | Ayokunumi Kasimu | Decor District, gelber SCOOP-Container | Container allgemein erst nach „Meet the Heders“ (PowerPyx-Übersicht, nicht kartenbezogen) |
| Right Wing: America's Hero | 4 | Right Wing (Rot) | Bayside Apartments, Lobby | keine genannt |

Kartenbezogene Bedingungen aus PowerPyx: Club Platz 8 nur als Lucia zugänglich; Club Platz 28 erst nach dem Easter Egg „Lake Tallaloko Locked Cabin“. Tresorcodes, Einbrüche, Leitern und Fahrzeuge stehen je Karte unter `requirement_*`. Allgemein laut Übersicht: verschlossene Türen und Garagen nach Kapitel 3 „Yasmani's Jewelry Jobs“. Manatees Platz 11 und 12 liegen an derselben Stelle (zwei Karten, ein Ort).

## 6. Alt-ID-Mapping

Geprüft wurden `public/community.js` (`c-karte-…`, `v9-…`), `public/funde.js` (`k-…`) und `public/data.js` (`kl-…`). 45 Alt-IDs sind zugeordnet, jeweils weil Set, Name, Variante und Ortsbeschreibung zu einer gelesenen Seite passen. Schreibfehler im Bestand, die dabei auffielen: „Sammy Wordsworth“, „Makeek River“, „Tusi Taurua“, „Laki Maiva“, „Jesina“, „Lupin de Juarez“, „Nicky Mcvee“.

Nicht zugeordnet (`legacy_unmapped`):

- `v9-a4feecfa` Charlie Spears (Flamingos): Bestand nennt eine Kiste am Gellhorn Speedway; keine gelesene Seite nennt diese Stelle.
- `v9-2494c314` Reggie Pierce (Manatees): Bestand nennt das Dach des Autokinos in Port Gellhorn; alle gelesenen Seiten nennen Rockridge.
- Sammeleinträge ohne 1:1-ID: `kl-partyhaus` (Lionel Taber), `kl-rusty` und `kl-karten-rusty` (Aimie, Lupin Juarez).

Zwei Zuordnungen mit Vorbehalt: `v9-d32d7e2e` (Jesenia Gold: Bestand „Südwestrand“, Seiten „Nordwesten“ von Vespucci Island) und `c-karte-flamer-weiss-…` (Bestand und The Click „Watson Bay“, PowerPyx „Pelican River“).

## 7. Grenzen

- Keine Ingame-Prüfung. Plattform und Spielversion aller Guides unbekannt.
- Keine offizielle Rockstar-Quelle zu Karten, Sets oder der 15-Set-Regel.
- Keine Seite weist eine eigene Erhebung nach. Bei Ratface hängen NoobFeed und GAMES.GG von PowerPyx ab; The Click und Gaming Deputy haben eigene, teils abweichende Ortsbeschreibungen (etwa Platz 9 „Vice Dock“ statt Downtown). Beide teilen Details und könnten zusammenhängen; Gaming Deputy nutzt Bilder von TechWiser.
- The Click sperrte den direkten Abruf zeitweise (Warteseite). Nicht umgangen; betroffen sind Pounders, Club de Fútbol (Ersatzweg Abrufwerkzeug) und Ratface (erst in der Zweitprüfung gelesen).
- Für Manatees wurde keine dritte Redaktion gesucht.
- Ortstexte folgen PowerPyx. Abweichende Beschreibungen anderer Seiten stehen nur zusammengefasst unter `conflicts`, nicht je Karte.
- Videos wurden nicht ausgewertet.

## 8. Dateien

- `cards-los-santos-pounders.json`, `cards-nine1nine-dancers.json`, `cards-right-wing-americas-hero.json`, `cards-legends-of-ratface.json`, `cards-vice-city-club-de-futbol.json`, `cards-vice-city-flamingos.json`, `cards-vice-city-manatees.json`, `cards-vice-city-narcos.json`
- `sets-overview.json`: alle 18 Sets, Kartenzahlen, Rechnung 15 Sets und 3 Sets
- `README-B.md`: diese Datei

Dateinamen folgen den `set_id` aus `research/coverage-targets.json` (daher `legends-of-ratface` ohne „the“).

## 9. Rechnung zur 15-Set-Regel

18 Sets, Summe 480 (1×12, 1×18, 10×24, 1×30, 5×36). Kleinste 15 Sets: 12 + 18 + 10×24 + 30 + 2×36 = **372**. Das entspricht dem Backlog-Soll, Abweichung 0. Zehn gleich kleine Kombinationen, weil zwei beliebige der fünf 36er-Sets genügen. Trophäe mit 3 Sets: rechnerisch mindestens 12 + 18 + 24 = 54 Karten.

## 10. Prüfungen in diesem Lauf

| Prüfung | Ergebnis |
|---|---|
| JSON gültig (`node -e JSON.parse`) | bestanden für alle neun JSON-Dateien dieses Anteils |
| Albumplätze je Set lückenlos 1…n, IDs eindeutig | bestanden (Skriptprüfung) |
| Namen/Farben gegen gespeicherte Quellseiten | bestanden, eine bekannte Abweichung (Club Platz 5) |
| `npm run check`, Tests, Build | nicht ausgeführt: keine Änderung an Code oder `public/` |
| Ingame | nicht ausgeführt |

## 11. Nächster kleinster Schritt

1. Erledigt 29.12.2026: Ratface über The Click auf Grad B gehoben, Club Platz 5 über Vandal geklärt.
2. Manatees Platz 9 und Pounders (Farbe ↔ Platz) im Album des Spiels prüfen.
3. Vorschlag für `research/roadmap.json` und `CHANGELOG.md` (nicht von mir geändert): `card-register` für diese acht Sets als „Identitäten gelistet, Review offen“ vermerken; Alt-ID-Mapping (45 IDs) als v0.3-Batch einplanen; die sieben Schreibfehler im Bestand als eigene kleine Korrektur.
