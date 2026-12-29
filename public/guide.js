"use strict";
const say=(de,en)=>LANG==="en"?en:de;
const englishViews={start:"Home",karte:"Map",suche:"Search",tour:"My tour",bilanz:"Progress",missionen:"Missions",hundert:"100 %",trophaeen:"Trophies",fundorte:"Locations",geld:"Money",fahndung:"Wanted",autos:"Cars & storage",jagd:"Hunting & fishing",codes:"Safes & codes",cheats:"Cheats",tipps:"Tips & glitches",neu:"News & patches",optionen:"Save & settings",mehr:"More"};
const nameOf=id=>say(VIEWS.find(v=>v[0]===id)?.[1],englishViews[id]);
const glyph=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[id]}</svg>`;
Object.assign(ICON,{
  story:'<path d="M5 3v18M5 4h12l-2 4 2 4H5"/>',
  welt:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  wissen:'<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4M9 8h6"/>'
});
// Oberfläche v14: vier feste Ziele plus drei Sammelbereiche mit Reitern.
const groups=[
  [say("Übersicht","Overview"),["start","karte","suche","tour"]],
  [say("Story","Story"),["missionen","bilanz","hundert","trophaeen"],"story",say("Missionen, 100 % und Trophäen","Missions, 100% and trophies")],
  [say("Welt","World"),["fundorte","geld","autos","jagd","fahndung"],"welt",say("Fundorte, Geld, Autos, Jagd","Locations, money, cars, hunting")],
  [say("Wissen","Intel"),["codes","cheats","tipps","neu"],"wissen",say("Codes, Cheats, Tipps und Patches","Codes, cheats, tips and patches")]
];
const groupOf=v=>groups.find(g=>g[1].includes(v));
function navBauen(){
  const nav=$("#nav");
  nav.setAttribute("data-noi18n","");
  nav.setAttribute("aria-label",say("Hauptnavigation","Main navigation"));
  const add=(id,label,icon,extra="")=>nav.insertAdjacentHTML("beforeend",`<button data-v="${id}" ${extra} title="${label}">${glyph(icon)}<span>${label}</span></button>`);
  for(const id of groups[0][1])add(id,nameOf(id),id);
  for(const [label,ids,icon] of groups.slice(1))add(ids[0],label,icon,`class="breit" data-hub="${ids.join(",")}"`);
  add("optionen",nameOf("optionen"),"optionen",'class="breit nav-end"');
  add("mehr",nameOf("mehr"),"mehr",'class="schmal"');
  nav.onclick=e=>{const b=e.target.closest("[data-v]");if(b)gehe(b.dataset.v);};
}
function guideBar(v){
  const bar=$("#guide-bar"),group=groupOf(v),tabs=group&&group!==groups[0];
  bar.hidden=v==="karte";
  bar.classList.toggle("has-tabs",!!tabs);
  document.title=nameOf(v)+" · Leonida";
  bar.innerHTML=`<a href="#start" class="brand"><i>L</i>LEONIDA</a>
    <div class="crumb"><b>${tabs?group[0]:nameOf(v)}</b></div>
    ${tabs?`<nav class="tabs" aria-label="${group[0]}">${group[1].map(id=>`<a href="#${id}"${id===v?' aria-current="page"':""}>${nameOf(id)}</a>`).join("")}</nav>`:""}
    <a class="lookup" href="#suche" aria-label="${nameOf("suche")}">${glyph("suche")}<span>${say("Suchen","Search")}</span><kbd>Ctrl K</kbd></a>
    <a href="#optionen" class="profile" aria-label="${nameOf("optionen")}"><i>${esc(Array.from(P().name)[0]||"L")}</i><span>${esc(P().name)}</span></a>`;
  $(".tabs [aria-current]",bar)?.scrollIntoView({block:"nearest",inline:"center"});
}
const hubCards=()=>`<div class="hubs">${groups.slice(1).map(([label,ids,icon,hint])=>`<section class="hub hub-${icon}"><a class="hub-head" href="#${ids[0]}">${glyph(icon)}<span><b>${label}</b><small>${hint}</small></span>${glyph("arrow")}</a><div class="hub-links">${ids.map(id=>`<a href="#${id}">${nameOf(id)}</a>`).join("")}</div></section>`).join("")}</div>`;
let pendingTarget;
function guideAfter(v){
  const view=$("#v-"+v);
  if(pendingTarget?.v===v){
    const target=pendingTarget;pendingTarget=null;
    requestAnimationFrame(()=>{const el=$(target.selector,view);if(!el)return;
      if(el.closest("details"))el.closest("details").open=true;
      if(target.filter){el.value=target.filter;el.dispatchEvent(new Event("input"));}
      el.scrollIntoView({block:"center"});el.classList.add("reached");
      setTimeout(()=>el.classList.remove("reached"),1600);
    });
  }
  if(v==="suche") $("#guide-search").focus({preventScroll:true});
  if(v!=="karte" && v!=="suche" && !view.querySelector(".to-top")){
    const b=document.createElement("button");b.className="to-top";b.innerHTML=glyph("up");b.setAttribute("aria-label",say("Nach oben","Back to top"));
    b.onclick=()=>view.scrollTo(0,0);b.hidden=true;view.appendChild(b);
    view.onscroll=()=>b.hidden=view.scrollTop<620;
  }
}
function jump(v,selector,filter){
  pendingTarget={v,selector,filter};gehe(v);
}
function visitMission(m){
  Object.assign(UI,{mSuche:"",mNurTipps:false,mNurOffen:false,mArt:"alle",mOffen:m.kap,mDet:{[m.id]:true}});
  jump("missionen",'[data-m="'+m.id+'"]');
}
const cleanTour=value=>Array.isArray(value)?[...new Set(value.filter(id=>typeof id==="string"))]:[];
const tourIds=()=>cleanTour(P().tour).filter(id=>Object.hasOwn(ORT,id) || P().eigen.some(o=>o.id===id));
function tourButton(id){
  const saved=tourIds().includes(id);
  return `<button class="btn tour-add" data-tour-id="${esc(id)}" aria-pressed="${saved}">${glyph("tour")}${saved?say("In meiner Tour","On my tour"):say("Zur Tour","Add to tour")}</button>`;
}
function toggleStop(id){
  const ids=tourIds();
  return saveTour(ids.includes(id)?ids.filter(k=>k!==id):[...ids,id]);
}
function saveTour(ids){
  hideTour();
  const before=P().tour;P().tour=ids;
  if(!speichern()){P().tour=before;return false;}
  return true;
}
const canReveal=m=>S.einst.spoiler || m.kap<=+S.einst.kapitel;
const nextMission=()=>LH.MISSIONEN.find(m=>!m.opt&&!istDone("m:"+m.id));
function metrics(){
  const places=alleOrte();
  return [
    ["missionen",LH.MISSIONEN.filter(m=>istDone("m:"+m.id)).length,LH.MISSIONEN.length],
    ["fundorte",places.filter(o=>istDone("o:"+o.id)).length,places.length],
    ["trophaeen",LH.TROPHAEEN.filter(t=>istDone("t:"+t[0])).length,LH.TROPHAEEN.length],
    ["hundert",LH.HUNDERT.filter(r=>Number(P().zahlen?.[r[0]]||0)>=r[3]).length,LH.HUNDERT.length]
  ];
}
const meter=(d,n)=>`<span class="meter"><i style="width:${n?100*d/n:0}%"></i></span>`;
const metricCards=()=>`<div class="metrics">${metrics().map(([id,d,n])=>`<a href="#${id}"><span>${glyph(id)}${id==="hundert"?say("100-%-Ziele","100% goals"):nameOf(id)}</span><strong>${d}<small> / ${n}</small></strong>${meter(d,n)}</a>`).join("")}</div>`;
const heading=(text,v)=>`<div class="section-title"><h2>${text}</h2><a href="#${v}">${nameOf(v)} ${glyph("arrow")}</a></div>`;
function coastline(){
  // Eigenes Panorama. Feste Abfolge für Gebäude und Lichtreflexe.
  let seed=9321;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const skyline=(start,end,y,color,high)=>{
    let city="";
    for(let x=start;x<end;){
      const w=10+Math.round(rand()*24),h=Math.round(14+rand()**2*high);
      city+=`<path fill="${color}" d="M${x} ${y}v-${h}h${w/4}v-5h${w/2}v5h${w/4}v${h}Z"/>`;
      for(let j=6;j<h-5;j+=7)for(let k=3;k<w-2;k+=5)if(rand()>.59)city+=`<rect x="${x+k}" y="${y-j}" width="2.6" height="2" fill="#ffdf94" opacity="${rand()*.7+.25}"/>`;
      x+=w+2;
    }
    return city;
  };
  const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#100f25"><path d="M-4 0 Q-10 91 41 290H71 Q-4 93 4 0Z"/>${[-36,1,37,74,108,149,191,218].map((deg,i)=>`<path transform="rotate(${deg}) scale(${.65+(i%3)*.17})" d="M0 0 Q72 -65 151 19 Q113 -2 89 2L83 -6L85 2L73 2L64 -7L67 2L53 2L42 -5L46 2L30 1L24 -3L26 3Z"/>`).join("")}</g>`;
  return `<svg class="coast" viewBox="0 0 1000 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#57418a"/><stop offset=".36" stop-color="#ee6486"/><stop offset=".66" stop-color="#ffbb74"/><stop offset="1" stop-color="#4c2356"/></linearGradient>
      <linearGradient id="bay" x2="0" y2="1"><stop stop-color="#db637e"/><stop offset=".4" stop-color="#823e78"/><stop offset="1" stop-color="#24214d"/></linearGradient>
      <linearGradient id="shade"><stop stop-color="#121528"/><stop offset=".26" stop-color="#18182d" stop-opacity=".96"/><stop offset=".65" stop-color="#211633" stop-opacity="0"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1000v300H0z"/>
    <circle cx="718" cy="142" r="77" fill="#ffda83" opacity=".14"/><circle cx="718" cy="142" r="62" fill="#ffe5a0"/>
    <path fill="#f88589" d="M512 143h268l-115 4zm100 13h209l-140 6zm-30-28h146l-64 4z"/>
    <path stroke="#412244" stroke-width="2" fill="none" d="M766 67q8 -1 12 6q4 -9 14 -11m1 18q6 0 9 4q2 -6 9 -7m-97 -34q7 -2 10 5q2 -6 8 -7"/>
    ${skyline(312,965,203,"#a54568",45)}${skyline(366,640,208,"#4a2859",112)}${skyline(814,1000,208,"#442359",85)}
    <path fill="#35204e" d="M535 204V94l26-11v121zm42 0V70h8V52h2v18h9v134zM830 204V89h22v115z"/>
    <path fill="url(#bay)" d="M0 206h1000v94H0z"/>
    ${Array.from({length:130},()=>`<rect x="${470+rand()*520}" y="${208+rand()*92}" width="${5+rand()*44}" height="1" fill="#ffac94" opacity="${rand()*.6}"/>`).join("")}
    ${Array.from({length:36},(_,i)=>`<rect x="${688+rand()*43-i/2}" y="${208+2*i}" width="${8+rand()*36}" height="1.6" fill="#ffce88" opacity="${1-i/40}"/>`).join("")}
    <path d="M300 202 Q590 156 830 203T1100 210" fill="none" stroke="#291c41" stroke-width="8"/>
    ${Array.from({length:12},(_,i)=>`<path stroke="#291c41" stroke-width="5" d="M${400+i*44} ${179+.00038*(i*44-173)**2}v34"/>`).join("")}
    <path d="M1000 240l-128 22-50 24-191 14h369Z" fill="#17112d"/>
    ${palm(894,51,.93)}${palm(986,123,.63)}${palm(846,179,.33)}${palm(401,100,.88)}
    <path fill="url(#shade)" d="M0 0h1000v300H0z"/>
  </svg>`;
}
const art=coastline();
RENDER.start=()=>{
  const m=nextMission(), ids=tourIds(), next=ids.map(ortById).find(o=>!istDone("o:"+o.id));
  const title=m?(canReveal(m)?(m.id==="m0-1"?TX(LH.KAPITEL_NAMEN)[0]:m.n):TX(LH.KAPITEL_NAMEN)[m.kap]):say("Story abgeschlossen","Story complete");
  $("#s-start").innerHTML=`<div class="panorama">${art}<div class="mission-lead"><small>${m?say("Nächste Mission","Next mission"):say("Alle Pflichtmissionen","All required missions")}</small>
    <h1>${esc(title)}</h1>
    <button class="primary" data-resume>${say("Missionen öffnen","Open missions")}${glyph("arrow")}</button></div></div>
    ${Atlas.dashboard()}
    ${heading(say("Dein Spielstand","Your save"),"bilanz")}${metricCards()}
    ${Compass.panel()}
    ${heading(say("Alle Bereiche","All sections"),"mehr")}${hubCards()}
    <a class="news-line" href="#neu"><b>${say("Stand","Updated")} ${esc(LH.STAND)}</b> ${esc(LH.NEU_LOG[0].punkte.join(" · "))}</a>`;
  Atlas.home();Compass.mount();
  $("[data-resume]").onclick=()=>m&&canReveal(m)?visitMission(m):gehe("missionen");
};
RENDER.mehr=()=>{
  $("#s-mehr").innerHTML=`<div class="kopf-zeile"><h1>${say("Alle Bereiche","All sections")}</h1>${sprachSchalter()}</div>
    <div class="quick">${[...groups[0][1],"optionen"].map(id=>`<a href="#${id}">${glyph(id)}<b>${nameOf(id)}</b>${glyph("arrow")}</a>`).join("")}</div>${hubCards()}`;
};
RENDER.bilanz=()=>{
  const row=(label,d,n,button)=>`<button class="progress-row" ${button}><span>${esc(label)}</span><b>${d} / ${n}</b>${meter(d,n)}</button>`;
  $("#s-bilanz").innerHTML=`<h1>${nameOf("bilanz")}</h1><p class="unter">${say("Deine Haken und Zähler im Guide. Die 100-%-Checkliste führst du unabhängig davon.","Your marks and counters in the guide. The 100% checklist is tracked separately.")}</p>${metricCards()}<div class="columns">
    <div><h2>${say("Nach Kapitel","By chapter")}</h2>${[0,1,2,3,4,5].map(k=>{
      const ms=LH.MISSIONEN.filter(m=>m.kap===k);
      return row(TX(LH.KAPITEL_NAMEN)[k],ms.filter(m=>istDone("m:"+m.id)).length,ms.length,'data-chapter="'+k+'"');
    }).join("")}</div>
    <div><h2>${say("Nach Fundorttyp","By location type")}</h2>${LH.KATEGORIEN.map(k=>{
      const os=alleOrte().filter(o=>o.k===k.id);
      return os.length?row(k.name,os.filter(o=>istDone("o:"+o.id)).length,os.length,'data-type="'+esc(k.id)+'"'):"";
    }).join("")}</div></div>`;
  $("#s-bilanz").onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.chapter!==undefined){
      const k=+b.dataset.chapter;
      Object.assign(UI,{mSuche:"",mNurTipps:false,mNurOffen:false,mOffen:k});
      jump("missionen",'[data-mk="'+k+'"]');
    }else if(b.dataset.type){
      Object.assign(UI,{fKat:b.dataset.type,fTyp:null,fStadt:"",fSuche:"",fOffen:false,fSaved:false,fLinked:false,fPhotos:false});
      $("#v-fundorte").scrollTop=0;gehe("fundorte");
    }
  };
};
function hideTour(){
  KARTE.routeLayer?.remove();KARTE.routeLayer=null;
  $("#end-route")?.remove();$("#road-overlay")?.remove();
}
function drawTour(){
  hideTour();
  const map=KARTE.map, points=Roads.selected();
  const group=L.layerGroup().addTo(map),bounds=[];
  KARTE.routeLayer=group;
  const stacks=new Map();
  let previous=null;
  map.closePopup();KARTE.ziel?.remove();
  if(!$("#xy-panel").hidden)KARTE.tools.open(false);
  if(innerWidth<1000 && $("#kx-seite").classList.contains("auf"))$("#kx-zu").click();
  points.forEach((o,i)=>{
    const anchor=o.p?o:ORT[o.at];
    if(!anchor?.p){previous=null;return;}
    const pos=ll(...anchor.p);bounds.push(pos);
    if(previous && S.einst.routing?.mode==="direct")L.polyline([previous,pos],{color:"#ffdf86",weight:4,dashArray:"8 6",interactive:false}).addTo(group);
    const key=anchor.p.join(",");
    if(!stacks.has(key))stacks.set(key,[]);
    stacks.get(key).push({o,anchor,pos,i});
    previous=pos;
  });
  for (const stack of stacks.values()){
    const {o,anchor,pos,i}=stack[0];
    const label=String(i+1)+(stack.length>1?"+":"");
    const pin=L.marker(pos,{title:stack.map(s=>s.o.n).join(" · "),zIndexOffset:10000,
      icon:L.divIcon({className:"waypoint"+(anchor.g<2?" approx":""),html:label,iconSize:[34,34]})}).addTo(group);
    if(stack.length===1)pin.on("click",()=>detail(o.id));
    else{
      const list=document.createElement("div");list.className="tour-stack";
      for(const entry of stack){
        const b=document.createElement("button");b.textContent=(entry.i+1)+" · "+entry.o.n;
        b.onclick=()=>{map.closePopup();detail(entry.o.id);};list.appendChild(b);
      }
      pin.bindPopup(list,{className:"kx-pop"});
    }
  }
  if(!bounds.length)return hideTour();
  map.fitBounds(bounds,{maxZoom:5,paddingTopLeft:[32,125],paddingBottomRight:[32,92],animate:false});
  const btn=document.createElement("button");btn.id="end-route";
  btn.textContent=say("Tour ausblenden","Hide tour")+" · "+bounds.length+"/"+points.length+" ×";
  btn.onclick=hideTour;L.DomEvent.disableClickPropagation(btn);map.getContainer().appendChild(btn);
  Roads.paint(group,points,bounds);
}
function locationRow(o){
  return `<button class="result-name" data-place="${esc(o.id)}"><b>${Atlas.canSee(o)?esc(o.n):say("Verdeckter Ort","Hidden place")}</b><small>${esc([o.stadt||o.r,o.p?(o.g<2?"≈ ":"")+LeonidaXY.cell(o.p):o.typ].filter(Boolean).join(" · "))}</small></button>`;
}
RENDER.tour=()=>{
  const ids=tourIds(),places=ids.map(ortById),el=$("#s-tour");
  const point=o=>o.p||ORT[o.at]?.p;
  const coords=places.map(point);
  const done=ids.filter(id=>istDone("o:"+id)).length;
  el.innerHTML=`<h1>${nameOf("tour")}</h1><p class="unter">${places.length?`${done} / ${ids.length} ${say("gefunden","found")}`:say("Merke dir Orte über „Zur Tour“ in der Suche oder im Ortsdetail.","Use Add to tour in search or location details to save stops.")}</p>
    <div class="aktionen"><a class="primary" href="#suche">+ ${say("Ort hinzufügen","Add stop")}</a>
    ${coords.some(Boolean)?`<button class="btn" data-draw>${say("Tour auf Karte","Map tour")}</button>`:""}
    ${places.some(o=>Atlas.canSee(o)&&point(o)&&!istDone("o:"+o.id))?`<button class="btn" data-next-stop>${say("Nächster Kartenpunkt","Next map pin")}</button>`:""}</div>
    ${Roads.panel()}
    <ol class="stops">${places.map((o,i)=>`<li data-stop="${i}"><input type="checkbox" class="haken" aria-label="${Atlas.canSee(o)?esc(o.n):say("Verdeckter Ort","Hidden place")}" ${istDone("o:"+o.id)?"checked":""}>${locationRow(o)}
    <div>${[["karte",say("Karte","Map"),!point(o)],["up",say("Nach oben","Up"),i===0],["down",say("Nach unten","Down"),i===places.length-1],["close",say("Entfernen","Remove"),false]].map(([key,title,off])=>`<button class="square" title="${title}" aria-label="${title}" data-shift="${key}" ${off?"disabled":""}>${glyph(key)}</button>`).join("")}</div></li>`).join("")}</ol>
    <label for="tour-note"><b>${say("Notiz zum Spielstand","Save notes")}</b></label><textarea class="feld" id="tour-note" maxlength="8000">${esc(P().notiz||"")}</textarea>
    <small role="status" id="saved-note">${say("Automatisch in diesem Browser gespeichert.","Autosaved in this browser.")}</small>`;
  Roads.mount();
  $("#tour-note").oninput=e=>{
    P().notiz=e.target.value;
    $("#saved-note").textContent=speichern()?say("Gespeichert","Saved"):say("Speichern fehlgeschlagen","Save failed");
  };
  el.onchange=e=>{
    if(!e.target.matches(".haken"))return;
    setDone("o:"+ids[+e.target.closest("li").dataset.stop],e.target.checked);allesNeu();
  };
  el.onclick=e=>{
    if(e.target.closest("[data-draw]")){KARTE.showTour=true;return gehe("karte");}
    if(e.target.closest("[data-next-stop]"))return zeigeAufKarte(places.find(o=>Atlas.canSee(o)&&point(o)&&!istDone("o:"+o.id)).id);
    const b=e.target.closest("[data-shift]");if(!b)return;
    const i=+b.closest("li").dataset.stop,act=b.dataset.shift;
    if(act==="karte")return zeigeAufKarte(ids[i]);
    if(act==="close")ids.splice(i,1);
    else {const j=i+(act==="up"?-1:1);[ids[i],ids[j]]=[ids[j],ids[i]];}
    if(saveTour(ids))RENDER.tour();
  };
};
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-tour-id],[data-place]");
  if(!b)return;
  if(b.dataset.place)return detail(b.dataset.place);
  const id=b.dataset.tourId;
  if(!toggleStop(id))return;
  for(const item of $$("[data-tour-id]"))if(item.dataset.tourId===id)item.outerHTML=tourButton(id);
  if($("#v-tour").classList.contains("on"))RENDER.tour();
});
const fold=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss");
const tabs=["fundorte","missionen","codes","cheats","tipps","neu","autos","geld","jagd","hundert","trophaeen"];
let query="",category="";
RENDER.suche=()=>{
  const root=$("#s-suche");
  root.innerHTML=`<h1>${say("Guide durchsuchen","Search guide")}</h1>
    <input id="guide-search" class="feld" type="search" autocomplete="off" aria-label="${nameOf("suche")}" placeholder="${say("Ort, Mission, Code, Bug oder X, Y","Location, mission, code, bug or X, Y")}" value="${esc(query)}">
    <div class="chips">${["",...tabs].map(id=>`<button class="chip" data-scope="${id}">${id?nameOf(id):say("Alle","All")}</button>`).join("")}</div>
    <div id="result-count" class="unter" role="status"></div><div id="guide-hits"></div>`;
  const rows=[];
  const add=(type,title,subtitle,run,extra="",place=null)=>rows.push({type,title,subtitle,run,place,head:fold(title),text:fold([title,subtitle,extra].join(" "))});
  for(const o of alleOrte().filter(Atlas.canSee))add("fundorte",o.n,o.r,()=>detail(o.id),[o.stadt,o.typ,o.waffen,o.codes,o.t,P().placeNotes?.[o.id]].join(" "),o);
  for(const m of LH.MISSIONEN.filter(canReveal))add("missionen",m.n,TX(LH.KAPITEL_NAMEN)[m.kap],()=>visitMission(m),m.alt);
  LH.GELD.forEach((g,i)=>{if(!S.einst.strict||canReveal(g))add("geld",g.n,g.w,()=>jump("geld",'[data-method="'+i+'"]'),g.risiko);});
  if(!S.einst.strict||S.einst.spoiler||S.einst.kapitel>=3){
    for(const [id,n] of LH.REQUEST_CARS)add("autos",n,say("Wunschliste · Standort und Budget","Wishlist · location and budget"),()=>{
      const b=Business.clean(P().business);b.car=id;b.channel="Randy";P().business=b;speichern();jump("autos","#biz-cars");
    },"Randy");
  }
  const code=(n,w,c)=>add("codes",n,[w,c].join(" · "),()=>{UI.codeSuche=String(c);jump("codes","#c-suche");});
  LH.ORTE.filter(Atlas.canSee).forEach(o=>o.codes?.forEach(([w,c])=>code(o.n,w,c)));
  LH.CODES_EXTRA.forEach(o=>code(o.n,o.w,o.c));
  LH.CHEATS.forEach(c=>add("cheats",c[1],c[2],()=>{Object.assign(UI,{cSuche:c[1],cNurCode:false,cKat:"Alle"});jump("cheats","#ch-suche");},c.join(" ")));
  const report=(n,t)=>add("tipps",n,t,()=>jump("tipps","#tip-filter",n));
  LH.GLITCHES.forEach(g=>report(g.n,g.t));LH.BUGS.forEach(b=>report(b[0],b[3]));
  LH.TIPPS.forEach(([topic,t],i)=>add("tipps",topic,t,()=>jump("tipps",'[data-advice="'+i+'"]')));
  LH.PATCHES.forEach((p,i)=>add("neu",p.version+" · "+p.datum,p.inhalt,()=>jump("neu",'[data-patch="'+i+'"]')));
  LH.TROPHAEEN.filter(t=>!t[4]||S.einst.spoiler).forEach(t=>add("trophaeen",t[1],t[3],()=>{
    UI.tFilter="alle";jump("trophaeen",'[data-t="'+t[0]+'"]');
  }));
  LH.HUNDERT.forEach(r=>add("hundert",r[1],r[2],()=>jump("hundert",'[data-z="'+r[0]+'"]')));
  LH.TIERE.forEach((t,i)=>add("jagd",t[0],t[1]+" · "+t[2],()=>jump("jagd",'[data-animal="'+i+'"]')));
  [...LH.AUTOS,...LH.LAGER].forEach((a,i)=>add("autos",a.titel,a.text,()=>jump("autos",'[data-car="'+i+'"]')));
  let hits=[],limit=30;
  function refresh(){
    const terms=fold(query.trim()).split(/\s+/);
    const q=terms.join(" "),xy=LeonidaXY.parse(query);
    for(const chip of $$("[data-scope]",root)){
      const on=category===chip.dataset.scope;chip.classList.toggle("on",on);chip.setAttribute("aria-pressed",String(on));
    }
    const active=q||category;
    hits=active?rows.filter(r=>(!category||category===r.type)&&terms.every(w=>/^#\d+$/.test(w)?r.text.split(/\s+/).includes(w):r.text.includes(w))):[];
    if(q){ const rank=r=>r.head===q?4:r.head.startsWith(q)?3:r.head.includes(q)?2:terms.every(w=>r.head.includes(w))?1:0; hits.sort((a,b)=>rank(b)-rank(a)); }
    if(xy?.p && (!category||category==="fundorte"))hits.unshift({type:"karte",title:LeonidaXY.label(xy.p),subtitle:nameOf("karte"),run:()=>{KARTE.pendingXY=xy;gehe("karte");}});
    $("#result-count").textContent=active?hits.length+" "+say("Treffer","matches"):say("Häufig gesucht","Popular searches");
    $("#guide-hits").innerHTML=active?hits.slice(0,limit).map((r,i)=>`<div class="hit">${glyph(r.type)}<button class="result-name" data-hit="${i}"><b>${esc(r.title)}</b><small>${nameOf(r.type)} · ${esc(String(r.subtitle||"").slice(0,125))}</small></button>${r.place?tourButton(r.place.id):""}</div>`).join("")+(hits.length>limit?`<button class="btn" data-load>${say("Weitere Treffer","Show more")}</button>`:""):
    `<div class="chips">${["Flamingo","WAiNK","Thrax","Power Play",say("Verbrecherprofil","Criminal profile")].map(w=>`<button class="chip" data-query="${w}">${w}</button>`).join("")}</div>`;
  }
  const input=$("#guide-search");
  input.oninput=()=>{query=input.value;limit=30;refresh();};
  input.onkeydown=e=>{if(e.key==="Enter")hits[0]?.run();if(e.key==="Escape"){input.value="";category="";input.oninput();}};
  root.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.hasAttribute("data-hit"))return hits[b.dataset.hit].run();
    if(b.hasAttribute("data-query")){input.value=b.dataset.query;input.oninput();return;}
    if(b.hasAttribute("data-scope")){category=b.dataset.scope;limit=30;}
    else if(b.hasAttribute("data-load"))limit+=30;
    else return;
    refresh();
  };
  refresh();
};

// Lange Listen in thematische Abschnitte gliedern. Einzelne Abschnitte bleiben unabhängig zugänglich.
for(const view of ["autos","jagd","neu"]){
  const original=RENDER[view];
  RENDER[view]=()=>{
    original();
    const root=$("#s-"+view);
    for(const [i,h] of [...root.children].filter(e=>e.tagName==="H2").entries()){
      const section=document.createElement("details");
      section.className="fold";section.open=i===0;
      const title=document.createElement("summary");title.textContent=h.textContent;
      h.replaceWith(section);section.appendChild(title);
      while(section.nextElementSibling && section.nextElementSibling.tagName!=="H2")section.appendChild(section.nextElementSibling);
    }
  };
}
