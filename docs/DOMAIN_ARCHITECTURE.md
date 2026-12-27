# Leonida: getrennte Story-, Online- und RP-Domänen

**Arbeitsstand:** 27.12.2026 · Architekturmodul v1 · geprüft gegen `main` 840dcab (Kompass 13)

## Ziel und Grenzen

Leonida bleibt eine eigenständige statische, deutsch-/englischsprachige Hilfsanwendung auf GitHub Pages. Kein Account, kein Server, keine Spielintegration, keine Mods, keine automatischen Spielfunktionen, keine fremden Models/Assets und kein Zugriff auf Spiel- oder Rockstar-Konten. Die Bezeichnung „Modell“ meint hier Datenmodelle, z. B. Fahrzeugkatalog und zugehöriger persönlicher Fahrzeugbestand; es werden keine Rockstar-3D-Modelle rekonstruiert oder ausgeliefert.

Die Story-Daten des aktuellen Helpers bleiben verbindlich und unverändert. Rockstar bestätigte den Start am 19. November 2026 für PS5 und Xbox Series X|S ([offizieller Newswire](https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available), abgerufen 27.12.2026). Daraus folgt **keine** Verfügbarkeit von Online, RP oder PC. Die Standard-Konfiguration enthält nur eine Story-Freigabe. Online und RP sind bewusst vollständig gesperrt: weder erfundene Inhalte noch vorgetäuschter Spielfortschritt noch Serververbindungen.

Private, unabhängige RP-Server-Planung könnte später als **separates Offline-Entwurfswerkzeug** angeboten werden, ohne auf ein veröffentlichtes Spiel zu verweisen. Das wäre eine getrennte Plan-Domäne und keine Aktivierung von `rp`. In diesem Modul ist sie noch nicht implementiert; aktuell wird auch RP-Progress-Speicherung vor offizieller Verfügbarkeit absichtlich verweigert. So werden nicht einmal versehentlich synthetische Planungsdaten zu angeblichen GTA-VI-Fakten.

## Architektur

```
Recherche (DE/EN, URL, Abrufdatum, Plattform, belegter Versionsbereich)
       │
       ▼
geprüfter Katalog ── Quelle · stabiler ID-Raum · Modus · Version · Status
       │
       ▼
Modus-Registry ───── modusspezifische Release-Evidenz + Plattform + Capability
       │                    │
       │                    ├─ Story: bestehender Guide
       │                    ├─ Online: vorbereitet, gesperrt
       │                    └─ RP: vorbereitet, gesperrt, später serverbezogen
       ▼
Lesbare Datenauswahl       Persönliche, manuell geführte Fortschrittsdaten
       │                    │
       └────────────────────┴─ Darstellung (bestehende UI / spätere Module)
```

`public/domain-core.js` ist bewusst ein kleines, klassisches Vanilla-JavaScript-Skript. Es installiert lediglich `window.LeonidaDomains`, verwendet keine Netzwerk-Anfragen, ruft keine DOM-Elemente ab und schreibt beim Start nichts in localStorage. Node kann dieselbe Datei ohne Zusatzbibliotheken testen. Die vorhandenen Tile-Pakete, `nachtrag.js`, `lage.js`, `community.js`, `positionen.js`, `funde.js`, Kartenprojektion, `SKEY`, `P()` und Story-Import/Export werden nicht geändert.

## Modelle und IDs

| Modell | Inhalt / Identität |
|---|---|
| `ModeManifest` | Schema, Prüftag, Quellen, `story` / `online` / `rp`, bestätigte Plattformen und Capabilities. |
| `Source` | `id`, HTTPS-URL, Publikator, `publishedOn`, `checkedOn`, `type`, Qualität `A/B/C/U`, DE+EN-Evidenz. Veröffentlichungsbelege benötigen zusätzlich explizite `releaseModes`: Die Story-Quelle darf nicht Online oder RP aktivieren. Serverregeln benötigen `server-official` und exakte `serverId`. |
| `Version` | `{scheme,value}` für exakte, belegte Versionskennungen; `null` ist unbekannt. Für versionsunabhängige Fakten muss der Redakteur `versionIndependent:true` mit ausreichender Evidenz setzen. Kein automatischer Vergleich verschiedener Plattformversionen. |
| `CatalogRecord` | `id,mode,serverId,kind,title,description,status,platforms,version,versionIndependent,sourceIds,details`. Eintragssichtbarkeit erst bei `verified`, bestätigtem Modus/Plattform, aktiver passender Capability und Versionsmatch. `draft`/`reported` bleiben aus der regulären Faktenansicht ausgeschlossen. |
| Fahrzeug | `kind:vehicle`, Katalog-ID; persönliches Inventar enthält `instanceId`, `modelId`, Notiz. Keine vorausgefüllten Online-/RP-Fahrzeuge und keine 3D-Assets. |
| Wirtschaft | `kind:currency`/`economy`; nur belegte Wirtschaftsdaten je Modus/Server. Persönliches Ledger speichert manuell geführte ganzzahlige `amountMinor` + `currencyId` + Datum/Notiz. Kein reales Geld, keine Kontodaten. |
| RP | `kind:role`/`server-rule`; pro Server eigener ID-Raum, eigene Charakter-Slots, Fahrzeuge, Währung und Fortschritt. Keine Serverregeln als allgemeine Spielfakten. |
| Story-Adapter | `legacyStorySummary(P())` liest nur bestehende Haken, unveränderte Legacy-IDs; keine automatische Migration, kein neuer Parallel-Fortschritt in der bestehenden UI. |

Die ID-Formen sind `story:kind:slug`, `online:kind:slug` und `rp:server-id:kind:slug`. `scopedId(scope,kind,slug)` erzeugt sie. Kein Import überschreibt bestehende Orts-IDs. Historischer Fortschritt des Story-Helpers (`o:…`, `m:…`, `t:…`) verbleibt im bestehenden `leonida-helper-v3`-Profil. Erst nach einem explizit getesteten späteren Migrationskonzept sollte die Story-Oberfläche selbst auf die Domänenarchitektur umgestellt werden.

## Fortschritt und Datensicherheit

`createProgressStore(storage,registry)` verwendet **separate** Schlüssel `leonida-domain-v1:<mode>:<platform>:<profileId>:<characterId|->:<serverId|->`. Die Spielversion ist in den Metadaten enthalten, aber kein Teil des Speicherschlüssels: Ein belegter Patch darf keinen gespeicherten Fortschritt zurücksetzen. Story, Online, RP, Plattformen, lokale Profile, Charaktere und RP-Server sind isoliert. `unknown` ist bei Story nur für die bestehende manuelle Legacy-Nutzung zulässig; für Online/RP ist eine bestätigte Plattform erforderlich.

Abruf und Speicherung sind für nicht freigegebene Modes/Capabilities gesperrt. Ungültige fremde ID-Räume, unbekannte Schemas oder beschädigte Fortschrittsdateien werden nicht still überschrieben. Speicherfehler werden an den Aufrufer weitergereicht. Export erfolgt nur nach Aufruf über `exportData()`. Ein produktiver Importadapter, Schema-Migration, Mehrtab-Synchronisation und verschlüsselte Backups sind **noch nicht** implementiert. localStorage ist gerätelokal, nicht geschützt und nicht für vertrauliche Informationen gedacht.

## Einbaupfad (minimal und rückwärtskompatibel)

1. `public/domain-core.js` als klassisches Skript neben die vorhandenen Dateien übernehmen. Es lässt sich zunächst vollständig unabhängig in den Repository-Tests prüfen. Ein Script-Tag ist zur isolierten Vorbereitung nicht zwingend; keine UI-Änderung erforderlich.
2. Im aktuellen Draft minimal-invasiv vor den bestehenden Datenskripten geladen mit `<script src="domain-core.js"></script>` vor dem letzten Initialisierungsblock. Das bestehende Buildskript versioniert den Verweis automatisch mit einem Inhalts-Hash. Keine feste Browserpfad-Annahme.
3. Der rein lesende Modus-Überblick in Spielstand & Einstellungen nutzt `LeonidaDomains.createRegistry().summary(LANG)`. Jede UI-Schaltfläche muss vor Rendern **und** vor Änderungen `registry.canUse(mode,capability,platform)` prüfen. Gesperrte Modi sind reine Hinweise, keine Navigationsziele in Story-Datensichten.
4. Story bleibt vorerst die vorhandene Darstellung. `legacyStorySummary(P())` ist nur eine lesende Schnittstelle. Neue Online-/RP-Ansichten verwenden niemals direkt `P()`, `ORT`, `LH.ORTE` oder Story-Geldpreise, sondern einen überprüften domänenspezifischen Katalog und Fortschrittsspeicher. Gemeinsame Karten-Engine/Koordinatentransformation kann wiederverwendet werden, Ortspunkte selbst erst nach Modusverifikation.
5. Katalogeinträge aus einer Recherchepipeline nach `validateCatalog()` prüfen. Beim Lesen immer `selectCatalog(catalog,scope,verifiedVersion,registry)` anwenden; die reine Validierung ist keine automatische Faktenbestätigung. Keine direkten Netzwerkabfragen aus dem Modul.
6. In der Release-Pipeline `node --test tests/domain-core.test.mjs` zusätzlich vor den vorhandenen Browserprüfungen ausführen. Beim Einbau `npm run check`, WebKit soweit verfügbar, mobile Darstellung und Daten-/Build-/Tile-Integrität erneut prüfen. Erst grün mergen/publizieren.

## Freigabeverfahren für zukünftige Modi

- Neue offizielle Rockstar-Aussage zuerst prüfen. In der Quelle explizit vermerken, **für welchen Modus** die tatsächliche Veröffentlichung bzw. nachgewiesene Verfügbarkeit gilt (`releaseModes`). Ein Datum, ein Gerücht, eine offizielle Seite zu einem anderen Modus oder ein Hostname allein sind niemals Beweise.
- Das Manifest muss vor Veröffentlichung manuell geprüft werden. Der Validator kontrolliert Struktur, Quelltyp/Hostname/Qualität/Zuordnung, Quellen- und Releasedaten, nicht die tatsächliche Textaussage einer Webseite.
- Nur explizit belegte Plattformen freigeben. Einzelne Features bleiben trotz verfügbarer Spielart deaktiviert, bis sie implementiert, mit eigenem Katalog belegt und getestet sind.
- RP-Regeln/Wirtschaft/Fahrzeuge erst mit bestätigter RP-Unterstützung; dann getrennte Serverquelle und Regelversion pro Server. Keine Vermischung von offiziellen Spielinformationen und Community-Serverregeln.
- Keine synthetischen Testfixtures veröffentlichen oder als Spielbelege nutzen. Die Tests erzeugen ausschließlich fiktive Daten im Testprozess, um spätere Aktivierungs-/Isolationslogik zu prüfen.

## Aktueller Prüfnachweis

Ausgeführt: `node --check public/domain-core.js`, `node --test tests/domain-core.test.mjs` (19 Fälle, 19 bestanden). Tests prüfen Standard-Sperren, Wiederverwendung einer Story-Freigabe, Quell- und Hostgrenzen, Release-/Versionslogik, beide Sprachen, Plattformen, nicht implementierte Capabilities, Katalog- und RP-Server-Isolation, Fortschritt, Legacy-Speicherschutz sowie keine Überschreibung beschädigter Speicher. Die anschließende Repo-Integration hat den vollständigen Chromium-Check mit 0 Fehlern/0 Warnungen bestanden (PC/iPad/iPhone, DE/EN, Offline und Barrierefreiheit). WebKit konnte mangels Browserbinary nicht starten. Kein Merge oder Gesamtrelease.
