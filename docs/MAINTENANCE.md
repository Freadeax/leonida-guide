# Leonida-Wartungskern v0.2

Der Wartungskern arbeitet mit Python ab 3.10 ohne zusätzliche Python-Pakete.
Für die JavaScript-Syntaxprüfung der Vorschau wird Node.js benötigt.

```sh
python tools/maintenance.py inventory --site public
python tools/maintenance.py plan --site public --batch /pfad/zur/recherche.json
python tools/stage.py --site public --batch /pfad/zur/recherche.json --output /tmp/leonida-vorschau
python -m unittest discover -s tests -v
npm run inventory
npm run check
npm run check:webkit
```

Statt des Verzeichnisses akzeptieren Inventur, Planung und Staging auch eine
ZIP, die `nachtrag.js` und `lage.js` im Archivstamm enthält. Die Inventur prüft nur
die markierten Nachtragsdaten. Gemeldete Übersetzungs-, Quellen- und
Dublettenbefunde sind Prüfkandidaten, keine bestätigten Fehler.

Das Staging erzeugt in einem **neuen Verzeichnis außerhalb der Quelldaten**
eine Kandidatendatei (`nachtrag.js`), eine lesbare Änderungsansicht
(`changes.diff`, kein anwendbarer Git-Patch) und einen Prüfbericht mit
SHA-256-Werten (`report.json`). Es ändert weder die Quelldateien noch `lage.js`
oder die Kartenkacheln und veröffentlicht nichts.

Das [Rechercheformat](../research/SCHEMA.md) verlangt redaktionell geprüfte
Belege und DE/EN-Texte. Neue Orte, Koordinaten und Verweise sind noch nicht
freigegeben. Keine Quellen automatisch als bestätigt behandeln, keine
fremden Kartendatenbanken kopieren und keine Pins erfinden.

Die Gesamtinventur liest Basisdaten und Nachträge in der Ladefolge der App. Sie zählt typisierte Einträge, meldet unbekannte Quellen und prüft Verweise der Sammelrouten. Ein Karteneintrag entspricht nicht automatisch einem eigenen Sammlerstück.

Vor dem Merge: Python-Tests sowie Browserprüfungen mit Chromium und WebKit,
**0 Fehler und 0 Warnungen**. Bei fehlenden Prüfungen bleibt der PR ein
Entwurf. Veröffentlichungen nur vom geprüften `main` mit `npm run publish`,
anschließend mit `npm run verify-deploy` verifizieren. Kein Force-Push,
keine GitHub Actions, kein Cloudflare.
