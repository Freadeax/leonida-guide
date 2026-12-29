# Quellen- und Patchprüfung · 29.12.2026

**Aufgabe:** `source-audit` (P1, Rolle research) · **Basis:** main `8705411` · **Ausführung:** Claude (eine Sitzung, Websuche und Seitenabruf; Helfer wurden zweimal extern beendet, die Recherche lief danach sequenziell) · **Status:** zur Abnahme (`review`).

Einzige Änderung an `public/`: ein Glitch-Status in `dezember.js` (siehe Abschnitt 3). Kein neuer Kartenpunkt. Keine Ingame-Prüfung. „Gelesen“ heißt: Seite am 29.12. abgerufen und ausgewertet. „Suchtreffer“ heißt: nur Titel und Ausschnitt aus der Websuche gesehen.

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

- **Keine doppelten Glitches in der App.** Der generierte Nachtrag enthält Tagesstände als mehrere Rohzeilen („Rote Scheune“ viermal). Die App führt sie beim Laden nach Namen zusammen, `dezember.js` setzt den Status. Angezeigt werden 23 Glitches ohne Dubletten. Eine Bereinigung ist nicht nötig.
- **Ein Status war überholt:** „Xbox Series X: 30-fps-Grenze per Quick Resume“ stand auf „unklar“, obwohl Rockstar die falsche Bildrate nach dem Fortsetzen am 30.11. behoben hat. In diesem PR korrigiert (`public/dezember.js`, DE/EN, Quelle Rockstar Support).
- **Build-Nummern fehlen als Merkmal:** Rockstar verwendet eine Title-Update-Nummer für zwei Auslieferungen. Die Konsolen-Builds sind nur redaktionell belegt.

## 4. Wiedervorlage der 96 Adressen ohne HTTP 200

Alle 96 Adressen wurden abgerufen oder der Abruf versucht: [url-recheck.csv](url-recheck.csv), Zuordnung zu Quellen und Vorkommen: [url-recheck-impact.json](url-recheck-impact.json) (`tools/source_recheck.mjs`).

| Ergebnis | Anzahl | Bedeutung |
|---|---:|---|
| Inhalt vorhanden | 70 | frühere 403/429/5xx waren Abrufsperren |
| nicht erreichbar | 15 | einzelne Ortsseiten bei gta6.fbritoferreira.com |
| nicht gelesen (Abrufdienst begrenzt) | 7 | weitere Ortsseiten derselben Domain |
| Website sperrt automatische Abrufe | 3 | Sportskeeda |
| Abruf vom Werkzeug nicht zugelassen | 1 | IGN-Wiki |

- **Keine Quelle des Guides ist verschwunden.** Alle 70 erreichbaren Adressen zeigen thematisch passenden Inhalt. Kein Guide-Eintrag verliert seine einzige Quelle.
- Die 22 Adressen bei gta6.fbritoferreira.com sind keine Quellen, sondern Ortsseiten-Links im Atlas. Die Domain selbst funktioniert (Gegenprobe `ammu-nation-002` gelesen); es fehlen dort nur diese einzelnen Seiten. Die App bietet für solche Orte bereits den Ersatzlink zu GTA Jim an.
- playnews.gg leitet auf playnews.fr weiter; der Inhalt ist dort vorhanden.
- Offen bleiben nur die drei Sportskeeda-Adressen und das IGN-Wiki: Diese lassen sich mit diesem Werkzeug nicht prüfen, sie müssen einmal von Hand im Browser geöffnet werden.

## 5. Vorbereitung `card-register`: Pilot Los Santos Panic

Kandidat: [cards-los-santos-panic.json](cards-los-santos-panic.json). Nicht importiert, keine Positionen.

- 24 von 24 Karten gelistet (12 Spieler: sechs mit einem Albumplatz, sechs mit drei Farbvarianten).
- **Alle 24 stützen sich jetzt auf mindestens zwei gelesene Seiten.** Die vier zuvor schwächeren Plätze (10, 15, 17, 19) bestätigt NoobFeed mit derselben Farbe wie The Click.
- Farbschema: Orlov, Markic, Carter in Silber/Gelb/Lila; Bello, Ericks, Allen in Bronze/Silber/Gold.
- Sechs Alt-IDs zugeordnet, alle widerspruchsfrei: Bernard (3), Lopez (4), Orlov Silber (7), Bello Gold (18), Ericks Bronze (19), Ericks Silber (20).
- Quellen: [PowerPyx](https://www.powerpyx.com/gta-6-los-santos-panic-collectible-card-set-locations/), [The Click](https://www.theclick.gg/?p=126441), [Vandal](https://vandal.elespanol.com/guias/guia-grand-theft-auto-vi-trucos-consejos-y-secretos/los-santos-panic) (18 von 24), [NoobFeed](https://www.noobfeed.com/articles/gta-6-los-santos-panic-collectible-card).
- Grenzen: Keine Seite weist eine eigene Erhebung nach; NoobFeed nennt ausdrücklich den Abgleich mit einer veröffentlichten Liste. Echte Unabhängigkeit ist damit nicht belegt. Die Videobeschreibung von GTA Series Videos war nicht abrufbar. NoobFeed nennt bei Carl Camp und Bello Gold andere Gebiete als die übrigen Seiten.

## 5a. Online-Modus

Keine offizielle Ankündigung gefunden (nur Suchtreffer von Redaktionen, Stand 14.–20.12.). Die Roadmap-Blocker `online-data-compatibility` und `runtime-adapters` bleiben bestehen.

## 6. Prüfungen in diesem Lauf

| Prüfung | Ergebnis |
|---|---|
| `npm run orchestrate -- check` | bestanden, 17 Aufgaben gültig |
| `npm run test:unit` | bestanden auf `22c4678`: 39 Node + 29 Python = 68/68 |
| `npm run inventory`, `inventory:v3`, `coverage` | bestanden: 1.723 Orte, 1.682 Positionen, 752 Quellen, 131 Kachelpakete, 23 Glitches (5 behoben) |
| `npm run check` mit Chromium | bestanden auf `22c4678` (mit der Änderung an `dezember.js`): Chrome for Testing 159.0.8154.112 per `CHROMIUM_PATH`, 0 Fehler / 0 Warnungen, PC/iPad/iPhone je DE+EN, 19 Ansichten, Offline, Barrierefreiheit, 173 Dateien / 87,4 MiB. Folgecommit ändert nur diese Markdown-Datei |
| `npm run check:webkit` | **nicht ausgeführt**: WebKit-Download in dieser Umgebung gesperrt (cdn.playwright.dev nicht erreichbar) |
| `npm run verify-deploy` | **nicht ausgeführt**: freadeax.github.io aus der Shell gesperrt. Ersatzbeleg: `build.json` im Zweig `gh-pages` (`cba1ea5`) nennt Commit `8705411` = main |
| Ingame | nicht ausgeführt |

## 7. Nächste kleinste Schritte

1. WebKit-Abnahme nachholen. In der Claude-Cloud-Umgebung ist `cdn.playwright.dev` gesperrt; entweder die Domain in den Netzwerkeinstellungen erlauben oder die Abnahme lokal ausführen. Danach PR mergen, Zweig löschen, `npm run publish`.
2. `source-audit` nach dem Merge auf `done` setzen; dann ist `card-register` freigegeben.
3. Karten-Pilot als Vorlage für die übrigen 17 Sets verwenden; Alt-ID-Mapping als v0.3-Batch planen. Für echte Unabhängigkeit fehlt weiterhin ein Videobeleg oder eine Ingame-Prüfung.
4. Sportskeeda (3) und IGN-Wiki (1) einmal von Hand im Browser prüfen.
