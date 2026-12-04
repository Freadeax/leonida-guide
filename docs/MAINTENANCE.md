# Wartung ohne Claude

GitHub main ist verbindlich. Recherche zuerst in research/ dokumentieren, Quellen und Spielversion prüfen, DE/EN verfassen. Keine fremden Kartendatenbanken kopieren. Keine erfundenen Pins. Kartenkacheln niemals ändern. Generierte Dateien nur über geprüfte Generatoren ändern.

Erste lesende Inventur: python tools/inventory.py --site public

Vor Merge: npm run check (0 Fehler, 0 Warnungen), Chromium-Pflichtprüfung. Vor Veröffentlichung aktuellen main prüfen und npm run publish nutzen. Kein Force-Push, keine GitHub Actions, kein Cloudflare. Bei fehlenden Prüfungen Draft-PR behalten. Der Wartungskern v0.2 ist noch nicht vollständig in diesem Branch integriert.
