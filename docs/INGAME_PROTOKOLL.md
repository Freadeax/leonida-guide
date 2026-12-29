# Ingame-Protokoll: eigene Spielprüfung melden

Stand 29.12.2026 · Entwurf zur Roadmap-Aufgabe `ingame-verification` (P3). Noch nicht in die App eingebaut.

## Wozu

Die Karte beruht auf Guides und Karten anderer. Ob ein Fund im Spiel wirklich dort liegt, weiß nur, wer hingegangen ist. Dieses Protokoll hält genau das fest: **Ich war da, und so war es.**

Grundsatz: Unbestätigt bleibt unbestätigt. Eine Meldung ändert nichts automatisch. Sie ist ein Hinweis für die nächste redaktionelle Durchsicht.

## So meldest du eine Prüfung (am iPad)

1. **Fund in der App öffnen** und „Ortslink kopieren“ antippen. Im Link steht hinter `?place=` die Fund-ID, zum Beispiel `…/?place=jason-haus#fundorte` → Fund-ID `jason-haus`.
2. **Im Spiel nachsehen.** Notiere dabei:
   - Datum der Prüfung
   - Plattform (PS5, PS5 Pro, Xbox Series X, Xbox Series S)
   - Spielversion, wie sie im Spielmenü steht – wenn du sie nicht findest, bleibt das Feld leer
   - Figur (Jason, Lucia oder beide)
   - Kapitel bzw. Spielfortschritt
3. **Ergebnis wählen:**

   | Status | Bedeutung |
   |---|---|
   | `bestaetigt` | Der Fund liegt dort, wo die App ihn zeigt und beschreibt. |
   | `abweichend` | Der Fund ist da, aber Ort oder Beschreibung stimmen nicht. Dann kurz und sachlich schreiben, was anders ist. |
   | `nicht-gefunden` | Du warst an der Stelle und hast nichts gefunden. |
   | `offen` | Noch nicht geprüft oder Prüfung abgebrochen. |

4. **Optional: die Stelle in Worten beschreiben** – Rasterfeld aus der App (z. B. `J18`), Gebäude, Stockwerk, Straßenseite. Keine Zahlen-Koordinaten und keine Links.
5. **An Claude schicken.** Es reicht ein Satz im Chat, etwa:
   „Prüfung: `c-foiled`, heute, PS5, Version unbekannt, Jason, Kapitel 3, abweichend: liegt auf dem Tisch, nicht im Regal.“
   Claude trägt das in eine Berichtsdatei ein und lässt das Prüfwerkzeug laufen.

## Was nicht hineingehört

- Kein Name, kein Konto- oder PSN-/Gamertag, keine E-Mail, keine Fotos oder Videos von dir. Das Repo ist öffentlich.
- Keine persönlichen Notizen („hat mich genervt“). Die bleiben lokal in der App (Ortsnotiz).
- Nichts aus GTA Online. Nur der Story-Modus.
- Keine Vermutungen. Wenn du nicht sicher bist: `offen`.

## Für die Pflege (Format und Werkzeug)

Berichtsdatei: JSON nach [`devkit/ingame-report.schema.json`](../devkit/ingame-report.schema.json). Muster: [`research/ingame/beispiel-bericht.json`](../research/ingame/beispiel-bericht.json) (ausdrücklich keine echte Prüfung).

```json
{
 "schema": "leonida.ingame-report/v1",
 "mode": "story",
 "beispiel": false,
 "meldungen": [
  {"fund_id": "…", "datum": "JJJJ-MM-TT", "plattform": "PS5", "spielversion": null, "figur": "Jason",
   "kapitel": null, "status": "offen", "abweichung": null, "positionsbeleg": null}
 ]
}
```

Alle neun Felder je Meldung sind Pflicht; unbekannt ist `null` (bei Plattform und Figur `"unbekannt"`). Zusatzfelder werden abgelehnt.

```sh
node tools/ingame_report.mjs research/ingame/DATEI.json     # prüft und fasst zusammen
node --test tests/ingame_report.test.mjs
```

| Exit | Bedeutung |
|---:|---|
| 0 | Format gültig, alle Fund-IDs im Bestand vorhanden |
| 1 | Formatfehler, unbekannte Fund-ID, Koordinaten/Link/@ im Text, Datum in der Zukunft |
| 2 | gültig, aber zum selben Fund liegen widersprüchliche Ergebnisse vor |

Das Werkzeug liest nur. Es importiert nichts, ändert keinen Status und schreibt keine Datei. Die Zeile `im_bestand_geaendert: 0` in der Ausgabe ist Absicht.

### Wie aus einer Meldung eine Änderung wird (nicht automatisch)

1. Meldung liegt geprüft unter `research/ingame/`.
2. Redaktionelle Durchsicht: Passt die Meldung zu Version und Plattform der Quelle? Gibt es Widersprüche?
3. Nur dann ein Kandidat im Wartungskern v0.3 (plan/stage außerhalb des Repos) mit der Meldung als eigener Evidenzart „Ingame-Ergebnis“ – getrennt von gelesenen Artikeln und Videos.
4. Übliche Gates (`unit`, `inventory`, Browserabnahme) vor jeder Veröffentlichung.

Eine einzelne Meldung `bestaetigt` macht aus `q:"e"` kein `q:"m"`. Sie ist ein eigener Beleg neben der Quellenlage, kein Ersatz dafür.

## Grenzen dieses Entwurfs

- Kein Eingabeformular in der App. Die Meldung läuft über den Chat oder eine von Hand geschriebene Datei.
- Die Plattformliste nennt die Geräte, die im Guide bisher vorkommen; alles andere ist `sonstige`.
- Das Werkzeug erkennt Koordinaten, Links und `@` nur an einfachen Mustern. Es ersetzt nicht das Durchlesen vor dem Einchecken.
- Welche Version „aktuell“ ist, prüft das Werkzeug nicht. Eine Meldung ohne Version gilt bei einem späteren Patch als schwächer.
