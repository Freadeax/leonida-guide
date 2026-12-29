# P2 – Routingqualität (vorbereitet, 27.12.2026)

> **Nachtrag 29.12.2026:** Der Kandidat steckt jetzt in `public/road-worker.js`, Standard aus. `road-worker.candidate.js` und `alternative-access-regression.mjs` sind entfallen; die Fälle stehen in `tests/routing.test.mjs`. Der Text darunter ist der Stand vom 27.12.

**Status:** isolierter, reproduzierbarer Audit. Inzwischen im Repo als nicht ausgelieferter Kandidat versioniert; keine Änderung an Straßen-/Wassergraph, Karte, Kacheln oder Ortspositionen. Die Versuche arbeiten ausschließlich mit dem vorhandenen Snapshot `public/roads-20261217.json` und den eingecheckten Ortsdaten. Routen sind Modellrechnungen, keine Ingame-Wegprüfung.

## Reproduzieren

Vom übergeordneten Scratch-Verzeichnis:

```sh
node tools/routing-quality.mjs . > /tmp/leo-routing-audit.json
node research/routing/current-limitations-regression.mjs .
node scripts/road-check.mjs
```

Optionaler, **noch nicht zu integrierender** isolierter Implementierungsversuch:

```sh
node --check research/routing/road-worker.candidate.js
node research/routing/alternative-access-regression.mjs .
```

Alle vier Prüfungen liefen mit Node 24.24.0 erfolgreich. Der ausführliche Audit kann einige Dutzend Sekunden brauchen. Die Dateien unter `research/routing` sind nur ein nicht ausgelieferter Entwicklungskandidat und die Baseline-Regression verändert keinerlei Projektmaterial. Die temporären künstlichen Testsegmente der Candidate-Regression sind reine Testfixtures, keine Straßen/Marker der Spielkarte.

## Gemessener IST-Stand

Datengrundlage: 72.902 Straßenabschnitte, 65.483 Straßenknoten, 1.723 Einträge (1.682 mit eigener Position). Die Statusberechnung aus `tools/compass.mjs` konnte für **alle** positionierten Orte in den drei Straßenmodi exakt nachvollzogen werden; `public/access.js` hatte keine Abweichungen. Die Feldreihenfolge lautet `[AutoStatus, FußStatus, RadStatus, AbstandsmodellAuto, StraßennameAuto, XAuto, YAuto]`. Status 0/1/2 bedeutet fehlender Zugang, Zugang aber kein nachgewiesener Hin- und Rückweg ab Jason, beide Richtungen. Es ist **keine** globale Fähigkeit eines Ortes, Ingame zu Fuß/Rad erreicht zu werden. Die letzten Felder beschreiben nur den Autozugang.

| Modus | Zugelassene Kanten | Zugang innerhalb 180 m | Von Jason erreichbar | Nach Jason erreichbar | Beides | Potenzieller zusätzlicher Rundweg mit alternativem Zugang |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Auto | 72.902 | 1.544 | 1.512 | 1.508 | 1.508 | 6 |
| Fuß | 64.218 | 1.543 | 108 | 108 | 108 | 11 |
| Rad | 64.218 | 1.543 | 105 | 103 | 100 | 9 |

Die letzte Spalte zählt nur Fälle, in denen der bisherige Ziel-Snap vom Jasons-Start nicht erreicht wird, aber ein anderer vorhandener Straßenpunkt innerhalb 180 m bei unveränderten Filtern und demselben Wassercheck vom selben Start aus für Hin- und Rückweg erreichbar ist. Das ist keine neue bestätigte Zugangsposition, kein zusätzlicher Fußweg und nicht die vollständige Menge aller denkbaren alternativen Start-/Zielkombinationen. Die Stichproben A* vs. Dijkstra auf dem aktuellen Graphen vergleichen je Modus 12 erreichbare Ziele sowohl mit Zeit- als auch Distanzkosten; alle 72 Vergleiche waren bis auf 1e-6 numerisch identisch. Die vorhandenen Routingtests bestanden weiterhin.

**Konkretes reproduziertes Beispiel:** Jason → `kl-chips` (Chip's Body Shop); nächster ausgewählter Zugang 29,61 m vom Ort entfernt, in beiden Modi Fuß/Rad keine Verbindung. Ein 34,65 m entfernter Straßenpunkt auf der bereits vorhandenen Lemon St ist dagegen über 1.688,62 m vorhandener Straßenabschnitte berechenbar. Der 34,65-m-Zuweg selbst ist *nicht* geprüft. Das ist ein konservatives Algorithmuslimit der Wahl eines einzigen Straßenpunkts, kein entfernter echter Weg bei der Karte.

## Boot

| Rastermessung | Anzahl |
| --- | ---: |
| 10-m-Wasserzellen im Raster | 2.167.176 |
| Zusammenhängende Wasserflächen (4-Nachbarn; entspricht wegen Diagonal-Kantensperre dem Navigationsmodell) | 1.640 |
| Zellen in größter Wasserfläche | 2.032.853 |
| Verortete Guide-Einträge mit Wasserpunkt innerhalb 220 m | 1.342 |
| Davon nächster Wasserpunkt in größter Wasserfläche | 361 |
| Derzeit nächster im kleineren Gewässer, weiterer im größten innerhalb 220 m | 156 |

**Konkretes Beispiel:** `brian-lockup` → `c-cals-angel-challenge-stoplight-parrotfis`. Der nächste Wasserpunkt von Brians Lockup liegt 120,22 m entfernt in einer nur zwei Zellen großen Rasterfläche. Zum Ziel meldet der Planer deshalb keine Verbindung. Ein anderer vorhandener Wasserpunkt liegt 125,03 m entfernt und ermöglicht eine 194,85-m-Wasserroute zum selben Zielzugang. Die Regression expandiert die komprimierte Route in Rasterzellen und prüft Wasser, diagonale Eckensperren und Distanz. Das ist ein Modellbeleg **ohne** Bestätigung von Wassertiefe, Befahrbarkeit, Brückenhöhe oder Gehmöglichkeit bis zum Wasser.

Kleine Wasserflächen sind keine zwangsläufigen Fehler: das Raster bildet Wasser/Boden ab, nicht schiffbare Gewässer. Denkbare Anker in Pools, kleinen Kanälen und nicht befahrbaren Uferabschnitten müssen explizit als unbestätigt gekennzeichnet bleiben. Das A*-Limit von 350.000 entdeckten Zellen bleibt ein Sicherheitslimit, kein Nachweis fehlender Verbindung. Bei `limit` Zwischenstopp empfehlen.

## Roadmap nach P1 (nicht vorab produktiv schalten)

1. **Transparenz zuerst.** Bestehenden `access.js`-Status als Jason-Referenzmodell ausweisen. Fuß-/Rad-Zugänge und Richtungsstatus im Ortsblatt getrennt vom Autozugang zeigen; keine ungeprüften Zugangspins oder falsche Prozentzahl zur realen Erreichbarkeit. Grundlagen: `navigation.js`, `docs/COMPASS.md`, `docs/ROUTING.md`.
2. **Alternative Straßenpunkte zielabhängig und opt-in.** In einem späteren P2-Branch den kleineren lokalen Candidate bewerten. Der Candidate greift nur bei explizitem `alternativeAccess:true` in einer Zwei-Punkt-Fuß/Rad-Anfrage mit bestehender, aber unverbundener Zielprojektion ein. Er bestimmt die erreichbaren Knoten, sucht einen alternativen bestehenden Ziel-Snap nach der vorhandenen Rangfolge, prüft den Wasserfilter und testet A* erneut auf dem neu gesplitteten Graphen. Keine Kanten eingefügt, außer den üblichen Split-Knoten auf vorhandenen Segmenten. `alternativeAccess:true` im Ergebnis markieren; **vor Integration** UI-DE+EN für zusätzlichen, ungeprüften gestrichelten Zuweg ergänzen. Default, Mehrstopptouren und kompakter Zugangssnapshot absichtlich unverändert. Kein automatischer Wechsel zu weiteren Startpunkten. Private/ungefähre Lage, Zugangssprung und 180-m-Limit beachten.
3. **Boot: zusammenhängende Gewässerwahl.** Erst nach Test der Speicher-/Laufzeit auf Mobilgeräten, Wasserkomponenten als Validierung verwenden und (optional) alternative Uferprojektion im selben Gewässer anbieten. Nicht pauschal das größte Gewässer wählen; lokale Gewässer sollen erhalten bleiben. Ein tatsächlich gerouteter Wasserweg bleibt getrennt vom unbestätigten Zuweg. Für reproduzierbare Zellen gelten 10-m-Raster, max. 220 m Zugang, Diagonal-Kantensperre; keine neuen Tiles.
4. **Netzabdeckung statt erfundener Verbindungen.** Der vorhandene Builder filtert Fahrradweg-Klasse explizit und die Quelle hat keine separat geprüften Fußwege. Nur neue nachweislich lizenzierte, versionierte, tatsächlich geprüfte Quelldaten können mehr absichern; aktuell nichts ergänzen. Der alte Repo-Snapshot darf nicht unkontrolliert mit fremdem Kartenmaterial überschrieben werden.
5. **Qualität und Wartbarkeit.** Audit mit Versions-/Snapshot-Hash verankern, Zahlen pro Datenversion archivieren; nicht statisch „108“ o.ä. als permanenten Test erzwingen, falls spätere geprüfte Quellen/Ortsdaten geändert werden. Baseline-Regression später als Verbesserungstest umformulieren (nicht auf ewige Fehler festschreiben). Pflichtprüfungen (Chromium, `npm run check` 0/0, mobile und Build) vor Merge; Kandidat allein ist kein Freigabebeleg.
