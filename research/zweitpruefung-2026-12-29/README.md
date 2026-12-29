# Zweitprüfung der P1-Register · 29.12.2026

Unabhängige Zweitprüfung der vier Kandidatenregister vom 29.12.2026 (PR #25). Vier Prüfer (Claude-Helfer), die die Erstellung nicht gesehen haben, haben die Quellseiten neu abgerufen und die Register dagegen abgeglichen. Ein fünfter, getrennter Reviewer hat die Berichte gegen die Registerdateien gegengelesen. Nichts importiert, keine Positionen, keine Änderung an `public/`, keine Ingame-Prüfung.

| Register | Bericht | Urteil Gate `research-evidence` | Kernbefund |
|---|---|---|---|
| Karten Teil A (9 Sets, 222) | [karten/README-karten-a.md](karten/README-karten-a.md) | pass | 222/222 Identitäten auf mindestens drei gelesenen Seiten; Corkers Farbe ↔ Albumplatz gestützt |
| Karten Teil B und Pilot (9 Sets, 258) | [karten/README-karten-b.md](karten/README-karten-b.md) | pass, 1 offen | 257/258; offen Manatees Platz 9; Pounders Farbe ↔ Albumplatz weiter abgeleitet |
| Körbe (100) | [koerbe-stunts/README.md](koerbe-stunts/README.md) | pass | Zahlen und Regel bestätigt; sieben Einstufungen (sechs `match.click`, eine `match.pp`) und ein README-Satz im Register zu berichtigen |
| Stunts (130) | [koerbe-stunts/README.md](koerbe-stunts/README.md) | pass | 130/130 Namen; Thundergulf/Thundergolf und ein Gebiet ungeklärt |
| Waffen (66 + 130) und Sammlungen | [waffen/README.md](waffen/README.md) | pass, Varianten mit Auflagen | Kennzahl „nur 10 Varianten auf zwei Seiten“ ist falsch (130); Schreibweisen und vier Erwerbsangaben zu klären |

Maschinenlesbar: `befunde*.json` im jeweiligen Ordner.

## Was „pass“ hier heißt

- Bestanden ist das Gate für den **Kandidatenstatus**: Die Register geben wieder, was mehrere Ratgeberseiten übereinstimmend nennen. Es ist keine Freigabe für einen Import.
- Die Abrufe liefen über einen zusammenfassenden Abrufdienst (kein Rohtext) und lieferten überwiegend gespeicherte Kopien vom 25.–29.12.2026 (bei den Körben drei von sieben Seiten ohne Kopie-Vermerk).
- Die Unabhängigkeit der Seiten voneinander ist nicht belegt. Bei den Karten beschreibt keine gelesene Seite eine eigene Erhebung. Eine Rockstar-Angabe zu diesen Listen wurde nicht gelesen.
- Die Abgleichskripte und Lesebefunde der Prüfer sind Arbeitsmittel und nicht eingecheckt; die Skriptergebnisse sind aus dem Repo allein nicht nachrechenbar.
- Die Berichte beschreiben den Registerstand **vor** der Slug-Vereinheitlichung vom selben Tag. Wo sie `deep-red`, `navy-blue`, `light-blue` oder `bright-orange` nennen, heißt der Slug jetzt `red`, `blue` bzw. `orange` (siehe `../card-register-2026-12-29/README.md`, Punkt 2).

## Review der Berichte

Erster Durchgang: alle drei Berichtszweige „fail“ (Verweise auf nicht eingecheckte Dateien und lokale Pfade, zwei falsche „im Register nicht vermerkt“-Einstufungen bei Right Wing, eine zu weit gehende Abrufaussage, ein Urteilswiderspruch zwischen Bericht und JSON). Nach Korrektur: „pass“. Offene Hinweise ohne Merge-Sperre: gekürzte Adressen in zwei Seitentabellen, ungleich lange Abweichungslisten in Bericht und JSON bei Körben/Stunts, das Feld `live_pages` in `befunde-karten-a.json` (ein Live-Abruf ist nicht belegt, nur kein Kopie-Vermerk).

## Folgearbeiten (Reihenfolge)

1. Empfehlungen der Prüfer in die Register übernehmen (Quellen nachtragen, Einstufungen und Kennzahlen berichtigen) – je Register ein kleiner Zweig. Stand 29.12.2026: Stunts, Waffen und Karten übernommen, Körbe in PR #31.
2. Alt-ID-Zuordnung und Schreibfehler im Bestand als v0.3-Batches (Gate `inventory`).
3. Schreibweisen der Grundwaffen und Farbnamen der Karten im Spielmenü prüfen (`npm run ingame`), erst dann IDs einfrieren.
