"use strict";
const Compass=(()=>{
  const T=say;
  const labels=()=>[T("Offen","Pending"),T("Position stimmt","Position matches"),T("Abweichung","Mismatch"),T("Nicht gefunden","Not found")];
  const clean=p=>Object.fromEntries(Object.entries(p.checks||{}).filter(([id,v])=>Object.hasOwn(ORT,id)&&[1,2,3].includes(v)));
  const usable=id=>![2,3].includes(P().checks?.[id]);
  function hint(o){
    return ({
      "card-americas-next-top-hooker-002":T("Auf der kleinen Insel südöstlich von Key Lento das Zeltlager suchen. Beim Klappstuhl neben dem Feuer nachsehen.","Find the camp on the small island southeast of Key Lento. Look by the chair beside the fire."),
      "collectible-card-120":T("In Waning Sands die Garage am Mamey Circle betreten. Die Couch prüfen.","Enter the garage on Mamey Circle in Waning Sands and check the couch."),
      "card-vice-city-manatees-016":T("Im Hauptgebäude der Werft Overkeel die Pinnwand an der Eingangstür prüfen.","Check the noticeboard just inside the main Overkeel boatyard entrance."),
      "card-liberty-city-penetrators-009":T("An der Ostküste von Vespucci in die Garage der gelben Villa gehen. Auf dem Billardtisch die Mappe prüfen.","Enter the yellow villa’s garage on the east coast of Vespucci. Check the folder on the pool table."),
      "card-los-santos-pounders-014":T("In der weißen Villa im Obergeschoss zuerst am Fernseher im Fitnessraum suchen. Open GTA 6 Map nennt das Schlafzimmer, GTA Jim den Fitnessraum.","In the white villa check the TV stand in the upstairs gym first. Open GTA 6 Map lists the bedroom, GTA Jim the gym."),
      "race-006":T("Bei Millport den Rennstart suchen. Golf Tour und Log Jam werden separat gewertet.","Find the start near Millport. Golf Tour and Log Jam count separately."),
      "wyman-car-010":T("Im Teich an der Rennstrecke nachsehen. Die Nummer variiert (bisher 2, PowerPyx 3, Open GTA 6 Map 4).","Search the pond by the track. Order varies (previously 2, PowerPyx 3, Open GTA 6 Map 4)."),
      "wyman-car-012":T("Auf Nord-Casanova am Haus hinter das Holztor schauen.","Look behind the wooden gate at the house in northern Casanova."),
      "wyman-car-013":T("An der Küste von Wild Hog Point den SCOOP-Container öffnen.","Open the SCOOP container on the Wild Hog Point coast."),
      "wyman-car-006":T("Der Old Fort Rd zur stillgelegten Tankstelle folgen und dahinter suchen.","Follow Old Fort Rd to the disused station and check behind it."),
      "weapon-spawn-048":T("Im Motel nach oben gehen und am Tresor suchen.","Go upstairs in the motel and look by the safe."),
      "weapon-spawn-033":T("Am roten Netz der Schlagkäfige bei Dino Golf suchen.","Check the red batting cage netting by Dino Golf."),
      "meteorite-035":T("Am Wrack den Boden unter dem Mast absuchen.","Search the ground beneath the mast at the wreck."),
      "card-americas-next-top-hooker-035":T("Bis ans Stegende gehen. Links neben dem Stuhl nachsehen.","Walk to the end of the pier. Look left by the chair."),
      "card-vice-city-manatees-021":T("In der Garage hinter dem goldenen SUV das gerahmte Trikot prüfen.","Check the framed jersey behind the gold SUV in the garage."),
      "card-vice-city-manatees-015":T("In der Garage hinter den Fahrzeugen suchen.","Search behind the cars inside the garage."),
      "collectible-card-026":T("Am Fuß des Turms in den Schuppen gehen.","Enter the shed at the foot of the tower.")
    })[o.atlas?.ref]||"";
  }
  const LAGE=()=>({"ohne-ort":T("Kein fester Ort.","No fixed place."),mehrere:T("Mehrere Orte, deshalb kein einzelner Punkt.","Several places, so no single point."),
    verweis:T("Keine eigene Position, Karte zeigt einen verknüpften Ort.","No own position, the map shows a linked place."),offen:T("Lage noch nicht belegt.","Location not confirmed yet.")});
  // Start, Ziel und Zugang sind eigene Angaben und ersetzen nie den Kartenpunkt.
  const ways=o=>{
    const name={start:T("Start","Start"),ziel:T("Ziel","Destination"),zugang:T("Zugang","Access"),orientierung:T("Orientierung","Landmark")};
    return o.wege?.length?`<ul class="wege">${o.wege.map(v=>`<li><b>${name[v.rolle]}:</b> ${esc(v.text)}${v.at&&v.at!==o.id&&Atlas.canSee(ORT[v.at])?` <button class="btn klein" data-place="${esc(v.at)}">${esc(ORT[v.at].n)} ↗</button>`:""}</li>`).join("")}</ul>`:"";
  };
  const opts=(arr,v)=>arr.map((n,i)=>`<option value="${i}" ${v===i?"selected":""}>${n}</option>`).join("");
  function field(o){
    if(o.eigen)return "";
    const [car,walk,cycle,gap,road,x,y]=o.access||[],note=hint(o);
    const reach=v=>[T("kein Straßenpunkt","no road point"),T("Straßenpunkt, Hin- und Rückweg nicht verbunden","road point, round trip not connected"),T("hin und zurück verbunden","round trip connected")][v];
    const dir=gap>0?T(["N","NO","O","SO","S","SW","W","NW"],["N","NE","E","SE","S","SW","W","NW"])[Math.round(LeonidaXY.bearing([x,y],o.p)/45)%8]:"";
    return `<section class="road-card compass" data-noi18n>
      <b>${T("Vor Ort prüfen","Field check")}</b>
      ${o.shift>=100?`<small>${T("Community-Punkt verschoben um ca.","Community pin moved by about")} ${o.shift} m · ${T("vorher","previously")} ${o.previous.join(", ")}</small>`:""}
      ${ways(o)}
      ${!o.p?`<small>${LAGE()[o.lage]||T("Keine eigene Position belegt.","No coordinate on record.")} ${esc(LH.ORTSBEZUG[o.id]?.grund||"")}</small>`:car?`<ol><li>${esc(road)||T("Straßenpunkt","Road point")} · ${x}, ${y}</li><li>${gap} m ${dir} · ${T("Luftlinie ab Straße, Zugang vor Ort prüfen","straight from road, check access on site")}</li>${note?"<li>"+note+"</li>":""}</ol>
       ${car===1?`<small>${T("Hin- und Rückfahrt ab Jasons Haus nicht gesichert.","Round trip from Jason’s house unconfirmed.")}</small>`:""}`:
       `<p>${T("Kein geeigneter Straßenpunkt im 180-m-Radius.","No suitable road access within 180 m.")} ${note} ${T("Im Routenplaner Boot oder Helikopter versuchen.","Try boat or helicopter in the route planner.")}</p>`}
      ${o.access?`<details class="fold reach"><summary>${T("Erreichbarkeit im Modell ab Jasons Haus","Model reach from Jason’s house")}</summary><ul><li>${T("Auto","Car")}: ${reach(car)}</li><li>${T("Zu Fuß","On foot")}: ${reach(walk)}</li><li>${T("Fahrrad","Bicycle")}: ${reach(cycle)}</li></ul><small>${T("Gerechnet auf Straßendaten, nicht im Spiel geprüft. Geh- und Radwege fehlen.","Calculated on road data, not checked in game. Footpaths and bike paths are missing.")}</small></details>`:""}
      <label>${T("Deine Ingame-Prüfung","Your in-game review")}<select class="feld" id="field-check">${opts(labels(),P().checks?.[o.id]||0)}</select></label>
      <small>${T("Getrennt vom Sammelhaken. Korrekturen und Spielversion unten in der Ortsnotiz festhalten.","Independent of completion. Record corrections and build number in the note below.")}</small></section>`;
  }
  function bind(o){
    const input=$("#field-check");if(!input)return;
    input.onchange=()=>{
      const prev=P().checks;P().checks={...prev};
      if(+input.value)P().checks[o.id]=+input.value;else delete P().checks[o.id];
      if(!speichern()){P().checks=prev;input.value=prev?.[o.id]||0;return;}
      if($("#v-start").classList.contains("on"))refresh();
    };
  }
  function panel(){
    const choices=[...labels(),T("Ohne Position","Unmapped"),T("Verschiebung ab 100 m","Moved at least 100 m"),T("Ohne Straßenpunkt","No road point"),T("Neu verortet","Newly mapped")];
    return `<section class="road-card compass" id="today" data-noi18n>
      <div class="road-head"><b>${T("Deine nächste Runde","Your next run")}</b><a href="#hundert">${T("Tour planen","Plan trip")} ↗</a></div>
      <div id="suggestions"></div>
      <details><summary id="review-count"></summary>
      <label>${T("Prüfliste","Review list")}<select class="feld" id="review-filter">${opts(choices,0)}</select></label>
      <div id="review-list"></div></details></section>`;
  }
  let offset=0;
  function refresh(){
    const visible=LH.ORTE.filter(Atlas.canSee),checks=P().checks||{};
    const pending=o=>o?.p&&Atlas.canSee(o)&&!istDone("o:"+o.id)&&usable(o.id);
    const picks=[...new Set([...tourIds(),...P().bookmarks||[]])].map(ortById).filter(pending);
    const base=picks[0]||ORT["jason-haus"];
    const near=visible.filter(o=>pending(o)&&linkedPlaces.has(o.id)&&o.access?.[0]===2&&!picks.includes(o))
      .sort((a,b)=>LeonidaXY.distance(base.p,a.p)-LeonidaXY.distance(base.p,b.p));
    const button=o=>`<button class="btn klein" data-place="${esc(o.id)}">${esc(o.n)} ↗</button>`;
    $("#suggestions").innerHTML=`<small>${picks.length?T("Tour und Merkliste zuerst, dann offene Funde in der Nähe","Trip and saved places first, then nearby finds"):T("Offene Sammelorte nahe Jasons Haus","Remaining collectibles near Jason’s house")}</small><div class="aktionen">${[...picks,...near].slice(0,3).map(button).join("")||T("Keine offenen Vorschläge","No suggestions left")}</div>`;
    const n=visible.filter(o=>checks[o.id]===1).length;
    $("#review-count").textContent=T("Prüfliste öffnen · Ingame bestätigt","Review list · Confirmed in game")+" "+n+" / "+visible.length;
    const f=+$("#review-filter").value;
    const list=visible.filter(o=>f===4?!o.p&&!["ohne-ort","mehrere"].includes(o.lage):f===5?o.shift>=100:f===6?o.access?.[0]===0:f===7?o.shift===null:(checks[o.id]||0)===f);
    if(offset>=list.length)offset=0;
    $("#review-list").innerHTML=`<p>${list.length?offset+1+"–"+Math.min(offset+10,list.length)+" / "+list.length:"0"}</p><div class="aktionen">${list.slice(offset,offset+10).map(button).join("")}</div>
      <div class="aktionen"><button class="btn klein" id="rev-prev" ${offset?"":"disabled"}>← ${T("Zurück","Back")}</button><button class="btn klein" id="rev-next" ${offset+10<list.length?"":"disabled"}>${T("Weiter","Next")} →</button></div>`;
    $("#rev-prev").onclick=()=>{offset-=10;refresh();};
    $("#rev-next").onclick=()=>{offset+=10;refresh();};
  }
  function mount(){offset=0;$("#review-filter").onchange=mount;refresh();}
  return {panel,mount,clean,field,bind,usable};
})();
