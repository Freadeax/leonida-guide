# map-quality · Ortsbezug der 41 Einträge ohne Position · 29.12.2026

Fortsetzung von [map-quality-2026-12-29](../map-quality-2026-12-29/README.md) (Positions-Audit). Die Zahlen dort sind der Stand davor. Kein neuer Pin, keine Koordinate abgeleitet, keine Ingame-Prüfung.

## Ergebnis

| Lage | Zahl | Bedeutung |
|---|---:|---|
| `ohne-ort` | 5 | kein fester Ort (Handy-Menü, Zufallsereignisse) |
| `mehrere` | 9 | mehrere gleichwertige Orte (jedes Ammu-Nation, jedes Zuhause, 41 Helipads, Labore) |
| `verweis` | 10 | unter einem anderen, kartierten Eintrag erfasst; „Karte“ führt dorthin (vorher 1) |
| `offen` | 17 | Ort existiert, Lage nicht belegt |

Einträge der Prioritätsstufen 1 bis 3 im Audit: 61 → 37. Die Daten stehen in `public/ortsbezug.js`, Regeln in `docs/KARTE.md`.

## Korrekturen (Batch `research/batches-v3/map-quality-2026-12-29.json`)

- **Farm Fix Meth Lab ist nicht die McKittrick Farm.** Der Bestand setzte beide gleich. The Games Wiki und GAMES.GG trennen sie: Labor in Leonard County nördlich von Belville, Farm in Kelly County beim Starlet Motel. Gegenbeleg: Die [KeenGamer-Übersicht](https://www.keengamer.com/articles/guides/gta-6-all-final-chapter-robbery-locations-safe-codes-and-loot/) verortet das Labor auf der McKittrick Farm.
- **Kyle 2** beginnt am Farm Fix Meth Lab (The Games Wiki, GAMES.GG) und endet in Kyles Scheune.
- **Kyle 3**: Farm etwa eine Meile östlich (The Games Wiki) bzw. nordöstlich (GAMES.GG) des Starlet Motel.
- **Garage mit Code 2727** gehört laut Magic Game World und KeenGamer zum Moses-Auftrag bei Grayson; zu Randy sagen beide nichts. ShowGamer und TechWiser ordnen den Wagen Randys Wunschliste zu, der Widerspruch steht im Eintrag. Die Codeliste (`CODES_EXTRA`) ist angeglichen. Die ID behält das alte Wort.
- **IAA Black Site**: Luke genauer beschrieben (AllThings.How, Windows Central). Game Rant nennt die Gegend Tola Bay, der Hinweis bleibt im Text.

## Verweise und ihre Begründung

- Richard Barebone 1/2 → #105/#106 und Hyde Island 1/2 → #114/#115: Game Checklists beschreibt Schiffsrumpf bzw. Höhle; die nummerierten Einträge beschreiben dasselbe. Zuordnung aus der Beschreibung, nicht am Bild geprüft. Hyde Island bleibt nur wahrscheinlich: PowerPyx nennt die Saint Attaway Islands.
- Meerwunder 1–3 → Wrack als Anker. Welche der Nummern #118–#125 gemeint sind, ist offen.
- IAA Black Site → „Brainwasher 1992“: laut Windows Central derselbe Bunker. Der Punkt ist nur eine Gebietsnäherung.
- Pilot Pete 2 → Karte #34 auf demselben Flugplatz (PowerPyx: Wild Hog Airfield); nicht der Hangar.

## Offen (17)

Kyle 3, Tyrone 2 (Diner und Motel ohne Straßennamen), drei Featherstone-Flamingos, Flamingo am Toilettenhaus (vielleicht #54), Flamingo westlich von Key Lento, zwei Meteoriten, Stuntsprung Richard Barebone, Bar der Chiliad-Anspielung, vier Filialen ohne Ort. „Blue Pearl's Rest“ und die Shahiid-Bin-Hakim-Villa stehen in der heute abgerufenen Fassung ihrer einzigen Quelle (VicePulse) nicht mehr; ob sie entfernt wurden oder der Abruf unvollständig war, ist nicht geklärt.

## Grenzen

- Seiten über einen zusammenfassenden Abrufdienst gelesen, teils gespeicherte Kopien vom 28. und 29.12. Unabhängigkeit der Seiten nicht belegt.
- [Zweitprüfung](../zweitpruefung-map-quality-2026-12-29/README.md) am Head `4466552`: „fail“ mit drei Punkten, danach hier nachgebessert; Nachprüfung am Head `db37648`: „pass“. Sie umfasst nicht die Einordnungen `offen`, `mehrere` und `ohne-ort`.
- Start, Ziel und Zugang sind für neun Einträge erfasst, nicht für alle Missionen.
- 138 positionierte Einträge ohne Autozugang im Modell bleiben unverändert; ein Straßenanschluss wurde nirgends erfunden.
