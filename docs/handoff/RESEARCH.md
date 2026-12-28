# Recherche- und Quellenhandbuch

## Quellenwege und deren echte Einsatzbereiche
| Quellgruppe | Beispiele aus bisherigen Repo-Berichten | Aufgabe / Grenze |
|---|---|---|
| Offiziell | Rockstar Newswire, Rockstar Support (Patchnotes), offizielle Plattforminformationen | Release, Modus, Plattform, Version, konkret erwähnte Fixes; keine stillschweigende Folgerung auf Glitches |
| Redaktionelle Guides | PowerPyx, Push Square, GamesRadar+, GameStar, GIGA, VICE | Missions-/Fortschrittsbedingungen, Fundhinweise, Preise und Patchkontext; Text selbst zusammenfassen, Widersprüche bewahren |
| Playthroughs | GTA Series Videos, PS5Trophies, NRMgamingHD, Game Guides Channel | konkrete Szene, Kapitel, Zeitmarke, Orientierung; gelesene Metadaten niemals als gesehene Frames bezeichnen |
| Detail-/Vergleichsseiten | GTABase, GX Companion, GTA Jim, LibertyCity, SunsetGuides | Varianten, Namen, alternative Einzelfallbelege; gemeinsame upstream-Daten nicht als unabhängige Bestätigung zählen |
| Historische lizenzierte Geodaten | GTADB/gtageolib, Open GTA 6 Map, CC BY 4.0 mit Namensnachweis | Ursprung bestehender Kacheln/Graph-/Atlas-Snapshots; bestehende Daten prüfen, keine Fremdregister neu abgreifen |
| Community | öffentliche Spielerberichte | Hinweise und Reproduktionskandidaten, niedrigere Evidenzstufe; nicht automatisch veröffentlichen |
| Eigene Ingame-Probe | Spieler mit tatsächlicher Konsole, später eigenes Prüfprotokoll | objektbezogener Nachweis, Patch/Plattform/Figur/Kapitel, Ergebnis und Abweichung; keine erfundene Probe |

Konkrete URLs und frühere Ergebnisse: [Research Backlog](../RESEARCH_BACKLOG.md), [Kompass](../COMPASS.md), [Atlas](../ATLAS.md), [Schema](../../research/SCHEMA.md), frühere Datumsberichte und compass-sources.csv. Dieser Index ist kein neuer Abruf oder neue Bestätigung.

## Recherchemodule als Arbeitsrollen (keine separaten installierten Suchbots)

1. **Discovery:** pro Thema konkrete Fragen und Suchbegriffe DE/EN, offizielle Quelle zuerst, danach relevante einzelne Guides/Videoquellen. Websuche oder Browser anhand tatsächlicher Verfügbarkeit; Fundstelle mit URL und Abrufdatum protokollieren.
2. **Patch-/Quellenmonitor:** neueste offizielle Fassung, Plattform und konkrete Änderung feststellen; alte Behauptungen einzeln auf betroffen/nicht belegt/unklar prüfen; historische URL-Ausfälle mit normaler TLS-Prüfung erneut abrufen. HTTP 200 beweist weder Inhalt noch Aktualität; 403/429 können Zugriffsgrenzen sein.
3. **Deep Dive je Item:** kanonische Identität, Varianten/Mehrfachfundorte, Synonyme, Kapitel/Version, Fortschrittskriterium, widersprechende Quellen. Nicht nach gleichem Namen oder fremder laufender Nummer blind vereinigen.
4. **Georeferenzierung:** nur konkrete eigene bzw. zulässige Positionsevidenz; Kartenraster und Genauigkeitsstufe trennen, Kacheln prüfen, Zugang und Ziel unterscheiden. Fehlende Position bleibt null. Keine Web-Geokoordinate oder Spiel-Engine-Position aus Kartenanker ableiten.
5. **Konsistenz/Übersetzung:** Bestand inspect, DE/EN gleichwertig, stabile IDs und erwartete alte Werte, Quellabschluss, Duplikat-Review mit echter Begründung.
6. **Ingame-Nachprüfung:** getrennt von technischem Audit. Nutzer meldet eigene Sichtung, Version, Plattform, Fund-ID, Koordinatenbeleg, Kapitel, Status (bestätigt/abweichend/nicht gefunden/offen). Persönliche Notiz bleibt lokal; nur freigegebene sachliche Ergebnisse ins Repo.
7. **Staging/Abnahme:** Kandidaten v0.3 nur nach Evidenzprüfung, plan und stage außerhalb des Repos, selektive Übernahme, QA und Release-Gates.

## Behauptungsbezogenes Evidenzprotokoll
Je Kandidat minimal: task_id, legacy_id (oder vorgeschlagene stabile ID), domain, Item/Vorkommen/Claim, Aussage DE/EN, URL, Quelltyp/Herausgeber, veröffentlichungs-/Abrufdatum, Plattform und Build oder unknown, Fundabschnitt bzw. tatsächliche Videozeitmarke, eigene Belegbeschreibung, Unabhängigkeit, Qualitätsstufe, Lizenz/Verwendungsgrenze, Konflikte, Position/Methodik optional, Review-Entscheidung. Rohmaterial fremder Herkunft nicht einchecken.

- A = Primärbeleg, B = tatsächlich unabhängig bestätigte Aussage, C/D = Kandidat/unsicher. Nur A/B für neue aktive v0.3-Batches. q=e/m/u beschreibt im Altbestand Quellenlage, nicht Korrektheitswahrscheinlichkeit.
- Externe Metadaten, gelesener Artikel, tatsächlich gesehene Szene und eigenes Ingame-Ergebnis sind getrennte Evidenzarten. Kein Zugang bedeutet not-run, nicht pass.
- Abdeckung pro Thema: Soll, kanonisch identifiziert, Fundstelle belegt, kartierbar, Ingame bestätigt, Übersetzung vollständig, Patch/Quellstatus, Konflikte. Unbekannte Werte null; technische Altzeilen separat.
- Kein Sammelimport fremder Karten/Listen/Assets und kein automatisches Status-Upgrade. Quellenlinks dürfen als Beleg dienen, nicht als Lizenz zur Reproduktion.

## Konkreter P1-Start
Zuerst source-audit: offizielle Patch-/Versionprüfung, 96 historische Nicht-200-URLs als Wiedervorlage, Claim-Matrix und Konflikte, danach Los Santos Panic als Pilot (24 Zielkarten, Identität/Varianten/Fundorte separat), weitere Sets einzeln. Nächste Aufgaben siehe roadmap.json. Vor einer Batch-Aufnahme `npm run coverage`, `npm run inventory:v3` und `inspect`. Das Werkzeug validiert Format/Konsistenz, nicht den Wahrheitsgehalt.

```sh
python3 tools/maintenance_v3.py plan --site public --batch /tmp/batch.json
python3 tools/maintenance_v3.py stage --site public --batch /tmp/batch.json --output /tmp/leonida-candidate-new
```
Siehe [Wartung 0.3](../MAINTENANCE_V3.md). Keine generierte Datei oder Koordinate händisch überschreiben.
