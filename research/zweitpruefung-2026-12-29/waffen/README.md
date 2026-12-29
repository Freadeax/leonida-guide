# Zweitprüfung Waffenregister und Sammlungszahlen · 29.12.2026

Geprüft: `research/weapon-register-2026-12-29/` (README.md, weapons.json, collections.json), unverändert gelesen. Prüfer: Zweitprüfer Waffen (Claude-Subagent), Rolle research, nur lesend. Im Repo wurde nichts geändert.

## Urteil fürs Gate research-evidence

| Teil | Urteil | Kurzbegründung |
|---|---|---|
| Grundwaffen (66) | **pass** | 66/66 Namen auf 5 Seiten von 5 Herausgebern; 53/9/4 und 50 von 66 mehrfach bestätigt |
| Varianten (130) | **pass, mit Auflagen** | 130/130 Namen auf mindestens 5 Herausgebern. Die Registerangabe „nur 10 auf zwei Seiten“ ist falsch (zu niedrig). Erwerbsangaben nur stichprobenhaft geprüft: 4 von 26 abweichend oder unklar |
| Sammlungszahlen | **pass** | 125/100, 108/100, 33, 15 je auf mindestens zwei Herausgebern bestätigt |

Einschränkung für alle Teile: Fast jeder Abruf lieferte eine Zwischenspeicher-Kopie (27.–29.12.), keine Live-Seite. Keine Ingame-Prüfung. Bestätigt ist die Übereinstimmung der Redaktionsseiten, nicht das Spielmenü.

## Selbst gelesene Seiten (Abruf 29.12.2026)

„Neu“ heißt: im Register nicht als gelesen geführt.

| Seite | Ergebnis | Inhalt |
|---|---|---|
| powerpyx.com/gta-6-all-weapons | cached (28.12.) | 66 + 130 Namen, 50/66 |
| powerpyx.com/gta-6-all-weapon-variants-locations | cached (28.12.), in zwei Teilen ganz gelesen | #1–130 mit Erwerb und Preisen |
| keengamer.com … all-weapons-list-and-how-to-get-them | cached (28.12.) | 66 mit Preis/Erwerb, 129 Variantennamen |
| alcasthq.com/gta-6-weapons-list | cached (28.12.) | 66 und 130 Namen |
| overgear.com … unique-weapons-locations | cached (28.12.) | alle 130 Varianten in Tabellen |
| allthings.how … how-many-weapons… | cached (27.12.), **neu** | 66 + 130 Namen, Zähler aus dem Spielmenü |
| theclick.gg/gta-6-all-weapons-list | cached (28.12.), **neu** | 66 Grundwaffen nach Klassen |
| gamesfuze.com/gta-6-wiki/weapons | cached (28.12.), **neu** (Register: Suchtreffer) | 127 Unique-Namen |
| meowdb.com/gta6/unique-weapons | cached, **neu** | 109 von 130 Namen |
| altchar.com … all-unique-weapons… | cached (28.12.), **neu** | 101 Namen, viele Tippfehler |
| powerpyx.com … 100-completion-checklist-guide | cached (28.12.) | alle Zahlenzeilen |
| gtabase.com … 100-completion-guide… | cached (Abrufzeit unbekannt) | alle Zeilen, WAiNK ohne Gesamtzahl |
| powerpyx.com/?p=373486 (Flamingos) | cached (28.12.), nur erste 100.000 von 136.469 Zeichen | 125, 100, 37/39/19/13/17 |
| rankedboost.com … cocaine-flamingos | cached (29.12.), **neu** (Register: Suchtreffer) | 125, beliebige 100 |
| powerpyx.com/gta-6-all-waink-scan-locations | cached (28.12.) | 108 = 31/35/23/4/15 |
| gfinityesports.com … all-waink-locations… | ok, **neu** (Register: Suchtreffer) | 108 = 31/35/23/4/15, 100 nötig |
| powerpyx.com/?p=380060 (Unterwasser) | cached (29.12.) | 33, 29/2/1/1 |
| gfinityesports.com … all-33-underwater-discoveries… | ok, **neu** | 33, Typen 5/6/4/5/13 |
| powerpyx.com … brets-target-decks-locations | ok | 15, Deck 1 W-22, Deck 9 SMS-01 |
| keengamer.com … bret-vogel-hunting-target-decks… | cached (28.12.), **neu** (Register: Suchtreffer) | 15, alle nötig |
| meowdb.com … waink-locations | **nicht abgerufen** (Abrufkontingent), nur Suchtreffer | 31/35/23 = 89 |
| gtabase.com/weapons/gta-6 | **nicht abgerufen**, Suchtreffer zeigt Vorab-Seite | – |

## Bestätigte Zahlen

- **Grundwaffen:** 66 = 53 Schuss + 9 Nahkampf + 4 Spreng (PowerPyx, KeenGamer, Alcast, AllThings.How, TheClick, GamesFuze). Klassen 8/5/8/11/6/5/5/2/3 (KeenGamer, TheClick). 100 %: 50 von 66 (PowerPyx ×2, KeenGamer, Alcast, TheClick, GTABase, GamesFuze).
- **Varianten:** 130 (PowerPyx, KeenGamer, Alcast, Overgear, AllThings.How); 127 + 3 Ultimate (Overgear, GamesFuze-Zählung 127).
- **Namensabgleich per Skript** (`abgleich.py`, Ergebnis `abgleich-ergebnis.json`): 66/66 Grundwaffen und 130/130 Varianten zugeordnet, nichts fehlend, nichts überzählig, keine Dubletten. Varianten nach Anzahl Herausgeber: 91 auf acht, 25 auf sieben, 13 auf sechs, 1 auf fünf (Donnie's Knife).
- **Verpassbar laut PowerPyx:** #6, 18, 27, 31, 41, 57, 76, 84, 98, 112 – stimmt. Overgear: zehn, davon neun gemeinsam; CPD Moreland 850 statt Marabunta Grande Hobo – stimmt.
- **Bestand:** 130 Datensätze vom Typ Waffe – stimmt. Die 8 fehlenden Varianten (Mahi Nipper .38, Pocketblast DSG, Nightmare KZ-59, Shack Attack W-14, Bae-Luxe's Bat, Candy Suxxx Bat, Donnie's Knife, Cursed Knife) haben keinen Waffen-Datensatz – stimmt; alle acht sind auf Quellenseiten belegt.
- **Schreibfehler im Bestand:** „1992“, „Dazzler DQ-9“, „Throttler Vero“, „Brontasaurus Bat“, „Bae-Lux's“, „Spangled“, „WCR-1“, „Black Eagle Import Kalinga“ – alle im Bestand gefunden.
- **Sammlungen:** Flamingos 125, 100 nötig. WAiNK 108 (31/35/23/4/15), 100 nötig. Unterwasser 33, alle nötig (29/2/1/1). Brets Decks 15, alle nötig, nur Jason.

## Abweichungen

### Varianten
1. **Kennzahl „10 auf zwei gelesenen Seiten“ ist falsch.** KeenGamer (129 Namen), Alcast (130) und Overgear (130) führen vollständige Variantenlisten. Auch nur mit den im Register als gelesen geführten Seiten sind es 130 von 130. Die `src`-Felder und die Quellenbeschreibung zu Overgear („Tabelle mit zehn verpassbaren“) sind entsprechend unvollständig.
2. **„Sprangled Vatra“ / „Star Sprangled 556“:** nur PowerPyx. Sieben Seiten schreiben „Spangled“. Der Bestand hat hier vermutlich recht, das Register nicht.
3. **„NITE Raptor K17“:** nur PowerPyx, alle anderen „Nite Raptor“.
4. **„Iron & Oak WCR1“ gegen „WCR-1“:** 3 gegen 5 Seiten, uneins.
5. **Vice City Heathen:** Register sagt, keine gelesene Quelle nenne einen Preis. PowerPyx (#87) und Overgear nennen 5.150 $ – das deckt sich mit dem Bestand.
6. **Ladenpreise:** nicht „nur für fünf Varianten“ – PowerPyx und Overgear nennen Preise für alle 26 Ladenvarianten.
7. **Kingpin Heathen:** Register „Vespucci Island“; Seiten: Vespucci Mansion, Rialto Islands.
8. **Little Friend W-10:** Washington Beach (PowerPyx) gegen Sunlite Motel, Ocean Beach (Overgear). Konflikt fehlt im Register.
9. **Raul's 1922:** Register „nach Kapitel 5“; die Kapitelangabe fand ich bei PowerPyx nicht, Overgear nennt „nach VCIA Takedown (Kapitel 4)“. Konflikt fehlt.
10. **Mossy Mediator:** Laden Barrage Gun Supply; PowerPyx „Mariana County > Southside“ (in sich widersprüchlich), Overgear Leonida Keys. Register übernimmt „Southside“ ohne Vermerk.
11. **Bestandsquelle:** Die 130 Datensätze liegen in `data.js` (18), `gebiete.js` (104), `community.js` (8), nicht in `funde.js`.
12. **Cursed Knife:** kein Waffen-Datensatz, aber als Easter-Egg-Eintrag in `nachtrag.js` vorhanden – verknüpfen statt neu anlegen.
13. **Einstufung der Schreibfehler:** Eindeutig falsch sind nur „1992“, „DQ-9“, „Vero“, „Brontasaurus“. „Spangled“, „WCR-1“, „Kalinga“ ohne .50 und „Bae-Lux's“ stehen so auch auf gelesenen Seiten.

### Grundwaffen
1. **„DZI Vatra“ / „Haunser H-AT“:** je 4 Seiten gegen PowerPyx („BZI“, „Hauners“). Im Register als Konflikt geführt, die ID folgt aber der Minderheit.
2. **„VOM Feuer“:** vier Seiten „Vom Feuer“; nicht vermerkt.
3. **Preise DW-9 (1.750 $) und LMG 6 (15.250 $):** nur KeenGamer; Alcast führt beide als „nicht gefunden“.
4. **W-22-Klasse:** uneins (taktisch gegen Scharfschütze), im Register korrekt als Konflikt geführt.

### Sammlungen
1. **Unterwasser-Voraussetzung:** Gfinity nennt die Mission „Island Dreams“ (Kapitel 1) als Startbedingung – dritte Lesart neben PowerPyx und GTABase, im Register nicht vermerkt.
2. **Veröffentlichungsdatum Flamingoseite:** Seite 01.12., Suchtreffer 18.11. Betrifft keine Zahl.

## Stichprobe Erwerb (38 Einträge)

- **Grundwaffen, 12 geprüft, 12 stimmen:** Scorpio Nipper .38 (550 $), Girardi ES9 (Startwaffe, 700 $), Hawk & Little Morgan (Ultimate), Wortham W-22 (Brets Deck 1), Shrewsbury SMS-01 (Deck 9, 2.150 $), Hillinger M306 TMR (Goldmedaillen, 2.550 $), Goodwin LMG 6, Hillinger Boomer, Knife, Heavy-Duty Blade und Pool Cue (ohne Erwerbsangabe), Flash Grenade.
- **Varianten, 26 geprüft, 22 stimmen:** Mahi Nipper, Low Point Nipper, Zodiac Nipper, Gil's Kalinga, Sand Storm ES9, The Silver 1922, Brian's 1922, Pocketblast DSG, Nightmare KZ-59, Vice City Heathen (Ort), Hunter's Laird 350, Chronic Vatra, Crabshack VF5, Francisco's LMG 6, Eris Fresh DSG, Tyrone's W-10, Marabunta Grande Hobo, CPD Moreland 850, Pete's KZ-59, Cursed Knife, Candy Suxxx Bat, Donnie's Knife. **Abweichend/unklar:** Kingpin Heathen, Little Friend W-10, Raul's 1922, Mossy Mediator.

## Nicht prüfbar

- Schreibweise im Spielmenü (keine Ingame-Prüfung).
- Live-Stand der Seiten: Abrufe waren überwiegend Kopien vom 27.–29.12.
- Erwerbsangaben der übrigen 104 Varianten einzeln; sie stützen sich weiter vor allem auf PowerPyx.
- Unabhängigkeit der Seiten untereinander (gleiche Reihenfolge bei AllThings.How und PowerPyx deutet eher auf dieselbe Spielmenü-Reihenfolge, belegt ist das nicht).
- Zuordnung der 130 Alt-Datensätze im Einzelnen (129 zugeordnet, 122 Varianten, 5 Doppel) – nur Gesamtzahl und die 8 Lücken geprüft.
- App-Zählungen der Sammlungen (94 Flamingo-Datensätze, Typverteilung WAiNK) und die Einzelobjekte der 125/108/33/15.
- NiaDB-WAiNK-Seite und GTABase-Waffendatenbank (nicht abgerufen); letztes Viertel der PowerPyx-Flamingoseite.

## Auflagen vor einem Import

1. Kennzahl und `src`-Felder der Varianten berichtigen (130 statt 10; KeenGamer, Alcast, Overgear eintragen).
2. „Spangled“ und „Nite Raptor“ als Vorgabe; BZI/Hauners/Vom Feuer und WCR1/WCR-1 am Spielmenü klären, erst dann IDs einfrieren.
3. Vier Erwerbsangaben korrigieren oder als Konflikt führen (Kingpin Heathen, Little Friend W-10, Raul's 1922, Mossy Mediator).
4. Preisnotiz zu Vice City Heathen streichen; Bestandsquelle auf `gebiete.js` berichtigen; Cursed Knife mit dem vorhandenen Easter-Egg-Eintrag verknüpfen.

## Dateien

- `/home/claude/out/waffen/bericht.md` – dieser Bericht
- `/home/claude/out/waffen/befunde.json` – Befunde je Teil
- `/home/claude/out/waffen/abgleich.py` – Abgleichskript (nur Namenslisten, keine Rohtexte)
- `/home/claude/out/waffen/abgleich-ergebnis.json` – Skriptergebnis je Seite
