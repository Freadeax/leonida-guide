# Waffenregister und Sammlungs-Gegenprüfung · 29.12.2026

**Aufgabe:** `weapon-register` (P1, Rolle research) · **Status:** Kandidaten, `review-required` · nichts importiert, keine Positionen, keine Änderung an `public/`.

„Gelesen“ heißt: Seite am 29.12. über das Abrufwerkzeug ausgewertet (das Werkzeug lieferte gespeicherte Kopien vom 28.12., die Zweitprüfung Kopien vom 27. bis 29.12.). „Suchtreffer“ heißt: nur Titel und Ausschnitt. Keine Ingame-Prüfung. Schreibweisen stammen aus der Werkzeug-Auswertung der Seiten, nicht aus dem Spielmenü.

## Dateien

| Datei | Inhalt |
|---|---|
| [weapons.json](weapons.json) | 66 Grundwaffen mit ID-Vorschlag, Klasse, Erwerb DE/EN, Ladenpreis, Verpassbarkeit; 130 Varianten als Unterlisten; Zuordnung der 130 Alt-Ortsdatensätze (`legacy_inventory`) |
| [collections.json](collections.json) | Sollzahlen und 100-%-Schwellen für Flamingos, WAiNK, Unterwasser, Brets Decks plus Abgleich aller 34 Zahlenzeilen der 100-%-Liste |

## Kennzahlen Waffen

| Größe | Soll | identifiziert | auf ≥ 2 gelesenen Seiten |
|---|---:|---:|---:|
| Grundwaffen | 66 (53 Schuss, 9 Nahkampf, 4 Spreng) | 66 | 66 (PowerPyx, KeenGamer, Alcast) |
| Varianten | 130 | 130 | 130 (PowerPyx, Alcast, Overgear alle; KeenGamer 129; Unabhängigkeit nicht gesichert) |
| 100-%-Schwelle | 50 Grundwaffen, 0 Varianten | – | PowerPyx, KeenGamer, Alcast, GTABase |

- Klassen der Grundwaffen: 8 Pistolen, 5 Revolver, 8 MPs, 11 Schrotflinten, 6 Sturmgewehre, 5 taktische Gewehre, 5 Scharfschützengewehre, 2 MGs, 3 Werfer, 9 Nahkampf, 4 Sprengmittel.
- Ladenpreis belegt für 55 von 66 (KeenGamer; Alcast nennt dieselben Beträge, führt aber DW-9 und LMG 6 ohne Preis; diese zwei Preise hat nur KeenGamer). Erwerb unbelegt für 2 (Heavy-Duty Blade, Pool Cue).
- **Keine Grundwaffe ist laut gelesenen Quellen verpassbar.** Eine ist an die Ultimate Edition gebunden (Hawk & Little Morgan): ohne sie sind höchstens 65 erreichbar, die Schwelle 50 bleibt unberührt.
- Varianten nach Erwerb (Feld `acquisition.kind`, Summe 130): 32 feste Fundorte, 30 Überfallorte, 26 Ladenkauf, 8 Mission, 2 Missionsbelohnung, 8 Zufallsereignis, 1 Weltereignis, 7 Easter Egg, 7 automatisch, 3 nach einer Mission abholbar, 3 Edition, 2 Kauf nach Freischaltung, 1 Story-Belohnung.
- Verpassbare Varianten: 10 laut PowerPyx, 10 laut Overgear, 9 gemeinsam. 18 Grundwaffen haben gar keine Variante.

## Bestandsabgleich (130 Ortsdatensätze vom Typ Waffe)

| Größe | Anzahl |
|---|---:|
| Datensätze `k === "waffe"` (data.js 18, gebiete.js 104, community.js 8; funde.js und der Nachtrag liefern keine) | 130 |
| zugeordnet | 129 |
| nicht zuordenbar | 1 (`c-bullhead-harpune`: Harpune steht in keiner gelesenen Waffenliste) |
| verschiedene Varianten im Bestand | 122 von 130 |
| verschiedene Grundwaffen als eigener Datensatz | 3 (GLR40, Morgan, SM-69 am Funkturm) |
| **verschiedene Waffen insgesamt** | **125** (122 Varianten + 3 Grundwaffen) |
| Grundtypen, die der Bestand über Variante oder direkt berührt | 50 von 66 |
| Varianten mit zwei Datensätzen | 5 (The Guardian ES18, Scrapper VF5C, Throttler Verro, Marabunta Grande KZ-59, Black Eagle Import M306 TMR) |
| ein Datensatz mit zwei Varianten | 1 (`akulus`: Swamp Bait Akulus + Cruel Huntsman's SM-69) |
| Varianten ohne Datensatz | 8 (Mahi Nipper .38, Pocketblast DSG, Nightmare KZ-59, Shack Attack W-14, Bae-Luxe's Bat, Candy Suxxx Bat, Donnie's Knife, Cursed Knife) |

**Nachtrag 29.12.2026 (abends):** Der Batch `grundwaffen-2026-12-29` hat die 63 fehlenden Grundwaffen als Ortsdatensätze ohne Position ergänzt (IDs `waffe-grund-…`, als `legacy_ids` an den Grundwaffen in `weapons.json`). Die Tabelle oben beschreibt den Stand davor. Die Einträge der App stützen sich nur auf PowerPyx; Preise und Freischaltbedingungen dieses Registers sind nicht übernommen.

Der Bestand ist also fast ein reines **Varianten**-Register. Die 66 Grundwaffen, auf die sich die 100-%-Zeile bezieht, führt er nicht einzeln: 63 fehlen als Eintrag. Die Übereinstimmung „130 Orte“ mit „130 Varianten“ ist Zufall.

Abweichende Schreibweisen im Bestand: neunmal „1992“ statt „1922“, „Dazzler DQ-9“ (DW-9), „Throttler Vero“ (Verro), „Brontasaurus Bat“ (Buntosaurus), „Bae-Lux's“ (Bae-Luxe's), „WCR-1“ (WCR1), „Black Eagle Import Kalinga“ (ohne .50). Eindeutig falsch sind nur die ersten vier; die übrigen stehen so auch auf gelesenen Seiten. Welche Fassung das Spiel zeigt, ist nicht geprüft.

## Kennzahlen Sammlungen

| Sammlung | Soll | Schwelle | gelesene Seiten | Bestand in der App | Abweichung |
|---|---:|---:|---|---|---|
| Kokain-Flamingos | 125 | 100 | PowerPyx-Liste, PowerPyx-Einzelguide, GTABase, RankedBoost | 125 Routenzeilen, 21 davon mit Ort verknüpft; 94 Ortsdatensätze | Soll stimmt; 31 Ortsdatensätze fehlen rechnerisch, Dubletten ungeprüft |
| WAiNK-Orte | 108 (31/35/23/4/15) | 100 | PowerPyx-Liste, PowerPyx-Einzelguide, NiaDB, GTABase (nur Schwelle), Gfinity | 108 IDs in fünf Gruppen, alle auflösbar; Typen 30/33/22/4/16 | Soll stimmt; Typfeld bei mindestens vier Datensätzen uneinheitlich |
| Unterwasser-Entdeckungen | 33 (29/2/1/1) | 33 | PowerPyx-Liste, PowerPyx-Einzelguide, GTABase, Gfinity | 33 IDs, alle auflösbar (27 neue + ältere Wrack-Einträge) | keine in den Zahlen |
| Brets Decks | 15 | 15 | PowerPyx-Liste, PowerPyx-Einzelguide, GTABase, KeenGamer | 15 IDs, 15 Datensätze | keine |

100-%-Liste gesamt: 34 Zahlenzeilen der App gegen PowerPyx verglichen, **34 stimmen**. GTABase bestätigt jede Zeile, zu der es Zahlen nennt.

## Konflikte

1. **130 oder 127 Varianten:** 127 im Standardspiel plus 3 der Ultimate Edition (Overgear, gelesen). Die 127er-Zählungen sind nur Suchtreffer.
2. **Verpassbar uneinheitlich:** CPD Moreland 850 (Overgear ja, PowerPyx ausdrücklich nein) und Marabunta Grande Hobo (PowerPyx ja, Overgear nicht gelistet).
3. **Herstellernamen:** „DZI Vatra“, „Haunser H-AT“ und „VOM Feuer“ stehen unter den verglichenen Seiten nur bei PowerPyx; vier Seiten schreiben „BZI“, „Hauners“ und „Vom Feuer“. IDs vorläufig nach PowerPyx, am Spielmenü zu klären. „WCR1“ gegen „WCR-1“ ist uneins (3 zu 5).
4. **PowerPyx in sich:** „Stonger“/„Younin$“ in der Namensliste, „Stoner“/„Youngin$“ im Fundort-Guide. „Sprangled“ und „NITE“ schreibt nur PowerPyx; das Register folgt der Mehrheit („Spangled“, „Nite Raptor“).
5. **Freischaltung im Laden:** „weiteres Sortiment freigeschaltet“ (KeenGamer) gegen „nach 2 bzw. 4 gekauften Waffen“ (Alcast).
6. **SMS-01 und W-22:** Belohnung aus Brets Decks (PowerPyx) gegen Ladenkauf danach (KeenGamer). Klasse der W-22 uneinheitlich.
7. **WAiNK 108 oder 112:** 112 stammt aus Artikeln vom Erscheinungstag mit 23 statt 15 No-Flusher-Tags. NiaDB sah in einem Spielstand 34 statt 35 Kuriositäten.
8. **Unterwasser:** GTABase koppelt die 33 Entdeckungen an alle 7 Kenton-Sets, Gfinity an die Mission „Island Dreams“ (Kapitel 1); PowerPyx nennt keine Bedingung.
9. **Erwerb uneins:** Little Friend W-10 (Washington Beach oder Sunlite Motel, Ocean Beach), Raul's 1922 („Operation Savage Glory“ oder „VCIA Takedown“), Mossy Mediator (Barrage Gun Supply, Gebiet unklar).

Alle Konflikte stehen mit Quellen in den JSON-Dateien (`conflicts`, `conflict`).

## Grenzen

- Kein Rockstar-Beleg: Rockstar veröffentlicht keine Waffenliste. Alles sind Redaktionsbelege ohne genannten Patchstand.
- GamesRadar, Push Square, GameStar, GIGA und GTABase-Waffendatenbank wurden für Waffen nicht gelesen; die Suche lieferte dort keine Listenseite zum Release-Stand (GTABase-Treffer zeigte noch die Vorab-Seite).
- Die Preisgleichheit KeenGamer/Alcast belegt keine Unabhängigkeit. Overgear ist ein Boosting-Shop und lehnt sich vermutlich an PowerPyx an.
- PowerPyx und Overgear nennen Preise für alle 26 Ladenvarianten; übernommen sind bisher sechs, kein Einzelabgleich mit den Preisen im Bestand.
- Erwerbsangaben der Varianten: 26 stichprobenhaft gegengeprüft, die übrigen 104 stützen sich vor allem auf PowerPyx.
- Sammlungen: nur Aggregate geprüft, kein Einzelabgleich der 125/108/33/15 Objekte.
- PowerPyx-Flamingoseite nur zu rund drei Vierteln gelesen (Zahlen und Einleitung vollständig).

## Nächster kleinster Schritt

1. Die 66 Grundwaffen als Listeneinträge ohne Karte anlegen (`position-unverified`) und die 100-%-Zeile `h34` daran binden statt an Ortsdatensätze.
2. `alias_map` aus `legacy_inventory.mapping` übernehmen; die fünf Doppel-Datensätze und `akulus` als N:M führen, nichts zusammenziehen.
3. Schreibweisen (1922, DZI/BZI, Haunser/Hauners, WCR1/WCR-1) einmal am Spielmenü Fortschritt → Waffen prüfen, erst danach IDs einfrieren.
4. Die acht fehlenden Varianten (Cursed Knife mit dem vorhandenen Easter-Egg-Eintrag verknüpfen) und die zehn verpassbaren in die Liste „Verpassbar“ aufnehmen (zwei davon mit Konfliktvermerk).
5. Flamingo-Route: die 94 Ortsdatensätze den 125 Routenzeilen zuordnen und Dubletten zählen.

## Zweitprüfung (29.12.2026)

Die Befunde aus [der Zweitprüfung](../zweitpruefung-2026-12-29/waffen/README.md) sind eingearbeitet. Zwei Kandidaten-IDs heißen jetzt `…variant.spangled-vatra` und `…variant.star-spangled-556`. Offen bleiben die Schreibweisen im Spielmenü, bevor IDs eingefroren werden.
