# Ingame-Meldungen

**Stand 29.12.2026: Hier liegt noch keine einzige echte Spielprüfung.**

| Datei | Inhalt |
|---|---|
| `beispiel-bericht.json` | Muster für die Form. `beispiel: true`, eine Zeile mit Status `offen`. Keine Prüfung, kein Beleg. |

Ablauf und Felder: [`docs/INGAME_PROTOKOLL.md`](../../docs/INGAME_PROTOKOLL.md). Schema: [`devkit/ingame-report.schema.json`](../../devkit/ingame-report.schema.json).

Regeln für diesen Ordner:

- Eine Datei je Prüfrunde, Name `JJJJ-MM-TT-kurzname.json`, `beispiel: false`.
- Vor dem Einchecken: `node tools/ingame_report.mjs research/ingame/DATEI.json` muss mit Exit 0 enden (Exit 2 = Widersprüche erst klären oder im PR benennen).
- Nur sachliche Ergebnisse. Keine Namen, Kontonamen, Links, Bilder, Koordinaten. Das Repo ist öffentlich.
- Nichts aus diesem Ordner wird automatisch importiert. Der Bestand in `public/` ändert sich nur über den Wartungskern v0.3.

Vorschlag für die erste Prüfliste: die 20 Einträge mit `q:"u"` aus `research/map-quality-2026-12-29/position-audit.json`.
