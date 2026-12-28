# Reproduzierbare QA / release environment

## Normaler Ablauf / standard setup

Node >=22, Python 3, Git, npm. `npm ci` installiert die festgelegte Playwright-Version ausschließlich als Dev-Dependency. Danach `npx playwright install --with-deps chromium webkit` (in eigener Umgebung mit Berechtigung zur Installation der Systempakete). `npm run preflight` startet beide Engines tatsächlich und meldet Version/Fehler. Bei Bedarf kann `CHROMIUM_PATH` auf ein **tatsächlich startbares** Chromium zeigen. Nie eine Engine durch die andere ersetzen, TLS-Prüfung abschalten oder einen fehlgeschlagenen Test als bestanden dokumentieren.

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm run preflight
npm run test:unit
npm run check
npm run check:webkit
```

Preflight is a diagnostic only; the two full browser checks are mandatory. The same lockfile works for normal local setups. `node_modules/` and `dist/` must not be committed.

## Recovery 28.12.2026 – eingeschränkte Linux-Umgebung

- Git: `SSL certificate problem: self-signed certificate in certificate chain`. Die vorhandene, von der Umgebung bereitgestellte und von curl verwendete CA-Kette war vertrauenswürdig; Git mit `git -c http.sslCAInfo=<bereitgestellte CA-Bundle-Datei> clone ...` starten und die Einstellung nur lokal im Checkout setzen. SHA mit GitHub-Connector vergleichen. `sslVerify=false` ist keine Lösung. Bei Node-Downloads ggf. `NODE_EXTRA_CA_CERTS` auf dasselbe bereitgestellte Bundle setzen. Keine Zugangsdaten abfragen oder speichern.
- Playwright 1.62.1 WebKit-Download: primärer CDN-Endpunkt lieferte HTTP 403; Playwright selbst konnte den offiziellen Alternativ-Endpunkt benutzen. WebKit 26.5 war heruntergeladen, aber Systemabhängigkeiten fehlten. Auf Debian 13 wurden `libgtk-4-1`, `libgtk-4-common`, `libgraphene-1.0-0`, `libcairo-script-interpreter2` und `liblzo2-2` über apt mit signierten Debian-Repository-Metadaten geladen, in ein temporäres privates Verzeichnis entpackt und bei der Testausführung `LD_LIBRARY_PATH=<Verzeichnis>/usr/lib/x86_64-linux-gnu` und `XDG_DATA_DIRS=<Verzeichnis>/usr/share:/usr/local/share:/usr/share` gesetzt. Kein Systempaket global verändert. Auf anderen Distributionen die offiziellen jeweiligen Abhängigkeiten verwenden.
- Chromium-Download ebenfalls HTTP 403; `/usr/bin/chromium` war ein unbrauchbarer Wrapper. Als Ausweichlösung wurde `@sparticuz/chromium@158.0.1` in einem temporären Verzeichnis aus der npm-Registry installiert und der tatsächlich startbare Chromium 158.0.8127.0 per `CHROMIUM_PATH` verwendet. Nur für diese Testumgebung, keine Laufzeitdependency.
- Beide Browser im Preflight gestartet. Browserprüfung auf PC/iPad/iPhone jeweils DE/EN mit 19 Ansichten, Offline und Accessibility in beiden Engines am ursprünglichen PR-Head `1bba77e` bestanden (0 Fehler / 0 Warnungen). Änderungen danach erneut testen.

## Deploy / release guard

Nur aktueller sauberer `origin/main` ist zulässig; `publish.mjs` prüft den Remote-Stand vor und nach den Tests und lehnt einen geänderten `gh-pages`-Head ab. Keine Ausnahme für einen Entwicklungsbranch. Fehlender Zugriff auf `gh-pages` ist ein Fehler, kein Beweis, dass der Branch neu angelegt werden muss. Unit, WebKit und Chromium müssen jeweils erfolgreich beendet werden. Git-Push ist ein Fast-forward. Mit dem GitHub-Connector nur aus überprüftem aktuellem main dieselbe exakt gebaute Dateimenge (+ `.nojekyll`) veröffentlichen, wenn der Git-Push nicht autorisiert ist; anschließend Live-Smoketest und Build-ID vergleichen. Der Connector ist kein Ersatz für die Prüfungen.
