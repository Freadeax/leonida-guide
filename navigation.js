"use strict";
const Roads=(()=>{
  let worker,serial=0,cache,cacheKey;
  const jobs=new Map(),T=say;
  const fmt=m=>m>=1000?(m/1000).toLocaleString(LOC,{maximumFractionDigits:2})+" km":Math.round(m)+" m";
  const time=s=>s<60?Math.round(s)+" s":Math.round(s/60)+" min";
  const credit='<a target="_blank" rel="noopener" href="https://github.com/rolux/gtageolib">gtadb.org and all contributors</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';
  const settings=()=>S.einst.routing||{};
  const selected=()=>{const stops=tourIds().map(ortById).filter(o=>Atlas.canSee(o)&&(!settings().remaining||!istDone("o:"+o.id)));
    return settings().roundTrip&&stops.length>1?[...stops,stops[0]]:stops;
  };
  const anchor=o=>o.p?o:ORT[o.at];
  const onFoot=()=>["walk","cycle"].includes(settings().mode);
  const options=()=>({...settings(),short:settings().mode==="short"});
  function request(stops,opt){
    const points=stops.map(o=>anchor(o)?.p||null),key=JSON.stringify([points,opt]);
    if(cacheKey===key)return cache;
    cacheKey=key;
    cache=new Promise(resolve=>{
      try{
        if(!worker){
          worker=new Worker("road-worker.js?v=20261229a");
          worker.onmessage=({data})=>{
            if(data.result.error)cacheKey=null;
            jobs.get(data.id)?.(data.result);jobs.delete(data.id);
          };
          worker.onerror=()=>{
            for(const finish of jobs.values())finish({error:"data"});
            jobs.clear();worker.terminate();worker=null;cacheKey=null;
          };
        }
        const id=++serial;jobs.set(id,resolve);worker.postMessage({id,points,opt});
      }catch{cacheKey=null;resolve({error:"data"});}
    });
    return cache;
  }
  function maneuver(s,i){
    if(s.action==="circle")return T("Kreisverkehr","Roundabout");
    if(s.action==="ramp")return T("Rampe","Ramp");
    if(!i)return T("Start","Start");
    const a=Math.abs(s.angle);
    if(a>155)return T("Wenden","U-turn");
    if(a<22)return T("Weiter","Continue");
    return s.angle<0?(a<48?T("Leicht links","Bear left"):T("Links","Turn left")):(a<48?T("Leicht rechts","Bear right"):T("Rechts","Turn right"));
  }
  function steps(leg,i){
    return leg.steps.map((s,k)=>{
      const way=s.name||[T("Autobahn","Highway"),T("Schnellstraße","Expressway"),,,,
        T("Unbefestigter Weg","Dirt road"),T("Gasse","Alley"),T("Privatzufahrt","Private access"),,
        T("Zufahrt","Service road"),T("Parkplatz","Parking")][s.kind]||T("Straße ohne Namen","Unnamed road");
      return `<button class="road-step" data-leg="${i}" data-index="${s.at}"><span>${maneuver(s,k)} · ${esc(way)}</span><b>${fmt(s.m)}</b></button>`;
    }).join("");
  }
  function total(r){
    const valid=r.legs.filter(x=>!x.error);
    if(!valid.length)return T("Keine Verbindung","No connection");
    return (valid.length<r.legs.length?T("Teilstrecke · ","Partial · "):"")+fmt(valid.reduce((s,l)=>s+l.meters,0))+" · ≈ "+time(valid.reduce((s,l)=>s+l.seconds,0));
  }
  function breakdown(r,os){
    const terrain=["boat","air"].includes(settings().mode);
    return r.legs.map((l,i)=>{
      const a=os[i],b=os[i+1];
      const caption=`${i+1} → ${i+2} · ${esc(b.n)}`;
      if(l.error){
        const reason=l.error==="limit"?T("Wassersuche abgebrochen, die Etappe ist zu lang. Das heißt nicht, dass es keinen Weg gibt. Zwischenstopp auf dem Wasser setzen.","Water search stopped, this leg is too long. A path may still exist. Add a stop on the water."):terrain?T("Keine durchgehende Verbindung. Position oder Wasserzugang (220 m) prüfen.","No connection. Check coordinates or water access (220 m)."):!anchor(a)?.p||!anchor(b)?.p?T("Position fehlt","Missing position"):l.error==="access"?
          T("Kein passender Straßenzugang innerhalb von 180 m. Prüfe Wasserlage oder Filter.","No suitable road access within 180 m. Check water or filters."):
          onFoot()?r.legs.length>1?T("Im Modell nicht verbunden. Geh- und Radwege fehlen in den Straßendaten. Diese Etappe mit dem Auto prüfen.","Not connected in the model. Footpaths and bike paths are missing from the road data. Try this leg by car."):
            settings().alternativeAccess?T("Auch über eine andere Zufahrt am Ziel nicht verbunden. Geh- und Radwege fehlen in den Straßendaten. Strecke mit dem Auto prüfen.","Not connected via another road point at the destination either. Footpaths and bike paths are missing from the road data. Try driving."):
            T("Im Modell nicht verbunden. Oben „Andere Zufahrt am Ziel suchen“ einschalten oder die Strecke mit dem Auto prüfen.","Not connected in the model. Turn on “Try another road point at the destination” above or try driving."):
          T("Netze getrennt oder Fahrtrichtung blockiert. Filter prüfen.","Disconnected network or direction blocked. Check filters.");
        return `<div class="road-error">${caption}<br>${reason}</div>`;
      }
      const detour=r.stops[i+1].alternativeAccess?`<p class="road-caution" data-alternative>${T("Andere Zufahrt gewählt, weil der nächste Straßenpunkt nicht verbunden ist. Ungeprüfter Zuweg zum Ziel:","Another road point is used because the nearest one is not connected. Unverified path to the destination:")} ${fmt(r.stops[i+1].gap)} ${T("Luftlinie, auf der Karte gelb gestrichelt.","straight line, dashed yellow on the map.")}</p>`:"";
      return `${detour}<details class="fold"><summary><span>${caption}<small>${fmt(l.meters)} · ≈ ${time(l.seconds)}</small></span></summary>
        <p>${esc(a.n)} → ${esc(b.n)}</p>
        <p class="hilfe">${T("Abstand zum Netz an Start und Ziel","Start and end offsets")} · ${fmt(r.stops[i].gap)} / ${fmt(r.stops[i+1].gap)}</p>
        ${l.warnings.length?`<p class="road-caution">${l.warnings.map(w=>w==="private"?T("Privatzufahrt","Private access"):T("Unbefestigter Weg","Dirt road")).join(" · ")}</p>`:""}
        ${steps(l,i)||(terrain?T("Verlauf auf Karte prüfen","Check path on map"):T("Gleicher Straßenpunkt","Same road point"))}</details>`;
    }).join("");
  }
  function panel(){
    const opt=settings(),n=selected().length;
    const toggle=(key,de,en)=>`<label><input type="checkbox" data-road="${key}" ${opt[key]?"checked":""}>${T(de,en)}</label>`;
    return `<section class="road-card" data-noi18n>
      <div class="road-head"><b>${T("Routenplaner","Route planner")}</b>
      <select class="feld" data-road="mode" aria-label="${T("Berechnung","Mode")}">
        ${[["fast",T("Schnellste Fahrt","Fastest drive")],["short",T("Kürzeste Strecke","Shortest drive")],["walk",T("Zu Fuß","Walk")],["cycle",T("Fahrrad","Bicycle")],["boat",T("Boot · Wasserraster","Boat · water grid")],["air",T("Helikopter · Direktflug","Helicopter · direct")],["direct",T("Luftlinie","Straight line")]].map(([k,v])=>`<option value="${k}" ${opt.mode===k?"selected":""}>${v}</option>`).join("")}
      </select></div>
      <div class="road-choices">${toggle("roundTrip","Zurück zum Start","Return to start")}${toggle("remaining","Nur offene Stopps","Unfinished only")}${["direct","boat","air"].includes(opt.mode)?"":(["walk","cycle"].includes(opt.mode)?"":toggle("noHighway","Ohne Schnellstraßen","No highways"))+toggle("paved","Ohne Feldwege","No dirt roads")+toggle("publicOnly","Ohne Privatwege","No private roads")+(onFoot()&&n===2?toggle("alternativeAccess","Andere Zufahrt am Ziel suchen","Try another road point at the destination"):"")}</div>
      <small>${({walk:T("5 km/h auf Straßen in beide Richtungen. Keine Gehwegdaten.","5 km/h on roads in both directions. No sidewalk data."),cycle:T("18 km/h, auf Feldwegen 10,8. Keine Schnellstraßen. Radwege fehlen.","18 km/h, dirt 10.8. No highways. Bike paths omitted."),boat:T("43,2 km/h auf 10-m-Wasserraster. Brücken, Wassertiefe und Hindernisse vor Ort prüfen.","43.2 km/h on a 10 m water grid. Check bridges, depth and obstacles."),air:T("162 km/h Luftlinie. Höhe, Landeplätze und Hindernisse ungeprüft.","162 km/h straight line. Terrain, landing and obstacles unchecked.")})[opt.mode]||""}</small>
      ${onFoot()&&n>2?`<small>${T("Die Suche nach einer anderen Zufahrt gibt es nur bei genau zwei Stopps ohne Rückweg.","Searching for another road point works only with exactly two stops and no return.")}</small>`:""}
      <div id="road-report" aria-live="polite"></div>
      <div class="aktionen">${n>=4&&n<=25&&!opt.remaining&&!["direct","air","boat"].includes(opt.mode)&&n===tourIds().length?`<button class="btn klein" id="road-opt">${T("Zwischenstopps optimieren","Optimize intermediate stops")}</button>`:""}
      ${tourIds().length>1?`<button class="btn klein" id="road-reverse">${T("Reihenfolge umkehren","Reverse stops")}</button>`:""}
      <button class="btn klein" id="road-pick">${T("Auf Karte wählen","Pick on map")}</button></div>
      <div id="road-preview"></div>
      <details class="fold" id="road-limits"><summary>${T("Was das Modell nicht weiß","What the model does not know")}</summary><ul>
        <li>${T("Einbahnstraßen gelten für Auto und Rad, zu Fuß nicht. Abbiegeverbote stehen nicht in den Daten.","One-way roads apply to cars and bikes, not on foot. Turn restrictions are not in the data.")}</li>
        <li>${T("Ein Ort braucht eine Straße im Umkreis von 180 m, für das Boot Wasser im Umkreis von 220 m. Sonst gibt es keine Route.","A place needs a road within 180 m, or water within 220 m for boats. Otherwise there is no route.")}</li>
        <li>${T("Geh- und Radwege fehlen. Zu Fuß und mit dem Rad sind deshalb viele Orte im Modell nicht verbunden.","Footpaths and bike paths are missing, so many places are not connected on foot or by bike.")}</li>
        <li>${T("Nach dem ersten Berechnen einer Straßen- oder Bootsroute rechnet der Planer ohne Netz weiter, bis du die Seite neu lädst.","Once a road or boat route has been calculated, the planner works offline until you reload the page.")}</li></ul></details>
      <small>${T("Straßennetz vom 17.12.2026 · gefiltert und gerundet","Road network dated Dec 17, 2026 · filtered and rounded")} · ${credit}</small></section>`;
  }
  function failure(){return T("Routendaten nicht verfügbar. Netz prüfen oder Luftlinie wählen.","Route data unavailable. Check your connection or choose straight line.");}
  function mount(){
    const os=selected(),opt=options(),box=$("#road-report"),preview=$("#road-preview");
    const draw=$("[data-draw]");
    if(draw)draw.disabled=!os.some(o=>anchor(o)?.p);
    for(const input of $$("[data-road]"))input.onchange=()=>{
      S.einst.routing={...settings(),[input.dataset.road]:input.tagName==="SELECT"?input.value:input.checked};
      speichern();RENDER.tour();
    };
    $("#road-pick").onclick=()=>{KARTE.pickStop=true;gehe("karte");};
    const reverse=$("#road-reverse");if(reverse)reverse.onclick=()=>{if(saveTour(tourIds().reverse()))RENDER.tour();};
    if(os.length<2){box.textContent=T("Mindestens zwei Stopps auswählen.","Choose at least two stops.");return;}
    if(opt.mode==="direct"){
      box.textContent=os.every(o=>anchor(o)?.p)?T("Luftlinie","Straight line")+" · "+fmt(os.slice(1).reduce((s,o,i)=>s+LeonidaXY.distance(anchor(os[i]).p,anchor(o).p),0)):T("Position fehlt","Missing position");
      return;
    }
    const optimize=$("#road-opt");
    if(optimize)optimize.onclick=async()=>{
      optimize.disabled=true;
      preview.textContent=T("Vergleiche Reihenfolgen …","Comparing orders …");
      const r=await request(os,{...opt,optimize:true});
      optimize.disabled=false;
      if(r.error){preview.textContent=r.error==="data"?failure():T("Keine durchgehende Reihenfolge gefunden.","No complete route found.");return;}
      if(r.order.every((v,i)=>v===i)){preview.textContent=T("Keine bessere Reihenfolge gefunden.","No improvement found.");return;}
      preview.innerHTML=`<p>${total(r)} · ${T("Start und Ziel bleiben fest","Start and destination stay fixed")}</p><ol>${r.order.map(i=>`<li>${esc(os[i].n)}</li>`).join("")}</ol><button class="primary">${T("Übernehmen","Apply")}</button>`;
      $("button",preview).onclick=()=>{if(saveTour(r.order.map(i=>os[i].id)))RENDER.tour();};
    };
    box.textContent=T("Berechne Straßenroute …","Calculating road route …");
    request(os,opt).then(r=>{
      if(!box.isConnected)return;
      if(r.error){
        box.innerHTML=`<p>${failure()}</p><button class="btn klein" id="road-retry">${T("Erneut versuchen","Try again")}</button>`;
        $("#road-retry").onclick=()=>RENDER.tour();
        return;
      }
      box.innerHTML=`<strong>${total(r)}</strong>
        <small>${T("Modellzeit ohne Verkehr und Zuwege.","Model time excludes traffic and access gaps.")}</small>
        ${os.some(o=>!o.eigen&&anchor(o)?.g<2)?`<div class="road-caution">${T("Enthält ungefähre Kartenpositionen.","Includes approximate positions.")}</div>`:""}
        ${breakdown(r,os)}`;
      box.onclick=e=>{
        const b=e.target.closest("[data-leg]");if(!b)return;
        KARTE.stepFocus=r.legs[b.dataset.leg].line[b.dataset.index];
        KARTE.showTour=true;gehe("karte");
      };
    });
  }
  async function paint(group,os,bounds){
    const map=KARTE.map,opt=options(),focus=KARTE.stepFocus;KARTE.stepFocus=null;
    if(os.length<2||opt.mode==="direct")return;
    const host=document.createElement("details");host.id="road-overlay";
    host.innerHTML=`<summary>${T("Route wird berechnet …","Calculating route …")}</summary>`;
    for(const stop of ["click","scroll"])stop==="click"?L.DomEvent.disableClickPropagation(host):L.DomEvent.disableScrollPropagation(host);
    map.getContainer().appendChild(host);
    const r=await request(os,opt);
    if(group!==KARTE.routeLayer||!host.isConnected)return;
    if(r.error){host.firstChild.textContent=failure();return;}
    const highlight=p=>{
      if(!p)return;
      host.open=false;map.setView(ll(...p),Math.max(5,map.getZoom()),{animate:false});zielSetzen(...p);
    };
    host.innerHTML=`<summary>${total(r)}</summary><div><button class="btn klein" id="road-fit">${T("Gesamtroute","Fit route")}</button>
      ${breakdown(r,os)}<small>${T("Gestrichelt = Abstand zum Netz, kein geprüfter Fußweg.","Dashed = access gap, not a verified footpath.")} · ${credit}</small></div>`;
    r.legs.forEach(l=>{
      if(l.error||l.line.length<2)return;
      const coords=l.line.map(p=>ll(...p));
      const layer=L.polyline(coords,{interactive:false,weight:9,color:"#211936",opacity:.88}).addTo(group);
      L.polyline(coords,{interactive:false,weight:5,color:opt.mode==="boat"?"#49e9ff":opt.mode==="air"?"#ffc669":"#ff579d",opacity:1}).addTo(group);
      bounds.push(layer.getBounds().getNorthEast(),layer.getBounds().getSouthWest());
    });
    r.stops.forEach((s,i)=>{
      if(s&&s.gap>2)L.polyline([ll(...anchor(os[i]).p),ll(...s.point)],{weight:3,color:"#ffe29e",dashArray:"4 5",interactive:false}).addTo(group);
    });
    const fit=()=>{host.open=false;KARTE.ziel?.remove();map.fitBounds(bounds,{maxZoom:5,paddingTopLeft:[32,170],paddingBottomRight:[32,85],animate:false});};
    host.onclick=e=>{
      const b=e.target.closest("[data-leg]");
      if(b)highlight(r.legs[b.dataset.leg].line[b.dataset.index]);
      if(e.target.id==="road-fit")fit();
    };
    if(focus)highlight(focus);else fit();
  }
  return {mount,panel,paint,selected,request,total,options};
})();

const linkedPlaces=new Set([...Object.values(LH.SAMMELZIELE).flat(),...Object.values(LH.SCAN_GRUPPEN).flat(),...LH.FLAMINGO_ROUTE.map(x=>x[1])].filter(Boolean));
function placeData(p){
  return {
    bookmarks:cleanTour(p.bookmarks).filter(id=>Object.hasOwn(ORT,id)),
    placeNotes:Object.fromEntries(Object.entries(p.placeNotes||{}).filter(([id,v])=>Object.hasOwn(ORT,id)&&typeof v==="string").map(([id,v])=>[id,v.slice(0,2000)]))
  };
}
function placeTools(o){
  if(o.eigen)return "";
  const saved=P().bookmarks?.includes(o.id);
  return `<section class="road-card" data-noi18n>
    ${linkedPlaces.has(o.id)?`<a href="#hundert">${say("In der Sammelübersicht","In the collection guide")} ↗</a>`:""}
    <div class="aktionen"><button id="bookmark" class="btn klein" aria-pressed="${!!saved}">${saved?say("★ Gemerkt","★ Saved"):say("☆ Merken","☆ Bookmark")}</button>
    <button id="place-link" class="btn klein">${say("Ortslink kopieren","Copy place link")}</button></div>
    <label for="place-note">${say("Meine Ortsnotiz","My place note")}</label>
    <textarea id="place-note" class="feld" rows="2" maxlength="2000">${esc(P().placeNotes?.[o.id]||"")}</textarea>
    <small role="status" id="place-status">${say("Im Spielstand und Export gespeichert. Der Link enthält nur die Orts-ID.","Saved with the profile and export. Links include only the place ID.")}</small></section>`;
}
function mountPlace(o){
  if(o.eigen)return;
  $("#bookmark").onclick=()=>{
    const old=P().bookmarks||[];
    P().bookmarks=old.includes(o.id)?old.filter(x=>x!==o.id):[...old,o.id];
    if(!speichern()){P().bookmarks=old;return;}
    if(location.hash==="#fundorte")RENDER.fundorte();
    if(KARTE.map)markerAktualisieren();
    const b=$("#bookmark"),on=P().bookmarks.includes(o.id);
    b.textContent=on?say("★ Gemerkt","★ Saved"):say("☆ Merken","☆ Bookmark");
    b.setAttribute("aria-pressed",on);
  };
  $("#place-link").onclick=()=>kopieren(location.origin+location.pathname+"?place="+encodeURIComponent(o.id)+"#fundorte");
  $("#place-note").oninput=e=>{
    P().placeNotes??={};
    if(e.target.value)P().placeNotes[o.id]=e.target.value;else delete P().placeNotes[o.id];
    $("#place-status").textContent=speichern()?say("Gespeichert","Saved"):say("Speichern fehlgeschlagen","Save failed");
  };
}
