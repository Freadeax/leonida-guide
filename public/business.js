"use strict";
const Business=(()=>{
  const T=say,usd=v=>v.toLocaleString(LOC,{maximumFractionDigits:0})+" $";
  const carIds=new Set(LH.REQUEST_CARS.map(c=>c[0]));
  const fields=["cash","goal","price","cost","repair","bonus","minutes","reserve","damage","method","outlay","runs","wait","fixed"];
  const clean=x=>{
    const obj={};
    for(const k of fields){
      const v=Number(x?.[k]);
      obj[k]=Number.isFinite(v)?Math.min(k==="damage"?100:k==="minutes"?1440:999999999,Math.max(0,Math.floor(v))):k==="minutes"?15:k==="runs"?3:0;
    }
    obj.car=carIds.has(x?.car)?x.car:LH.REQUEST_CARS[0][0];
    obj.channel=["Randy","Moses","Pay ’n’ Spray"].includes(x?.channel)?x.channel:"Randy";
    obj.sold=cleanTour(x?.sold).filter(id=>carIds.has(id));
    return obj;
  };
  function calc(b){
    const net=Math.round(b.price*(1-b.damage/100))+b.bonus-b.cost-b.repair;
    const gap=Math.max(0,b.goal+b.reserve-b.cash);
    return {net,gap,cycles:gap===0?0:net>0?Math.ceil(gap/net):null,hour:b.minutes?net*60/b.minutes:null};
  }
  function panel(mode){
    const b=clean(P().business),cars=mode==="cars";
    const field=(k,de,en)=>`<label>${T(de,en)}<input type="number" min="0" max="${k==="damage"?100:k==="minutes"?1440:999999999}" step="1" class="feld" inputmode="numeric" data-biz="${k}" value="${b[k]}"></label>`;
    const select=(k,de,en,values)=>`<label>${T(de,en)}<select class="feld" data-biz="${k}">${values.map(([id,n])=>`<option value="${esc(id)}" ${String(b[k])===String(id)?"selected":""}>${esc(n)}</option>`).join("")}</select></label>`;
    const step=(de,en,body)=>`<fieldset class="biz-step"><legend>${T(de,en)}</legend>${body}</fieldset>`;
    return `<section class="road-card business" id="biz-${mode}" data-noi18n>
      <div class="road-head"><b>${cars?T("Verkauf kalkulieren","Plan a sale"):T("Sparziel und Rücklage","Savings and reserve")}</b>
      <a href="#${cars?"geld":"autos"}">${cars?T("Zum Budget","Budget"):T("Zum Verkauf","Vehicle sale")} ↗</a></div>
      ${step("Dein Ziel","Your target",`<div class="collection-grid biz-drei">${field("cash","Guthaben $","Cash $")}${field("goal","Kaufziel $","Purchase $")}${field("reserve","Rücklage $","Reserve $")}</div>`)}
      ${cars?`${step("Fahrzeug und Abnehmer","Vehicle and buyer",`<div class="collection-grid">${select("channel","Abnehmer","Buyer",["Randy","Moses","Pay ’n’ Spray"].map(n=>[n,n]))}
      ${select("car","Wunschlisten-Kandidat","Wishlist candidate",LH.REQUEST_CARS.map(([id,n])=>[id,n]))}</div>
      <div class="biz-place"></div>`)}
      ${step("Angebot","Offer",`<div class="collection-grid biz-drei">${field("price","Basis $","Base $")}${field("damage","Abzug in %","Deduction %")}${field("bonus","Bonus $","Bonus $")}</div>`)}
      ${step("Aufwand","Costs and time",`<div class="collection-grid biz-drei">${field("cost","Beschaffung $","Acquisition $")}${field("repair","Reparatur $","Repair $")}${field("minutes","Aufwand in Min.","Time in minutes")}</div>`)}`:
      step("Einnahme je Durchgang","Income per run",`<div class="collection-grid">${select("method","Methode","Method",LH.GELD.map((m,i)=>[i,m.n]).filter(([i])=>!S.einst.strict||canReveal(LH.GELD[i])))}${field("outlay","Kosten je Durchgang $","Cost per run $")}${field("minutes","Minuten je Durchgang","Minutes per run")}</div>`)}
      <div class="biz-results" aria-live="polite"></div>
      <details class="model"><summary>${T("Szenarien vergleichen","Compare scenarios")}</summary>
      <div class="collection-grid">${field("runs","Durchgänge","Runs")}${field("wait","Pause dazwischen (min)","Break between runs (min)")}${field("fixed","Einmalige Kosten $","One-time costs $")}</div>
      <div class="scenarios"></div></details>
      <small class="biz-status"></small></section>`;
  }
  function mount(mode){
    const root=$("#biz-"+mode),b=clean(P().business),cars=mode==="cars";
    const method=$('[data-biz="method"]',root);
    if(method)b.method=+method.value;
    function change(save){
      const m=LH.GELD[b.method]||LH.GELD[0];
      const {net,gap,cycles,hour}=calc(cars?b:{...b,price:m.e,damage:0,repair:0,bonus:0,cost:b.outlay});
      const [id,n,x,y,image]=LH.REQUEST_CARS.find(c=>c[0]===b.car);
      const randy=cars&&b.channel==="Randy";
      if(cars){
        $('[data-biz="car"]',root).closest("label").hidden=!randy;
        const place=$(".biz-place",root);
        const gate=randy?"m3-21":b.channel==="Moses"?"m2-7":"m3-1";
        if(randy){
          place.innerHTML=`<div class="aktionen"><button class="btn klein" data-target>${T("Möglicher Fundort","Possible location")} · ${LeonidaXY.cell([x,y])}</button>
          <button class="btn klein" data-sold aria-pressed="${b.sold.includes(id)}">${b.sold.includes(id)?T("✓ Abgegeben","✓ Delivered"):T("Als abgegeben markieren","Mark delivered")}</button></div>
          <small>${b.sold.length} / ${LH.REQUEST_CARS.length} · ${T("Community-Liste. Prüfe Randys aktuelle Anfrage im Spiel. Zustand und Bonus variieren.","Community list. Check Randy’s current request in game. Condition and bonus vary.")} <a href="https://www.powerpyx.com/gta-6-randys-wish-list-car-locations-walkthrough/" target="_blank" rel="noopener">PowerPyx</a></small>
          <small>${Atlas.source(id,image)} · ${Atlas.credit} · ${T("Position umgerechnet","Position converted")}</small>`;
          $("[data-target]",place).onclick=()=>{KARTE.pendingXY={p:[x,y],z:5};gehe("karte");};
          $("[data-sold]",place).onclick=()=>{b.sold=b.sold.includes(id)?b.sold.filter(k=>k!==id):[...b.sold,id];change(true);};
        }else{
          const target=b.channel==="Moses"?"moses":"paynspray-laperle";
          place.innerHTML=`<button class="btn klein" data-place="${target}">${esc(ORT[target].n)}</button>`;
        }
        const rule=randy?T("Prüfe Wunschliste und Fahrzeugzustand. Ein Auftrag ist keine wiederholbare Einnahme.","Check the wish list and vehicle condition. Requests are one-time income."):b.channel==="Moses"?T("Prüfe vor der Anfahrt, dass das Fahrzeug keinen Tracker hat.","Check that the vehicle has no tracker before driving there."):T("Nach der Freischaltung für Standard-Tracker geeignet. Angebot vor der Reparatur vergleichen.","After unlocking, supports standard trackers. Compare offers before repairing.");
        place.insertAdjacentHTML("afterbegin",Atlas.requirement(gate)+`<small>${rule} <a href="https://www.gtabase.com/gta-6/articles/how-to-sell-cars-and-other-vehicles-in-gta-6" target="_blank" rel="noopener">GTABase ↗</a></small>`);
      }
      const stat=(label,value)=>`<div><small>${label}</small><b>${value}</b></div>`;
      $(".biz-results",root).innerHTML=`<div class="atlas-band">
        ${stat(T("Netto","Net"),usd(net))}${stat(T("Zum Ziel fehlen","Shortfall"),usd(gap))}${randy?stat(T("Nach Verkauf","After sale"),usd(b.cash+net)):stat(T("Pro Stunde","Per hour"),hour===null?"—":usd(hour))}</div>
        <p>${!gap?T("Ziel samt Reserve erreicht.","Target and reserve reached."):randy?T("Rest nach einmaligem Verkauf","Gap after a single sale")+" · "+usd(Math.max(0,gap-net)):cycles===null?T("Kein positiver Ertrag.","No positive income."):`${cycles} × · ${b.minutes?(cycles*b.minutes).toLocaleString(LOC)+" min":"—"}`}</p>
        <small>${cars?T("Eigene Schätzung. Grundangebot nach Abzug plus Bonus, abzüglich Beschaffung und Reparatur. Beträge bleiben beim Modellwechsel für Vergleiche erhalten.","Estimate using your figures. Adjusted offer plus bonus less acquisition and repairs. Figures persist for comparisons."):esc(m.w)+" · "+T("Modell mit dem Guide-Mittelwert. Wiederholbarkeit, Limits und Wartezeiten selbst berücksichtigen.","Based on guide estimates. Check repeatability, limits and cooldowns.")}</small>${cars?"":quellenHtml(m.src)}`;
      const count=randy?1:Math.min(999,Math.max(1,b.runs));
      const span=count*b.minutes+(count-1)*b.wait;
      $(".scenarios",root).innerHTML=`<small>${randy?T("Randy zählt einmal.","Randy counts once."):T("Modell für 1–999 Durchgänge. Wiederholbarkeit im Spiel prüfen.","Model for 1–999 runs. Verify repeatability in game.")} ${count} × · ${span} min · ${T("nach Einmalkosten","after one-time costs")}</small>`+
        [80,100,120].map(p=>{
          const gross=cars?Math.round(b.price*(1-b.damage/100)):m.e;
          const profit=(net+Math.round(gross*(p-100)/100))*count-b.fixed;
          const balance=b.cash+profit;
          return `<div class="scenario"><b>${p}%</b><span>${T("Netto","Net")} ${usd(profit)}</span><span>${T("Restziel","Shortfall")} ${usd(Math.max(0,b.goal+b.reserve-balance))}</span></div>`;
        }).join("")+`<small>${T("Nur das Angebot nach Schaden oder der Ertrag je Runde variiert. Bonus und Ausgaben bleiben gleich.","Only the offer after damage or per-run income varies. Costs and bonus stay fixed.")}</small>`;
      if(save){P().business={...b};$(".biz-status",root).textContent=speichern()?T("Im Profil gespeichert","Saved to profile"):T("Speichern fehlgeschlagen","Save failed");}
    }
    for(const input of $$("[data-biz]",root)){
      input.oninput=()=>{
        if(!input.validity.valid)return;
        const k=input.dataset.biz;
        b[k]=fields.includes(k)?Number(input.value):input.value;change(true);
      };
      input.onchange=()=>{if(!input.validity.valid||input.value==="")input.value=b[input.dataset.biz];};
    }
    change(false);
  }
  return {mount,panel,clean,calc};
})();
