# Quellen- und Patchprüfung · 29.12.2026

**Aufgabe:** `source-audit` (P1, Rolle research) · **Basis:** main `8705411` · **Ausführung:** Claude (eine Sitzung, Websuche und Seitenabruf; Helfer wurden zweimal extern beendet, die Recherche lief danach sequenziell) · **Status:** in Arbeit, nicht abgenommen.

Keine Änderung an `public/`. Kein neuer Kartenpunkt. Keine Ingame-Prüfung. „Gelesen“ heißt: Seite am 29.12. abgerufen und ausgewertet. „Suchtreffer“ heißt: nur Titel und Ausschnitt aus der Websuche gesehen.

## 1. Patchstand (offiziell, gelesen)

| Datum | Rockstar-Bezeichnung | Konsolen-Build (nur Redaktionen) | Korrekturen |
|---|---|---|---:|
| 23.11.2026 | Launch Updates | PS5 01.002.002 / Xbox 1.0.2.2 | 7 |
| 30.11.2026 | Title Update 930.087.001 | PS5 01.003.000 / Xbox 1.0.3.0 | 117 |
| 08.12.2026 | derselbe Artikel, neuer Abschnitt | PS5 01.003.001 / Xbox 1.0.3.1 | 13 |

- Der [Rockstar-Artikel 930.087.001](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s) zeigt „Last Updated: December 8, 2026“ und keinen neueren Abschnitt. Die [Launch Updates](https://support.rockstargames.com/articles/sN5pEdFYZdlvijKXd6xpJ/grand-theft-auto-vi-launch-updates-ps5-xbox-series-x-or-s) enden am 23.11.
- **Kein Update nach dem 08.12.** Mehrere Tracker (Suchtreffer, Stand 23.–27.12.) bestätigen das und warnen vor kursierenden, unechten „1.004“-Notizen.
- Die App ist damit beim Patchstand aktuell: Das Update vom 08.12. steht bereits in `public/dezember.js`.

## 2. Glitch- und Fehlerstatus

Vollständige Matrix mit Begründung DE/EN und Quellen: [patch-audit.json](patch-audit.json).

| Eintrag | Status | Beleg |
|---|---|---|
| Ego-Perspektive | offiziell behoben (30.11.) | Rockstar, gelesen |
| Xbox: höhere Bildrate nach Fortsetzen | offiziell behoben (30.11.) | Rockstar, gelesen; „Quick Resume“ steht nicht wörtlich im Text |
| Stash-Bag-Duplizierung (fallen lassen/aufheben) | inoffiziell: seit 08.12. wirkungslos | Suchtreffer, u. a. Sirus Gaming mit eigenem Test; Player.One nennt den Status umstritten |
| Rote Scheune (Speichern/Laden) | inoffiziell: seit 30.11. beendet | ein Suchtreffer, eine Quellenkette |
| Neue Stash-Bag-Methoden (Übergabe/Hocken, Leiter) | inoffiziell: funktionieren nach dem 08.12. | Suchtreffer KeenGamer, Playday (Test 18.12.) |
| Xbox VRR, Ladenüberfälle zurücksetzen, Pillen-Duplizierung, Tracker-Umgehung, Beutetaschen im Van | unbekannt | kein Beleg in diesem Lauf |
| 17 kritische Missions-/Absturzfehler im Nachtrag | unbekannt | Rockstar nennt sie nicht namentlich; der allgemeine Satz zu Fortschrittsblockern reicht nicht |

Zwei Punkte zur Nachprüfung im Bestand:
- Der Fehler „Jason ausgegraut nach **Missing Persons**“ könnte der von Rockstar am 30.11. behobene Figurenwechsel nach **Missing Tourists** sein. Missionsname prüfen.
- Rockstars Korrektur zu „Fully Catered“ betrifft Doppeleintrag und Absturz beim Abschluss, nicht ausdrücklich die Liefer-Zwischensequenz.

## 3. Auffälligkeiten im Datenbestand

- **Doppelte Glitch-Zeilen im generierten Nachtrag:** „Rote Scheune“ viermal, „Pillen-Duplizierung“ dreimal, „Ego-Perspektive“ zweimal, teils mit unterschiedlichem Status. Tagesstände wurden angehängt statt fortgeschrieben. Bereinigung nur über das Wartungswerkzeug.
- **Build-Nummern fehlen als Merkmal:** Rockstar verwendet eine Title-Update-Nummer für zwei Auslieferungen. Für Filter nach Version wären die Konsolen-Builds eindeutiger; sie sind aber nur redaktionell belegt.

## 4. Wiedervorlage der 96 Adressen ohne HTTP 200

Geprüft wurden 13 Adressen als Stichprobe, je eine pro auffälliger Domain: [url-recheck.csv](url-recheck.csv), Zuordnung zu Quellen und Vorkommen: [url-recheck-impact.json](url-recheck-impact.json) (erzeugt mit `tools/source_recheck.mjs`).

| Ergebnis | Anzahl |
|---|---:|
| Inhalt vorhanden | 10 |
| nicht erreichbar (gta6.fbritoferreira.com) | 1 |
| Website sperrt automatische Abrufe (Sportskeeda) | 1 |
| Abruf vom Werkzeug nicht zugelassen (IGN) | 1 |

- Die früheren 403/429/500/503 bei MetaForge, The Games Wiki, KeenGamer, AlcastHQ, Insider Gaming, MeowDB, GTA Jim, Output Lag und Rockstar Support waren Abrufsperren, keine toten Seiten. Das gilt für die jeweils geprüfte Adresse, nicht automatisch für alle Adressen der Domain.
- `gta6.fbritoferreira.com` bleibt nicht erreichbar. Das betrifft 22 Ortsseiten-Links; laut Kompass gibt es für 20 davon einen Alternativlink.
- Kein Guide-Vorkommen verliert durch die Stichprobe seine einzige Quelle.
- **Offen: 83 Adressen.** Reihenfolge für den nächsten Lauf: restliche 21 von gta6.fbritoferreira.com (entscheiden, ob die Links entfernt werden), dann die Einzeladressen, dann die übrigen Adressen der bereits als erreichbar erkannten Domains.

## 5. Vorbereitung `card-register`: Pilot Los Santos Panic

Kandidat: [cards-los-santos-panic.json](cards-los-santos-panic.json). Nicht importiert, keine Positionen.

- 24 von 24 Karten gelistet (12 Spieler: sechs mit einem Albumplatz, sechs mit drei Farbvarianten).
- 20 Karten stützen sich auf zwei gelesene Seiten, 4 auf eine (Albumplätze 10, 15, 17, 19: Farbe nur bei The Click).
- Farbschema laut Quellen: Orlov, Markic, Carter in Silber/Gelb/Lila; Bello, Ericks, Allen in Bronze/Silber/Gold.
- Sechs Alt-IDs zugeordnet, alle widerspruchsfrei: Bernard (3), Lopez (4), Orlov Silber (7), Bello Gold (18), Ericks Bronze (19), Ericks Silber (20).
- Quellen: [PowerPyx](https://www.powerpyx.com/gta-6-los-santos-panic-collectible-card-set-locations/) (24 Einträge mit Albumnummer, ohne Farbe), [The Click](https://www.theclick.gg/?p=126441) (24 Zeilen mit Farbe, Methode nicht genannt), [Vandal](https://vandal.elespanol.com/guias/guia-grand-theft-auto-vi-trucos-consejos-y-secretos/los-santos-panic) (18 von 24 Plätzen mit Farbe).
- Grenzen: Keine der drei Seiten weist eine eigene Erhebung nach, echte Unabhängigkeit ist also nicht belegt. Die Videobeschreibung von GTA Series Videos wurde nicht abgerufen. Gebietsnamen bei Karte 11 und 22 weichen ab (East Lummox / Tallaloko).

## 6. Prüfungen in diesem Lauf

| Prüfung | Ergebnis |
|---|---|
| `npm run orchestrate -- check` | bestanden, 17 Aufgaben gültig |
| `npm run test:unit` | bestanden auf `bbafd2e`: 39 Node + 29 Python = 68/68 |
| `npm run inventory`, `inventory:v3`, `coverage` | bestanden: 1.723 Orte, 1.682 Positionen, 752 Quellen, 131 Kachelpakete |
| `npm run check` mit Chromium | bestanden auf `bbafd2e`: Chrome for Testing 159.0.8154.112 per `CHROMIUM_PATH`, 0 Fehler / 0 Warnungen, PC/iPad/iPhone je DE+EN, 19 Ansichten, Offline, Barrierefreiheit, 173 Dateien / 87,4 MiB |
| `npm run check:webkit` | **nicht ausgeführt**: WebKit-Download in dieser Umgebung gesperrt (cdn.playwright.dev nicht erreichbar) |
| `npm run verify-deploy` | **nicht ausgeführt**: freadeax.github.io aus der Shell gesperrt. Ersatzbeleg: `build.json` im Zweig `gh-pages` (`cba1ea5`) nennt Commit `8705411` = main |
| Ingame | nicht ausgeführt |

## 7. Nächste kleinste Schritte

1. Restliche 83 Adressen abrufen und `url-recheck.csv` ergänzen; danach `source-audit` zur Abnahme stellen.
2. Offizielle Online-/PC-Ankündigungen und Newswire prüfen (Blocker `online-data-compatibility`).
3. Karten-Pilot: zweite Farbquelle für die Plätze 10, 15, 17, 19; Videobeschreibung als Metadatenbeleg; dann Alt-ID-Mapping als v0.3-Batch planen.
4. Doppelte Glitch-Zeilen über das Wartungswerkzeug bereinigen (eigener kleiner PR mit voller Browserabnahme).
5. WebKit-Abnahme in einer Umgebung mit Browser-Download nachholen, erst dann mergen.
