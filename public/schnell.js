"use strict";
// Schnellzugriff (v14.1): Sprungfenster, Verlauf, gemerkte Leseposition und Arbeitsleiste.
// Baut auf index.html und guide.js auf, ändert keine Daten und keinen Spielstand.
const Schnell=(()=>{
  const KEY="leonida-verlauf",MAX=8;
  let log={views:[],orte:[]};
  try{const raw=JSON.parse(localStorage.getItem(KEY));if(raw&&Array.isArray(raw.views)&&Array.isArray(raw.orte))log=raw;}catch(e){}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(log));}catch(e){}};
  const note=(list,id)=>{log[list]=[id,...log[list].filter(x=>x!==id)].slice(0,MAX);keep();};
  const known=v=>VIEWS.some(x=>x[0]===v);
  const recentViews=()=>log.views.filter(v=>known(v)&&!["start","mehr","suche"].includes(v));
  const recentPlaces=()=>log.orte.map(id=>ortById(id)).filter(o=>o&&Atlas.canSee(o));

  /* ── Verlauf, Zurück, Leseposition ── */
  const scroll={},trail=[];let current=null;
  const baseZeige=zeige;
  zeige=function(v){
    if(current&&$("#v-"+current))scroll[current]=$("#v-"+current).scrollTop;
    const jumping=!!pendingTarget;
    baseZeige(v);
    const shown=($(".view.on")||{id:"v-start"}).id.slice(2);
    if(shown!==current){if(trail[trail.length-2]===shown)trail.pop();else trail.push(shown);}
    current=shown;note("views",shown);
    const view=$("#v-"+shown);
    if(!jumping&&shown!=="karte"&&scroll[shown])view.scrollTop=scroll[shown];
    dock(shown);
    mapBar(shown);
  };
  const baseDetail=detail;
  detail=function(id,...rest){note("orte",id);return baseDetail(id,...rest);};

  const baseBar=guideBar;
  guideBar=function(v){baseBar(v);bar(v);};
  function bar(v){
    const host=$("#guide-bar");if(!host||host.hidden)return;
    const back=document.createElement("button");
    back.className="back";back.type="button";back.innerHTML=glyph("arrow");
    back.setAttribute("aria-label",say("Zurück","Back"));back.title=say("Zurück","Back");
    back.hidden=v==="start";
    back.onclick=()=>{if(trail.length>1)history.back();else gehe("start");};
    host.insertBefore(back,$(".crumb",host));
    const look=$(".lookup",host);
    if(look)look.onclick=e=>{e.preventDefault();open();};
  }

  /* ── Arbeitsleiste: Inhalt, nächstes Offenes, nach oben ── */
  const main=$(".main");
  main.insertAdjacentHTML("beforeend",`<div id="dock" data-noi18n hidden>
    <button type="button" data-dock="inhalt" aria-label="${say("Inhalt dieser Seite","On this page")}">${glyph("fundorte")}<span>${say("Inhalt","Contents")}</span></button>
    <button type="button" data-dock="offen" aria-label="${say("Zum nächsten offenen Eintrag","Go to next open entry")}">${glyph("hundert")}<span>${say("Nächstes offen","Next open")}</span></button>
    <button type="button" data-dock="oben" aria-label="${say("Nach oben","Back to top")}">${glyph("up")}</button>
  </div>
  <div id="inhalt" role="dialog" aria-label="${say("Inhalt dieser Seite","On this page")}" hidden></div>`);
  const dockEl=$("#dock"),inhaltEl=$("#inhalt");
  const heads=view=>$$(".gruppe-kopf h2, .seite h2, .fold>summary",view).filter(h=>h.offsetParent&&!h.closest(".section-title")&&h.textContent.trim());
  const label=h=>h.textContent.replace(/^[▾▸\s]+/,"").replace(/\s+/g," ").trim();
  const openBoxes=view=>$$("input.haken[type=checkbox]:not(:checked)",view).filter(b=>b.offsetParent);
  function dock(v){
    inhaltEl.hidden=true;
    const view=$("#v-"+v),off=v==="karte"||v==="suche"||v==="start"||v==="mehr";
    dockEl.hidden=off;if(off)return;
    const refresh=()=>{
      $('[data-dock="inhalt"]',dockEl).hidden=heads(view).length<3;
      $('[data-dock="offen"]',dockEl).hidden=!openBoxes(view).length;
      $('[data-dock="oben"]',dockEl).hidden=view.scrollTop<420;
    };
    view.onscroll=()=>{$('[data-dock="oben"]',dockEl).hidden=view.scrollTop<420;};
    view.onchange=()=>setTimeout(refresh,0);
    refresh();
  }
  function toHead(view,index){
    let h=heads(view)[index];if(!h)return;
    const group=h.closest(".gruppe-kopf");
    if(group&&h.textContent.trim().startsWith("▸")){group.click();h=heads(view)[index]||h;}
    if(h.closest("details"))h.closest("details").open=true;
    (h.closest(".gruppe-kopf")||h).scrollIntoView({block:"start"});
  }
  dockEl.onclick=e=>{
    const b=e.target.closest("[data-dock]");if(!b)return;
    const view=$(".view.on");
    if(b.dataset.dock==="oben")return view.scrollTo(0,0);
    if(b.dataset.dock==="offen"){
      const top=view.getBoundingClientRect().top+90,boxes=openBoxes(view);
      const next=boxes.find(x=>x.getBoundingClientRect().top>top+4)||boxes[0];
      if(!next)return;
      const row=next.closest(".eintrag")||next;
      view.scrollTop+=row.getBoundingClientRect().top-top;
      next.focus({preventScroll:true});row.classList.add("reached");setTimeout(()=>row.classList.remove("reached"),1600);
      return;
    }
    if(!inhaltEl.hidden){inhaltEl.hidden=true;return;}
    inhaltEl.innerHTML=`<b>${say("Auf dieser Seite","On this page")}</b>`+heads(view).map((h,i)=>`<button type="button" data-head="${i}">${esc(label(h))}</button>`).join("");
    inhaltEl.hidden=false;$("button",inhaltEl)?.focus();
  };
  inhaltEl.onclick=e=>{const b=e.target.closest("[data-head]");if(!b)return;inhaltEl.hidden=true;toHead($(".view.on"),+b.dataset.head);};

  /* ── Karte: Zurück in der Suchzeile, Arbeitsleiste über den Zoomknöpfen ── */
  const mapView=$("#v-karte"),mapTop=$(".oben",mapView);
  $(".suche-wrap",mapTop).insertAdjacentHTML("beforebegin",`<button class="rund" id="k-back" type="button" data-noi18n hidden aria-label="${say("Zurück","Back")}" title="${say("Zurück","Back")}">${glyph("arrow")}</button>`);
  mapView.insertAdjacentHTML("beforeend",`<div id="k-dock" data-noi18n>
    <button type="button" data-kdock="sprung" aria-label="${say("Schnell springen","Quick jump")}" title="${say("Schnell springen","Quick jump")}">${glyph("suche")}<span>${say("Springen","Jump")}</span></button>
    <button type="button" data-kdock="offen" aria-label="${say("Zum nächsten offenen Ort","Go to nearest open place")}" title="${say("Zum nächsten offenen Ort","Go to nearest open place")}">${glyph("hundert")}<span>${say("Nächstes offen","Next open")}</span></button>
    <button type="button" data-kdock="ganz" aria-label="${say("Ganze Karte zeigen","Show whole map")}" title="${say("Ganze Karte zeigen","Show whole map")}">${glyph("karte")}<span>${say("Ganze Karte","Whole map")}</span></button>
  </div>`);
  const mapBack=$("#k-back"),mapDock=$("#k-dock");
  let seen=new Set();
  const openPlaces=()=>KARTE.map&&KARTE.sichtbar?alleOrte().filter(o=>KARTE.sichtbar(o)&&!istDone("o:"+o.id)):[];
  function mapBar(v){
    if(v!=="karte")return;
    mapBack.hidden=trail.length<2;
    mapTop.classList.toggle("mit-zurueck",!mapBack.hidden);
  }
  mapBack.onclick=()=>{if(trail.length>1)history.back();else gehe("start");};
  mapDock.onclick=e=>{
    const b=e.target.closest("[data-kdock]");if(!b||!KARTE.map)return;
    if(b.dataset.kdock==="sprung")return open();
    if(b.dataset.kdock==="ganz"){KARTE.map.closePopup();return KARTE.overview();}
    const all=openPlaces();if(!all.length)return;
    let rest=all.filter(o=>!seen.has(o.id));
    if(!rest.length){seen=new Set();rest=all;}
    const c=KARTE.map.getCenter(),far=o=>{const q=ll(...o.p);return (q.lat-c.lat)**2+(q.lng-c.lng)**2;};
    const next=rest.reduce((a,o)=>far(o)<far(a)?o:a);
    seen.add(next.id);zeigeAufKarte(next.id);
  };

  /* ── Sprungfenster ── */
  document.body.insertAdjacentHTML("beforeend",`<div id="sprung" data-noi18n hidden>
    <div class="sprung-box" role="dialog" aria-modal="true" aria-label="${say("Schnell springen","Quick jump")}">
      <div class="sprung-kopf">${glyph("suche")}<input id="sprung-feld" type="search" autocomplete="off" spellcheck="false" aria-label="${say("Bereich, Ort oder Mission","Section, place or mission")}" placeholder="${say("Wohin? Bereich, Ort, Mission …","Where to? Section, place, mission …")}"><button type="button" class="x" data-zu aria-label="${say("Schließen","Close")}">✕</button></div>
      <div id="sprung-liste" role="listbox" aria-label="${say("Ziele","Destinations")}"></div>
      <div class="sprung-fuss"><span><kbd>↑</kbd><kbd>↓</kbd> ${say("wählen","select")}</span><span><kbd>Enter</kbd> ${say("öffnen","open")}</span><span><kbd>1</kbd>–<kbd>7</kbd> ${say("Leiste","rail")}</span><span><kbd>N</kbd> ${say("nächstes offen","next open")}</span><span><kbd>I</kbd> ${say("Inhalt","contents")}</span></div>
    </div></div>`);
  const sprung=$("#sprung"),feld=$("#sprung-feld"),liste=$("#sprung-liste");
  let rows=[],pick=0,index=null,before=null;
  const build=()=>{
    const out=[];
    for(const [id] of VIEWS)if(id!=="mehr")out.push({icon:id,title:nameOf(id),sub:say("Bereich","Section"),text:fold(nameOf(id)),run:()=>gehe(id),kind:0});
    for(const o of alleOrte().filter(Atlas.canSee))out.push({icon:"fundorte",title:o.n,sub:[o.r,o.stadt].filter(Boolean).join(" · "),text:fold([o.n,o.r,o.stadt,o.typ].join(" ")),run:()=>detail(o.id),kind:1});
    for(const m of LH.MISSIONEN.filter(canReveal))out.push({icon:"missionen",title:m.n,sub:TX(LH.KAPITEL_NAMEN)[m.kap],text:fold([m.n,m.alt].join(" ")),run:()=>visitMission(m),kind:1});
    return out;
  };
  function fill(){
    const raw=feld.value.trim(),q=fold(raw),terms=q.split(/\s+/).filter(Boolean);
    let html="";rows=[];
    const section=(title,items)=>{if(!items.length)return;html+=`<p>${title}</p>`;for(const r of items){html+=`<button type="button" role="option" data-row="${rows.length}">${glyph(r.icon)}<span><b>${esc(r.title)}</b><small>${esc(String(r.sub||"").slice(0,90))}</small></span></button>`;rows.push(r);}};
    if(!terms.length){
      section(say("Zuletzt geöffnet","Recently opened"),recentPlaces().slice(0,4).map(o=>({icon:"fundorte",title:o.n,sub:o.r,run:()=>detail(o.id)})));
      section(say("Zuletzt besucht","Recently visited"),recentViews().slice(0,4).map(id=>({icon:id,title:nameOf(id),sub:say("Bereich","Section"),run:()=>gehe(id)})));
      section(say("Alle Bereiche","All sections"),index.filter(r=>r.kind===0));
    }else{
      const rank=r=>r.text===q?4:r.text.startsWith(q)?3:terms.every(w=>fold(r.title).includes(w))?2:1;
      const hits=index.filter(r=>terms.every(w=>r.text.includes(w))).sort((a,b)=>a.kind-b.kind||rank(b)-rank(a));
      section(say("Bereiche","Sections"),hits.filter(r=>r.kind===0));
      section(say("Orte und Missionen","Places and missions"),hits.filter(r=>r.kind===1).slice(0,12));
      section(say("Mehr","More"),[{icon:"suche",title:say("Alles durchsuchen nach","Search everything for")+" „"+raw+"“",sub:say("Codes, Cheats, Tipps, Patches, Trophäen","Codes, cheats, tips, patches, trophies"),run:()=>{query=raw;category="";gehe("suche");}}]);
    }
    liste.innerHTML=html;pick=0;mark();
  }
  const mark=()=>{$$("[data-row]",liste).forEach((b,i)=>{b.setAttribute("aria-selected",String(i===pick));if(i===pick)b.scrollIntoView({block:"nearest"});});};
  function open(){
    if(!sprung.hidden)return;
    before=document.activeElement;index=build();feld.value="";sprung.hidden=false;fill();feld.focus();
  }
  function close(){if(sprung.hidden)return;sprung.hidden=true;before?.focus?.({preventScroll:true});}
  const run=i=>{const r=rows[i];if(!r)return;sprung.hidden=true;r.run();};
  feld.oninput=fill;
  sprung.onclick=e=>{
    if(e.target===sprung||e.target.closest("[data-zu]"))return close();
    const b=e.target.closest("[data-row]");if(b)run(+b.dataset.row);
  };
  sprung.onkeydown=e=>{
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();pick=(pick+(e.key==="ArrowDown"?1:-1)+rows.length)%Math.max(rows.length,1);mark();}
    else if(e.key==="Enter"){e.preventDefault();run(pick);}
    else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();}
    else if(e.key==="Tab"){e.preventDefault();feld.focus();}
  };

  /* ── Tastatur ── */
  document.addEventListener("keydown",e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation();sprung.hidden?open():close();return;}
    if(!sprung.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="Escape"&&!inhaltEl.hidden){inhaltEl.hidden=true;return;}
    if(e.target.closest?.("input,textarea,select,[contenteditable]")||$("#blatt.on")||$("dialog[open]"))return;
    if(e.key==="/"){e.preventDefault();open();}
    else if(/^[1-7]$/.test(e.key)){const b=$$("#nav button[data-v]").filter(x=>x.dataset.v!=="mehr"&&x.dataset.v!=="optionen")[+e.key-1];if(b)gehe(b.dataset.v);}
    else if(e.key.toLowerCase()==="n"&&current==="karte")$('[data-kdock="offen"]',mapDock).click();
    else if(e.key.toLowerCase()==="n"&&!dockEl.hidden)$('[data-dock="offen"]',dockEl).click();
    else if(e.key.toLowerCase()==="i"&&!dockEl.hidden&&!$('[data-dock="inhalt"]',dockEl).hidden)$('[data-dock="inhalt"]',dockEl).click();
  },true);

  /* ── Start: „Weitermachen“ ── */
  const baseStart=RENDER.start;
  RENDER.start=()=>{
    baseStart();
    const places=recentPlaces().slice(0,3),views=recentViews().slice(0,4);
    if(!places.length&&!views.length)return;
    const first=$("#s-start .section-title");if(!first)return;
    first.insertAdjacentHTML("beforebegin",`<div class="weiter" data-noi18n><b>${say("Weitermachen","Pick up where you left off")}</b><div class="chips">${
      views.map(id=>`<a class="chip" href="#${id}">${glyph(id)}${nameOf(id)}</a>`).join("")}${
      places.map(o=>`<button type="button" class="chip" data-ort="${esc(o.id)}">${glyph("fundorte")}${esc(o.n)}</button>`).join("")}</div></div>`);
    $("#s-start .weiter").onclick=e=>{const b=e.target.closest("[data-ort]");if(b)detail(b.dataset.ort);};
  };

  return {open,close};
})();
