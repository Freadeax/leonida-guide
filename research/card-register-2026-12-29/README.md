# Kartenregister · 29.12.2026

Aufgabe `card-register` (P1). Kandidaten, Status `review-required`: nichts importiert, keine Positionen, keine Ingame-Prüfung.

- 18 Sets, 480 von 480 Karten gelistet: Pilot Los Santos Panic (24, in `../source-audit-2026-12-29/`), [Teil A](README-A.md) mit 9 Sets (222), [Teil B](README-B.md) mit 8 Sets (234).
- Set-Übersicht und Rechnung zu 15 Sets (372 Karten) und zur 3-Set-Trophäe: [sets-overview.json](sets-overview.json).
- 105 Alt-IDs aus dem Bestand widerspruchsfrei zugeordnet, keine doppelt.
- Prüfen: `npm run registers`.

Vor einer Übernahme zu klären:
1. Unabhängige Zweitprüfung der Belege. Keine gelesene Seite weist eine eigene Erhebung nach; „The Legends of Ratface“ ist faktisch eine Quellenkette (36× Grad C).
2. Erledigt 29.12.2026: Farb-Slugs sind vereinheitlicht. Regel: `variant` ist die Grundfarbe ohne Tonzusatz (`red`, `blue`, `orange`; früher teils `deep-red`, `navy-blue`, `light-blue`, `bright-orange`), die ID endet auf den Slug. In keinem Set gibt es zwei Töne derselben Grundfarbe. Die wörtliche Bezeichnung je Quelle steht unverändert in `variant_as_named`; wie das Spiel die Varianten nennt, ist nicht geprüft. `npm run registers` und der Unit-Test lehnen Tonzusätze ab.
3. Farbe ↔ Albumplatz bei Los Santos Corkers und Los Santos Pounders ist über das Gebiet abgeleitet.
4. Einzelkonflikte: Club de Fútbol Platz 5 (White gegen Teal), Manatees Platz 9 (Variante offen).
