# developer-catalog · Überführung der Register · 29.12.2026

**Status:** Vorbereitung zur Roadmap-Aufgabe `developer-catalog` (P2). Nichts importiert, `devkit/entity-registry.json` unverändert, kein Eingriff in `public/`. Dieses Dokument beschreibt den Weg, nicht ein Ergebnis.

## Ausgangslage (gemessen)

- `npm run catalog -- --check` → `Developer Catalog OK: {"guideOccurrences":1723,"positioned":1682,"entities":3,"links":4,"mappedOccurrences":4,"unmappedOccurrences":1719}` (Exit 0).
- `node tools/register_summary.mjs` → zum Zeitpunkt des Laufs 2 Kandidatendateien, beide ohne Regelverstoß, 48 Einträge: `source-audit-2026-12-29/cards-los-santos-panic.json` (24) und `card-register-2026-12-29/cards-americas-next-top-hooker.json` (24). Die Register entstehen parallel; die Zahl ändert sich, das Kommando neu ausführen.
- Im Pilot Los Santos Panic haben 6 von 24 Einträgen eine `legacy_ids`-Zuordnung zu einem bestehenden Guide-Vorkommen, 18 keine.

## Zwei Dinge, die nicht dasselbe sind

| Begriff | Im Register | Im Catalog v1 |
|---|---|---|
| **Entität** (das Ding: eine Karte, eine Waffe, ein Korb) | `items[]`-Eintrag (`id`, `name`, `variant` …) | `entities[]` (`id`, `kind`, `name`, `links`) |
| **Vorkommen** (eine Stelle, an der es liegt) | `items[].occurrences[]` (`region`, `locator_de/en`, `position:null`) | `guide.records[]` = bestehendes Guide-Vorkommen, per `links[].guideId` verknüpft |

Der Catalog v1 kennt Vorkommen nur als **bestehende Guide-Datensätze**. Ein Register-Vorkommen ohne Guide-ID hat dort keinen Platz.

## Feld-Mapping Register → Catalog

Vorbild: Format des Piloten `cards-los-santos-panic.json`.

| Register-Feld | Catalog-Feld | Regel |
|---|---|---|
| `items[].id` (`story.card.los-santos-panic.carl-camp.single`) | `entities[].id` | Catalog verlangt `^[a-z][a-z0-9-]{1,79}$`, also ohne Punkte. Vorschlag: `story.` streichen, Punkte → `-` (`card-los-santos-panic-carl-camp-single`). Die Register-ID bleibt als Herkunft im Register stehen. Längste Pilot-ID: 51 Zeichen, passt. |
| – | `entities[].uid` | wird erzeugt: `leonida:entity:<id>` |
| Art des Registers (Karten/Waffen/Körbe/Sprünge) | `entities[].kind` | v1 erlaubt nur `building-`, `item-`, `vehicle-`, `place-`, `service-reference`. Karten und Waffen → `item-reference`. Körbe und Sprünge sind Orte/Aktivitäten: `place-reference` passt nur notdürftig → siehe „Was v1 nicht kann“. |
| `items[].name` (ein Text) | `entities[].name` `{de,en}` | Eigennamen: derselbe Text in DE und EN. Beschreibende Namen brauchen beide Sprachen; fehlt eine, wird die Entität nicht überführt. |
| `mode:"story"` (Datei) | `entities[].mode` | `"story"` (Konstante) |
| `items[].legacy_ids[]` | `entities[].links[].guideId` | je Legacy-ID ein Link. Erste = `reference`, weitere Lesestellen derselben Sache = `alternate-copy` – redaktionell entscheiden, nicht aus der Reihenfolge ableiten. |
| – | `links[].expectedName` `{de,en}` | **nicht aus dem Register**, sondern exakt der heutige DE/EN-Name des Guide-Datensatzes (`npm run devkit -- --id <guideId>`). Der Vertrag blockiert bei Abweichung. |
| – | `links[].occurrenceUid`, `links[].sourceIds` | werden erzeugt aus dem Guide-Datensatz (Legacy-Quellen). |
| – | `entities[].fieldSourceIds.name/kind` | werden erzeugt: Vereinigung der Legacy-Quellen der Links. |
| `sources{}` + `occurrences[].source_refs[]` (neue Belege mit `read`, `accessed_at`) | **kein Feld in v1** | bleibt im Register. v1 lässt als Feldquelle nur die Legacy-Quellen der verknüpften Vorkommen zu. |
| `items[].grade` (A–D) | **kein Feld in v1** | bleibt im Register. `verification` ist in v1 fest `"legacy-guide-reference"`. |
| `items[].variant`, `variant_as_named`, `album_no`, `set{}` | **kein Feld in v1** | bleibt im Register. Variante steckt nur in der ID. |
| `occurrences[].region`, `locator_de/en`, `requirement_de/en` | **kein Feld in v1** | erst nach Import als Guide-Vorkommen über den Wartungskern v0.3 sichtbar (dort `r`, `t`). |
| `occurrences[].position` (`null`), `position_status` (`unverified`) | – | bleibt `null`. Keine Position entsteht durch die Überführung. |
| `conflicts[]`, `not_run[]`, `metrics{}` | – | bleiben im Register; Konflikte müssen vor der Überführung entschieden oder die Entität zurückgestellt sein. |

### Was im Catalog `null` bleibt

| Feld | Wert | Warum |
|---|---|---|
| `entities[].license` | `null` | keine Lizenz für Spielinhalte belegt |
| `entities[].engineReference` | `null` | keine Modell-/Hash-/Spawnnamen; nichts aus Spielarchiven |
| `entities[].gameVersion` | `null` | Quellen nennen Plattform/Version fast durchweg `unknown` |
| Position eines neuen Vorkommens | `null` | Register enthalten keine Koordinaten (von `register_summary.mjs` geprüft) |
| Z-Koordinate, native Koordinaten | nicht vorhanden | nur Guide-Raster ist belegt |
| Ingame-Bestätigung | nicht vorhanden | `metrics.ingame_verified` ist 0; siehe `docs/INGAME_PROTOKOLL.md` |

## Was v1 nicht kann (und was daraus folgt)

1. **Entität ohne Guide-Vorkommen ist ungültig.** `links` braucht mindestens einen Eintrag mit bestehender `guideId`. Im Piloten träfe das 18 von 24 Karten. Folge: Mit v1 lassen sich heute nur die 6 Karten mit `legacy_ids` überführen.
2. **Keine eigenen Belege je Entität.** Die im Register sauber getrennten Evidenzarten (`read:"page"` / `"snippet"`) gingen verloren.
3. **Keine passende Art für Aktivitäten.** Basketballkorb und Stuntsprung sind weder Gegenstand noch Gebäude.
4. **Keine Set-/Varianten-Struktur.** 480 Karten = Sets × Spieler × Varianten ist im Catalog nur über die ID lesbar.

Daraus zwei Wege – Empfehlung: erst A, dann B.

**Weg A (klein, sofort möglich, ohne Schemaänderung):** Nur Register-Einträge mit genau geprüfter `legacy_ids`-Zuordnung als Entitäten in `devkit/entity-registry.json` aufnehmen. Alles andere bleibt Register. Ehrliche Kennzahl dazu: „x Entitäten, y Register-Einträge ohne Guide-Vorkommen“.

**Weg B (Catalog v2, eigene Aufgabe):** Schema erweitern um
- `links` darf leer sein, wenn `candidateRefs[]` (Datei + Register-ID) gesetzt ist;
- `kind` zusätzlich `collectible-reference`, `activity-reference`, `weapon-reference`;
- `evidence[]` je Entität mit Quelle, `read`, Abrufdatum, Stufe;
- `verification` als Aufzählung: `legacy-guide-reference` | `candidate-read` | `ingame-reported`;
- optional `group` (Set/County) und `variant`.
v1 bleibt daneben gültig; `devkit/module-contract.mjs` konsumiert weiter `catalog.guide`.

## Ablauf der Überführung (Weg A), mit Gates

| Schritt | Tun | Gate |
|---:|---|---|
| 1 | `node tools/register_summary.mjs` | Exit 0: alle Kandidatendateien gültig, keine Koordinaten |
| 2 | Je Register: Einträge mit `legacy_ids` heraussuchen; je ID mit `npm run devkit -- --id ID` Namen DE/EN holen | jede ID existiert |
| 3 | Redaktionell prüfen: Ist das Guide-Vorkommen wirklich dieselbe Sache (Spieler **und** Variante)? Bei Konflikt im Register zurückstellen | Entscheidung je Eintrag notiert |
| 4 | Entität in `devkit/entity-registry.json` ergänzen (`id`, `kind`, `name`, `links` mit `guideId`, `relation`, `expectedName`) | `npm run catalog -- --check` Exit 0 |
| 5 | Tests | `npm run test:unit` grün (`tests/catalog.test.mjs` prüft Vertrag) |
| 6 | Doku: Kennzahlen in `docs/DEVELOPER_KIT.md` nachziehen | – |

Kein Schritt setzt eine Position, hebt eine Stufe an oder importiert ein neues Vorkommen. Neue Vorkommen laufen getrennt über den Wartungskern v0.3 (plan/stage außerhalb des Repos).

## Werkzeug `tools/register_summary.mjs`

```sh
node tools/register_summary.mjs            # Textübersicht, Exit 1 bei Regelverstoß
node tools/register_summary.mjs --json     # maschinenlesbar
node --test tests/register_summary.test.mjs
```

Liest `research/*-register-*/**/*.json` und `research/source-audit-2026-12-29/cards-*.json`. Minimalregeln: gültiges JSON-Objekt, `status` gesetzt (Hinweis, wenn nicht `review-required`), `sources` nicht leer, kein Koordinatenfeld mit Wert (`p`, `g`, `x`, `y`, `z`, `lat`, `lng`, `lon`, `coords` …) und kein `position` ≠ `null` in beliebiger Tiefe. Einträge werden unter `cards`, `entries`, `items`, `hoops`, `jumps` oder `weapons` gezählt; fehlt eine solche Liste, gibt es einen Hinweis, keinen Fehler.

Grenzen: Das Werkzeug prüft Form, nicht Inhalt. Es erkennt keine Dubletten zwischen Dateien, prüft keine `legacy_ids` gegen den Bestand und keine URLs. In einem Register-Ordner abgelegte JSON-Hilfsdateien ohne `status`/`sources` würden als Fehler gemeldet – solche Dateien gehören nicht dorthin oder brauchen dieselben Kopffelder.

## Offene Punkte

- Entscheidung Weg A allein oder zusätzlich Weg B (v2) – Architekturentscheidung für den Orchestrator.
- `kind` für Körbe/Sprünge in v1: `place-reference` oder bis v2 warten. Empfehlung: warten.
- Prüfung `legacy_ids` gegen den Bestand als Erweiterung von `register_summary.mjs` (braucht den Snapshot, wäre dann nicht mehr rein dateibasiert).
