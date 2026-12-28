# Leonida – Spielkontext und Developer Kit

**Zielkorrektur 27.12.2026:** Die bisherige Entwurfsrichtung mit RP-Charakteren, Serverrollen, persönlichen Inventaren und Serverwirtschaft wurde verworfen, bevor sie veröffentlicht wurde. Leonida soll nicht RP verwalten, sondern wiederverwendbare technische Daten und Schnittstellen für zukünftige eigenständige Tools, Module oder Mods bereitstellen.

## Grenzen

- Story bleibt der bestehende Ratgeber mit unveränderten Daten und Spielstandspeichern.
- Online ist nach eigenständiger offizieller Veröffentlichung ein separater Quellen-/Datenkontext, kein vorausgefülltes Verwaltungsprodukt.
- Developer Kit ist unabhängig vom Spielbetrieb: lesender Export, stabile IDs, Quellen, Versionierung, Genauigkeit und kompatible Module. Der Export enthält ausschließlich Guide-Daten; keine fremden Spielassets und keine native Mod-API.
- Eine künftige Mod-/RP-Runtime (falls verfügbar) benötigt einen separat belegten Adapter. Keinen Spielzugriff, Loader, Anti-Cheat-/DRM-Umgehung oder Spielautomatisierung einbauen. Eigene oder autorisierte Assetreferenzen können später mit Lizenzmetadaten erfasst werden.

Rockstar bestätigte den Start am 19.11.2026 für PS5 und Xbox Series X|S ([offizieller Newswire](https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available)). Die Story-Quelle bestätigt nicht Online, PC-Modding oder RP. `public/domain-core.js` enthält nur eine lesende zweisprachige Modus-/Entwicklerstatus-Registry; die Story-Veröffentlichungsquelle darf nicht Online aktivieren. Der bisherige Entwurf eines persönlichen RP-Speichermodells wurde entfernt. Keine bestehenden Story-Speicher werden migriert.

## Datenfluss

```
Quellen → geprüfte DE/EN-Wartungsinventur → Developer-Export (JSON v1)
                                      ↘ bestehender Story-Guide
Developer-Export → unabhängiges Modul / eigener Consumer
                 → später: dokumentierter, geprüfter Runtime-Adapter
```

Der [Developer Kit Vertrag](DEVELOPER_KIT.md) definiert die heutigen Exportfelder, IDs, Quellen, Kartenreferenz, Versionsgrenzen und künftigen Erweiterungen. `devkit/` liegt außerhalb des produktiven Builds; es wird kein Exportbundle automatisch im öffentlichen Webroot hinterlegt. `tools/developer_export.mjs --check` prüft den vollständigen Bestand und läuft in `npm run check`. `tests/developer-export.test.mjs` testet die reale Inventur sowie Ablehnung unzulässiger Daten. Die bestehende Datenscript-Ladefolge bleibt erhalten; Die neue Chromium-Abnahme des Statusblocks und aller vorhandenen Ansichten ist mit 0 Fehlern/0 Warnungen bestanden. WebKit fehlt weiterhin, daher Draft ohne Merge oder Publish.

Die nächste Ausbaustufe ist als separater, lesender Developer Catalog vorbereitet: `guide.records` (Vorkommen), `entities` (redaktionelle Identitäten), `entities[].links` (referenzielle Zuordnung) und Quellenabschluss. Keine Namen-Deduplikation als Identitätsbeweis, keine automatische Ableitung von Modellen, Koordinaten oder Engine-APIs. Details in [Developer Kit](DEVELOPER_KIT.md).

**Nachtrag 28.12.2026:** Die oben genannten Draft- und WebKit-Hinweise sind historisch. PR #22 dokumentiert die vollständige Abnahme des gemergten Releases und die Veröffentlichung; siehe [aktuellen Ausgangsstand](handoff/STATE.md). Der fachliche P1/P2/P3-Ausbau ist weiterhin offen.
