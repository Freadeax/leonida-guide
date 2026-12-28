# Produktstrategie und Zukunftsarchitektur

Leitbild: ein nützlicher, offline-tauglicher, nachvollziehbarer GTA-VI-Begleiter und ein wiederverwendbarer Referenzdatenkern. Nicht möglichst viele Funktionen, sondern vertrauenswürdige Daten, eindeutige Fortschrittsregeln, nutzbare Suche und wiederverwendbare Verträge.

| Produktlinie | Heute | Weiterentwicklung | Freigabegrenze |
|---|---|---|---|
| Story Guide | 19 Ansichten, DE/EN, Suche, Karte, Fundorte, Missionen, Trophäen, 100 %, Geld, Fahrzeuge, Tipps, lokale Profile | P1 Einzelregister und Belege; P2 bessere Verknüpfungen, Spoiler, Filter und Wirtschaft | Keine doppelten Fortschritte, stabile IDs, DE/EN, reproduzierbare Checks |
| Atlas / Navigation | Offline-Kacheln, X/Y, Land-/Wasserprofile, Touren, Zugangsdaten | Zugang und Ziel explizit trennen, alternative Snaps opt-in, Bootskomponenten, Mobilperformance | Kein erfundener Pin/Graph; sichtbare Modellgrenzen und sichere Regression |
| Developer Kit | JSON v1, selektiver Export, Modulmanifest, Consumer | Katalogidentität, Feldprovenienz, Exportadapter, Versionen, unabhängige Tools | Schema + realer Consumer, Lizenz, stabile IDs, null statt erfundener Enginewerte |
| Research Operations | GitHub-Register, Batch v0.3, Orchestrator CLI, Coverage, QA | Claim-Ledger, Quellenänderungen, regelmäßige Wiedervorlage, reproduzierbare Audit-Snapshots | Kandidaten getrennt von public; keine automatische Wahrheit oder Veröffentlichung |
| Online | Status-Registry, keine gesicherten Online-Inhalte | Nach eigenständigem Release kontextspezifische Daten und Kompatibilität | Offizielle modusspezifische Belege, kein Übertrag von Story-Preisen |
| Module/Mods | Neutrale Referenzverträge, kein Game-Zugriff | Eigene Marker-/Routen-/Editor-/Itemmodule; später ggf. separate zulässige Runtime-Adapter | Dokumentierte Runtime, Plattform/Version, rechtmäßige Assets; keine RP-Verwaltung |

## Datenmodell in Schichten
1. **Evidenz:** Quelle, einzelne Behauptung, Abrufdatum, Version, Plattform, genaue Passage, Unabhängigkeit, Lizenz, Konfliktstatus.
2. **Identität:** stabile Entity-ID mit Typ, Namen DE/EN, Varianten, Alias und versioniertem Beleg.
3. **Vorkommen:** stabile Guide-ID, Ortsbezug, Suchhinweis, Kapitel/Zugang, Position plus Genauigkeit und getrennte Fortschrittsbedingung.
4. **Darstellung:** Story-/Online-Namespace, Kartenraster, Suche, Filter, lokale Profile. Keine implizite Zusammenführung über Namen.
5. **Schnittstellen:** Export v1 + Catalog v1 + Module Manifest, explizite Schema-Version, Quellabschluss, Hash, Consumer-Tests; Adapter außerhalb des Guide-Kerns.
6. **Spätere technische Referenzen:** dokumentierte Modelnamen/Hashes, Objekt-/Fahrzeug-/Itemtypen, eigene bzw. autorisierte 3D-Modelle/Assets mit Lizenz und belegten Versionsgrenzen. Kein Extrahieren oder Nachbauen geschützter Spielassets. Native Koordinaten und Engine-IDs sind nicht das Kartenraster und bis zum belegten Mapping unbekannt.

## Meilensteine, nicht Kalender-Versprechen
- **P0** Release-/Wartungssystem und verifizierbarer Zustand erhalten. Neue Regressionen haben Vorrang.
- **P1** Erst Quellen und Patchstand, dann Karten (18 Sets, Varianten von Fundstellen trennen), Basketball (physische Körbe und gewertete Treffer), Stunts (Start/Richtung/Landung; 300er Gesamtfortschritt), Waffen und sonstige Sammlungen, danach Karten-/Straßenzugang. Jede Kategorie braucht Abdeckungszahlen und offene Konflikte.
- **P2** Wirtschaft/Fahrzeugregister, Catalog und Routing/UI. Unabhängige Prototypen dürfen vorbereitet werden, aber nicht Abschluss oder Veröffentlichung vortäuschen.
- **P3** Feldprüfung auf der Konsole; getrennte Online- und Runtime-Entscheidung erst mit Belegen. Einzelne Runtime-Adapter in eigene kompatible Module/Repos nur nach Freigabe, nicht vorsorglich externe Dienste eröffnen.

## Abnahme auf Produktebene
Erfolg = belegte einzigartige Items und Vorkommen pro Kategorie; Positions-, Quellen-, Übersetzungs- und Ingame-Status getrennt; keine verlorenen Profile; nachvollziehbare Routenunsicherheit; mobile DE/EN-Nutzung und Offlinebetrieb; Exportkonsumenten bestehen Vertragsprüfung. Kein Prozentwert darf Sollzahlen oder technische Ortszeilen als Ingame-Erfolg darstellen. Roadmap-Task erst bei seinen echten Gates auf done setzen. Neue Feature-Ideen in Roadmap/Issues aufnehmen, mit Nutzen, Nichtzielen, Abhängigkeiten und Prüfkriterien.
