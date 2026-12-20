"use strict";
window.kartenwerkzeuge = function(map, visible, reset) {
  const X = LeonidaXY, T = (de,en) => LANG === "en" ? en : de;
  const root = map.getContainer();
  const center = () => X.point(map.getCenter());
  const coord = $("#k-koord");
  coord.setAttribute("aria-label",T("Kartenmitte und Werkzeuge","Map center and tools"));
  root.appendChild(coord);
  coord.title = T("Kartenwerkzeuge öffnen","Map tools");
  if(matchMedia("(pointer:fine)").matches){
    const pointer=document.createElement("div");pointer.id="xy-pointer";root.appendChild(pointer);
    map.on("mousemove",e=>{pointer.textContent=T("Maus · ","Pointer · ")+X.label(X.point(e.latlng));});
    map.on("mouseout movestart",()=>{pointer.textContent="";});
  }
  const panel = document.createElement("section");
  panel.id = "xy-panel";
  panel.hidden = true;
  root.appendChild(panel);
  const grid = document.createElement("canvas");
  grid.id = "xy-grid"; grid.setAttribute("aria-hidden","true"); root.appendChild(grid);
  const cross = document.createElement("div");
  cross.id = "xy-cross"; cross.hidden = true; root.appendChild(cross);
  for (const el of [panel,coord]) {
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
    L.DomEvent.on(el,"keydown",L.DomEvent.stopPropagation);
  }
  const btn = (id,de,en) => '<button type="button" id="xy-'+id+'">'+T(de,en)+'</button>';
  panel.innerHTML = `
    <div class="xy-title"><b>${T("Kartenmitte","Map center")}</b>${btn("close","Schließen","Close")}</div>
    <output id="xy-pos"></output>
    <form id="xy-form"><input id="xy-input" autocomplete="off" aria-label="${T("Koordinaten oder Rasterfeld","Coordinates or grid cell")}" placeholder="−2354, −5532 / J18"><button>${T("Los","Go")}</button></form>
    <div class="xy-actions">${btn("toggle","Raster","Grid")}${btn("home","Übersicht","Overview")}${btn("reset","Filter löschen","Reset filters")}
    ${btn("save","Punkt setzen","Save pin")}${btn("copy","X/Y kopieren","Copy X/Y")}${btn("link","Kartenlink","Map link")}</div>
    <div class="xy-actions">${btn("measure","Messen","Measure")}${btn("add","+ Punkt","+ Point")}${btn("clear","Beenden","Finish")}</div>
    ${btn("route","+ Kartenmitte zur Tour","+ Add center to tour")}
    <div id="xy-note" role="status"></div>
    <details id="xy-near"><summary>${T("Nächste sichtbare Orte","Nearest visible places")}</summary><div></div></details>`;
  let route = [], frame = 0;
  const line = L.polyline([], {color:"#ffca57", weight:4, dashArray:"8 6", interactive:false});
  const note = msg => $("#xy-note").textContent = msg;
  const clear = () => { route=[]; line.remove(); note(""); update(); };
  function open(on) {
    panel.hidden = cross.hidden = !on;
    coord.hidden = on;
    coord.setAttribute("aria-expanded",String(on));
    if (on) {
      map.closePopup();
      $("#xy-input").value="";
      if (KARTE.plus) $("#k-plus").click();
      $("#k-treffer").classList.remove("on");
      if (KARTE.ziel) KARTE.ziel.remove();
      update(); nearest();
    } else { clear(); coord.focus({preventScroll:true}); }
  }
  coord.onclick = () => open(true);
  $("#xy-close").onclick = () => open(false);
  panel.addEventListener("keydown",e=>{ if(e.key==="Escape") open(false); });
  $("#xy-home").onclick = () => { clear(); KARTE.overview(); };
  $("#xy-reset").onclick = () => { reset(); nearest(); note(T("Filter zurückgesetzt","Filters reset")); };

  function toggleGrid(on) {
    S.einst.grid=on; grid.hidden=!on;
    $("#xy-toggle").setAttribute("aria-pressed",String(on)); draw();
  }
  // Raster auf einer einzigen, nicht interaktiven Ebene.
  function draw() {
    if (grid.hidden) return;
    const {x:w,y:h}=map.getSize();
    if (!w || !h) return;
    const d=Math.min(2,window.devicePixelRatio || 1);
    grid.width=Math.round(w*d); grid.height=Math.round(h*d);
    const ctx=grid.getContext("2d"); ctx.scale(d,d);
    ctx.font="bold 12px monospace"; ctx.textAlign="center"; ctx.textBaseline="middle";
    const step=map.project(ll(1000,0)).x-map.project(ll(0,0)).x;
    const [west,south,east,north]=X.limits;
    const pos=map.latLngToContainerPoint(ll(west,north));
    ctx.lineWidth=1; ctx.strokeStyle="rgba(13,24,40,.58)";
    for(let i=0;i<(east-west)/1000;i++) for(let j=0;j<(north-south)/1000;j++){
      const x=pos.x+i*step, y=pos.y+j*step;
      if(x>w || y>h || x+step<0 || y+step<0) continue;
      ctx.strokeRect(x,y,step,step);
      if(step>=500){
        // Bei hoher Vergrößerung alle 100 Einheiten eine Hilfslinie.
        ctx.save();ctx.strokeStyle="rgba(255,255,255,.55)";ctx.setLineDash([4,5]);
        ctx.beginPath();
        for(let n=1;n<10;n++){
          const a=step*n/10;
          ctx.moveTo(x+a,y);ctx.lineTo(x+a,y+step);
          ctx.moveTo(x,y+a);ctx.lineTo(x+step,y+a);
        }
        ctx.stroke();ctx.restore();
      }
      if(step<40) continue;
      const tx=x+step/2,ty=y+14;
      ctx.fillStyle="rgba(9,18,30,.8)";ctx.fillRect(tx-15,ty-9,30,18);
      ctx.fillStyle="#fff";ctx.fillText(X.cell([west+500+i*1000,north-500-j*1000]),tx,ty);
    }
  }
  $("#xy-toggle").onclick = () => { toggleGrid(!S.einst.grid); speichern(); };
  function go(target) {
    if(!target || target.error) return false;
    if(KARTE.plus) $("#k-plus").click();
    if(target.grid) { toggleGrid(true); speichern(); }
    map.closePopup(); map.setView(ll(...target.p),target.z,{animate:false});
    if(panel.hidden) zielSetzen(...target.p);
    else { note(""); update(); }
    return true;
  }
  $("#xy-form").onsubmit=e=>{
    e.preventDefault();
    if(!go(X.parse($("#xy-input").value))) note(T("X/Y oder Feld A01 bis R23 eingeben.","Enter X/Y or a cell from A01 to R23."));
    else $("#xy-input").blur();
  };
  $("#xy-route").onclick=()=>{
    const p=center();
    if(!X.valid(p))return note(T("Außerhalb der Karte","Outside map"));
    const existing=P().eigen.find(e=>e.x===p[0]&&e.y===p[1]);
    const entry=existing||{id:"e"+Date.now().toString(36),n:X.label(p),t:"",x:p[0],y:p[1]};
    if(!existing)P().eigen.push(entry);
    if(!saveTour([...new Set([...tourIds(),entry.id])])){
      if(!existing)P().eigen.pop();
      return;
    }
    markerAktualisieren();open(false);gehe("tour");
  };
  $("#xy-save").onclick=()=>{ const p=center(); if(X.valid(p)) eigenAnlegen(...p); };
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); note(T("Kopiert","Copied")); }
    catch { const i=$("#xy-input"); i.value=value; i.focus(); i.select(); note(T("Text markiert – manuell kopieren.","Text selected – copy manually.")); }
  }
  $("#xy-copy").onclick=()=>copy(center().join(", "));
  $("#xy-link").onclick=()=>{
    const url=new URL(location.href);url.search="";
    url.searchParams.set("xy",center().join(","));url.searchParams.set("z",map.getZoom());url.hash="karte";
    copy(url.href);
  };
  $("#xy-measure").onclick=()=>{ route=[center()]; line.addTo(map);update(); };
  $("#xy-add").onclick=()=>{ if(X.distance(route.at(-1),center())) route.push(center());update(); };
  $("#xy-clear").onclick=clear;
  function nearest(){
    if(panel.hidden || !$("#xy-near").open) return;
    const p=center(), box=$("#xy-near div");
    const items=alleOrte().filter(visible).map(o=>[o,X.distance(o.p,p)]).sort((a,b)=>a[1]-b[1]).slice(0,5);
    box.replaceChildren();
    for(const [o,d] of items){
      const b=document.createElement("button");
      b.textContent=(o.g<2?"≈ ":"")+Math.round(d)+" · "+o.n;
      b.onclick=()=>{open(false);zeigeAufKarte(o.id);};box.appendChild(b);
    }
    if(!items.length) box.textContent=T("Keine Treffer mit diesen Filtern.","No matches with these filters.");
  }
  $("#xy-near").ontoggle=nearest;
  function update(){
    const p=center();
    coord.textContent="⌖  "+X.label(p);
    if(panel.hidden) return;
    $("#xy-pos").textContent=X.label(p);
    for(const id of ["save","route","copy","link","measure","add"]) $("#xy-"+id).disabled=!X.valid(p);
    $("#xy-add").disabled ||= !route.length;
    $("#xy-clear").disabled = !route.length;
    if(route.length){
      const pts=route.concat([p]);
      line.setLatLngs(pts.map(v=>ll(...v)));
      const total=pts.slice(1).reduce((s,v,i)=>s+X.distance(v,pts[i]),0);
      const deg=X.bearing(route.at(-1),p);
      note(Math.round(total)+" "+T("Karteneinheiten","map units")+(deg===null?"":" · "+deg+"°")+" · "+T("Karte verschieben","Pan the map"));
    }
  }
  function refresh(){ if(!frame) frame=requestAnimationFrame(()=>{frame=0;update();draw();}); }
  map.on("move zoom resize",refresh).on("moveend",nearest);
  map.on("popupopen",()=>{if(!panel.hidden)open(false);});
  $("#k-plus").addEventListener("click",()=>{if(!panel.hidden) open(false);});
  $("#k-suche").addEventListener("focus",()=>{if(!panel.hidden){open(false);$("#k-suche").focus();}});
  toggleGrid(!!S.einst.grid); update();
  const params=new URLSearchParams(location.search);
  const xy=X.parse(params.get("xy")||"");
  if(xy && !xy.error && params.has("z") && /^-?\d(\.\d+)?$/.test(params.get("z"))) xy.z=Math.max(-2,Math.min(8,Number(params.get("z"))));
  if(!go(xy)) KARTE.overview();
  return {go,open,nearest};
};
