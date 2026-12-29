# Leonida · Story-Recherche und Datenqualität

**Stand:** 27.12.2026 · **Referenzstand:** `840dcaba5062f78e9d4954586da57970dd8ea375` (Kompass 13)

> **Fortsetzung 29.12.2026:** Patchstand, Glitchstatus, URL-Stichprobe und Karten-Pilot stehen in [research/source-audit-2026-12-29](../research/source-audit-2026-12-29/README.md).

## Ergebnis und Grenzen

Die bisherige 100%-Liste stimmt in den wichtigen Größen mit aktuellen öffentlichen Guides überein. Das Spiel ist seit dem 19.11.2026 auf PS5 und Xbox Series X|S erhältlich ([Rockstar](https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available)). Die Quellenabfragen stützen keine neue offizielle Versionsnummer nach der am 08.12. aktualisierten [Rockstar-Support-Seite 930.087.001](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s). Alle Fremdbelege sind Recherchebelege, keine selbst ausgeführte Spielprüfung. Konkrete Videozeitmarken stammen aus öffentlich indexierten Kapitelbeschreibungen, nicht aus selbst gesichteten Videoframes. Die exakten Patchstände der meisten Guides sind nicht genannt. Keine Kartenkoordinaten, Kartenbilder oder vollständigen Listen aus Fremdkartendatenbanken übernommen.

Ein vollständiger 480/100/130-Katalog ist **quellenmäßig plausibel und redaktionell erreichbar**, aber in dieser Runde nicht fertig verifiziert: Ein Komplettdurchlauf mit zwei unabhängigen Belegen je Fundstelle und/oder eigenen Ingame-Messungen ist erforderlich. Nur Aggregate und drei überprüfbare Kandidaten ohne Koordinate sind beigefügt. Die Kandidaten dürfen nicht direkt als freigegebene Pins importiert werden. Die Zahl neuer Kartenmarker ist null. `coverage-targets.json` ist ein Soll-Register und dokumentiert keine Funde.

## P1 – Ziele und Stand

| Gegenstand | Katalogziel | Mindestziel (100%) | bisherige technische Ortszählung* | noch offen zur Validierung |
|---|---:|---|---:|---|
| Sammelkarten | 480 einzigartige Varianten, 18 Sets | 15 vollständige Sets; theoretisches Minimum 372 Karten | 106 | alle Sets, Farben, Mehrfachorte und Alt-ID-Zuordnungen |
| Basketball | 100 physische Körbe | 90 gewertete Treffer an unterschiedlichen Körben | 3 | 97 fehlende Katalogplätze vor Dublettenprüfung |
| Stuntsprung | 130 | keine eigenständige 130er-Pflicht | 9 mit Koordinaten (11 Typdatensätze inkl. Gruppennotiz und punktlosem Ort) | 121 rechnerisch ohne verorteten Datensatz vor Einzelabgleich, Sammelhinweise nicht als IDs zählen |
| Unter-Brücken / Messerflug / BASE | 202 / 40 / 25 | zusammen mit Sprüngen 300 von 397 Stunts | 202 / 40 / 25 Einträge | Geometrie, Zugang, Distanz und Abgleich mit Ingame-Status |
| Waffen | 66 Standardwaffen + 130 Varianten = 196 | 50 Standardwaffen, Varianten separat | 130 Ortsdatensätze im Typ Waffe | 130 Orte ≠ 130 verschiedene Waffen; Typen nicht summieren, erst normalisieren |

* Werte sind technische Zählungen der letzten Gesamtprüfung, keine bestätigten einzigartigen Spielobjekte. Gruppen- und Standortdatensätze können mehrere Objekte enthalten. Deshalb darf die Differenz nicht als exakt bestätigte Fehlanzahl dargestellt werden. Quelle für Spielziele: [PowerPyx 100%-Checkliste](https://www.powerpyx.com/gta-6-100-completion-checklist-guide/), jeweils spezifische Guides unten.

### Karten

- Katalogidentität = Set + Kartenname + Farb-/Seltenheitsvariante. `White` und `Standard` werden erst nach Überprüfung als Synonyme normalisiert; gleiche Person mit anderer Farbe ist eine andere Karte. Erwerb einer doppelten Karte an anderer Stelle zählt nicht ein zweites Mal. Ein Standort ist eine separate Entität.
- 3 komplette Sets für die Sammelkarten-Trophäe; 15 für 100%. Die kleinsten 15 Sets summieren sich auf 372 Karten. Verkauf kann vom Sammlungsfortschritt getrennt modelliert werden; weder Besitz noch Verkauf gleich Abschluss.
- Sperren: Einige Fundstellen erfordern Story-Fortschritt (u. a. Kapitel 3 und die Quests `Yasmani’s Jewelry Jobs` bzw. `Meet the Heders`). Keine globale Freischaltregel auf alle 480 Karten übertragen.
- Quellen: [PowerPyx – Sets, 18.11.](https://www.powerpyx.com/gta-6-all-collectible-card-sets-locations/); die Übersichtsseite enthält Links zu 18 Einzelguides. [GTA Series Videos – Los Santos Panic, 24.12.](https://www.youtube.com/watch?v=ZF875hxYxDE) (PS5 Pro, Videobeschreibung mit Namen, Farben und Zeitmarken); [PowerPyx – Los Santos Panic, 01.12.](https://www.powerpyx.com/gta-6-los-santos-panic-collectible-card-set-locations/). Beginne mit Los Santos Panic, weil dort aktuell ein zweiter konkreter Beleg vorhanden ist. Vergleiche die übrigen 17 Sets mit einzeln datierten Playthroughs, nicht einem Kartenexport.

### Basketball

- Fortschritt erst nach einem erfolgreichen Korb an diesem individuellen Standort, nicht beim Kartenbesuch oder Markieren. 100 Körbe für Basketball Pro, 90 für 100%.
- Die Nummerierung differiert je Guide: Jason's House ist z. B. PowerPyx #8 und Push Square Mariana #3. Niemals nach fremder laufender Nummer zusammenführen! Kanonische Identität nach County, markantem Objekt, konkretem Gebäude/Ort und Zugangsbeleg; Quellen ordinals separat speichern.
- Quellen: [PowerPyx – Basketball, 23.11.](https://www.powerpyx.com/gta-6-all-basketball-hoop-locations/), [Push Square – Basketball, 19.11., WIP](https://www.pushsquare.com/guides/gta-6-basketball-hoop-locations), [PS5Trophies – 100 Hoops, 10.12.](https://www.youtube.com/watch?v=uNb19B7tUQU), [Game Guides Channel – 100 Hoops](https://www.youtube.com/watch?v=XWirPIPiDS4) (Videotitel/Metadaten; Video nicht im Tool abspielbar). Letzteres unabhängige Videoregister nach County, aber keine Koordinaten übernehmen.

### Stunts

- 397 mögliche Stunts gesamt; 250 für Cunning Stunts, 300 für den 100%-Fortschritt. Ein erfolgreich gewerteter Stunt und seine zusätzliche Challenge sind zwei getrennte Zustände. 130 Sprünge sind nur eine Teilmenge, keine verpflichtenden 130/130.
- Ingame-Namen als Identitätsbeleg; County und Richtung unterscheiden. Die Routenreihenfolge der Guides variiert. Beispiel: PowerPyx #11 `US Route 82 Construction`, NRMgamingHD #11 `Peregrine Bay Coastal`; beide identifizieren dagegen ihren ersten Sprung als `Mile Zero Air Station South`. Fuzzy-Name allein darf nicht zusammenführen. Ein Stunt kann einen Startpunkt, Richtung und Landepunkt haben; ein einzelner Landepin reicht nicht für fahrbare Routen.
- Quellen: [PowerPyx – Stunt Jumps, 23.11.](https://www.powerpyx.com/gta-6-all-stunt-jump-locations/), [NRMgamingHD – 130 Stunt Jumps, 09.12.](https://www.youtube.com/watch?v=oqw_OkUlTvE), Videobeschreibung mit Zeitmarken. Unterschiede u. a. `Howe Dairy` in PowerPyx und doppelt gelistetes `South Ambrosia Water Treatment` in NRMgamingHD als Konflikt prüfen; keines der beiden Register blind importieren.
- Der vorhandene Sammelort `stunts` nennt nur 24 Namen; eine Sammelnotiz ist kein Stuntobjekt. Alt-Einträge separat dem kanonischen Register zuordnen.

### Waffen danach

- [PowerPyx – All Weapons, 26.11.](https://www.powerpyx.com/gta-6-all-weapons) unterscheidet 53 Schusswaffen, 9 Nahkampfwaffen, 4 Spreng-/Wurfwaffen und 130 Varianten. [Varianten-Guide](https://www.powerpyx.com/gta-6-all-weapon-variants-locations) dokumentiert Ende Dezember auch verpassbare Varianten. Die 100%-Bedingung bezieht sich auf 50 der 66 Grundtypen, nicht auf 50 Fundorte oder Varianten. Erwerbsart (Kauf, Beute, Mission, feste Fundstelle), Verfügbarkeit, Basis-ID, Variante und Spoilerschutz trennen. Verschlossene/missionsexklusive Orte nicht als öffentlich zugänglich beschreiben. Für Plattformunterschiede nur einzeln belegte Ausnahmen speichern.
- Waffen ohne eigene genaue Position behalten Listenstatus `position-unverified`, keine fiktionalen Pins. Eine Waffenvariante, die den Basiseintrag erstmals freischaltet, kann dessen Fortschritt erfüllen, nicht jedoch als doppelte Grundwaffe zählen.

### Fahrzeugverkauf, Lager, Jagd, Patch/Glitch

- **Randy:** [PowerPyx 06.12.](https://www.youtube.com/watch?v=69ejzwBQ070) nennt 16 Fahrzeuge einschließlich des ersten Granforma Zorrusso. [GamesRadar+](https://www.gamesradar.com/games/grand-theft-auto/gta-6-randy-cars/) erklärt, warum anschließend 15 auf der Wunschliste verbleiben. Der aktuelle Helper listet 19 Community-Kandidaten; kanonische Missionsliste und freie Fahrzeugverkäufe müssen getrennt werden. Nicht 19 als Pflichtzahl anzeigen. Vergütung/Zustand/Verfügbarkeit separat versionieren, keine Preise aus einem anderen Spielmodus übernehmen.
- Weitere Geld-, Jagd-, Lager- und Garagenpreise erst nach behauptungsbezogener Quellenprüfung aktualisieren; keine neuen Beträge in diesem Arbeitspaket behauptet.
- Patch: [Rockstar 930.087.001](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s) enthält u. a. Korrekturen am Story-Fortschritt (Fully Catered, Power Play, The Cartel Heist), Autosave und mehreren weiteren Fehlern. Zuordnung eines Glitches zu `fixed` nur, wenn der konkrete Fehler im Patchtext übereinstimmt; ansonsten `unknown` bis Reproduktion auf neuer Version. Keine generelle Aussage, dass alle Geldglitches behoben oder weiterhin möglich sind.
- 96 zuvor nicht erfolgreich erreichbare Quellen (darunter 21 historische 404) als Wiedervorlage, nicht automatisch als tot markieren. Details vom letzten Audit übernehmen; heutige Stichproben sind keine Neuprobe aller 1260 URLs. Neue Quellen benötigen einzeln `published_at`, `accessed_at`, `platform`, `game_version` (auch `unknown`), `claim`, `source_kind`, Video-Zeitmarke und `evidence_status`.

## Kanonische Datenmodell-Erweiterung

- `content_item`: `id`, `mode`, `type`, `title` DE/EN, `set_id`/`variant`, `aliases`, `claims[]`, `progress_rule`, `spoiler`, `status`; stabil und unabhängig vom Map-Stand. Bei card: ID z. B. `story.card.los-santos-panic.terrance-ericks.gold`.
- `occurrence`: stabile ID, `item_ids[]` (mehrere Funde am selben Ort zulässig), `region_id`, `locator` DE/EN, `position` optional (nur eigener/zulässiger Nachweis), `position_status`, `access`, `chapter_requirement`, `source_refs[]`. Kardinalität N:M zulassen, um Dubletten und Gruppen abzubilden.
- `source`: stabile ID, HTTPS-URL, Typ, Herausgeber, Veröffentlichungs- und Abrufdatum, Plattform und Build sofern bekannt; `assertion`: verknüpft `item` oder `occurrence` mit Quelle, überprüfbare Passage bzw. Video-Zeitspanne, eigene Beschreibung, Status. `metadata-only` ist niedriger als `independently-reproduced`; 2 voneinander abhängige Artikel sind kein doppelter Beleg.
- `progress`: ausschließlich Item-/Occurrence-ID nach der fachlichen Regel. Für Karten ist Set-Fortschritt die Vereinigung der einzigartigen Karten; für Basketball ist gewerteter Treffer je physischem Korb; für Stunt ist eigener Stuntabschluss. Quelle-seitige Ordnungszahlen dürfen nicht als öffentliche stabile IDs gelten.
- `alias_map`: Alt-ID auf neue kanonische IDs; bereits gespeicherte Fortschritte nie ohne explizite Migration verlieren. Bei einem alten Gruppeneintrag keine willkürliche Gutschrift auf einzelne Funde.
- `position_status`: `unverified` (kein Punkt), `region-only` (nur Gebiet), `approx`, `anchor`, `ingame-measured` (eigene Messung), letzteres mit Karten-/Spielversionsbeleg. Nur nachgewiesene Positionen in Planung und Pins; Schwebe-/Wasser-, Gebäude- und Rampengeometrie separat.

## Abdeckungsmetriken und Abnahme

Pro Kategorie/Set/County getrennt und maschinenlesbar ausweisen:

1. `target_expected` – bestätigte Spiel-Sollzahl (nur Aggregate, kein virtueller Fund).
2. `identity_verified` – Anzahl eindeutiger kanonischer Objekte mit Identitätsbeleg; niemals Platzhalter mitzählen.
3. `location_verified` – mindestens eine durch Beleg bestätigte Suchstelle je Item, getrennt von `mapping_ready` (eigene/belegte Koordinate).
4. `ingame_verified` – vom Nutzer oder eigener Probe bestätigt; vom technischen Status getrennt.
5. `translation_complete` – beide Sprachvarianten vorhanden und fachlich gleichwertig.
6. `source_current` / `patch_unknown` / `conflict` / `duplicates_pending` als separate Qualitätszahlen.
7. `progress_requirement` – tatsächliche 100%-Mindestanforderung, unabhängig vom Sammelkatalogziel; bei Sets zählt vollständiges Set, nicht bloß Anzahl beliebiger Karten.

Prüfregeln: Summe der Set-Zielzahlen = 480; Summe Basketball-Counties = 100; Summe Sprung-Counties = 130; Summe Stunts = 397. Keine Status-Aufwertung ohne Beleg; `mapping_ready <= location_verified <= identity_verified <= target_expected`; keine Koordinaten für bloße Kandidaten; keine doppelten kanonischen IDs; Quelle und Claim verknüpft; DE+EN Vollständigkeit; kein automatischer Merge ohne Hauptsuite. Der absolute Standortdatensatz-Zähler ist **nicht** der Nenner für Sammelprogress.

### Ausführung in kleinen, nachvollziehbaren Batches

1. Alte 106 Karten-Einträge und Gruppenhinweise mit Set/Namen/Variante normalisieren; Varianten ohne sicheren Farbtyp `needs-review`, ID beibehalten, nicht zusammenziehen.
2. Als erster Pilot Los Santos Panic: 24 Zielkarten mit Ingame-Katalog/konkretem Video gegenchecken; Standorte aus eigener Spielbeobachtung beschreiben, keine Fremdmarker; unklare Bilder oder widersprüchliche Farben separat in Review.
3. Weitere 17 Sets einzeln: Quellenpaar aus einem aktuellen Einzelguide und einer unabhängigen Playthrough-Aufnahme mit konkretem Zeitpunkt, nach erster Identitätsprüfung gegebenenfalls listenfähig ohne Karte; jede Quelle einzeln beurteilen.
4. Basketball countyweise (18/49/14/14/5), beginnend mit eigenem Key-Lento-Bestand; jede Stelle anhand Umgebung identifizieren; Nummernvergleich und Duplikate auditierbar halten.
5. Stunts countyweise (17/55/13/29/16), Abgleich kanonischer Namen und Fahrtrichtung. Keine Routenbindung an unsichere Marker; Kandidaten nicht in die 300er-Zählung schreiben.
6. Waffen und Fahrzeugverkauf normalisieren; Preise, Lager und Jagd nach Patchstand validieren. Eigene Ingame-Nachprüfung vorbereiten: ID, County, eigenständiger Karten-/Koordinatennachweis, Plattform, Patch, Screenshot-Zeitpunkt, Ergebnis und Abweichung.
7. Jede Änderung per Staging/Schema-/ID-/Dubletten-/Sprach-Check, Browsercheck und Build freigeben. Stand-Dokument, Zahlen, Quellen und offene Konflikte nachführen. Online/RP bleibt eine eigenständige Modus-Namespace; keine Übertragung unbelegter Story-Wirtschaftspreise oder Fortschrittsregeln.

## Quellenliste (bei diesem Lauf gelesen, 27.12.2026)

- Rockstar Games: [Launch, 19.11.2026](https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available) und [Patch-Notizen, 08.12.2026](https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s). Primärbelege.
- PowerPyx: [Karten-Sets, 18.11.](https://www.powerpyx.com/gta-6-all-collectible-card-sets-locations/), [100%](https://www.powerpyx.com/gta-6-100-completion-checklist-guide/), [Los Santos Panic, 01.12.](https://www.powerpyx.com/gta-6-los-santos-panic-collectible-card-set-locations/), [Basketball, 23.11.](https://www.powerpyx.com/gta-6-all-basketball-hoop-locations/), [Stunt Jumps, 23.11.](https://www.powerpyx.com/gta-6-all-stunt-jump-locations/), [Standardwaffen, 26.11.](https://www.powerpyx.com/gta-6-all-weapons), [Varianten](https://www.powerpyx.com/gta-6-all-weapon-variants-locations). Redaktionsbelege, Versionsnummern überwiegend nicht angegeben.
- GTA Series Videos: [Panic Cards, 24.12.](https://www.youtube.com/watch?v=ZF875hxYxDE), PS5 Pro; NRMgamingHD [Sprünge, 09.12.](https://www.youtube.com/watch?v=oqw_OkUlTvE), Plattform nicht in gelesener Beschreibung; PS5Trophies [Basketball, 10.12.](https://www.youtube.com/watch?v=uNb19B7tUQU). Video-Kapitelmetadaten, nicht Bildsichtung.
- Push Square: [Basketball WIP, 19.11.](https://www.pushsquare.com/guides/gta-6-basketball-hoop-locations), PS5; [GamesRadar+, Haus-Mission](https://www.gamesradar.com/games/grand-theft-auto/gta-6-chapter-1-walkthrough/4/), [Randy](https://www.gamesradar.com/games/grand-theft-auto/gta-6-randy-cars/). Kein Drittkartenimport.
