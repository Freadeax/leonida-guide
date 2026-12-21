"use strict";
const Collections=(()=>{
  const T=say;
  const key=nr=>LH.FLAMINGO_ROUTE[nr-1][1]?"o:"+LH.FLAMINGO_ROUTE[nr-1][1]:"flamingo:"+nr;
  const groups={
    h15:Object.values(LH.SCAN_GRUPPEN).flat(),
    h14:LH.FLAMINGO_ROUTE.map(x=>x[1]),
    ...LH.SAMMELZIELE
  };
  const goals=Object.keys(groups).map(id=>LH.HUNDERT.find(r=>r[0]===id));
  const count=id=>groups[id].filter((v,i)=>istDone(id==="h14"?key(i+1):"o:"+v)).length;
  function html(){
    const last=tourIds().map(ortById).filter(o=>o.p).at(-1);
    const origins=[...new Set([last?.id,"jason-haus",...P().eigen.map(o=>o.id),...P().bookmarks||[],...tourIds()].filter(id=>id&&ortById(id)?.p&&Atlas.canSee(ortById(id))))];
    return `<section class="road-card" id="collections" data-noi18n>
      <div class="road-head"><b>${T("Sammeltour planen","Plan a collection run")}</b><a href="#tour">${T("Meine Tour","My tour")} ↗</a></div>
      <div class="collection-grid">
      <label>${T("Sammelziel","Collection")}<select class="feld" id="collection-goal">${goals.map(([id,n])=>`<option value="${id}" ${UI.collectGoal===id?"selected":""}>${esc(n)}</option>`).join("")}</select></label>
      <label>${T("Startpunkt","Starting point")}<select class="feld" id="collection-start">${origins.map(id=>`<option value="${esc(id)}" ${UI.collectOrigin===id?"selected":""}>${esc(ortById(id).n)}</option>`).join("")}</select></label>
      <label>${T("Max. Funde","Max. finds")}<select class="feld" id="collection-size">${[3,5,10,15,24].map(n=>`<option ${n===(UI.collectSize||5)?"selected":""}>${n}</option>`).join("")}</select></label></div>
      <label>${T("Zeitbudget","Time budget")}<select class="feld" id="trip-minutes">${[0,15,30,45,60,90,120].map(v=>`<option value="${v}" ${UI.tripMinutes===v?"selected":""}>${v?v+" min":T("Unbegrenzt","Unlimited")}</option>`).join("")}</select></label>
      <label>${T("Minuten je Fund","Minutes per stop")}<select class="feld" id="trip-dwell">${[1,3,5,10,15].map(v=>`<option ${v===(UI.tripDwell||3)?"selected":""}>${v}</option>`).join("")}</select></label>
      <label><input id="trip-return" type="checkbox" ${UI.tripReturn?"checked":""}> ${T("Rückfahrt einplanen","Include return drive")}</label>
      <div id="collection-progress"></div>
      <small>${T("Weitere Startpunkte über die Merkliste oder eigene Kartenpunkte hinzufügen. Die Reihenfolge folgt jeweils dem nächsten erreichbaren Fund. Abweichungen und erfolglose Suchen werden übersprungen. Fußwege als Luftlinie mit 1,4 m/s hin und zurück. Tauchzeit selbst einplanen.","Add start points via bookmarks or custom pins. Each step picks the next reachable find. Mismatches and unsuccessful checks excluded. Round-trip walks estimated at 1.4 m/s in a straight line. Allow for diving.")}</small>
      <button class="primary" id="collection-run">${T("Offene Funde planen","Plan remaining finds")}</button>
      <div id="collection-result" aria-live="polite"></div></section>`;
  }
  function mount(){
    const el=$("#collections"),run=$("#collection-run"),result=$("#collection-result");
    let version=0;
    function update(){
      version++;
      const id=UI.collectGoal=$("#collection-goal").value;
      UI.collectOrigin=$("#collection-start").value;
      UI.tripMinutes=+$("#trip-minutes").value;
      UI.tripDwell=+$("#trip-dwell").value;
      UI.tripReturn=$("#trip-return").checked;
      UI.collectSize=+$("#collection-size").value;
      const ids=groups[id],done=count(id),manual=+P().zahlen[id]||0;
      const target=goals.find(r=>r[0]===id)[3];
      const available=ids.filter(i=>i&&ORT[i]?.p&&Atlas.canSee(ORT[i])&&!istDone("o:"+i)&&Compass.usable(i)).length;
      $("#collection-progress").innerHTML=`<strong>${done} / ${ids.length} ${T("abgehakt","checked")}</strong> · ${available} ${T("offen mit Position","open with coordinates")}
        <div class="fort"><i style="width:${100*done/ids.length}%"></i></div>
        <small>${T("Checkliste","Checklist")} · ${manual} / ${target} · ${T("Manuelle Zähler verraten nicht, welche Orte bereits besucht wurden.","Manual totals do not identify individual finds.")}</small>
        ${done>manual?`<button id="collection-sync" class="btn klein">${T("Zähler auf","Raise counter to")} ${done} ${T("anheben","")}</button>`:""}`;
      const sync=$("#collection-sync");
      if(sync)sync.onclick=()=>{
        P().zahlen[id]=done;
        if(!speichern()){P().zahlen[id]=manual;return;}
        RENDER.hundert();
      };
      run.disabled=!available;
      result.textContent="";
    }
    for(const select of $$("select,#trip-return",el))select.onchange=update;
    for(const box of $$("[data-flamingo]"))box.onchange=()=>{
      setDone(key(+box.dataset.flamingo),box.checked);
      update();markerAktualisieren();
    };
    update();
    run.onclick=async()=>{
      const origin=ortById(UI.collectOrigin),ticket=++version;
      const os=[origin,...groups[UI.collectGoal].filter(id=>id&&id!==origin.id&&ORT[id]?.p&&Atlas.canSee(ORT[id])&&!istDone("o:"+id)&&Compass.usable(id)).map(id=>ORT[id])];
      const opt=Roads.options();
      if(!["fast","short"].includes(opt.mode))opt.mode="fast";
      run.disabled=true;
      result.textContent=T("Vergleiche Straßenverbindungen …","Comparing road connections …");
      let r=await Roads.request(os,{...opt,collect:UI.collectSize});
      if(!el.isConnected||ticket!==version)return;
      run.disabled=false;
      if(r.error||!r.legs.length){
        result.textContent=r.error==="data"?T("Straßendaten nicht verfügbar.","Road data unavailable."):T("Keine erreichbaren Ziele. Startpunkt oder Straßenfilter in „Meine Tour“ ändern.","No reachable targets. Change start or road filters in My tour.");
        return;
      }
      const raw=r;
      let stops=raw.order.map(i=>os[i]),elapsed=0;
      run.disabled=true;
      for(let end=stops.length;end>=2;end--){
        const subset=stops.slice(0,end);
        const plan=UI.tripReturn?await Roads.request([...subset,origin],opt):{...raw,legs:raw.legs.slice(0,end-1),stops:raw.stops.slice(0,end)};
        if(!el.isConnected||ticket!==version)return;
        if(plan.error||plan.legs.some(l=>l.error))continue;
        const seconds=plan.legs.reduce((s,l)=>s+l.seconds,0)+plan.stops.slice(1,end).reduce((s,p)=>s+UI.tripDwell*60+2*p.gap/1.4,0);
        if(UI.tripMinutes&&seconds>UI.tripMinutes*60)continue;
        elapsed=Math.ceil(seconds/60);stops=subset;
        r={...plan,unavailable:raw.unavailable,unselected:raw.unselected+raw.order.length-end};
        break;
      }
      run.disabled=false;
      if(!elapsed){result.textContent=T("Kein passender erster Stopp. Zeit erhöhen oder Rückfahrt abwählen.","No first stop fits. Allow more time or disable return.");return;}
      const estimate=T("Gesamt inkl. Aufenthalt und geschätzten Fußwegen","Total incl. stops and estimated walks")+" · ≈ "+elapsed+" min";
      const returnNote=UI.tripReturn?T("Rückfahrt eingeplant.","Includes return to start."):"";

      const old=tourIds();
      result.innerHTML=`<p><b>${estimate}</b></p><small>${returnNote}</small><p><b>${Roads.total(r)}</b> · ${opt.short?T("Kürzeste Strecke","Shortest drive"):T("Schnellste Fahrt","Fastest drive")}</p>
        <ol>${stops.map((o,i)=>`<li>${esc(o.n)}${i?`<small>${Math.round(r.legs[i-1].meters)} m · ${T("Abstand zur Straße","Road offset")} ${Math.round(r.stops[i].gap)} m</small>`:""}</li>`).join("")}</ol>
        <small>${T("Ohne Straßenzugang","No road access")} · ${r.unavailable} · ${T("Weitere oder getrennte Ziele","Remaining or disconnected")} · ${r.unselected}</small>
        ${old.length?`<small>${T("Übernehmen ersetzt deine Tour mit","Applying replaces your tour of")} ${old.length} ${T("Stopps. Haken bleiben erhalten.","stops. Checkmarks are retained.")}</small>`:""}
        <button class="primary" id="collection-apply">${old.length?T("Tour ersetzen","Replace tour"):T("Tour übernehmen","Use tour")}</button>`;
      $("#collection-apply").onclick=()=>{
        const before=S.einst.routing;
        S.einst.routing={...before,mode:opt.mode||"fast",remaining:false,roundTrip:!!UI.tripReturn};
        if(!saveTour(stops.map(o=>o.id))){S.einst.routing=before;return;}
        gehe("tour");
      };
    };
  }
  return {html,mount,key,count};
})();
