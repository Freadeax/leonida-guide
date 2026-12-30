# Wartungskern 0.3

**Zweck:** Einen redaktionell geprüften Recherchebatch auf einen aktuellen,
vollständigen Leonida-Checkout anwenden, ohne den Checkout selbst anzufassen.
Kein Netzwerkzugriff, keine GitHub Actions, kein Publish, keine Änderung an Kacheln.
Python ≥ 3.10, Node ≥ 22; kein zusätzliches Paket.

Die älteren 0.2-Werkzeuge bleiben für alte Tests und Dateien erhalten; neue
Recherche verwendet ausschließlich das [Schema 0.3](../research/SCHEMA.md).

## Ablauf für einen Orchestrator oder Redakteur

1. Aktuellen `main`/Arbeitszweig und offene PRs prüfen; mit Git den konkreten
   Basiscommit festhalten. Keine parallelen Änderungen am gleichen Checkout.
2. Inventur erzeugen:

   ```sh
   python3 tools/maintenance_v3.py inventory --site public
   python3 tools/maintenance_v3.py inspect --site public --id jason-haus
   ```

   Die Inventur enthält den SHA-256-Fingerprint **aller** ausgelieferten
   `public/`-Dateien, die tatsächlichen Ortszahlen, Listen, Quellen, Verweise
   und Kachelprüfungen. `inspect` liefert die finalen DE-/EN-Felder eines Orts
   nach allen Daten-Overlays, insbesondere `src`, `p`, `g`, `r`, `n`, `t`.
3. Ein JSON nach Schema 0.3 vorbereiten. Nur eigene Umschreibungen belegter
   Angaben verwenden; offizielle Quellen, direkte Fundhinweise, Videozeitstempel
   und genaue Zugriffsdaten eintragen. Keine kopierten fremden Kartenregister,
   keine Screenshots/Texte fremden Inhalts im Repo, keine mutmaßlichen Pins.
4. Redaktionsprüfung:

   ```sh
   python3 tools/maintenance_v3.py plan --site public --batch /tmp/research.json
   ```

   `plan` erzeugt keine Ausgabedateien, prüft aber dieselbe Pipeline wie
   `stage`. Bei ähnlichen Namen/Texten meldet es Prüfkandidaten mit stabiler
   `review_id` und liefert Exitcode 2. Nur tatsächlich unterschiedliche
   Fundorte oder Aussagen dürfen mit schriftlicher, konkreter Begründung
   unter `duplicate_reviews` freigegeben werden. Exakte ID- und starke
   Ortsdubletten werden abgelehnt; bestehende IDs stattdessen korrigieren.
5. Kandidatenverzeichnis erzeugen (außerhalb des gesamten Repo-Baums, und noch
   nicht existent):

   ```sh
   python3 tools/maintenance_v3.py stage --site public --batch /tmp/research.json \
      --output /tmp/leonida-candidate-2026-12-27
   ```

   Kandidaten können enthalten:

   - `public/nachtrag.js`: exakt die vorhandenen JSON-Markierungen werden
     deterministisch fortgeschrieben. Unveränderte JS-Logik bleibt erhalten.
   - `public/lage.js`: nur beabsichtigte LAGE-Zeilen, positionslose neue Orte
     explizit mit `["weg"]`.
   - `public/access.js`, `research/compass.csv`: bestehender Generator
     `tools/compass.mjs` läuft bei Ortsänderungen in einem isolierten
     temporären Checkout mit dem aktuellen Straßennetz.
   - `research/batches-v3/<batch_id>.json`: vollständige eigene redaktionelle
     Beleg-Metadaten einschließlich Plattform/Version, Datum, Qualitätsstufe,
     genauer Belegstelle, Korrektur- und Prüfbegründung.
   - `review.diff` (formatierte JSON-Diffansicht, kein Git-Patch) und
     `report.json` mit Vor-/Nachinventur, Dateihashes, Prüfungsergebnissen
     und offenen Pflichtchecks.

   Im REPORT genannte Nutzdateien sind die einzigen Übernahmekandidaten,
   `review.diff`/`report.json` bleiben außerhalb des Repo. `plan` bzw.
   `stage` gehen nur dann erfolgreich zu Ende, wenn der öffentliche
   Fingerprint während des gesamten Laufs unverändert bleibt.
6. Staging-Ergebnis und aktuelle Git-Basis neu vergleichen. Stimmt beides noch,
   gezielt nur die angeführten Nutzdateien in den Arbeitszweig kopieren.
   Keine automatisch generierten Dateien von Hand bearbeiten. Staging ist
   **keine** Release-Abnahme. Mit neuem `CHANGELOG.md`-Eintrag, ggf. den
   erforderlichen Versionsparametern und Tests abschließen:

   ```sh
   python3 -m unittest discover -s tests
   npm run check
   npm run check:webkit
   npm run build
   ```

   Danach PR, aktuelles main erneut prüfen, nur grün mergen; Veröffentlichung
   nach den bestehenden Repo-Regeln. Bei fehlender Browser-Laufzeit bleibt
   der Arbeitsstand ungeprüft/nicht veröffentlicht.

## Prüfgrenzen

- Der Wartungsadapter liest die tatsächliche feste 13er-Datenskript-Reihenfolge
  aus `index.html`. In einer isolierten ECMAScript-Laufzeit werden die Daten
  einschließlich DE/EN-Übersetzung, Dezember-, Atlas-, Field-, Kompass- und
  Zugangsdaten geladen. ID-, Quellen-, Ortsverweis-, Legenden-,
  Strukturparität und alle Orts-/Zoom-Kachelzuordnungen werden geprüft.
  Die Node-VM ist keine Sicherheits-Sandbox; ausschließlich den eigenen
  vertrauenswürdigen Repo-Checkout verwenden.
- Quelle, Datum, URL, Qualität und konkrete Belegstelle sind syntaktisch und
  redaktionell zu prüfen; das Werkzeug **verifiziert niemals die Wahrheit**
  einer Quelle und erzeugt keine Koordinaten selbst.
- Eine unkartierte Lage ist ein zulässiger neuer Rechercheort. Kein
  ausgefüllter `p`-Ersatzpunkt, kein Gebiets-Mittelpunkt ohne eigenen Beleg.
- Wenn eine spätere Overlay-Datei eine Korrektur/Position überschreibt,
  wird der Batch abgebrochen, nicht stillschweigend umgesetzt. Wenn eine
  Änderung die Kategorie, andere IDs, Referenzen, Quellen oder Sammlungen
  unbeabsichtigt beeinflusst, ebenfalls Abbruch.
- Neue Orte nur mit schon vorhandener Kategorie und Untertyp; neue Untertypen,
  Sammelrouten, Kataloge oder Löschungen brauchen separate Software- und
  Übersetzungsintegration. Es werden keine bestehenden IDs umbenannt,
  entfernt oder zusammengeführt.
- Bestehende Ortskorrekturen nur in `n`, `r`, `t` bzw. ergänzenden
  Quellen; DE/EN-Felder und exakte Änderungserwartungen sind Pflicht.
- Listenkorrekturen (`list_corrections`, seit 29.12.2026): nur der Text
  eines Eintrags, den `nachtrag.js` selbst trägt, in `tipps`, `bugs`,
  `autos`, `lager` und `verpassbar`; der bisherige Wortlaut DE/EN und die
  bisherigen Quellen müssen exakt stimmen. Einträge aus Basisdateien werden
  dort begründet von Hand berichtigt. Glitch-Statuswechsel, `jagd` und
  `patches` sind weiter nicht freigegeben.
- Neue Listeneinträge: Tipps, Glitches, Bugs, Auto-/Lagerinfos, Patches.
  Neue Einträge in `verpassbar` und `jagd` sind vorerst blockiert, weil die aktuelle
  Runtime ihre Quellenzuordnungen nicht vollständig erhält. Für diese
  Bereiche zuerst Quellenanzeige/Datenstruktur erweitern. Alte, unveränderte
  Einträge dieser Kategorien bleiben im Bestand.
- Das heutige `npm run check` enthält konkrete Bestandsanzahl-Assertions
  (z. B. Glitches). Bei belegten neuen Einträgen diese Erwartungen redaktionell
  aktualisieren, keinesfalls Tests umgehen. Eine geänderte Datenskriptfolge
  verlangt eine gezielte Anpassung des Snapshot-Adapters, eine neue
  Straßenbasis eine entsprechende Generatorintegration.
- Die alte Nachtragsversion ist nicht die App-Version. Die spätere
  Kompass-Datenebene setzt aktuell den angezeigten Datenstand; eine
  Release-Änderung an diesem Anzeigeparameter wird gesondert geprüft,
  und beim Build wird der tatsächliche Inhaltshash erzeugt.
- Die Basissumme schützt `public/`; zusätzlich muss der Orchestrator den
  Git-Basiscommit inklusive Werkzeugen und Forschung kontrollieren.
- Tests: lokal `python3 -m unittest discover -s tests`; beim separaten
  Werkzeugordner optional `LEONIDA_TEST_SITE=/pfad/zum/checkout/public`.
  Die Integrationstests nutzen ausschließlich synthetische, temporäre Daten
  und niemals als neue Spielinformationen veröffentlichte Testfälle.
