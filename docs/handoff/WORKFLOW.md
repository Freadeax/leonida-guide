# Zusammenarbeit, Arbeitsaufträge und Recovery

## Rollen und Zuständigkeiten

| Rolle (Roadmap-Wert) | Input | Lieferobjekt / Verantwortung |
|---|---|---|
| orchestrator | Ziel, Remote-SHAs, Roadmap, offene PRs, verfügbare Fähigkeiten | Aufgabenpakete, Abhängigkeiten, Konfliktauflösung, Integration und Freigabeentscheidung |
| research | offene Claims, Quellregister, Patchstand | eigenständige DE/EN-Belege, Quellenqualität, Konflikte, Kandidaten; keine direkte Produktänderung |
| maintenance | redaktionell geprüfter Batch, Git-Basis, public-Fingerprint | plan/stage, Vor-/Nachinventur, gezielte Kandidatendateien, Dublettenbericht |
| map-routing | Orts- und Graphsnapshot, Qualitätsziele | reproduzierbare Audits, begründete Positionen/Zugang, Regression; kein Fremdkartenimport |
| architecture | Scope und Datenbedarf | versionierter Vertrag, kompatible Entitäten/Module, Schema-/Consumer-Test, Nichtziele |
| qa-release | exakter Git-Head und Diff, Hauptsuite, Umgebung | eigenständige Tests/Proof, Merge-/Deploy-Status, Live-Build-ID |

Die Rollen sind Arbeitsfunktionen, keine realen Mitarbeitenden oder dauerhaft laufenden KI-Instanzen. Historisch wurde ChatGPT als ausführender Koordinator verwendet. Claude Code und andere GitHub-fähige Systeme können dieselben Rollen übernehmen. Projektinhaber entscheidet über Scope; Spieler können später Ingame-Belege liefern. Die CLI vergibt nur planbare Arbeitsaufträge, ruft keine Modelle auf. Maximal fünf Helfer laut Planformat, tatsächliche Verfügbarkeit kann kleiner sein. Ohne Delegation selbst sequenziell arbeiten. Keine erfundenen Agentennamen oder angeblich ausgeführten Tätigkeiten.

## Ablauf
1. GitHub-Connector oder authentifizierter Git-Client: main, gh-pages, PRs/Issues, Head/Tree, Build-ID und letzten Bericht lesen. GitHub als einzige dauerhafte projektbezogene Quelle.
2. Plan mit `npm run orchestrate -- plan --max 4 --prepare`. Ausführung nur bei erfüllten Abhängigkeiten; Vorbereitung ist nicht Integration. Einen Auftrag mit Basis-SHA, Task-ID, Dateibereich, Inputs, erwarteten Outputs und Gates abgrenzen.
3. Rollen dürfen lesend parallel arbeiten; bei Schreibaufgaben getrennte Branches/Checkouts und Dateiverantwortung. Keine gleichzeitigen Änderungen an derselben Daten-/Generator-/Roadmapdatei. Prüfer lesen tatsächlichen Diff, nicht nur Zusammenfassung.
4. Wiederverwendbare Werkzeugwahl: Git/GitHub für Projektgedächtnis; Websuche/Browser für öffentliche Belege, wenn verfügbar; Node/Python für deterministische Inventur, Batch, Schema und Analyse; Playwright Chromium/WebKit für echte UI-QA; eigene Konsole/Spieler für Ingame-Bestätigung. Lokale temporäre Dateien sind Arbeitsmittel, nicht System of Record.
5. Prüfer meldet pass/fail/not-run mit exaktem Kommando, Head/Tree, Zeitpunkt, Ergebnis und reproduzierbarem Beleg. Kein stilles Umgehen von TLS, Tests oder Datenintegrität. Für `orchestrator review` Gate-Werte aus dem Implementierungscode nutzen.
6. Orchestrator-Review: Statusänderung als neue Kandidatendatei erzeugen, prüfen und übernehmen; Änderungen samt Changelog und Übergabe versionieren. Benutzerrelevante Folgen und bekannte Grenzen angeben.
7. Kurzer Branch → Pflichtprüfungen → PR → nach Abnahme Merge → Branch löschen → geprüftes main veröffentlichen → Live prüfen. Fehlende Pflichtprüfung = Draft + konkreter Blocker, kein Release. Docs-only ist kein eigenmächtiger Ausnahmegrund.

## Übergabeschema je Arbeitspaket (Markdown-Bericht im PR / Issue)
- Task-ID, Produkt, Rolle, Datum, Basis-SHA, Head-SHA/Tree, Ziel, Nichtziele.
- Änderungen (Datei/Modul, Absicht), Datenzahlen und Quellenbelege, offene Konflikte, Lizenz-/Schema-Auswirkungen.
- Tests einzeln mit pass/fail/not-run, Exitcode und Beleg; Browser/Plattform und Build-ID, wenn relevant.
- Abhängigkeiten, Blocker und Lösungsmöglichkeiten, nächster kleinster Schritt; Vorbereitung vs. freigegebener Stand.
- Keine Secrets, privaten Nachrichten, internen Assistentenprompts oder persönlichen Daten im öffentlichen Repo.

Maschinenlesbarer Roadmap-Review (Beispieltemplate, kein tatsächlicher Prüfbeleg):
```json
{"schema":1,"task":"source-audit","status":"review","evidence":[],"note":"Konkrete Belege und Prüfungen erst nach Ausführung ergänzen."}
```
```sh
node tools/orchestrator.mjs review --report /tmp/report.json --output /tmp/roadmap-candidate.json
```

## Unterbrechung / technische Wiederherstellung
- Bei Kontingent-/Sitzungsende keinen Ersatzstand erfinden. PR/Branch/Commit und Ergebnisse als GitHub-Checkpoint persistieren. Bei erneutem Start remote mit letztem Beleg abgleichen; kein force-push, keine Änderungen anderer überschreiben.
- Bei Clone-/Browserproblemen [Recovery-Runbook](../RELEASE_ENVIRONMENT.md) anwenden. Vertrauenswürdige vorhandene CA, lockfile, tatsächlich startbare Engines; fehlender Zugang als Blocker. GitHub-API kann fehlenden Push ersetzen, nicht die Prüfungen.
- Wenn Hauptbranch sich bewegt, Delta lesen, auf neue Basis revalidieren. Niemals einen alten Pages-Build vorzeitig als neuesten Stand melden.
- Tageslauf bei tatsächlichem Auftrag: Remote-Check, Blocker, Quellen-/Patchwiedervorlage, höchstpriorisierte Aufgabe, Prüfung, Checkpoint. Wochenlauf: Coverage, Quellenqualität, Tool-/Testregression, Roadmap und Produktgrenzen. Diese Routinen sind Anweisungen, keine aktivierten Hintergrundjobs.
