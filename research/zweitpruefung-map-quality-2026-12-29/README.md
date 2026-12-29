# Zweitprüfung map-quality (PR #34) · 29.12.2026

Task `map-quality`, Gate `research-evidence`, Rolle qa-release. Geprüfter Head: `44665526ffb574b2df21cbe320f4a236de9eb9d2` (Zweig `claude/project-thread-5dngga`). Am Zweig wurde nichts geändert. Keine Ingame-Prüfung.

**Urteil: fail, mit kleinen Textkorrekturen behebbar.** Die fünf Korrekturen sind im Kern gestützt. Drei Punkte geben die Quellenlage aber falsch oder unvollständig wieder.

## Nachzubessern

1. **Farm Fix / McKittrick (`gang-13`).** Begründung und README sagen, The Games Wiki **und KeenGamer** trennten die beiden Orte. Die zitierte KeenGamer-Seite nennt nur die Lage des Labors und sagt, die McKittrick-Aufträge seien für den Zugang nicht nötig. Die [KeenGamer-Übersicht aller Final-Chapter-Überfälle](https://www.keengamer.com/articles/guides/gta-6-all-final-chapter-robbery-locations-safe-codes-and-loot/) sagt sogar das Gegenteil: Das Labor „sits on McKittrick Farm“. Die Trennung stützen The Games Wiki und GAMES.GG. Empfehlung: `mqGgg` als Quelle der Korrektur nehmen, Begründung und README berichtigen, den Gegenbeleg vermerken. „Nordausfahrt“ stammt aus dem Alttext, nicht aus den zitierten Seiten.
2. **Garage 2727.** Dass der Vamos für Moses ist, ist gestützt (Magic Game World, KeenGamer, außerdem [gta6pocket](https://gta6pocket.com/en/randys-wish-list/)). Der Satz „nicht für Randys Wunschliste“ steht in keiner der zwei Batch-Quellen, sie schweigen zu Randy. Die bestehende Quelle des Eintrags [ShowGamer](https://showgamer.com/en/guides/7991-vse-kody-ot-seyfov-dverey-i-taynikov-v-gta-6-spisok-kombinaciy-i-paroley) (`c685aaf`) und [TechWiser](https://techwiser.com/gta-6-doors-codes-locations/) nennen Randys Liste. gta6pocket führt den Vamos nicht auf Randys Liste. Außerdem zeigt die App weiter „Garage mit '74 Vamos (Randys Wunschliste)“: `public/data.js:247` (`CODES_EXTRA`) und `public/data-en.js:127`; deren Quelle Cultured Vultures erwähnt Randy beim erneuten Lesen nicht. Empfehlung: beide Listen angleichen und den Widerspruch vermerken statt ihn glatt zu verneinen.
3. **IAA Black Site.** Lage der Luke ist durch AllThings.How und Windows Central gestützt. Entfernt wurde aber der Hinweis, dass Game Rant die Gegend Tola Bay nennt (am 29.12. in einer gespeicherten Kopie vom 04.12. erneut gelesen, dort „President's Bunker“). Der verlinkte Eintrag `waffe-brainwasher-1992` führt denselben Widerspruch (DETONATED). Empfehlung: Hinweis im Text behalten. Windows Central ordnet die Stelle zudem Grassrivers zu, obwohl es „left of Big Pine“ schreibt.

## Bestätigt

| Aussage | Beleg beim erneuten Lesen |
|---|---|
| Labor in Leonard County nördlich von Belville, Farm in Kelly County östlich des Starlet Motel | The Games Wiki; GAMES.GG (nordöstlich) |
| Kyle 2: Van am Farm Fix Meth Lab, Abgabe in Kyles Scheune | The Games Wiki, GAMES.GG; PowerPyx nennt Van und Scheune, aber nicht „Farm Fix“ |
| Kyle 3: etwa eine Meile (nord-)östlich | „eine Meile“ nur The Games Wiki, „nordöstlich“ GAMES.GG |
| Code 2727, Garage an der Rockledge Rd bei Grayson | Magic Game World (nordöstlich), KeenGamer (östlich) |
| Luke westlich von „Big Pine“, nordöstlich eines Teichs, südwestlich des Waffenladens, Tastenfeld am Baum | AllThings.How; Windows Central (südlich des Waffenladens), Code 085355 |
| Brainwasher-Pistole im selben Bunker | Windows Central |
| Barebone 1/2 entspricht #105/#106 | PowerPyx und Game Checklists beschreiben Wrack am Ostufer |
| Pilot Pete 2: Wild Hog Airfield, Wasserflugzeug, zurück zum selben Hangar | PowerPyx |

## Hinweise ohne Sperre

- Hyde Island 1/2 → #114/#115 bleibt eine Schlussfolgerung: PowerPyx nennt eine Höhle auf den Saint Attaway Islands, „Hyde Island“ steht nur bei Game Checklists. Eher als „wahrscheinlich“ formulieren.
- Game Checklists nummeriert die Flamingos anders als PowerPyx; die `#`-Nummern im Text sind die des Bestands.

## Nicht geprüft

Die 17 Einordnungen `offen`, die Einordnungen `mehrere` und `ohne-ort`, der Befund zu VicePulse, Tyrone 2, Pilot Pete 1. Tests, Build und Kacheln (andere Gates). Die Abrufe liefen über einen zusammenfassenden Abrufdienst, meist gespeicherte Kopien; Unabhängigkeit der Seiten ist nicht belegt.
