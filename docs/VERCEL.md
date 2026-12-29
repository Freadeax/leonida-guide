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
- [ ] Header und Caching auf der Hauptadresse nachgemessen
- [ ] Zurückrollen einmal geprobt
- [ ] Übertragungsmenge im Vercel-Konto unauffällig
- [ ] Endgültige Adresse festgelegt
