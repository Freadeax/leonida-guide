// Redaktionelle Ergänzungen nach dem generierten Nachtrag und der Sprachwahl.
((L, en) => {
  const t = (de, english) => en ? english : de;
  const neu = "2026-12-20";
  // Eigene deutsche Zusätze in Quellennamen; erst hier, weil nachtrag.js nach der Sprachwahl Quellen ergänzt.
  if (en) Object.entries(window.I18N_QUELLEN || {}).forEach(([k, name]) => { if (L.QUELLEN[k]) L.QUELLEN[k].name = name; });
  Object.assign(L.QUELLEN, {
    vice8: {name: "VICE · 08.12.", url: "https://www.vice.com/en/article/gta-6-update-1-003-001-money-glitch/"},
    gr30: {name: "GamesRadar+ · 30.11.", url: "https://www.gamesradar.com/games/grand-theft-auto/gta-6s-latest-money-making-scheme-survived-the-patch-and-im-usd1-million-richer-as-a-result/"},
    pass9: {name: "r/gtaglitches · 09.12.", url: "https://www.reddit.com/r/gtaglitches/comments/1ygx9yy/new_gta_6_stash_bag_money_glitch_gta_6_works/"},
    lake15: {name: "r/gtainfo · 15.12.", url: "https://www.reddit.com/r/gtainfo/comments/1ylfkp5/gta_6_money_glitch_after_patch_repeatable_stash/"},
    port17: {name: "r/GTA6_playbook · 17.12.", url: "https://www.reddit.com/r/GTA6_playbook/comments/1ymua7g/gta_6_money_glitch_after_patch_repeatable_stash/"},
    profilePP: {name: "PowerPyx · Criminal Profile", url: "https://www.powerpyx.com/gta-6-criminal-profile-explained/"},
    profileDE: {name: "GIGA · 18.12.", url: "https://www.giga.de/games/gta-6-alle-verbrecherprofile-erklaert-wie-ihr-es-verbessert--01M7WB5VE7E0SREHFJ4338F1PT"},
    thrax16: {name: "GameStar · 16.12.", url: "https://www.gamestar.de/artikel/schnellstes-auto-thrax-finden-geheime-quest-glitch%2C3463839.html"}
  });
  L.STAND = t("20.12.2026", neu);
  L.NEU_LOG.unshift({datum: neu, version: "9.14", punkte: [
    t("Missionsfehler und Speicherprobleme abgeglichen", "Reviewed mission and save issues"),
    t("Neue Spielerberichte und Verbrecherprofil", "New player reports and criminal profiles")
  ]});
  const plattform = "PS5, Xbox Series X|S";
  const fixes = [
    ["Fully Catered", "Doppelter Eintrag und Absturz beim Abschluss behoben. Bei einem alten doppelten Eintrag das Spiel nach dem Update komplett neu starten.", "Duplicate listing and crash on completion fixed. Fully restart the updated game if a duplicate remains."],
    ["Power Play", "Zielfotos und das Umdrehen des Whiteboards waren blockiert. Beide Aktionen wurden korrigiert.", "Taking objective photos and flipping the whiteboard could fail. Both actions were fixed."],
    ["The Cartel Heist", "Nach dem Tod fehlten die Sprengstofftaschen im Van. Dieser Fehler wurde behoben.", "Explosive bags could disappear from the van after death. This was fixed."],
    ["Joey’s Mod Shop", "Rockstar hat ein Feststecken in der Werkstatt behoben. Eine fehlende Menüoption ist ein anderer Fehler.", "Getting stuck in the shop was fixed. A missing menu option is a separate issue."],
    [t("Fahndung", "Wanted level"), "Fehler bei der Vergabe von Fahndungsstufen behoben.", "Incorrect application of wanted levels was fixed."],
    [t("Grafik und Figuren", "Graphics and characters"), "Korrekturen bei Hitzeflimmern, Detailwechseln sowie unsichtbaren oder verschmolzenen Figuren.", "Fixes for heat haze, abrupt detail changes and invisible or merged character models."]
  ];
  L.PATCHES.unshift({version:"930.087.001", datum:"2026-12-08", plattform, neu, src:["rs930"],
    inhalt: fixes.map(([n,d,e]) => n + " – " + t(d,e)).join(" ") + t(" Außerdem hat Rockstar Autosaves verbessert und Fehler beim Handyziehen, bei Shop-Links und Übersetzungen korrigiert.", " Rockstar also improved autosaves and fixed phone clipping, store links and text issues.")});
  const auto = L.BUGS.find(b => /auto.?save/i.test(b[0]));
  if (auto) {
    auto[3] = t("Am 8.12. verbessert. Vor längeren Missionen zusätzlich manuell speichern und den Zeitstempel im Lademenü prüfen.", "Improved on Dec 8. Save manually before long missions and check the timestamp in the load menu.");
    auto.src = ["rs930"];
  }
  L.BUGS.unshift(...fixes.map(([name,d,e]) => Object.assign([name, t("Patch 08.12.", "Dec 8 patch"), plattform, t(d,e)], {src:["rs930"], neu})));

  // Die drei älteren Tipps beschreiben denselben inzwischen überholten Trick.
  L.TIPPS = L.TIPPS.filter(a => !a.src?.some(k => ["n0c8beb","n92f6a4","nb43c1c"].includes(k)));
  L.TIPPS.unshift(Object.assign([t("Verbrecherprofil", "Criminal profile"),
    t("Von Gewalttätig Richtung Professionell – Karte öffnen, mit L1/LB zu Jason & Lucia wechseln und die gewünschte Figur prüfen. Beide zählen getrennt. Bei Überfällen niemanden verletzen, Alarm ausschalten, Aufnahmen löschen und unentdeckt entkommen. Danach dieselbe Figur prüfen. Eine feste Anzahl an Überfällen ist nicht belegt.",
      "From Violent toward Professional – open the map, use L1/LB to reach Jason & Lucia and check the character you want to improve. Each has a separate rating. Avoid injuries, disable alarms, erase footage and escape unseen. Check the same character afterwards. No fixed robbery count is verified.")], {src:["profilePP","profileDE"], neu}));
  L.GLITCH_WARNUNG = t("Vor dem Ausprobieren separat speichern. Spielerberichte sind keine Funktionsgarantie. Ältere Hinweise gelten nur für den damaligen Stand.", "Use a separate save first. Player reports are unverified. Older notes describe earlier builds only.");
  for (const g of L.GLITCHES) {
    if (g.localizedName) { g.n = g.localizedName; delete g.localizedName; }
    if (g.status === "aktiv" || !g.status) g.status = "unklar";
    if (g.src.includes("kfp")) {
      g.status = "behoben"; g.src.push("gr30");
      g.t = t("Die Handy-Kamera-Methode im Auto funktioniert laut GamesRadar+ seit dem 30.11. nicht mehr.", "GamesRadar+ reports the in-car phone camera method stopped working on Nov 30.");
      delete g.hinweis;
    }
    if (/Quick Resume/i.test(g.n)) {
      g.status = "behoben"; g.src.push("rs930");
      g.t = t("Rockstar hat die falsche Bildrate auf Xbox Series X|S nach dem Fortsetzen am 30.11. korrigiert. Ein offizieller 60-fps-Modus ist das nicht.", "Rockstar fixed the wrong frame rate on Xbox Series X|S after resuming on Nov 30. This is not an official 60 fps mode.");
    }
    if (g.src.includes("r944f977") && /Handy|phone/i.test(g.n)) {
      g.status = "behoben"; g.src.push("rs930");
      g.t = t("Rockstar hat das Durchfallen beim Öffnen des Handys am 8.12. korrigiert.", "Rockstar fixed clipping through the map while using the phone on Dec 8.");
    }
  }
  const report = (src,n,description,status="unklar") => ({src,n,t:description,status,q:"e",neu});
  L.GLITCHES.unshift(
    report(["vice8"], t("Beutetasche · alte Methode", "Stash bag · old method"),
      t("Seit dem 8.12. erhöht Ablegen und Aufheben im Ducken laut VICE den Wert nicht mehr. Die Übergabe an den Partner ist ein anderer Trick.", "According to VICE, crouching, dropping and picking up the bag no longer increases its value as of Dec 8. The partner method is different."), "behoben"),
    report(["pass9"], t("Beutetasche · Übergabe und Deckung", "Stash bag · handoff and cover"),
      t("9.12. · Xbox Series S, Spielerbericht. Mit beiden Figuren neben einer Deckung den Wert merken. Tasche übergeben (B), sofort vorwärts in Deckung gehen (RB), erneut übergeben und zur anderen Figur wechseln. Wert vergleichen. Das Timing kann scheitern.", "Dec 9 · Xbox Series S player report. Bring both characters near cover and note the value. Hand over the bag (B), immediately move forward into cover (RB), hand it over again and switch characters. Compare values. Timing may fail.")),
    report(["lake15"], "Cottonmouth Lake",
      t("15.12. · Beim verlassenen Auto sollen die drei Pakete im Kofferraum nach etwa 34 m Entfernung wieder erscheinen. Vor dem Verlassen des Gebiets prüfen. Manche Spieler konnten den Kofferraum später nicht mehr öffnen.", "Dec 15 · Three packs in an abandoned car reportedly respawn after moving about 34 m away and returning. Check before leaving the area. Some players could not reopen the trunk later.")),
    report(["port17"], "Port Gellhorn",
      t("17.12. · Paket von der Ladefläche des Pick-ups nehmen, etwa 34 m weggehen und zurückkehren. Laut Bericht erscheint die Beute erneut. Der Wagen steht nicht bei jedem Versuch dort.", "Dec 17 · Take the pack from the pickup bed, move about 34 m away and return. Loot reportedly respawns. The vehicle may be absent.")),
    report(["vice8","thrax16"], "Andrew Node · Truffade Thrax",
      t("Der frühe Zugriff per Handy wurde laut VICE am 8.12. behoben. GameStar beschreibt am 16.12. eine Quest und einen Trick. Das bestätigt keine Rückkehr der alten Handy-Methode.", "VICE reports the early phone exploit was patched on Dec 8. GameStar describes a quest and a trick on Dec 16. That does not confirm the original phone method works again."), "behoben")
  );
})(window.LH, window.LANG === "en");
