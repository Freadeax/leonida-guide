"use strict";
const Reports=(()=>{
  function controls(){
    const T=say;
    const select=(id,label,pairs)=>`<label>${label}<select class="feld" id="report-${id}">${pairs.map(([v,n])=>`<option value="${v}">${n}</option>`).join("")}</select></label>`;
    return `<div class="collection-grid" data-noi18n>
      ${select("kind",T("Meldungen","Reports"),[["",T("Alle Einträge","All entries")],["patch",T("Patchhinweise","Patch notes")],["bug",T("Fehlerberichte","Bug reports")],["critical",T("Kritische Fehler","Critical issues")],["glitch","Glitches"],["behoben",T("Behobene Glitches","Fixed glitches")],["unklar",T("Glitches mit unklarem Status","Unconfirmed glitches")]])}
      ${select("platform",T("Plattform laut Eintrag","Platform listed"),[["",T("Alle Plattformen","All platforms")],["ps5","PS5 / PS5 Pro"],["xbox","Xbox"],["unknown",T("Ohne Angabe","Unspecified")]])}
      ${select("build",T("Versionsbezug","Version evidence"),[["",T("Alle Stände","All versions")],["rs","930.087.001 · 08.12."],["dated",T("Datierter Bericht ohne Build","Dated report without build")],["unknown",T("Version offen","Unknown build")]])}
      ${select("source",T("Einzelbelege","Sources per entry"),[["",T("Alle Quellenlagen","Any source count")],["one",T("Ein Beleg","One source")],["many",T("Mehrere Belege","Several sources")],["none",T("Ohne Einzelbeleg","No individual source")]])}
      </div><button class="btn klein" id="report-reset">${T("Filter löschen","Reset filters")}</button>`;
  }
  function mount(el){
    const build=$("#report-build"),search=$("#tip-filter"),kind=$("#report-kind"),platform=$("#report-platform"),source=$("#report-source");
    const rows=$$("[data-report]",el).map((row,i)=>{
      const g=LH.GLITCHES[i],b=LH.BUGS[i-LH.GLITCHES.length],entry=g||b;
      const patch=b&&/patch/i.test(b[1]);
      const types=g?["glitch",g.status||"unklar"]:patch?["patch"]:["bug",/^(critical|kritisch)$/i.test(b[1])?"critical":""];
      const version=entry.src?.includes("rs930")?"rs":entry.neu?"dated":"unknown";
      const device=b?.[2]||(g?.src?.includes("pass9")?"Xbox Series S":"");
      const all=/^(alle|all)$/i.test(device);
      const devices=[];
      if(all||/ps5/i.test(device))devices.push("ps5");
      if(all||/xbox/i.test(device))devices.push("xbox");
      if(!devices.length)devices.push("unknown");
      const n=new Set(entry.src||[]).size;
      const note=document.createElement("small");
      note.className="hilfe report-meta";
      note.textContent=[version==="rs"?"930.087.001 · 08.12.2026":say("Build offen","Unknown build"),entry.neu?say("Eintrag vom ","Entry dated ")+entry.neu:"",n?say("Belege","Sources")+" · "+n:say("Ohne Einzelbeleg","No individual source"),g?device||say("Plattform offen","Platform unspecified"):""].filter(Boolean).join(" · ");
      (g?row:row.cells[0]).appendChild(note);
      return {row,version,types,devices,evidence:n>1?"many":n?"one":"none",g};
    });
    function update(){
      let bugs=0,glitches=0;
      const q=search.value.trim().toLowerCase();
      for(const {row,version,types,devices,evidence,g} of rows){
        row.hidden=!!((build.value&&build.value!==version)||(kind.value&&!types.includes(kind.value))||(platform.value&&!devices.includes(platform.value))||(source.value&&source.value!==evidence)||!row.textContent.toLowerCase().includes(q));
        if(!row.hidden){if(g)glitches++;else bugs++;}
      }
      $("#tip-count").textContent=bugs+glitches?say("Glitches · ","Glitches · ")+glitches+say("   |   Bugs und Patches · ","   |   Bugs and patches · ")+bugs:say("Keine Treffer. Filter lockern.","No results. Try fewer filters.");
      $("#tip-bugs").nextElementSibling.nextElementSibling.hidden=!bugs;
      $("#tip-bugs").nextElementSibling.hidden=!bugs;
      $("#tip-bugs").hidden=!bugs;
    }
    search.oninput=update;
    for(const input of [kind,source,platform,build])input.onchange=update;
    $("#report-reset").onclick=()=>{build.value=kind.value=source.value=platform.value=search.value="";update();};
    update();
  }
  return {mount,controls};
})();
