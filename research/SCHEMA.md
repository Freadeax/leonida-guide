# Rechercheformat v0.2
JSON-Objekt: batch_id (eindeutig), date (ISO-Datum), sources (Objekt nach Quellen-ID), entries (Objekt nach Nachtragskategorie).
Quellen: name, url (HTTPS), grade (A: Primärbeleg, B: unabhängig bestätigt), accessed (ISO-Datum), evidence (konkreter Nachweis, bei Video Zeitstempel). C/D bleiben außerhalb freigegebener Batches. Bewertung ist redaktionell, nicht automatisch verifiziert.
Einträge: bestehende Feldnamen aus nachtrag.js, en mit denselben Textfeldern, src als Liste der Batch-Quellen-IDs. Keine Koordinaten oder at-Verweise in v0.2. Keine neuen Orte bis zur Prüfung gegen alle Basisdaten. Keine Änderungen vorhandener Einträge in dieser Version.
