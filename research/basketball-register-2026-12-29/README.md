# Basketball-Register · 29.12.2026

**Aufgabe:** `basketball-register` (Rolle research) · **Status:** Kandidat, `review-required` · **Datei:** [hoops.json](hoops.json)

Kein Import, keine Positionen, keine Ingame-Prüfung. „Gelesen“ heißt: Seite am 29.12. über den Abrufdienst geholt und ausgewertet (der Dienst lieferte teils Kopien vom 28.12., im JSON als `fetch_copy_retrieved` vermerkt). Bilder und Karten der Quellen wurden nicht ausgewertet.

## Ziel

100 physische Körbe als eigene Objekte mit stabiler Vorschlags-ID führen. Fortschritt ist ein **gewerteter Treffer** je Korb (90 für 100 %, 100 für „Basketball Pro“), nicht der Besuch. Fremde laufende Nummern stehen getrennt in `source_ordinals` und sind keine Identität.

## Gelesen

| Quelle | Stand | Inhalt | Rolle |
|---|---|---|---|
| [Vandal](https://vandal.elespanol.com/guias-amp/guia-grand-theft-auto-vi-trucos-consejos-y-secretos/canastas-de-baloncesto) | 23.12. | 100 Zeilen mit Ortsteil und Straße | Basis des Registers |
| [The Click](https://www.theclick.gg/gta-6-basketball-hoop-locations/) | 25.11./08.12. | 100 in Ortsgruppen, Straßen und Geschäfte, keine Nummern | Gegenprobe |
| [PowerPyx](https://www.powerpyx.com/gta-6-all-basketball-hoop-locations/) | 23.11. | 100 nummeriert, fast ohne Ortsnamen | Nummern, Zugang |
| [Push Square](https://www.pushsquare.com/guides/gta-6-basketball-hoop-locations) | 19.11., unfertig | 15 Einträge | Gegenprobe Key Lento, Port Gellhorn |
| [MeowDB](https://meowdb.com/gta6/collectibles/basketball-hoops) | 28.11. | 100 Nummern mit County, aus Videos abgeleitet | nur County-Summen |

Nicht auswertbar: GameTrek (Abruf lieferte nur die Navigation). Nur Suchtreffer: GTABase-, LibertyCity- und MapMaster-Karte, pindrop.gg, FinalBoss, zwei Videos.

## Zahlen

| | Mariana | Vice-Dale | Leonard | Kelly | Lummox | Summe |
|---|---:|---:|---:|---:|---:|---:|
| Soll | 18 | 49 | 14 | 14 | 5 | 100 |
| identifiziert (eigene ID) | 18 | 49 | 14 | 14 | 5 | 100 |
| von ≥2 gelesenen Seiten eindeutig | 14 | 40 | 10 | 13 | 5 | 82 |
| von ≥3 gelesenen Seiten eindeutig | 8 | 16 | 6 | 10 | 4 | 44 |
| nur eine Seite oder schwächer | 4 | 9 | 4 | 1 | 0 | 18 |
| PowerPyx-Nummer fest zugeordnet | 3 | 22 | 6 | 9 | 5 | 45 |

- **County-Summen:** Alle vier vollständigen Listen stimmen überein (18/49/14/14/5). Push Square ist unfertig (7/1/0/7/0).
- **Alt-IDs:** 7 Körbe haben eine eindeutige Alt-Zuordnung: `hoop-pg` und `hoop-avery` (eigene Korb-Datensätze) sowie fünf Unterpunkte der Sammelorte `kl-jason-lesen`, `kl-dolphin` (2), `kl-sunset` und `kl-surfside`. 5 weitere Körbe haben nur unsichere Kandidaten: `hoop-peacock` (zwei Körbe an der Palladia Ln kommen in Frage), der Crastenburg-Unterpunkt in `kl-surfside` (zwei Plätze) und der Teil „Siedlung“ in `kl-dolphin`. Der Kokain-Flamingo-Eintrag „Little Cuba, Basketballkorb“ ist kein Korb-Datensatz und wurde nicht zugeordnet.
- **Im Spiel bestätigt:** 0. **Kartenreif:** 0.

„Eindeutig“ heißt: dasselbe benannte Merkmal in beiden Quellen. „Ausschluss“ heißt: einziger Rest derselben Ortsgruppe, aber kein gemeinsames Merkmal; solche Treffer zählen oben nicht als bestätigt.

## Konflikte

- **Key Lento, zwei Plätze am Surfside Dr** (Vandal #04/#05): Push Square und The Click nennen „eingezäunter Platz beim Crastenburg“ und „östlicher Strandplatz“. Welche Bezeichnung zu welchem Platz gehört, ist offen. Betrifft auch den Alt-Unterpunkt in `kl-surfside`.
- **Peacock Bay, Palladia Ln:** zwei Körbe; Push Square, The Click und `hoop-peacock` unterscheiden sie nicht.
- **PowerPyx „unter dem Highway“:** zwei Vierergruppen (#35–38, #44–47) ohne Ortsnamen; Salton und Little Cuba sind nicht zuordenbar.
- **Ambrosia:** The Click nennt zwei Häuser an der Reservoir St, Vandal eines dort und eines am Lakewood Way.
- **Hamlet (außerhalb des Gefängnisses):** drei verschiedene Beschreibungen (Trainingspark, Hof des Bantam Boxing Gym, „Hof“).
- **Eris-Geschäft:** im Laden (PowerPyx, The Click) oder überdachte Terrasse (Vandal).
- **Zugang:** Gefängnis Hamlet und Hoteldach Washington Beach per Hubschrauber (PowerPyx, The Click) oder Fallschirm (Vandal). Leonida State Prison laut Vandal mit feindlicher Polizei.
- **Namen:** Catalan/Catalina Island, Chestnut/Chesnaut Dr, Vice Rowing/Bowing Club, Delamore Dr (The Click) = Leaf Links (Vandal).
- 55 der 100 PowerPyx-Nummern sind keinem Korb fest zugeordnet (Liste in `stats.pp_ordinals_not_firmly_assigned`).

## Grenzen

- Das Register ruht auf **einer** Liste mit Einzelzeilen (Vandal). Vandal und The Click nennen keine Erhebungsmethode; The Click ähnelt in Details PowerPyx. Unabhängigkeit ist nicht belegt.
- Körbe einer Mehrkorb-Anlage (31 Körbe in 11 Anlagen) sind in keiner Quelle einzeln beschrieben. Die Endungen `-1…-n` sind willkürlich.
- Keine Angabe zu Kapitelsperren in den gelesenen Seiten. Keine Spielversion genannt.
- Vandal wurde aus dem Spanischen gelesen; Straßennamen wurden auf die englische Ingame-Schreibweise der anderen Quellen zurückgeführt (SO/NO → SW/NW).

## Nächster kleinster Schritt

Mariana im Spiel abgehen (18 Körbe, Start mit den neun in Key Lento): die zwei Plätze am Surfside Dr unterscheiden, die Mehrkorb-Reihenfolge festlegen und je Korb den Zählerstand vor und nach dem Treffer notieren. Danach die offenen PowerPyx-Nummern anhand der dortigen Bilder zuordnen.

## Vorschläge außerhalb dieses Ordners (nicht umgesetzt)

- `research/coverage-targets.json`: Quelle `vandal-basket` ergänzen; Basketball-Counties sind jetzt vierfach gleich belegt.
- `public/funde.js`: `hoop-peacock` erst nach Ingame-Klärung einer neuen ID zuweisen; Hinweistext „90 von 100“ um „Treffer zählt, nicht Besuch“ ergänzen.
