# Zweitprüfung Körbe / Stunts · 29.12.2026

Prüfer: Zweitprüfer Körbe/Stunts (Claude-Subagent), Rolle research, nur lesend. Geprüft: `research/basketball-register-2026-12-29/` und `research/stunt-register-2026-12-29/` (Repo-Stand `c42960f`, nichts geändert).
Methode: Seiten am 29.12.2026 selbst über den Abrufdienst geholt; der Dienst liefert eine Auswertung, keinen Rohtext, und teils gespeicherte Kopien (unten als `cached` mit Datum). Eigene Lesung liegt als strukturierte Liste in `lesung_koerbe.py` / `lesung_stunts.py`, Abgleich per `pruef_koerbe.py` / `pruef_stunts.py` (Ergebnisse `abgleich_*.json`). Bilder, Karten, Videos und das Spiel selbst wurden nicht geprüft.

Legende: **bestätigt** / **abweichend** / **nicht prüfbar**.

---

## A · Basketball-Register (100 Körbe)

### Selbst gelesene Seiten

| Seite | Ergebnis | Im Register als gelesen? |
|---|---|---|
| https://www.powerpyx.com/gta-6-all-basketball-hoop-locations/ | cached (28.12.), Liste 1–100 vollständig; Seitenende nach der Liste abgeschnitten | ja |
| https://www.theclick.gg/gta-6-basketball-hoop-locations/ | ok, 63 Unterpunkte = 100 Körbe | ja |
| https://vandal.elespanol.com/guias-amp/…/canastas-de-baloncesto | ok, #01–#100 (3 Abrufe) | ja |
| https://www.pushsquare.com/guides/gta-6-basketball-hoop-locations | cached (28.12.), 15 Einträge | ja |
| https://meowdb.com/gta6/collectibles/basketball-hoops | ok, 100 Nummern mit County | ja |
| https://pindrop.gg/gta-6/checklists/basketball-hoops | cached (28.12.), 85 Einträge = 100 Körbe | **nein (neu)** |
| https://gmtreks.com/gta6/page/01M871CAQJJEVCZQ4B1K9QZSGP | blocked/abgeschnitten: nur Navigation, Tabelle nicht im Abruf | nein (Register: not-run) |
| Suchtreffer (nur Ausschnitt): mapmaster.io, libertycity.net, egamers.io, finalboss.io, gtabase.com | nicht gelesen | nein |

### Bestätigte Zahlen

- **100 Körbe gesamt**: bestätigt (PowerPyx, The Click, Vandal, MeowDB, Push Square, pindrop; GameTrek nur Metabeschreibung).
- **County-Verteilung 18 / 49 / 14 / 14 / 5** (Mariana / Vice-Dale / Leonard / Kelly / Lummox): bestätigt in fünf selbst gelesenen Seiten (PowerPyx, The Click, Vandal, MeowDB, neu: pindrop). Im Register: 100 Einträge, 100 eindeutige IDs, Vandal-Nummern 1–100 lückenlos, gleiche Verteilung.
- **90 für 100 %**: bestätigt (PowerPyx, The Click, Vandal, MeowDB, pindrop). Push Square nennt die 90 nicht.
- **Treffer statt Besuch**: bestätigt. Push Square, PowerPyx, The Click, Vandal und pindrop verlangen einen geworfenen Korb; The Click: wiederholte Treffer am selben Korb zählen nicht erneut.
- **„Basketball Pro“ = alle 100**: bestätigt (The Click, MeowDB). Vandal nennt die Herausforderung ebenfalls (spanischer Name) – im Register nicht als Beleg geführt. PowerPyx nennt sie nicht (so auch im Register).
- **Fremde Nummern getrennt**: bestätigt. `source_ordinals` getrennt von `id`; PowerPyx-Blöcke 1–18/19–67/68–81/82–95/96–100, MeowDB 1–18/19–67/68–81/82–86 (Lummox)/87–100 (Kelly), Vandal M-Kelly-VD-Leo-Lum – alles wie im Register beschrieben.
- **Registerinterne Statistik** nachgerechnet: 82 / 44 / 45 (≥2 Seiten / ≥3 Seiten / PowerPyx fest) und 31 Körbe in 11 Mehrkorb-Anlagen stimmen mit den Einträgen überein.
- Quellenangaben bestätigt: Vandal-Einleitung Lummox „14“ bei 5 gelisteten; Push Square 15 Einträge, Einleitung 11, WIP; PowerPyx Gefängnishöfe Ost = #20/21, West = #22/23; Zähler-Menüpfad (PowerPyx).

### Skriptabgleich der 100 Ortsbezeichnungen

- Gegen meine Vandal-Lesung: County 100/100, Ortsteil 100/100, mindestens ein gemeinsamer Eigenname (Straße/Geschäft/Gebäude) bei 93; die übrigen 7 sind 4× Gellhorn Ave (Skriptartefakt, Straße stimmt), Starfish Nord-Platz und Leaf Links Nordwest (Vandal nennt dort keinen Eigennamen) und **#98 Overkeel** (siehe Abweichungen).
- Von den 82 Einträgen, die das Register als „von ≥2 Seiten eindeutig“ führt, finde ich bei **80** ein gemeinsames benanntes Merkmal oder eine eindeutige Anlagengröße in einer zweiten selbst gelesenen Seite. **Nicht eindeutig nach eigener Lesung: 2** (Starfish Island Nord, zwei Einträge – gemeinsam ist nur „im Norden“).
- Nicht eindeutig zuordenbar (deckt sich mit dem Register, 18 Einträge „nur eine Seite oder schwächer“): u. a. Surfside-Dr-Plätze (2), Watson Bay Harrows/Seagrape, Ambrosia Lakewood Way, Palladia Ln (2), Starfish erstes Haus, Rialto Regent Ct, Leaf Links Nordwest.
- pindrop (neu) stützt die Ortsgruppen: gleiche Gruppengrößen (Key Lento 9, Capri 4, Watson Bay 3, Southwind 2; Peacock 4; Salton 7 inkl. 4er-Anlage; Little Cuba 4er-Anlage; Belville 7, Waning Sands 7; Port Gellhorn 6, Ambrosia 6; Lummox 5).

### Abweichungen (einzeln)

1. **#98 `lummox-tallaloko-boatyard-wall`** – `match.click = eindeutig`, Landmark „Overkeel Boatyard & Marina“. Vandal #98 nennt weder Overkeel noch Bootshof/Marina, sondern Tidewater Drive, Lagerhallenfassade an kleinem Steg. Nach der eigenen Legende ist das „ausschluss“ (einziger Rest in Lummox), nicht „eindeutig“. Der Name stammt aus The Click/pindrop.
2. **#67/#68 Starfish Island Nord** – `match.click = eindeutig`; gemeinsam ist nur die Lage „Norden“ (Vandal: Whitehorn-Baustelle bzw. Gartenplatz; The Click: zwei nördliche Villen). Kein gemeinsamer Eigenname → eher „ausschluss“.
3. **#2 Peach-Palm-Garage** – Landmark „Kurve Peach Palm Dr / Scuttlebutt Dr“. Vandal #02 nennt nur Peach Palm Drive (kein Scuttlebutt, keine Kurve); The Click nennt nur Scuttlebutt. Die Brücke schlägt allein Push Square (beide Straßen). `match.click = eindeutig` ist ohne Push Square nicht gedeckt.
4. **#6 Barnacle-Hinterhof** – Vandal nennt nur Barnacle Beauties, The Click nur Red Lotus; verbunden nur über Push Square (beide Namen). Wie 3.
5. **#65 Bare With Me** – Vandal nennt keinen Clubnamen (nur Nachtlokal mit Terrasse, NW 15th St, Treppe am hinteren Parkplatz). Zuordnung über Beschreibung plausibel, aber kein gemeinsamer Eigenname.
6. **#97 Forest-Mill-Schuppen** – Vandal nennt weder Farbe noch „innen“; „roter Schuppen, links an der Wand“ stammt aus PowerPyx/The Click. Gemeinsam: Schuppen an Straße; in Lummox (5) durch Ausschluss sicher.
7. **#12 Pelican River** – Locator „kleine Hütte“: Vandal beschreibt den Vorgarten eines Hauses, die Hütte stammt aus The Click/PowerPyx. Straße/Fluss stimmen.
8. **#15 Jackal's Track** – Vandal nennt den Namen nicht (nur Laufbahn/Sportfeld); Name aus PowerPyx/The Click. Sachlich stimmig.
9. **#100 Chestnut Dr** – „Grünes Haus“: Vandal nennt keine Farbe (aus The Click). Im Register als Konflikt-Notiz teils erfasst.
10. **#20 Wohnwagen, `pp: 93 eindeutig`** – PowerPyx #93 nennt nur ein Wohnmobil ohne Ortsnamen; pindrop führt in Port Gellhorn zwei solche Stellen (Wohnwagenpark-Hof und „Südende, Wohnmobil“). PowerPyx-Zuordnung daher nicht eindeutig; Vandal↔Push Square (Sarena's) dagegen bestätigt.
11. **README, Konflikt „Zugang“** – dort steht, Vandal nenne für das Hoteldach Washington Beach den Fallschirm. Vandal nennt den Fallschirm nur für die Gefängnisse; fürs Hotel keinen Zugang (so steht es korrekt in `hoops.json`). README-Satz ungenau.
12. **Ambrosia** – pindrop (neu) führt wie The Click zwei Körbe an der Reservoir St; Vandal eines dort und eines am Lakewood Way. Der im Register offene Konflikt steht damit 2:1 gegen die Basisliste; `kelly-ambrosia-lakewood-way` ist der schwächste Kelly-Eintrag.
13. **Neue Namen aus pindrop, im Register nicht vorhanden**: Ambrosia-Doppelkorb „Colonel Crystal Recreation Center“; Washington-Beach-Dach „Y Vice Beach“ (passt zu Vandal „Hotel Y“); Port-Vice-City-Platz bei Tennisplätzen. Kein Widerspruch, nur Ergänzung.

### Nicht prüfbar

- GameTrek-Tabelle (Abruf abgeschnitten), Karten von GTABase/LibertyCity/MapMaster (nicht gelesen).
- Alle Bildinhalte; damit die 55 nicht fest zugeordneten PowerPyx-Nummern.
- Reihenfolge innerhalb der 11 Mehrkorb-Anlagen, Kapitelsperren, Spielversion, Ingame-Zähler.
- Unabhängigkeit der Quellen (The Click/pindrop/PowerPyx ähneln sich in Beschreibungen; Erhebungsmethode nirgends genannt).
- Der Abrufdienst fasst zusammen: wörtliche Schreibweisen einzelner Straßennamen sind nur so genau wie dessen Ausgabe.

### Urteil Gate `research-evidence`: **pass** (als Kandidat `review-required`, nicht importreif)

Gesamtzahl, County-Verteilung, 90er-Regel und „Treffer statt Besuch“ sind von mindestens vier selbst gelesenen Seiten gedeckt, das Register überzeichnet nichts (0 kartenreif, 0 im Spiel bestätigt, Konflikte offen ausgewiesen). Die Abweichungen betreffen die Stufe einzelner Zuordnungen („eindeutig“ statt „ausschluss“ bei ca. 3–7 Einträgen) und einen README-Satz, nicht die Identität der 100 Körbe. Vor einer Übernahme: Punkte 1–5, 10, 11 korrigieren; bestätigte Zahl „≥2 Seiten eindeutig“ dann eher 78–80 statt 82.

---

## B · Stunt-Register (130 Sprünge)

### Selbst gelesene Seiten

| Seite | Ergebnis | Im Register als gelesen? |
|---|---|---|
| https://www.powerpyx.com/gta-6-all-stunt-jump-locations/ | cached (28.12.), 1–130 vollständig; Seitenende abgeschnitten | ja |
| https://www.theclick.gg/gta-6-stunt-jump-locations/ | cached (25.12.), 130 Namen je County | ja |
| https://www.neonlightsmedia.com/blog/gta-6-stunt-jumps | cached (28.12.), 1–130 | ja |
| https://thegameswiki.com/gta6/wiki/stunt-jumps | ok, 130 Zeilen in zwei Abrufen (1–117, 110–130) | ja |
| https://gamertagmythras.com/blog/gta-6/gta-6-stunt-jump-locations | cached (28.12.), 130 Namen je County | **nein (neu)**; laut Seite aus PowerPyx/Mobalytics/Metaforge zusammengestellt → nicht unabhängig |
| https://allthings.how/gta-6-stunt-jump-locations/ | ok, 130 Nummern nur mit Gebiet, fast ohne Namen | nein (Register: nur Suchtreffer) |
| Suchtreffer (nur Ausschnitt): rankedboost.com, games.gg, finalboss.io, dexerto.com (67 gefunden), libertycity.net (134 Marker), meowdb.com | nicht gelesen | nein |

### Namensabgleich per Skript (130 Registernamen)

| Liste | Anzahl | fehlend | überzählig | andere Schreibweise | County abweichend | Nummer abweichend |
|---|---:|---|---|---|---|---|
| PowerPyx | 130 | 0 | 0 | 0 | 0 | 0 |
| The Click | 130 | 0 | 0 | 0 | 0 | – |
| Neon Lights Media | 130 | 0 | 0 | 2: Thundergolf, Peacock Estates | – | 0 |
| TheGamesWiki | 130 | 0 | 0 | 1: Thundergolf | 0 | 0 |
| gamertagmythras (neu) | 130 | 0 | 0 | 1: Thundergolf | 0 | – |

- **130 Namen, 17 / 55 / 13 / 29 / 16**: bestätigt (PowerPyx, The Click, TheGamesWiki-Zeilen, gamertagmythras; Neon Lights Media nennt dieselben Summen). 130 eindeutige IDs und Namen im Register, alle `listed_in` vierfach.
- Schreibvarianten genau wie im Register vermerkt (Thundergulf/Thundergolf, Peacock Estate/Estates). Neu: gamertagmythras nennt Mobalytics und Metaforge als weitere „Thundergolf“-Quellen (nicht selbst gelesen) – es steht damit mindestens 3:2 für „Thundergolf“; Ingame-Klärung bleibt nötig, der Registername „Thundergulf“ ist nicht gesichert.
- `source_ordinals` (pp, nlm, tgw) stimmen für alle 130 mit meiner Lesung.
- The-Click-Startangaben: 22 (Mariana 15, Vice-Dale 3, Kelly 2, Lummox 2) – bestätigt, dieselben 22 Sprünge.
- Registerstatistik (108 / 21 / 53 / 27 / 9 / 2, 106 Sprünge mit Ortsdetails nur aus TheGamesWiki) aus den Einträgen nachgerechnet: stimmt.
- TheGamesWiki: KI-gestützt entworfen und redaktionell geprüft, keine Quellenliste; eigene County-Tabelle 53/16/13/19/29 gegen eigene Zeilen 55/17/13/16/29 – beides bestätigt.

### Zahlen 202 / 40 / 25 und 397 / 300 / 250

| Zahl | Bedeutung | Belegt in selbst gelesenen Seiten |
|---|---|---|
| 202 | Stunts „Unter Brücken“ (Under the Bridge) | PowerPyx, The Click, Neon Lights Media, TheGamesWiki, gamertagmythras, allthings.how |
| 40 | Messerflüge (Knife Flights) | dieselben sechs |
| 25 | BASE-Sprünge | dieselben sechs |
| 397 | Summe aller Stunts = 130 + 202 + 40 + 25 | PowerPyx, The Click, Neon Lights Media, TheGamesWiki, gamertagmythras (allthings.how nennt die Summe nicht) |
| 300 | Stunts beliebiger Art für die 100-%-Liste (97 dürfen fehlen) | dieselben fünf; nicht bei allthings.how |
| 250 | Stunts für Trophäe/Erfolg „Cunning Stunts“ | alle sechs |
| 50 | Stuntsprünge für den Cheat „Unlimited Nitrous“ | The Click, Neon Lights Media, TheGamesWiki, gamertagmythras, allthings.how; PowerPyx nicht (wie im Register) |

Alle sieben Zahlen: **bestätigt** als übereinstimmende Angabe von Ratgeberseiten. **Nicht belegt**: eine Rockstar-Angabe; unabhängige Erhebung (gamertagmythras führt die Zahlen ausdrücklich auf PowerPyx/Push Square/Mobalytics zurück). Die Rechnung „mindestens 33 Sprünge“ (300 − 267) steht so auch bei Neon Lights Media.

### Stichprobe `evidence` / Gebiet (14 Einträge gegen eigene Lesung)

Bestätigt: Mile Zero Air Station South (pp 1, nlm 124, tgw 29), Thundergulf (Waning Sands), Peacock Estate (Gebiet Peacock Estates), 7777 Ocean Beach Parking (Nord-Ocean Beach, kein Start), West Vice-Dale County Broken Bridge (County-Grenze VD/Kelly), Kalaga River (Nord-Leonard), Nolan Center Parking (Vice Beach; Click: Holzrampe Oberdeck, Cabega St), Grayson Rail Tunnel (Click: Hügel an der Rockledge Rd), Southpoint Airfield (Click: Erdhügel Südende), VCIA Storage Facility (Click: angrenzende Baustelle), Key Lento Bridge West (Click: Südwestseite), The Hog House (nirgends beschrieben), Gellhorn Pylons (Süd-Kelly).
Abweichend: Starlet Motel Construction (siehe unten).

### Abweichungen (einzeln)

1. **Starlet Motel Construction** – `area: Port Gellhorn (src tgw)`. In meiner TheGamesWiki-Lesung ist das Gebiet nur „Starlet Motel“; allthings.how (neu) ordnet genau diesen Sprung Frogswater zu. Gebiet daher ungeklärt.
2. **README „Belohnung für alle 130 (Berserker Sanchez) – nur diese eine Quelle“** (Neon Lights Media): allthings.how nennt die Berserker Sanchez ebenfalls; gamertagmythras bestätigt aus den Update-Notizen 930.087.001 nur, dass es eine Belohnung gibt. Aussage überholt.
3. **Fehlende Gebiete trotz Quelle**: Bei Saputka River (TheGamesWiki: Frogswater), Key Lento Bridge West/East (Abismo Key–Key Lento) und Richard Barebone Overpass (State Park) ist `area` leer, obwohl die Seite ein Gebiet nennt. Lücke, kein Fehler.
4. **„Thundergulf“ als Registername**: siehe oben, Mehrheit der Listen schreibt „Thundergolf“.
5. **allthings.how-Gebietszählung** (je 7 in Dawson Dam, Frogswater, Ocean Beach, Breakwater Quarry) verwendet andere Gebietsnamen als TheGamesWiki (z. B. Dawson Dam, Stockyard, Shoeless Keys); ohne Namen je Nummer nicht auf die 130 abbildbar – als zweite Gebietsquelle derzeit unbrauchbar.

### Nicht prüfbar

- Einzellisten der 202 / 40 / 25 (keine gelesen, wie im Register vermerkt).
- NRMgamingHD-Video (Howe Dairy / doppeltes South Ambrosia Water Treatment), LibertyCity-Karte (134 Marker), Dexerto (67).
- Ortsdetails der 106 nur von TheGamesWiki beschriebenen Sprünge; Start-/Landepaare; Ingame-Schreibweisen.
- Wörtliche Schreibweise (Apostroph, „U.S.A“) nur so genau wie die Ausgabe des Abrufdienstes.

### Urteil Gate `research-evidence`: **pass** (als Kandidat `review-required`, nicht importreif)

Alle 130 Namen samt County sind per Skript gegen vier selbst gelesene Listen (plus eine fünfte, abhängige) ohne fehlende oder überzählige Namen bestätigt; die Zahlen 202/40/25 und 397/300/250 stehen übereinstimmend in fünf bis sechs gelesenen Seiten. Offene Punkte (Thundergulf/-golf, Gebiet Starlet Motel, fehlende Rockstar-Angabe, Ortsdetails aus nur einer KI-gestützten Wiki-Seite) sind im Register überwiegend selbst ausgewiesen.

---

## Hinweise zum Arbeitsordner

- `stunts_gelesen.txt` und `stunts_tgw.txt` lagen nach der Unterbrechung im Ordner; ich habe sie in diesem Lauf nicht bewusst erzeugt. Geprüft: Sie enthalten nur Namenslisten (Quelle, Nummer, Name, County, gekürztes Gebiet), keinen Seitentext. Eine Gruppe darin (`@mf`) bezieht sich auf eine Seite, die ich nicht gelesen habe; meine Befunde stützen sich ausschließlich auf `lesung_*.py`.
- Zwischendurch war das Abrufkontingent erschöpft; der dritte Vandal-Abruf (Detailfragen zu 19 Einträgen) wurde danach nachgeholt.
- Keine Rohtexte gespeichert, nichts im Repo geändert, keine schreibenden git-Befehle.
