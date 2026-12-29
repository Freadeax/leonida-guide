# Story-Wirtschaft: Vorbereitung des Katalogs · 29.12.2026

**Aufgabe:** `economy-catalog` (P2, nur Vorbereitung) · **Status:** Kandidaten, `review-required` · nichts importiert, keine Änderung an `public/`, nichts aus GTA Online.

„Gelesen“ heißt: Seite am 29.12. über das Abrufwerkzeug ausgewertet (gespeicherte Kopien vom 28.12.). „Suchtreffer“ heißt: nur Titel und Ausschnitt. Keine Ingame-Prüfung. Beträge sind Angaben der Quellen, keine bestätigten Werte.

## Datei

[economy.json](economy.json): 31 Einzelclaims mit Aussage DE/EN, Betrag, Bedingung, Limit, Patchstand der Quelle, Quellen und Konflikten; dazu `app_inventory` (Zählung und Widersprüche im Bestand) und `model_proposal` (Trennung der Arten).

## Kennzahlen

| Größe | Anzahl |
|---|---:|
| Claims | 31 |
| auf ≥ 2 gelesenen Seiten | 8 |
| auf 1 gelesenen Seite | 21 |
| nur Suchtreffer | 2 |
| mit Betrag | 13 |
| mit benanntem Konflikt | 18 |
| stützen sich auf einen Glitch | 3 |
| mit bekanntem Patchstand | 2 (beide aus der Quellenprüfung vom selben Tag) |

Nach Art: Randy-Mission 4, Moses-Auftrag 1, freier Fahrzeugverkauf 4, Hehler 8, Pfandhaus 1, Ladenüberfälle 4, Banken 2, Lager/Stash 3, Jagd 2, Nebenjobs 2.

**Kein gelesener Guide nennt einen Patchstand.** Letzter offizieller Stand ist Title Update 930.087.001 vom 08.12.2026. Izoate und KeenGamer (Fahrzeugverkauf, Hehler) stammen aus der Startwoche, also von vor beiden Updates.

## Wichtigste Ergebnisse

- **Randy ist eine einmalige Missionskette:** Auftakt mit dem Zorrusso in Kapitel 3, danach 15 benannte Listenautos (GamesRadar, 18.12.). Betrag je Auto nur bei Izoate (30.000–35.000 $), GamesRadar nennt keinen.
- **Freie Verkäufe sind wiederholbar und begrenzt:** Moses ab Kapitel 2, nur ohne Tracker, etwa 1.000–3.000 $; Pay 'n' Spray ab Kapitel 3, Standard-Tracker, etwa 2.500–4.000 $ und mehr, höchstens drei gestohlene Autos pro Spieltag (eine gelesene Seite, vier Suchtreffer).
- **Hehler:** fünf für Ware, zwei für Fahrzeuge. Das Spiel zeigt Stufen statt Prozenten; ein Beispiel belegt die Spreizung (Schmuck 6.600 / 4.710 / 1.890 $). Markierte Scheine erst mit dem Dye Pack Jammer.
- **Ladenüberfälle:** ab Kapitel 2, Kartenspannen 100–3.000 $. Abklingzeit in keiner gelesenen Quelle.
- **Jagd:** Brets 15 Decks zusammen etwa 94.460 $ (PowerPyx, ungefähre Werte). Für freie Tierverkäufe gibt es keinen belegten Preis.

## Bestand in der App (nur Zählung)

| Liste | Einträge | grobe Zuordnung |
|---|---:|---|
| Autos | 39 | 16 erwähnen Randy/Wunschliste, 9 Moses, 7 Pay 'n' Spray (überlappend) |
| Lager | 23 | Safehouses, Garagen, Werkzeuge; keine Beute-Wirtschaft |
| Geldquellen / Regeln / Kapitelplan | 12 / 7 / 6 | |
| Tipps | 305 | davon Thema Geld 68, Autos 17, Jagd 1 |
| Jagd-Infos / Tiere | 44 / 29 | |
| Glitches | 23 | |
| Orte | Geld 36, Raub 64, Gang 40 | ein Sammelort „Randys Wunschliste“ |

## Widersprüche zwischen Bestand und heutiger Quellenlage

1. Randy-Listengröße steht vierfach verschieden im Bestand (18; 16 bis 22; 16–18; 16–22). GamesRadar: 15 plus Zorrusso.
2. Randy-Erlös: Pauschale „30.000 $+“ gegen „Grundpreis plus Zustandsbonus“ im selben Bestand.
3. Randy-Mission und freie Verkäufe sind nicht getrennt; der Rechner in `business.js` führt alle drei als gleichartige Kanäle.
4. Moses 1.000–2.000 $ gegen 1.000–3.000 $.
5. Ladenüberfälle als Kapitel-1-Quelle mit „ein paar hundert $“ gegen Kapitel 2 und 100–3.000 $.
6. Juweliere pauschal 10.000–25.000 $ gegen Kartenspannen ab 1.000 $.
7. Exotic Animals Front ca. 2.300 $ gegen Kartenspanne 300–400 $.
8. „120.000 $ am Ende von Kapitel 3“ gegen „The Cartel Heist zahlt 100.000 $“.
9. Geldglitches stehen auf „unklar“, obwohl die Quellenprüfung die Scheunen-Schleife als inoffiziell beendet führt.

## Grenzen

- Rockstar-Seite und PowerPyx-Randy-Video in diesem Lauf nicht geöffnet (`not-run`); Patchstand aus der Quellenprüfung übernommen.
- Push Square, GameStar, GIGA nicht gelesen. AllThingsHow trägt drei der Belege; Unabhängigkeit der übrigen Seiten voneinander ist nicht gesichert (Player.One zitiert AllThingsHow).
- Keine Preislisten je Fahrzeugmodell, keine Abklingzeiten für Überfälle, keine Preise für Dublonen, Meteoriten oder Tierkadaver.
- Plattformunterschiede: keine Quelle nennt welche.
- Die Zuordnung im Bestand ist eine Textsuche, keine inhaltliche Prüfung der 39 + 23 Einträge.

## Nächster kleinster Schritt

1. In der Datenhaltung ein Feld für die Art einführen (`randy-mission`, `free-vehicle-sale` …) und die 16 Randy-Einträge der Autoliste damit von den freien Verkäufen trennen.
2. Randy-Listengröße auf eine Angabe mit Konfliktvermerk reduzieren; dafür das PowerPyx-Video oder einen zweiten Listenartikel lesen.
3. Ladenüberfälle im Kapitelplan von Kapitel 1 nach Kapitel 2 verschieben, sobald eine zweite Quelle „Girls' Trip“ bestätigt.
4. Pay-'n'-Spray-Limit und Moses-Wartezeit auf dem Stand 08.12. an der Konsole prüfen (P3-Feldprüfung).
