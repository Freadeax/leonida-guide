# Leonida – Einstieg für KI- und menschliche Mitarbeitende

Dieser Einstieg ist für ChatGPT/Codex, Claude Code und andere GitHub-fähige Werkzeuge gedacht. Projektsprache Deutsch, produktive Inhalte DE/EN. Das Repository ist öffentlich: keine persönlichen Daten, Tokens, privaten Protokolle oder fremden Rohinhalte einchecken.

## Vor jeder Arbeit
1. [CLAUDE.md](CLAUDE.md) (verbindliche Repo-Regeln), [Übergabe](docs/handoff/README.md) und [aktuellen Stand](docs/handoff/STATE.md) lesen.
2. Aktuellen `origin/main`, `gh-pages`, offene PRs, Issues, zuletzt ausgeführte Prüfungen und Unterschiede zum letzten Übergabestand ermitteln. Kein Vertrauen in einen Chat-Zwischenstand.
3. [Roadmap](research/roadmap.json) mit `npm run orchestrate -- check` / `npm run orchestrate -- plan --max 4 --prepare` auswerten. Priorität und Abhängigkeiten respektieren. Bei einer Benutzeraufgabe deren Ziel mit der Roadmap abgleichen.
4. Rolle, betroffene Dateien, Basis-SHA, Abnahmekriterien und tatsächliche Fähigkeiten des eigenen Werkzeugs feststellen. Keine Helfer, Quellenprüfung, Tests oder Deployments vortäuschen.
5. [Werkzeugkarte](docs/handoff/MODULES.md), [Rechercheablauf](docs/handoff/RESEARCH.md), [Arbeitsablauf](docs/handoff/WORKFLOW.md) und [Produktstrategie](docs/handoff/PRODUCTS.md) für den konkreten Auftrag nutzen.

## Nicht verhandelbare Produktgrenzen
- Story-Guide zuerst: stabile IDs, Quellen, zweisprachiger Bestand, verständliche Karten-/Routenunsicherheit und lokale Profile erhalten.
- Developer Kit ist eine Referenzdatenbasis für unabhängige eigene Tools/Module, keine RP-Verwaltung. Online erst nach eigenständigem Beleg, Runtime erst nach dokumentierter zulässiger Schnittstelle. Unbekannte Engine-IDs/Positionen bleiben null.
- Keine unautorisierten Spielassets, kopierten fremden Kartenregister, direkten Game-Zugriffe oder erfundenen Daten. Keine zusätzlichen Konten, Cloud-Dienste oder GitHub Actions; einzige Ausnahme ist Vercel als zweiter Auslieferungsweg neben GitHub Pages (Philipp, 29.12.2026, siehe [docs/VERCEL.md](docs/VERCEL.md)). GitHub bleibt Projektgedächtnis und einzige verbindliche Code-/Datenquelle.
- Recherche und Kandidaten außerhalb von public/ halten, Wartung v0.3 benutzen; niemals generierte Dateien von Hand editieren. Keine bestehenden Tile-Pakete überschreiben.

## Abschluss / Wiederaufnahme
Kleiner Branch, überprüfbarer Diff, CHANGELOG, aktuelle Roadmap und Übergabe aktualisieren. Pflichtprüfungen in CLAUDE.md; bei fehlender Abnahme Draft belassen. Nur vom geprüften aktuellen main veröffentlichen; Live-Build-ID prüfen. Bei Unterbrechung einen sachlichen GitHub-Checkpoint mit Basis, Head, Artefakten, Prüfungen, Blockern und nächstem kleinstem Schritt hinterlassen. Siehe das [Berichtsformat](docs/handoff/WORKFLOW.md). Dokumentation ist keine Ersatzabnahme.
