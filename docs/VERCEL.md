# Vercel parallel zu GitHub Pages

Stand 29.12.2026, auf Wunsch von Philipp. GitHub Pages bleibt Hauptseite. Vercel läuft vollständig mit, bis die Abnahmeliste unten erfüllt ist. Über eine Abschaltung von Pages entscheidet Philipp.

| | GitHub Pages | Vercel |
|---|---|---|
| Adresse | https://freadeax.github.io/leonida-guide/ | https://leonida-guide-eight.vercel.app |
| Auslösung | `npm run publish` von `main` | automatisch bei jedem Stand von `main` |
| Vorschau | keine | je Zweig ein eigener Link |
| Prüfungen | `publish` bricht bei rotem Check ab | keine; der Schutz ist die Pflichtprüfung vor dem Merge |
| Header | nicht einstellbar | `vercel.json` |

## Aufbau
- Vercel-Projekt `leonida-guide`, mit diesem Repository verbunden. Keine GitHub Actions, keine Funktionen, keine Umgebungsvariablen, keine Datenbank: Es wird nur `dist/` ausgeliefert.
- `vercel.json` gilt vor den Projekteinstellungen: Build `node scripts/build.mjs`, Ausgabe `dist`, keine npm-Installation. `gh-pages` wird nicht gebaut.
- Kachelpakete dürfen ein Jahr im Browser bleiben, `tiles/index.json` nicht. Deshalb gilt weiter: Kachelpakete nie überschreiben, sondern unter neuem Pfad ablegen.
- Sicherheits-Header entsprechen `public/_headers`; ein Unit-Test vergleicht beide.
- Vorschau-Links sind durch die Vercel-Anmeldung geschützt, die Hauptadresse ist öffentlich.

## Ablauf je Änderung
1. Zweig pushen, Vorschau-Link auf echten Geräten ansehen.
2. Pflichtprüfungen, Merge. Vercel veröffentlicht `main` sofort.
3. `npm run publish` von `main` für Pages.
4. `npm run verify-deploy` prüft beide Seiten. Pages und Vercel dürfen zwischen Schritt 2 und 3 kurz abweichen.

Zurückrollen: bei Vercel eine frühere Produktionsfassung wieder aktivieren (danach stoppt die automatische Zuweisung neuer Stände, bis sie wieder freigegeben wird), bei Pages Revert auf `main` und erneut `npm run publish`.

## Spielstände
Haken, Profile und Touren liegen im Browser und hängen an der Adresse. Pages und Vercel haben deshalb getrennte Spielstände. Übertragen: auf der einen Seite exportieren, auf der anderen importieren.

## Start ohne Netz
Beide Adressen speichern die App getrennt im Browser (`docs/OFFLINE.md`). Mit Netz liefert jede Adresse sofort ihren neuen Stand; der Speicher dient nur dem Start ohne Netz.

## Abnahmeliste vor einer Entscheidung über Pages
- [ ] Mehrere Veröffentlichungen nacheinander mit gleicher Build-ID auf beiden Seiten
- [ ] Karte, Suche, Routen und Offline-Betrieb auf echtem iPad, Handy und PC über Vercel geprüft
- [ ] Spielstand von Pages exportiert und auf Vercel importiert
- [x] Header und Caching auf der Hauptadresse nachgemessen
- [x] Zurückrollen einmal geprobt
- [ ] Übertragungsmenge im Vercel-Konto unauffällig
- [ ] Endgültige Adresse festgelegt

## Zwischenstand 29.12.2026 (main `c427f20`)
Geprüft ohne echtes Gerät. Abrufe der Vercel-Adresse liefen über den Vercel-Konnektor; aus der Prüfumgebung war die Adresse nicht erreichbar, deshalb gibt es noch keinen Browserlauf direkt gegen Vercel.

| Punkt | Ergebnis |
|---|---|
| Build-ID | Vercel hat `a5f6ad7`, `d37897e` und `c427f20` jeweils automatisch ausgeliefert; `build.json` nannte jedes Mal den Commit von `main`. Pages stand währenddessen auf `a5f6ad7` (Veröffentlichung folgt gesammelt). Punkt bleibt offen, bis beide Seiten mehrfach übereinstimmen. |
| Gleiche Dateien | Vercel liefert als ETag die MD5-Summe des Inhalts. `schnell.js`, `vice.css` und `tiles/index.json` stimmen mit dem lokalen Build desselben Commits überein. Stichprobe, kein Vollvergleich aller 176 Dateien. |
| Browser | `npm run check` (Chromium) am selben Commit lokal: 0 Fehler, 0 Warnungen, 6 Profile × 19 Ansichten, Offline, Barrierefreiheit. Das prüft dieselben Dateien, aber nicht die Auslieferung durch Vercel. |
| Header | Sicherheits-Header auf allen geprüften Antworten. `build.json` und `tiles/index.json`: `max-age=0, must-revalidate`. Skripte 5 Minuten, Styles 1 Stunde, Kachelpaket `z6_2_2.json` ein Jahr `immutable`. Übertragung mit Brotli. |
| Spielstand | Export auf einer Adresse, Import auf einer zweiten mit getrenntem Speicher (lokal, Chromium, PC- und iPhone-Profil): Haken und eigener Ort kamen vollständig an und blieben nach Neuladen erhalten. Der echte Weg von Pages nach Vercel steht aus. |
| Zurückrollen | Geprobt am 29.12.2026 um 21:48 Berlin mit Philipps Zustimmung: Rollback von `4ecc39d` auf `e833415` wirkte nach wenigen Sekunden (`build.json` gelesen), danach den neuesten Stand wieder zugewiesen; nach rund 30 Sekunden lieferte die Hauptadresse wieder `4ecc39d`. Ob neue Stände von `main` danach wieder von selbst live gehen, zeigt erst der nächste Merge. |
| Übertragungsmenge | Für den ersten Tag lagen im Konto noch keine Zahlen zum Projekt vor. |

Bekannte Grenze: Auch eine Fehlerantwort unter `/tiles/` (außer `index.json`) trägt den Jahres-Cache. Die App fragt nur Pakete aus `tiles/index.json` ab, und Vercel stellt jeden Stand als Ganzes um. Neue Kachelpfade trotzdem erst verlinken, wenn sie im selben Stand vorhanden sind.
