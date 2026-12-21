"use strict";
const Atlas=(()=>{
  const T=say;
  const canSee=o=>!S.einst.strict||!o?.c||S.einst.spoiler||+o.c<=+S.einst.kapitel;
  const credit='<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map · fbritoferreira</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>';
  const alternatives=new Set(["under-the-bridge-096", "under-the-bridge-017", "under-the-bridge-062", "under-the-bridge-175", "under-the-bridge-087", "under-the-bridge-163", "under-the-bridge-176", "convenience-store-074", "under-the-bridge-194", "under-the-bridge-160", "under-the-bridge-178", "under-the-bridge-018", "under-the-bridge-066", "race-002", "under-the-bridge-188", "under-the-bridge-125", "convenience-store-037", "gas-station-057", "gas-station-050", "race-006"]);
  const unavailable=new Set(["under-the-bridge-139", "under-the-bridge-180"]);
  const source=(ref,image)=>unavailable.has(ref)?T("Ortslink derzeit nicht erreichbar","Place link currently unavailable"):
    alternatives.has(ref)?`<a href="https://gtajim.com/locations/place/${encodeURIComponent(ref)}/" target="_blank" rel="noopener">GTA Jim · ${T("Ersatzlink","Alternative")} ↗</a>`:`<a href="https://gta6.fbritoferreira.com/l/${encodeURIComponent(ref)}/" target="_blank" rel="noopener">${image?T("Spielbild beim Anbieter öffnen","View in-game image at source"):T("Originaleintrag","Source entry")} ↗</a>`;
  const goalMap=new Map();
  for(const [id,ids] of Object.entries({...LH.SAMMELZIELE,h14:LH.FLAMINGO_ROUTE.map(x=>x[1]),h15:Object.values(LH.SCAN_GRUPPEN).flat()})){
    ids.forEach((v,i)=>{if(v)goalMap.set(v,[id,i+1]);});
  }
  const sources=new Map();
  for(const o of LH.ORTE)for(const id of o.src||[]){
    if(id==="openAtlas")continue;
    if(!sources.has(id))sources.set(id,[]);
    sources.get(id).push(o);
  }
  const unlocks={
    "m2-7":["moses","Moses"],
    "m3-1":["paynspray-laperle","Pay ’n’ Spray"],
    "m3-21":["dienst-randy-high-end-autos-balsero","Randy"]
  };
  function requirement(id){
    const m=LH.MISSIONEN.find(x=>x.id===id);
    if(!m)return "";
    const checked=istDone("m:"+id);
    return `<button type="button" class="unlock" data-unlock="${id}">
      <span>${checked?"✓ ":""}${T("Kapitel","Chapter")} ${m.kap} · ${canReveal(m)?esc(m.n):T("Verdeckte Mission","Hidden mission")}</span>
      <small>${checked?T("Abgehakt","Checked"):T("Im Guide offen","Unchecked")} ↗</small></button>`;
  }
  function missionLinks(m){
    const buyer=unlocks[m.id];
    const report=["m3-38","m4-27","m4-31"].includes(m.id);
    if(buyer)return `<div class="aktionen"><button class="btn klein" data-place="${buyer[0]}">${buyer[1]}</button><button class="btn klein" data-buyer="${buyer[1]}">${T("Verkauf kalkulieren","Plan sale")} ↗</button></div>`;
    if(report)return `<button class="btn klein" data-fix="${esc(m.n)}">${T("Patchhinweis","Patch note")} · 08.12. ↗</button>`;
    if(m.id==="m2-25")return `<button class="btn klein" data-decks>${T("Brets Jagdaufträge","Bret’s hunting decks")} ↗</button>`;
    return "";
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-unlock],[data-buyer],[data-fix],[data-decks]");
    if(!b)return;
    const {unlock,buyer,fix}=b.dataset;
    detailZu();
    if(unlock){
      const m=LH.MISSIONEN.find(x=>x.id===unlock);
      if(canReveal(m))visitMission(m);
      else{Object.assign(UI,{mSuche:"",mNurTipps:false,mNurOffen:false,mOffen:m.kap,mDet:{},mAuf:{}});jump("missionen",'[data-m="'+m.id+'"]');}
    }else if(buyer){
      const x=Business.clean(P().business);x.channel=buyer;P().business=x;speichern();jump("autos","#biz-cars");
    }else if(fix)jump("tipps","#tip-filter",fix);
    else{UI.collectGoal="h32";jump("hundert","#collections");}
  });
  function related(o){
    const goal=goalMap.get(o.id),rows=[];
    const gate=Object.keys(unlocks).find(k=>unlocks[k][0]===o.id);
    if(gate)rows.push(requirement(gate));
    if(goal?.[0]==="h32")rows.push(requirement("m2-25"));
    if(goal)rows.push(`<button data-goal="${goal[0]}">100 % · ${esc(LH.HUNDERT.find(r=>r[0]===goal[0])[1])} · #${goal[1]}</button>`);
    for(const [key,items] of [["geld",LH.GELD],["tipps",LH.GLITCHES],["autos",LH.AUTOS.concat(LH.LAGER)]]){
      items.forEach((r,i)=>{
        if(r.at===o.id&&(!r.kap||canReveal(r)))rows.push(`<button data-related="${key}" data-row="${i}">${nameOf(key)} · ${esc(r.n||r.titel)}</button>`);
      });
    }
    const p=o.p||ORT[o.at]?.p;
    if(p&&goal){
      const next=LH.ORTE.filter(x=>x!==o&&x.p&&goalMap.get(x.id)?.[0]===goal[0]&&canSee(x)&&Compass.usable(x.id)&&!istDone("o:"+x.id))
        .map(x=>[x,LeonidaXY.distance(p,x.p)]).sort((a,b)=>a[1]-b[1])[0];
      if(next)rows.push(`<button data-relation="${next[0].id}"><span>${T("Nächster offener Fund","Nearest remaining find")} · ${esc(next[0].n)}</span><small>${Math.round(next[1])} m · ${T("direkt","direct")}</small></button>`);
    }
    const near=p?LH.ORTE.filter(x=>x!==o&&x.p&&canSee(x)).map(x=>[x,LeonidaXY.distance(p,x.p)]).filter(x=>x[1]<650).sort((a,b)=>a[1]-b[1]).slice(0,4):[];
    const same=[...new Set((o.src||[]).flatMap(id=>sources.get(id)||[]))].filter(x=>x!==o&&x.k===o.k&&canSee(x)&&!near.some(([n])=>n===x)).slice(0,3);
    const pin=(x,sub)=>`<button data-relation="${esc(x.id)}">${esc(x.n)}<small>${sub}</small></button>`;
    return `<div class="atlas-links" data-noi18n>${rows.join("")}
      ${near.length?`<h3>${T("In der Nähe · Luftlinie","Nearby · straight line")}</h3>${near.map(([x,d])=>pin(x,Math.round(d)+" m")).join("")}`:""}
      ${same.length?`<h3>${T("Gleiche Quelle und Kategorie","Same source and category")}</h3>${same.map(x=>pin(x,"↗")).join("")}`:""}</div>`;
  }
  function guidance(o){
    const goal=goalMap.get(o.id)?.[0];
    const hint={
      h14:T("Achte auf den schwarz-weißen Schnabel. Triff den Körper und prüfe den Zähler im Spiel. Der Verkauf der Beute ist optional.","Check for a black and white beak. Hit the body and check the in-game counter. Selling the loot is optional."),
      h15:T("Achte auf Vibration und den Scan-Hinweis. Richte WAiNK auf das Motiv und kontrolliere anschließend die Sammlung.","Watch for vibration and a scan prompt. Aim WAiNK at the subject and check your collection afterwards."),
      h16:T("Fahre mit dem Boot ins Suchgebiet. Prüfe vor dem Abtauchen die Sauerstoffversorgung und danach den Eintrag unter Unterwasser-Entdeckungen.","Take a boat to the area. Check your air supply before diving and confirm the entry under Underwater Discoveries."),
      h32:T("Ab Kapitel 2 mit Jason nach Veteran Hunted. Beachte Brets aktuellen Auftrag. Das Suchgebiet markiert keinen garantierten Tierstandort.","As Jason after Veteran Hunted in chapter 2. Check Bret’s active request. Animals may move within the search area.")
    }[goal];
    if(!hint)return "";
    const slug={h14:"cocaine-flamingo-locations",h15:"waink-scan-locations",h16:"underwater-discoveries-locations",h32:"brets-target-decks-locations-brets-hunts"}[goal];
    let image="";
    if(o.field){
      const {nr,img}=o.field;
      const filename=img?"gta6-cocaine-flamino-location-"+img:"gta-6-cocaine-flamingo-"+({28:6,29:8,30:7})[nr]+"-3";
      image=`<a href="https://www.powerpyx.com/wp-content/uploads/${filename}.jpg" target="_blank" rel="noopener">${T("Fundbild","Reference image")} #${nr} ↗</a> · `;
    }
    return `<div class="field-help"><b>${T("Vor Ort","At the location")}</b>
      ${o.field?.pair?`<p>${T("Zweiter Fund im selben Suchgebiet wie","Second find in the same area as")} #${o.field.nr-1}.</p>`:""}
      <p>${hint}</p><small>${image}<a href="https://www.powerpyx.com/gta-6-all-${slug}/" target="_blank" rel="noopener">PowerPyx ↗</a></small>
      ${o.field?.ref?`<small>${credit} · ${T("Koordinatenabgleich, gerundet","Coordinate comparison, rounded")}</small>`:""}</div>`;
  }
  function illustration(o){
    if(!o.p)return "";
    return `<section class="atlas-map" data-noi18n>
      <div class="atlas-frame"><canvas role="img" aria-label="${esc(o.n)} · ${LeonidaXY.label(o.p)}" width="640" height="300"></canvas>
      <span>${LeonidaXY.cell(o.p)} · ${o.eigen?T("Eigener Punkt","My pin"):o.communityPin?T("Community-Schätzung","Community estimate"):o.g===2?T("Kartenanker","Map anchor"):T("Suchgebiet","Search area")}</span>
      <button class="btn klein" id="atlas-zoom">${T("Umgebung","Zoom out")}</button></div>
      <small><a href="https://map.gtadb.org/" target="_blank" rel="noopener">gtadb.org · CC BY 4.0</a> · ${T("Norden oben","North up")}</small>
      ${o.atlas?`<small>${source(o.atlas.ref,o.atlas.image)} · ${credit} · ${T("Koordinaten umgerechnet","Coordinates converted")}</small>`:""}
      <p class="atlas-approach"></p>${guidance(o)}</section>`;
  }
  async function draw(canvas,p,z){
    const token=canvas.dataset.zoom=String(z),ctx=canvas.getContext("2d");
    const scale=2**z/32,x0=(512+p[0]/32)*2**z-320,y0=(512-p[1]/32)*2**z-150;
    ctx.fillStyle="#132637";ctx.fillRect(0,0,640,300);
    await kachelInit;
    const tasks=[];
    for(let x=Math.floor(x0/256);x<=Math.floor((x0+639)/256);x++)for(let y=Math.floor(y0/256);y<=Math.floor((y0+299)/256);y++){
      const pack=paketName(z,x,y);
      if(!KACHEL.packs?.has(pack))continue;
      tasks.push((async()=>{
        const {t}=await paketLaden(pack);
        let b=t[[z,x,y]];if(b?.startsWith("@"))b=t[b.slice(1)];
        if(!b)return false;
        const img=new Image();img.src="data:image/jpeg;base64,"+b;await img.decode();
        if(canvas.dataset.zoom===token)ctx.drawImage(img,Math.round(x*256-x0),Math.round(y*256-y0),256,256);
        return true;
      })());
    }
    const result=await Promise.allSettled(tasks);
    if(canvas.dataset.zoom!==token)return;
    if(!result.some(r=>r.value)){
      ctx.fillStyle="#fff";ctx.font="23px system-ui";ctx.fillText(T("Kartenausschnitt fehlt","Map preview unavailable"),25,122);return;
    }
    ctx.lineWidth=5;ctx.strokeStyle="#161523";ctx.fillStyle="#ff729e";ctx.beginPath();ctx.arc(320,150,12,0,Math.PI*2);ctx.stroke();ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(320,150,21,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#101725ea";ctx.fillRect(14,230,130,57);ctx.fillStyle="white";ctx.font="bold 20px system-ui";
    const m=100/scale;ctx.fillText(m+" m",26,257);ctx.fillRect(26,268,100,4);
  }
  function mount(o){
    const canvas=$(".atlas-frame canvas");
    if(canvas){
      const zoom=$("#atlas-zoom");
      draw(canvas,o.p,5);
      zoom.onclick=()=>{const wide=canvas.dataset.zoom==="5";draw(canvas,o.p,wide?3:5);zoom.textContent=wide?T("Details","Details"):T("Umgebung","Zoom out");};
      const el=$(".atlas-approach");
      const landmark=LH.ORTE.filter(x=>x.p&&x.g===2&&x!==o&&canSee(x)).map(x=>[x,LeonidaXY.distance(x.p,o.p)]).filter(x=>x[1]>20&&x[1]<1000).sort((a,b)=>a[1]-b[1])[0];
      if(landmark){
        const [x,d]=landmark,angle=LeonidaXY.bearing(x.p,o.p);
        const dir=T(["Norden","Nordosten","Osten","Südosten","Süden","Südwesten","Westen","Nordwesten"],["north","northeast","east","southeast","south","southwest","west","northwest"])[Math.round(angle/45)%8];
        el.textContent=T("Orientierung ab ","Reference point · ")+x.n+" · ≈ "+Math.round(d)+" m "+dir+T(" (Luftlinie)"," (straight line)");
      }
    }
    $(".atlas-links").onclick=e=>{
      const b=e.target.closest("button");if(!b)return;
      const {relation,goal,related,row}=b.dataset;
      if(b.dataset.unlock)return;
      if(relation)return detail(relation);
      detailZu();
      if(goal){UI.collectGoal=goal;return jump("hundert",'[data-z="'+goal+'"]');}
      if(related==="tipps")jump("tipps","#tip-filter",LH.GLITCHES[row].n);
      else if(related==="autos")jump("autos",'[data-car="'+row+'"]');
      else jump("geld",'[data-method="'+row+'"]');
    };
  }
  function dashboard(){
    const visible=LH.ORTE.filter(canSee),mapped=visible.filter(o=>o.p);
    const open=tourIds().map(ortById).filter(x=>canSee(x)&&!istDone("o:"+x.id));
    return `<section class="atlas-entry">
      <form id="atlas-find"><label class="sr-only" for="atlas-query">${T("Guide durchsuchen","Search guide")}</label>
      <input id="atlas-query" autocomplete="off" type="search" placeholder="${T("Fundort, Code, Fahrzeug oder X, Y","Place, code, car or X, Y")}">
      <button aria-label="${nameOf("suche")}">${glyph("suche")}</button></form>
      <div class="atlas-shortcuts">${["Flamingo #12","WAiNK","Thrax","Moses"].map(n=>`<button data-ask="${n}">${n}</button>`).join("")}</div>
      <div class="atlas-band">${[["karte",T("Karte","Map"),mapped.length+" "+T("Punkte","pins")],["hundert",T("Sammeln","Collect"),T("Tour planen","Plan run")],["autos",T("Garage","Garage"),T("Verkauf & Budget","Sales & budget")]].map(([v,n,a])=>`<a href="#${v}">${glyph(v)}<b>${n}</b>${a}</a>`).join("")}</div>
      ${open.length?`<a class="next-link" href="#tour">${glyph("tour")}<span>${T("Weiter zu","Continue to")} <b>${esc(open[0].n)}</b></span>${glyph("arrow")}</a>`:""}</section>`;
  }
  function home(){
    const ask=q=>{query=q.trim();category="";gehe("suche");};
    $("#atlas-find").onsubmit=e=>{e.preventDefault();ask($("#atlas-query").value);};
    for(const b of $$("[data-ask]"))b.onclick=()=>ask(b.dataset.ask);
  }
  return {canSee,requirement,missionLinks,source,credit,related,mount,illustration,dashboard,home};
})();
