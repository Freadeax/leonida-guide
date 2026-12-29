/* Story-Stand aus den Missionshaken ableiten. Reine Funktionen ohne DOM und ohne Speicherzugriff.
   Regel (Philipp, 29.12.2026): Ist in Kapitel N irgendeine Aufgabe erledigt, sind alle
   Hauptaufgaben (nicht optional) der Kapitel davor erledigt. Optionale Aufgaben werden nie
   automatisch abgehakt, weil sie verpasst worden sein können.
   missionen: [{id, kap, opt}] in Spielreihenfolge · done: {"m:<id>": 1} */
(function (root) {
  "use strict";
  const ENDE = 6; /* 6 = Story beendet */
  const key = m => "m:" + m.id;
  const ist = (done, m) => !!done[key(m)];
  const haupt = (missionen, kap) => missionen.filter(m => !m.opt && m.kap === kap);
  const letztesKapitel = missionen => missionen.reduce((a, m) => Math.max(a, m.kap), 0);

  /* Kapitel, in dem der Spielstand laut Haken steht (1 … 6). Der Prolog zählt zu Kapitel 1. */
  function kapitel(missionen, done) {
    const erledigt = missionen.filter(m => ist(done, m));
    if (!erledigt.length) return 1;
    let k = Math.max(1, ...erledigt.map(m => m.kap));
    const pflicht = haupt(missionen, k);
    if (pflicht.length && pflicht.every(m => ist(done, m))) k += 1;
    return Math.min(k, letztesKapitel(missionen) + 1, ENDE);
  }
  /* Offene Hauptaufgaben aller Kapitel vor `kap`. */
  function davor(missionen, done, kap) {
    return missionen.filter(m => !m.opt && m.kap < kap && !ist(done, m)).map(key);
  }
  /* Offene Hauptaufgaben bis einschließlich der Mission `id` (Spielreihenfolge). */
  function bisHier(missionen, done, id) {
    const i = missionen.findIndex(m => m.id === id);
    if (i < 0) return [];
    return missionen.slice(0, i + 1).filter(m => (m.id === id || !m.opt) && !ist(done, m)).map(key);
  }
  /* Schlüssel, die beim Abhaken von `id` zusätzlich gesetzt werden. */
  function nachziehen(missionen, done, id) {
    const m = missionen.find(x => x.id === id);
    return m ? davor(missionen, done, m.kap) : [];
  }
  /* Schlüssel, die ein bestehender Spielstand braucht, damit die Regel gilt. */
  function luecken(missionen, done) {
    const erledigt = missionen.filter(m => ist(done, m));
    return erledigt.length ? davor(missionen, done, Math.max(...erledigt.map(m => m.kap))) : [];
  }
  /* Zahlen je Kapitel für die Anzeige. */
  function bilanz(missionen, done, kap) {
    const ms = missionen.filter(m => m.kap === kap), z = l => l.filter(m => ist(done, m)).length;
    const h = ms.filter(m => !m.opt), o = ms.filter(m => m.opt);
    return { haupt: h.length, hauptDone: z(h), opt: o.length, optDone: z(o), fertig: h.length > 0 && z(h) === h.length };
  }
  root.LeonidaFortschritt = Object.freeze({ ENDE, kapitel, davor, bisHier, nachziehen, luecken, bilanz });
})(typeof window !== "undefined" ? window : globalThis);
