# Geprüfter Ausgangsstand · 28.12.2026

## Git und Veröffentlichung

- Repository: [Freadeax/leonida-guide](https://github.com/Freadeax/leonida-guide), öffentlich, MIT für eigenen Code, separate Drittquelllizenzen.
- App: Leonida 13.0.0; statische Web-App, Node >=22 / Python >=3.10 für Wartung, Leaflet lokal, Playwright 1.62.1 ausschließlich Entwicklung.
- Ausgangs-main: [f7c4f27](https://github.com/Freadeax/leonida-guide/commit/f7c4f27f5ec69ed7286da9efe8f19ad1c7eaf9c1), Tree `1f5b9ef36a79e1ef6f810d5b3c127f93bf46f4fd`.
- [PR #22](https://github.com/Freadeax/leonida-guide/pull/22) wurde gemergt. PR dokumentiert den vollständig getesteten Head 1174a09, identischen Tree nach Squash-Merge, erneute Abnahme auf main und Veröffentlichung.
- Pages: `44915c37e0c1bb433f0cc36e390d24a88d78427b`; [Live-Build](https://freadeax.github.io/leonida-guide/build.json) verweist auf f7c4f27. `npm run verify-deploy` am unveränderten Checkout bestätigte diesen Stand erneut. Keine offenen PRs bei Aufnahme.
- PR #22 belegt 64/64 Unit-Tests (35 Node, 29 Python), Chromium 158.0.8127.0 und WebKit 26.5 je 0 Fehler/0 Warnungen, 6 Geräte-/Sprachprofile × 19 Ansichten, Offline/A11y, 173 Build-Dateien / 87,4 MiB. Unit-Tests am Ausgangs-main in dieser Sitzung erneut grün. Browserwerte sind historische, commitgebundene Belege, keine Bewertung eines neuen Heads.
- Der vorherige Roadmap-Status `release-acceptance=review` war eine Vor-Deploy-Momentaufnahme. Die beendete Freigabe wird mit dem PR- und Live-Beleg nachgetragen. Nächste freigegebene Aufgabe: P1 `source-audit`.

## Inhalt und Datenqualität (Ausgangsbestand; keine Ingame-Bestätigung)

| Metrik | Stand | Interpretation |
|---|---:|---|
| Guide-Vorkommen | 1.723 | keine Anzahl einzigartiger Spielobjekte |
| eigene Kartenposition | 1.682 (97,6 %) | Guide-Raster, nicht native Engine-Koordinate |
| ohne eigene Position | 41 | kein Ersatzpunkt |
| Quellenschlüssel / im Export referenziert | 752 / 390 | verschiedene Nenner |
| Ortsverweise | 81 | technische Referenzen |
| Kartenpakete / Pin-Zoom-Zuordnungen | 131 / 11.774 | Integrität, nicht Genauigkeit |
| Autozugang / Rundweg ab Jason | 1.544 / 1.508 | Modell, keine reale Weggarantie |
| Straßenknoten / -segmente | 65.483 / 72.902 | versionierter Snapshot |
| Developer Catalog | 3 Entitäten, 4 Vorkommenslinks | 1.719 bewusst ohne Zuordnung |
| Historischer URL-Audit | 1.260 URLs; 96 ohne HTTP 200 | keine neue Abrufprüfung; HTTP != Wahrheit |

Quellen: PR #22, [Kompass](../COMPASS.md), [Developer Kit](../DEVELOPER_KIT.md), [Routing-Audit](../../research/routing/README.md). Inventuren wiederholen, nach Änderungen mit frischem SHA archivieren. Alte Berichte können andere Zahlen enthalten.

## Offene Arbeit

- P1: aktuelle Quellen/Versionen, Kartenvarianten, Basketball, Stunts, Waffen/Sammlungen und fehlende/unsichere Positionen. Ziele 480 Karten, 100 Körbe, 130 Sprünge sind redaktionelle Sollregister, keine fertig validierten Objektlisten.
- P2: Wirtschaft (Randy getrennt von freien Verkäufen), fachlich vollständiger Catalog, Routenprofile/alternative Zugänge und mobilfreundliche Oberfläche. Der Router-Kandidat in research/routing und die drei Recherchekandidaten sind nicht produktive Freigaben.
- P3: überprüfbares Ingame-Protokoll; Online-Daten und Runtime-Adapter weiterhin explizit blockiert, solange separate zulässige Plattformbelege fehlen. Keine RP-Serververwaltung.
- Ingame-Prüfung durch Spieler bleibt eigenständige Abnahme, getrennt von technischen Tests.

## Wiederaufnahme
Bei neuem Arbeitsstand GitHub Main-/Pages-SHAs und offene PRs erneut feststellen. Den hier genannten Release niemals als automatisch gleich dem neuesten Main interpretieren. Die Roadmap ist die aktive Aufgabenliste, der Statusbericht dokumentiert den geprüften Ausgangspunkt.
