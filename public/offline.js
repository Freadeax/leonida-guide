/* Leonida – Start ohne Netz: meldet sw.js an und zeigt unter „Spielstand" den Speicherstand.
   Die ganze Karte (alle Kartenpakete) wird nur auf Wunsch gespeichert, weil sie groß ist. */
(() => {
  const KARTE = "leonida-tiles-v1";
  const t = (de, en) => (typeof LANG !== "undefined" && LANG === "en" ? en : de);
  const mb = (b) => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace(".", t(",", ".")) + " GB"
    : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", t(",", ".")) + " MB";
  const kann = "serviceWorker" in navigator && "caches" in window && /^https?:$/.test(location.protocol);
  const Z = { laeuft: false, stopp: false, fertig: 0, text: "" };
  let anmeldung = null;

  if (kann) {
    anmeldung = navigator.serviceWorker.register("sw.js").catch(() => null);
    navigator.serviceWorker.addEventListener("controllerchange", zeichne);
  }

  const paketUrl = (name) => new URL(`tiles/${name}.json`, document.baseURI).href;
  async function pakete() {
    const r = await fetch("tiles/index.json");
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).packs;
  }
  async function stand() {
    const s = { programm: false, da: 0, alle: 0, bytes: 0, belegt: null, frei: null };
    if (!kann) return s;
    s.programm = (await caches.keys()).some((k) => k.startsWith("leonida-shell-")) && !!(await navigator.serviceWorker.getRegistration())?.active;
    try {
      const liste = await pakete(); s.alle = liste.length;
      const c = await caches.open(KARTE), drin = new Set((await c.keys()).map((r) => r.url));
      s.da = liste.filter((n) => drin.has(paketUrl(n))).length;
    } catch {}
    try { const b = await (await fetch("build.json")).json(); s.bytes = b.karte?.bytes || 0; } catch {}
    try { const e = await navigator.storage.estimate(); s.belegt = e.usage; s.frei = e.quota - e.usage; } catch {}
    return s;
  }

  async function allesSpeichern() {
    if (Z.laeuft) return;
    Z.laeuft = true; Z.stopp = false; Z.text = ""; zeichne();
    try {
      try { await navigator.storage.persist?.(); } catch {}
      const liste = await pakete(), c = await caches.open(KARTE), soll = new Set(liste.map(paketUrl));
      for (const r of await c.keys()) if (!soll.has(r.url)) await c.delete(r); // Pakete früherer Kartenstände
      const offen = [];
      for (const n of liste) if (!(await c.match(paketUrl(n)))) offen.push(n);
      Z.fertig = liste.length - offen.length;
      const einer = async () => {
        for (let n; !Z.stopp && (n = offen.shift());) {
          const url = paketUrl(n), r = await fetch(url);
          if (!r.ok) throw new Error("HTTP " + r.status);
          const kopie = r.clone(); await r.arrayBuffer();
          if (!(await c.match(url))) await c.put(url, kopie);
          Z.fertig++; fortschritt(liste.length);
        }
      };
      await Promise.all([einer(), einer(), einer()]);
      Z.text = Z.stopp ? t("Angehalten. Bereits gespeicherte Teile bleiben erhalten.", "Paused. Parts already saved are kept.")
        : t("Die ganze Karte ist gespeichert.", "The whole map is saved.");
    } catch (e) {
      Z.stopp = true;
      Z.text = e && e.name === "QuotaExceededError"
        ? t("Der Speicher des Geräts reicht nicht für die ganze Karte. Bereits gespeicherte Teile bleiben erhalten.", "This device does not have enough storage for the whole map. Parts already saved are kept.")
        : t("Speichern unterbrochen (kein Netz?). Später fortsetzen; bereits gespeicherte Teile bleiben erhalten.", "Saving was interrupted (no connection?). Continue later; parts already saved are kept.");
    }
    Z.laeuft = false; zeichne();
  }
  async function karteLoeschen() {
    Z.stopp = true; await caches.delete(KARTE);
    Z.text = t("Gespeicherte Karte gelöscht. Spielstände sind nicht betroffen.", "Saved map deleted. Your saves are not affected.");
    zeichne();
  }
  function fortschritt(alle) {
    const el = document.getElementById("off-lauf");
    if (el) el.textContent = t(`Speichere Karte: ${Z.fertig} von ${alle} Paketen`, `Saving map: ${Z.fertig} of ${alle} packs`);
  }

  async function zeichne() {
    const el = document.getElementById("off-box");
    if (!el) return;
    if (!kann) {
      el.innerHTML = `<p class="hilfe" style="margin:0">${t("Dieser Browser kann die App nicht für den Start ohne Netz speichern (zum Beispiel im privaten Modus).", "This browser cannot save the app for starting without a connection (for example in private mode).")}</p>`;
      return;
    }
    const s = await stand();
    if (!document.getElementById("off-box")) return;
    const teil = s.alle && s.da >= s.alle ? t("Ganze Karte gespeichert", "Whole map saved")
      : t(`${s.da} von ${s.alle} Kartenpaketen gespeichert`, `${s.da} of ${s.alle} map packs saved`);
    const gross = s.bytes ? t(` (ca. ${mb(s.bytes)})`, ` (about ${mb(s.bytes)})`) : "";
    el.innerHTML = `
      <div class="eintrag"><div class="txt"><div class="titel">${t("App und Routenplaner", "App and route planner")}</div>
        <div class="ort">${s.programm ? t("Startet auch ohne Netz. Neue Fassungen kommen von selbst, sobald wieder Netz da ist.", "Starts without a connection. New versions arrive automatically once you are back online.")
          : t("Wird gerade gespeichert. Danach startet die App auch ohne Netz.", "Being saved now. After that the app starts without a connection.")}</div></div>
        <span class="badge" id="off-programm" data-bereit="${s.programm}">${s.programm ? t("Bereit", "Ready") : t("Läuft", "In progress")}</span></div>
      <div class="eintrag"><div class="txt"><div class="titel">${t("Karte", "Map")}</div>
        <div class="ort" id="off-karte" data-da="${s.da}" data-alle="${s.alle}">${teil}. ${t("Angesehene Kartenteile merkt sich die App von selbst.", "The app keeps map areas you have viewed.")}</div></div></div>
      <p class="hilfe" role="status" id="off-lauf">${Z.laeuft ? "" : Z.text}</p>
      <div class="aktionen">
        ${Z.laeuft ? `<button class="btn" data-off="stopp">${t("Anhalten", "Pause")}</button>`
          : s.da < s.alle ? `<button class="btn primaer" data-off="alles">${t("Ganze Karte speichern", "Save whole map")}${gross}</button>` : ""}
        ${s.da && !Z.laeuft ? `<button class="btn" data-off="weg">${t("Gespeicherte Karte löschen", "Delete saved map")}</button>` : ""}
      </div>
      <p class="hilfe" style="margin-bottom:0">${s.belegt != null ? t(`Diese Seite belegt ${mb(s.belegt)}, frei sind laut Browser noch ${mb(s.frei)}. `, `This site uses ${mb(s.belegt)}; the browser reports ${mb(s.frei)} free. `) : ""}${t("iPhone und iPad: Die Seite über „Teilen“ zum Home-Bildschirm hinzufügen. Sonst kann Safari den Speicher nach etwa einer Woche ohne Besuch leeren. Spielstände vorher exportieren.", "iPhone and iPad: add the site to the Home Screen via Share. Otherwise Safari may clear the storage after about a week without a visit. Export your saves first.")}</p>`;
    if (Z.laeuft) fortschritt(s.alle);
    el.querySelectorAll("[data-off]").forEach((b) => { b.onclick = () => {
      if (b.dataset.off === "alles") allesSpeichern();
      else if (b.dataset.off === "stopp") { Z.stopp = true; b.disabled = true; }
      else karteLoeschen();
    }; });
  }

  if (typeof RENDER !== "undefined" && RENDER.optionen) {
    const vorher = RENDER.optionen;
    RENDER.optionen = () => {
      vorher();
      const ziel = document.getElementById("s-optionen");
      if (!ziel) return;
      ziel.insertAdjacentHTML("beforeend", `<h2 data-noi18n>${t("Ohne Netz nutzen", "Use without a connection")}</h2><div class="karte-box" data-noi18n id="off-box"></div>`);
      zeichne();
    };
  }
  window.LeonidaOffline = { kann, stand, allesSpeichern, karteLoeschen, bereit: async () => { await anmeldung; await navigator.serviceWorker.ready; return true; } };
})();
