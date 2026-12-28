# Leonida · Projektgedächtnis und KI-Übergabe

**Einstieg für eine neue Sitzung, einen neuen Menschen oder ein anderes KI-System.** Kein externer Dienst oder Gesprächsverlauf ist Voraussetzung. GitHub enthält die Regeln, den belegten Stand, die Daten, die Werkzeuge und die Entwicklungsschritte.

| Leseordnung | Datei | Zweck |
|---|---|---|
| 1 | [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md) | Verbindliche Arbeitsregeln und Release-Gates |
| 2 | [STATE.md](STATE.md), [state.json](state.json) | Befristeter, commitbezogener Projektstand und Abweichungen |
| 3 | [MODULES.md](MODULES.md), [module-index.json](module-index.json) | Funktionslandkarte, ausführbare Werkzeuge und maschinenlesbarer Pfadindex |
| 4 | [RESEARCH.md](RESEARCH.md), [Schema v0.3](../../research/SCHEMA.md) | Recherche, Qualitätsstufen, Quellenprüfung und Staging |
| 5 | [WORKFLOW.md](WORKFLOW.md), [Orchestrator](../ORCHESTRATOR.md) | Rollen, Inputs/Outputs, Parallelität, Recovery, Abnahme |
| 6 | [PRODUCTS.md](PRODUCTS.md), [roadmap.json](../../research/roadmap.json) | Produktgrenzen, Abhängigkeiten, Prioritäten und Zukunftsarchitektur |

**Wahrheitsreihenfolge:** Aktueller Git-Tree und tatsächliche Toolausgaben → GitHub-PR-/Deploy-Belege → versionierte Roadmap → historische Berichte. Kein Bericht beweist neue Fakten, wenn sein Basisstand nicht passt. Der Code und die Tests haben Vorrang bei der Frage, was implementiert ist; ein erfolgreiches technisches Ergebnis ist kein Ingame-Nachweis.

**Kurzstart:** `git fetch origin`; `git rev-parse origin/main`; `npm ci`; `npm run inventory`; `npm run inventory:v3`; `npm run coverage`; `npm run orchestrate -- plan --max 4 --prepare`. Bei fehlendem Git-Zugriff können GitHub-Datei-/Tree-/PR-API-Lesezugriffe der Bestandsaufnahme dienen, aber keine lokale Prüfung ersetzen.

Pflege diese Übergabe bei jeder substanziellen Änderung mit. Keine Kopie kompletter Chatprotokolle, keine proprietären Assistenten-Konfigurationen. Die Rollen und Werkzeuge sind plattformneutral; nur tatsächlich verfügbare und autorisierte Fähigkeiten einsetzen.
