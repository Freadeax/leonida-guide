# Leonida – Orchestrator

GitHub bleibt die verbindliche Daten- und Codequelle. Der Orchestrator plant und prüft Arbeitsaufträge; er ist kein Hintergrundserver und ruft selbst keine KI-API auf. ChatGPT (oder ein Mensch mit einem lokalen Checkout) führt Aufgaben aus und sammelt die Ergebnisse. Der tägliche ChatGPT-Lauf kann bis zu fünf Helfer einsetzen; keine GitHub Actions, Cloudflare oder zusätzlichen Konten. Vercel ist als zweiter Auslieferungsweg erlaubt ([VERCEL.md](VERCEL.md)).

## Rollen und Reihenfolge

- Orchestrator: Main/Pages/PR inventarisieren, Aufgaben priorisieren, Ergebnisse integrieren, Konflikte und Abnahme verantworten.
- Wartung: bilinguale Bestandsprüfung, Quellennachweise, Staging, stabile IDs, keine Kacheländerungen.
- Recherche: Rockstar zuerst; Guides, Videos, Community-Belege; Quellenqualität und Status pro Behauptung.
- Karte/Routing: Position, Unsicherheit, Zugang, Straßengraph, Offlinequalität. Keine Fremdkartenbank neu abgreifen.
- Architektur: Story-/Online-Kontexte, unabhängiger Developer Kit, versionierte Entitäten und Exportverträge, kompatible Spielstände; keine RP-Verwaltung.
- QA/Release: unabhängige Prüfung, Chromium und WebKit, Build, PR und Live-Verifikation. Keine Freigabe bei roten oder fehlenden Pflichtprüfungen.

Roadmap: P0 technische Freigabe → P1 vollständige Story-Register → P2 Story-Wirtschaft, Developer Catalog, Routen und Oberfläche → P3 Ingame-Verifikation und belegte Online-Daten-/Runtime-Adapter. Unabhängige Vorbereitungen sind zulässig, überspringen aber keine Abnahme.

## Werkzeuge
```sh
node tools/orchestrator.mjs check
node tools/orchestrator.mjs plan --max 4
node tools/orchestrator.mjs plan --max 4 --prepare
node tools/orchestrator.mjs review --report bericht.json --output roadmap-kandidat.json
```
`research/roadmap.json` enthält Aufgaben, Abhängigkeiten, Belege und Abnahmekriterien. `review` erzeugt einen neuen Kandidaten, nie eine Überschreibung. Ergebnisformat: `{"schema":1,"task":"task-id","status":"review","evidence":[{"gate":"unit","result":"pass","date":"2026-12-27","proof":"Testkommando und Ergebnis"}],"note":"Details"}`. Bei `blocked` ist ein konkreter `blocker` Pflicht. Nur nach tatsächlich bestandenen Gates und erledigten Abhängigkeiten wird eine Aufgabe als done akzeptiert.

Die Roadmap beschreibt den aktuellen Entwurf, nicht den Live-Stand. Ein fertig getestetes Teilmodul ist keine veröffentlichte Version. Die CLI ersetzt weder die verantwortliche Prüfung des Git-Diffs noch die Browserabnahme. Quellen- und Testbelege müssen von den ausführenden Helfern geliefert und überprüft werden.

## Wiederherstellung 28.12.2026

Git-Checkout am bestätigten PR-Head und beide Browser wurden in der neuen Umgebung wiederhergestellt. Das Runbook `docs/RELEASE_ENVIRONMENT.md` dokumentiert die Vorgehensweise. Eine bestandene Vorprüfung oder Browserprüfung ist kein Live-Deployment; `release-acceptance` bleibt bis zur nachgewiesenen Veröffentlichung offen. Der Developer Catalog ist eine unabhängige Vorbereitung; P1-Recherche und die fachliche Identitätsprüfung bleiben notwendige Vorbedingungen der vollständigen P2-Abnahme.

## Übergabe nach Veröffentlichung
PR #22 ist gemergt und der Ausgangs-Release f7c4f27 live verifiziert; die Roadmap führt diese konkrete Abnahme als done. Nächste Ausführungsaufgabe: source-audit. Für jede neue Sitzung [KI-Übergabe](handoff/README.md) lesen und aktuelle Remote-/Live-SHAs neu abgleichen. Neue Commits erfordern ihre eigenen Pflichtprüfungen.
