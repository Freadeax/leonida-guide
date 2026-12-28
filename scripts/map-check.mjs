import assert from "node:assert/strict";
export async function checkMap(page,url) {
  const test = (fn,arg) => page.evaluate(fn,arg);
  const click = selector => page.locator(selector).click({timeout:4500});
  await page.waitForSelector("#k-koord",{timeout:5000});
  // Die Sprache darf weder die Nummernroute noch Fahrzeughehler in eine andere Legendenzeile verschieben.
  assert.equal(await test(()=>{
    const ids=new Map(LH.ORTE.map(o=>[o.id,o]));
    for(const [,id] of LH.FLAMINGO_ROUTE){
      const o=ids.get(id);
      if(!o || LH_LEGENDE.zeile(o)[0]!=="erk" || LH_LEGENDE.zeile(o)[3]!=="vogel") return id;
    }
    for(const id of ["moses","dienst-randy-high-end-autos-balsero"]){
      const o=ids.get(id);
      if(!o || LH_LEGENDE.zeile(o)[0]!=="ueber" || LH_LEGENDE.zeile(o)[3]!=="auto") return id;
    }
    return "ok";
  }),"ok");
  assert.equal(await test(()=>{
    const X=LeonidaXY;
    const projected=KARTE.map.project(ll(0,0),0);
    if(projected.x!==512 || projected.y!==512) return "origin";
    for(const o of LH.ORTE.filter(o=>o.p)){
      const [x,y]=o.p;
      if(!X.valid(o.p) || X.cell(X.parse(X.cell(o.p)).p)!==X.cell(o.p)) return o.id;
      for(const z of [-2,0,3.5,6,8]){
        const v=KARTE.map.project(ll(x,y),z);
        if(v.x!==(512+x/32)*2**z || v.y!==(512-y/32)*2**z ||
          X.distance(X.point(KARTE.map.unproject(v,z)),o.p)>0) return o.id;
      }
    }
    for(let i=0;i<18;i++)for(let j=1;j<=23;j++){
      const label=String.fromCharCode(65+i)+String(j).padStart(2,"0");
      if(X.cell(X.parse(label).p)!==label)return label;
    }
    if(X.parse("111111,90")?.error!==true || X.parse("X 4 Y -3").p.join()!=="4,-3" ||
       X.parse("https://map.gtadb.org/#VI,-2354,-5532,5").p.join()!=="-2354,-5532")return "parse";
    return "ok";
  }),"ok");
  await page.fill("#k-suche","−2354, −5532");
  await page.press("#k-suche","Enter");
  await page.waitForFunction(()=>LeonidaXY.point(KARTE.map.getCenter()).join()==="-2354,-5532",null,{timeout:3500});
  await click("#k-koord");
  assert.match(await page.textContent("#xy-pos"),/J18/);
  await click("#xy-toggle");
  assert.equal(await page.isVisible("#xy-grid"),true);
  await click("#xy-measure");
  await page.fill("#xy-input","-2054,-5132");
  await page.press("#xy-input","Enter");
  assert.match(await page.textContent("#xy-note"),/500 .*37°/);
  await click("#xy-add");await click("#xy-clear");
  await click("#xy-save");
  await page.fill('#dlg [data-i="0"]',"Pin test");await click('#dlg [data-a="1"]');
  await page.waitForSelector(".kx-pop [data-pa=info]",{timeout:4000});
  assert.equal(await test(()=>P().eigen.at(-1).x),-2054);
  await click(".kx-pop [data-pa=info]");await click('[data-a="edit"]');
  await page.fill('#dlg [data-i="1"]',"0, 0");await click('#dlg [data-a="1"]');
  assert.equal(await test(()=>P().eigen.at(-1).x),0);
  await click('#blatt [data-a="del"]');await click('#dlg [data-a="1"]');
  assert.equal(await test(()=>P().eigen.length),0);
  await test(()=>{
    const level=$("#kx-ung");
    level.value="exact";level.dispatchEvent(new Event("change"));
  });
  assert.equal(await test(()=>$("#kx-sum").textContent.includes(String(LH.ORTE.filter(o=>o.p&&o.g===2).length))),true);
  await test(()=>{KARTE.tools.open(true);$("#xy-reset").click();KARTE.tools.open(false);zeigeAufKarte("jason-haus");});
  await click(".kx-pop [data-pa=tour]");
  assert.equal(await test(()=>tourIds().includes("jason-haus")),true);
  await click(".kx-pop [data-pa=tour]");
  assert.equal(await test(()=>tourIds().includes("jason-haus")),false);
  await click(".kx-pop [data-pa=done]");
  assert.equal(await test(()=>istDone("o:jason-haus")),true);
  await test(()=>{KARTE.map.closePopup();$("#kx-gef").click();});
  assert.equal(await test(()=>$("#kx-sum").textContent.includes(String(LH.ORTE.filter(o=>o.p).length-1))),true);
  await page.goto(url+"?xy=-2354,-5532&z=6#karte");
  await page.waitForSelector("#k-koord",{timeout:5000});
  assert.equal(await test(()=>[...LeonidaXY.point(KARTE.map.getCenter()),KARTE.map.getZoom()].join()),"-2354,-5532,6");
}
