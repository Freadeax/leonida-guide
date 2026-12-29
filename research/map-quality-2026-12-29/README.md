# map-quality · Positions-Audit · 29.12.2026

**Status:** lesende Vorbereitung für die Roadmap-Aufgabe `map-quality` (P1). Keine Position gesetzt, geschätzt oder verschoben. Nichts in `public/` geändert. Kein Import, keine Freigabe.

Kriterium der Aufgabe: „41 fehlende und unsichere Positionen priorisieren; nur belegte Pins; Start/Ziel/Zugang von Position unterscheiden.“

## Reproduzieren

```sh
node tools/position_audit.mjs public --date 2026-12-29 --output /tmp/position-audit.json   # neue Datei, überschreibt nichts
node tools/position_audit.mjs public | head                                                # oder auf stdout
node --test tests/position_audit.test.mjs
```

Das Werkzeug lädt den Bestand über `tools/site_inventory.mjs` → `maintenance_snapshot.mjs` (dieselbe DE/EN-Ladefolge wie die App). Fingerabdruck der gelesenen Ortsliste: `sha256_orte = ce08207b…40273b` (steht in der JSON-Datei).

## Zahlen (gemessen, Bestand dieses Checkouts)

| Größe | Zahl | Bemerkung |
|---|---:|---|
| Guide-Vorkommen | 1.723 | wie `npm run inventory` |
| mit eigener Position | 1.682 | |
| **ohne eigene Position** | **41** | stimmt mit `docs/handoff/STATE.md` überein; Test prüft gegen die Inventur |
| davon 100-%-relevant / Waffen / übriges | 14 / 3 / 24 | Regel siehe unten |
| davon mit Verweis `at` auf einen positionierten Ort | 1 | `bret-decks` → `killtelligence` |
| davon q = m / e / u | 17 / 24 / 0 | |
| Quellen uneins (`q:"u"`) | 20 | alle 20 haben eine Position, bei allen 20 nur als Näherung (g=0) |
| als Einzelbeleg geführt (`q:"e"`) | 1.382 | davon 552 mit mehr als einem Quellenschlüssel – siehe Grenzen |
| positioniert, kein Autozugang im Modell | 138 | 93 davon 100-%-relevant, 15 Waffen, 30 übriges |
| positioniert, Zugang ohne belegten Rundweg ab Jason | 36 | 27 / 2 / 7 |
| positioniert, aber kein Eintrag in `access.js` | 0 | |
| Position nur Näherung im Gebiet (g=0) | 1.458 | |
| Position nahe Anker (g=1) | 44 | |
| ohne jeden Befund | 28 | q=m, Kartenanker, Rundweg belegt |

Prioritätsstufen: 1 → 25, 2 → 6, 3 → 30, 4 → 169, 5 → 1.465 (Summe 1.695 gelistete Einträge).

Die Zugangszahlen passen zum Routing-Audit: 1.682 − 138 = 1.544 mit Autozugang, 1.544 − 36 = 1.508 mit Rundweg.

## Methode

Je Eintrag: `id`, `name`, `kategorie`, `typ`, `quellenlage` (q), `quellen_anzahl`, `gruende` (Codes), `prioritaet`, `relevanz` + `relevanz_grund`, `dringlichkeit`, `position{…}`, `zugang{…}`. Der Text zu jedem Grundcode steht einmal unter `regel.gruende`. Koordinaten werden nicht ausgegeben.

**Relevanz** (fest im Code, `relevanz()`):
1. 100-%-relevant: Mitglied einer Sammelziel-/Scan-/Flamingo-Gruppe, Kategorie `samm` oder Typ mit Sollregister (Sammelkarte, Basketballkorb, Stuntsprung, Unter-Brücke, Messerflug, BASE-Sprung – dieselbe Liste wie `tools/coverage.mjs`).
2. Waffen: Kategorie `waffe`.
3. übriges.

**Priorität** (`prioritaet()`):
1–3: ohne Position **oder** Quellen uneins – Stufe = Relevanz.
4: positioniert, aber Autozugang fehlt oder Rundweg nicht belegt.
5: nur ungefähre Lage und/oder Einzelbeleg.

Sortierung: Priorität, Relevanz, Dringlichkeit (Summe der Grundgewichte), ID. Die Gewichte sind eine Sortierhilfe, keine Wahrscheinlichkeit.

**Start / Ziel / Zugang / Position getrennt:**
- `position` = Kartenpunkt des Eintrags selbst, mit `lage_art` (Kartenanker, nahe Anker, Näherung im Gebiet).
- `zugang` = Straßenpunkt des Modells aus `access.js` (Auto/Fuß/Rad-Status, Modellabstand, Straßenname). Das ist kein Fundort und kein Pin.
- Start im Zugangsmodell ist immer Jasons Haus (Referenz), kein Missionsstart.
- `rolle_im_bestand` ist bei allen Einträgen `null`: Der Bestand hat kein Feld, das einen Missions-Start von einem Ziel oder Zugang unterscheidet. Das Audit rät das nicht. Für `map-quality` heißt das: Wer einen Eintrag nachträgt, muss die Rolle am Beleg festhalten (Vorschlag: eigenes Feld im Kandidaten, nicht im Altbestand).

## Top-Liste

Vollständig und maschinenlesbar in `position-audit.json`. Hier die Stufen 1–3 (61 Einträge).

### Ohne eigene Position (41)

| Prio | ID | Name | Kategorie / Typ | q (Quellen) | Gründe |
|---:|---|---|---|---|---|
| 1 | `n-kokain-flamingo-kanal-westlich-von-key-lento-ver` | Kokain-Flamingo – Kanal westlich von Key Lento, verlassener Pickup | samm / Kokain-Flamingo | e (1) | ohne-position, ein-beleg |
| 1 | `n-kokain-flamingo-richard-barebone-state-park-1-2` | Kokain-Flamingo – Richard Barebone State Park 1/2 | samm / Kokain-Flamingo | e (1) | ohne-position, ein-beleg |
| 1 | `n-kokain-flamingo-sud-kelly-county-toilettenhaus` | Kokain-Flamingo – Süd-Kelly-County, Toilettenhaus | samm / Kokain-Flamingo | e (1) | ohne-position, ein-beleg |
| 1 | `n-kokain-flamingo-sudwest-hyde-island-1-2` | Kokain-Flamingo – Südwest-Hyde-Island 1/2 | samm / Kokain-Flamingo | e (1) | ohne-position, ein-beleg |
| 1 | `n-meteorit-east-lummox-county-baumstamm` | Meteorit – East Lummox County, Baumstamm | samm / Meteorit | e (1) | ohne-position, ein-beleg |
| 1 | `n-meteoritensplitter-leuchtturm-insel-leonida-bay` | Meteoritensplitter – Leuchtturm-Insel Leonida Bay | samm / Meteorit | e (1) | ohne-position, ein-beleg |
| 1 | `stunts` | Stuntsprünge – bekannte Namen (24 von 130) | aktiv / Stuntsprung | e (1) | ohne-position, ein-beleg |
| 1 | `v9-63b3fc36` | Stuntsprung: Richard Barebone State Park (Freeway) | aktiv / Stuntsprung | e (1) | ohne-position, ein-beleg |
| 1 | `v9-24b18928` | Kokain-Flamingo – Featherstone Nordspitze | samm / Kokain-Flamingo | m (3) | ohne-position |
| 1 | `v9-266790f6` | Kokain-Flamingo – Wrack der Meerwunder 1/3 | samm / Kokain-Flamingo | m (3) | ohne-position |
| 1 | `v9-5534232d` | Kokain-Flamingo – Wrack der Meerwunder 2/3 | samm / Kokain-Flamingo | m (3) | ohne-position |
| 1 | `v9-5a6a8979` | Kokain-Flamingo – Wrack der Meerwunder 3/3 | samm / Kokain-Flamingo | m (3) | ohne-position |
| 1 | `v9-8fb8f90b` | Kokain-Flamingo – Featherstone Südostufer | samm / Kokain-Flamingo | m (3) | ohne-position |
| 1 | `v9-d78fb76d` | Kokain-Flamingo – Featherstone Südufer | samm / Kokain-Flamingo | m (3) | ohne-position |
| 2 | `c-hawk-little-morgan-revolver` | Hawk & Little Morgan (Revolver) | waffe / Revolver | m (2) | ohne-position |
| 2 | `waffe-caminos-signature-k17` | Caminos Signature K17 | waffe / Pistole | m (3) | ohne-position |
| 2 | `waffe-duval-signature-es9` | Duval Signature ES9 | waffe / Pistole | m (4) | ohne-position |
| 3 | `bret-decks` | Brets Ziel-Decks 1–3 (von 15) | aktiv / Jagd | e (1) | ohne-position, ein-beleg |
| 3 | `c-challenge-helipad-flyovers` | Challenge „Helipad Flyovers“ | aktiv / Herausforderung | e (1) | ohne-position, ein-beleg |
| 3 | `c-klingelton-wind-chimes` | Klingelton „Wind Chimes“ | geheim / Easter Egg | e (1) | ohne-position, ein-beleg |
| 3 | `c-kyle-2-collect-chemicals-for-kyle` | Kyle 2: Collect Chemicals for Kyle | aktiv / Strangers & Freaks | e (1) | ohne-position, ein-beleg |
| 3 | `c-kyle-3-buddy-check-on-kyle` | Kyle 3: Buddy? (Check on Kyle) | aktiv / Strangers & Freaks | e (1) | ohne-position, ein-beleg |
| 3 | `c-pannenfahrzeug-mit-drogentasche` | Pannenfahrzeug mit Drogentasche | geld / Zufallsereignis | e (1) | ohne-position, ein-beleg |
| 3 | `c-shahiid-bin-hakim-villa-kaffeebar-in-der` | Shahiid-Bin-Hakim-Villa: Kaffeebar in der Garage | geld / Geldversteck | e (1) | ohne-position, ein-beleg |
| 3 | `c-tyrone-1-take-out-kitty-litter` | Tyrone 1: Take Out Kitty Litter | aktiv / Strangers & Freaks | e (1) | ohne-position, ein-beleg |
| 3 | `c-tyrone-2-spin-on-this` | Tyrone 2: Spin On This | aktiv / Strangers & Freaks | e (1) | ohne-position, ein-beleg |
| 3 | `c-unfallopfer-will-sahara-verklagen-jason` | Unfallopfer will Sahara verklagen (Jason) | geld / Zufallsereignis | e (1) | ohne-position, ein-beleg |
| 3 | `dienst-247` | 247 | dienst / Supermarkt | e (1) | ohne-position, ein-beleg |
| 3 | `dienst-247-gas` | 247 Gas | dienst / Tankstelle | e (1) | ohne-position, ein-beleg |
| 3 | `dienst-globe-oil-gas` | Globe Oil Gas | dienst / Tankstelle | e (1) | ohne-position, ein-beleg |
| 3 | `dienst-superprecious-market` | !Superprecious! Market | dienst / Supermarkt | e (1) | ohne-position, ein-beleg |
| 3 | `g-chiliad` | Mount-Chiliad-Anspielung (GTA V) | geheim | e (1) | ohne-position, ein-beleg |
| 3 | `st-bluepearl` | Fischerhütte „Blue Pearl's Rest“ | geld / Geldversteck | e (1) | ohne-position, ein-beleg |
| 3 | `c-garage-mit-74-vamos-randys-wunschliste` | Garage mit '74 Vamos (Randys Wunschliste) | code / Code | m (2) | ohne-position |
| 3 | `c-liegengebliebenes-auto-mit-drogen` | Liegengebliebenes Auto mit Drogen | geld / Zufallsereignis | m (2) | ohne-position |
| 3 | `c-operation-furball-furry-auf-der-flucht` | Operation Furball (Furry auf der Flucht) | aktiv / Zufallsereignis | m (3) | ohne-position |
| 3 | `c-pilot-pete-2-the-last-mile-backseat-pilo` | Pilot Pete 2: The Last Mile – Backseat Pilot | aktiv / Strangers & Freaks | m (2) | ohne-position |
| 3 | `c-videospiel-street-trash-iii-konsole-zu-h` | Videospiel „Street Trash III“ (Konsole zu Hause) | aktiv / Videospiel | m (2) | ohne-position |
| 3 | `c-videospiel-tenebrae-lux-konsole-zu-hause` | Videospiel „Tenebrae Lux“ (Konsole zu Hause) | aktiv / Videospiel | m (2) | ohne-position |
| 3 | `c-videospiel-time-jackers-rewind-konsole-z` | Videospiel „Time Jackers Rewind“ (Konsole zu Hause) | aktiv / Videospiel | m (2) | ohne-position |
| 3 | `n-prasident-russo-3-iaa-black-site-luke-mit-baum-t` | Präsident Russo 3: IAA Black Site (Luke mit Baum-Tastenfeld) | geheim / Mysterium | m (4) | ohne-position |

### Quellen uneins, mit Position (20)

| Prio | ID | Name | Kategorie / Typ | q (Quellen) | Gründe |
|---:|---|---|---|---|---|
| 1 | `n-submerged-fishing-boat-versunkenes-fischerboot` | Submerged Fishing Boat (versunkenes Fischerboot) | samm / Unterwasser-Entdeckung | u (2) | quellen-uneins, kein-autozugang, lage-ungefaehr |
| 1 | `n-underwater-hotel-unterwasser-hotel` | Underwater Hotel (Unterwasser-Hotel) | samm / Unterwasser-Entdeckung | u (2) | quellen-uneins, kein-autozugang, lage-ungefaehr |
| 1 | `n-unidentified-building` | Unidentified Building | samm / WAiNK-Wahrzeichen | u (4) | quellen-uneins, kein-autozugang, lage-ungefaehr |
| 1 | `k-jd` | J.D. Wild Card (Backyard Wrestling) | samm / Sammelkarte | u (1) | quellen-uneins, autozugang-ohne-rundweg, lage-ungefaehr |
| 1 | `c-imperial-spanish-ruins` | Imperial Spanish Ruins | samm / WAiNK-Kuriosität | u (3) | quellen-uneins, lage-ungefaehr |
| 1 | `kl-partyhaus` | Partyhaus: Uhr, Magazin, Karte, Hund, Garagencode | samm | u (2) | quellen-uneins, lage-ungefaehr |
| 1 | `n-aquatic-bones-knochen-unter-wasser` | Aquatic Bones (Knochen unter Wasser) | samm / Unterwasser-Entdeckung | u (2) | quellen-uneins, lage-ungefaehr |
| 1 | `n-brets-deck-10-musk-glands-and-gator-skin` | Brets Deck 10: Musk Glands and Gator Skin | samm / Brets Deck | u (3) | quellen-uneins, lage-ungefaehr |
| 1 | `n-brets-deck-8-boar-meat-and-bear-meat` | Brets Deck 8: Boar Meat and Bear Meat | samm / Brets Deck | u (4) | quellen-uneins, lage-ungefaehr |
| 1 | `n-kokain-flamingo-strandparty-camp` | Kokain-Flamingo – Strandparty-Camp | samm / Kokain-Flamingo | u (2) | quellen-uneins, lage-ungefaehr |
| 1 | `v9-edba41c8` | Karte Laki Maivia (Gold) – Los Santos Pounders | samm / Sammelkarte | u (3) | quellen-uneins, lage-ungefaehr |
| 2 | `c-bullhead-harpune` | Bullhead-Harpune | waffe / Sonstige Waffe | u (1) | quellen-uneins, lage-ungefaehr |
| 2 | `waffe-convict-kalinga-50` | Convict Kalinga .50 | waffe / Pistole | u (3) | quellen-uneins, lage-ungefaehr |
| 2 | `waffe-midlife-crisis-vf5` | Midlife Crisis VF5 | waffe / MP | u (3) | quellen-uneins, lage-ungefaehr |
| 3 | `forschung-2314` | Verlassener Forschungsaußenposten (Riesenkrabbe) | geheim | u (1) | quellen-uneins, kein-autozugang, lage-ungefaehr |
| 3 | `gang-22` | 22 · Southside Trap House | gang | u (5) | quellen-uneins, lage-ungefaehr |
| 3 | `gang-26` | 26 · Saber Shipping Facility | gang | u (6) | quellen-uneins, lage-ungefaehr |
| 3 | `gang-28` | 28 · Mill Station Radar Base | gang | u (4) | quellen-uneins, lage-ungefaehr |
| 3 | `kalaga-turm` | Mount Kalaga: Turm-Hütte mit Logbuch | code | u (2) | quellen-uneins, lage-ungefaehr |
| 3 | `n-64-mamba-gt-schrottteil-2-4-teich-am-thrillbilly` | ’64 Mamba GT · Thrillbilly Mud Club | geheim / Wymans Klassiker | u (4) | quellen-uneins, lage-ungefaehr |

## Beobachtungen aus der Liste (von Hand gelesen, nicht vom Werkzeug klassifiziert)

- **Die 41 sind nicht alle Kartierungslücken.** Mehrere Einträge haben nach ihrer eigenen Ortsangabe keinen einzelnen Ort: zwei Waffen „in jedem Ammu-Nation“, der Revolver „beim Ammu-Nation-Verkäufer“, drei Videospiele „im eigenen Zuhause“, ein Klingelton im Handy-Menü, vier Zufallsereignisse „überall/zufällig“, die Sammelzeile `stunts` („ganz Leonida“) und `c-challenge-helipad-flyovers` (41 Helipads). Für diese wäre ein einzelner Pin falsch. Ob sie als „nicht kartierbar“ markiert werden, ist eine redaktionelle Entscheidung – das Audit zählt sie weiter mit.
- **Zuerst lohnend (Stufe 1, ohne Position):** 10 Kokain-Flamingos, 2 Meteoriten, 1 einzelner Stuntsprung (`v9-63b3fc36`). Sechs der Flamingos liegen laut Ortsangabe auf den Featherstone Islands und haben je drei Quellenschlüssel; die übrigen vier und beide Meteoriten haben nur einen.
- **Quellen uneins betrifft fast nur die Lage.** Bei allen 20 ist der Punkt eine Näherung im Gebiet; die Ortsangaben nennen die abweichenden Quellen ausdrücklich. Diese Punkte sind Kandidaten für die Ingame-Prüfung (`docs/INGAME_PROTOKOLL.md`), nicht für eine Mittelung.
- **Kein Autozugang heißt oft: liegt im Wasser oder auf einer Insel.** Unter den 138 sind u. a. 32 Kokain-Flamingos, 13 Meteoriten, 12 Unterwasser-Entdeckungen, 12 WAiNK-Kuriositäten und 6 Unter-Brücke-Stunts. Das ist erwartbar und kein Datenfehler. Ein Straßenanschluss darf dort nicht erfunden werden; passend wäre ein Boots- oder Fußprofil (siehe `research/routing-ui-2026-12-29/`).

## Grenzen

- `q` beschreibt die Quellenlage im Altbestand, nicht die Richtigkeit. 552 Einträge sind als `q:"e"` geführt, tragen aber mehr als einen Quellenschlüssel. Ob das Mehrfachbelege derselben Aussage sind oder Quellen zu verschiedenen Teilaussagen, ist nicht geprüft. Die Zahl 1.382 ist deshalb eine Obergrenze für „nur ein Beleg“.
- „Kein Autozugang“ stammt aus dem Modell (`access.js`, 180 m, Start Jasons Haus). Es ist keine Aussage über die Erreichbarkeit im Spiel.
- g=0 (1.458 Einträge) ist die größte Unsicherheit im Bestand und lässt sich ohne neue Belege nicht verkleinern. Das Audit ordnet sie bewusst hinten ein (Stufe 5), weil ein Näherungspunkt bereits als solcher gekennzeichnet ist.
- Die 100-%-Zuordnung ist eine Heuristik aus Kategorie, Typ und Gruppenmitgliedschaft. Kein Abgleich mit dem Spiel.
- Keine Webrecherche, keine Ingame-Prüfung, keine Browserprüfung in diesem Lauf.
- `position-audit.json` ist rund 1,1 MB groß (1.695 Zeilen). Wenn das fürs Repo zu viel ist: nur Stufen 1–4 ablegen (230 Einträge) und Stufe 5 bei Bedarf neu erzeugen.

## Nächster kleinster Schritt

1. Redaktionell entscheiden, welche der 41 „nicht kartierbar“ sind (Liste oben), und das als eigenes Merkmal im Wartungskern vorsehen statt als fehlende Position.
2. Für die 13 Stufe-1-Einträge ohne Position (10 Flamingos, 2 Meteoriten, 1 Stuntsprung) je einen Kandidaten mit Beleg anlegen – `position:null`, bis ein Beleg oder eine Ingame-Meldung vorliegt.
3. Die 20 Einträge mit `q:"u"` in die erste Ingame-Prüfliste aufnehmen.
