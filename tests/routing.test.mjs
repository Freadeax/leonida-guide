// Ausgelieferter Router (public/road-worker.js): Standardverhalten und Opt-in „alternativeAccess“.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const mod={exports:{}};
vm.runInNewContext(fs.readFileSync('public/road-worker.js','utf8'),{module:mod,atob});
const {network,plan}=mod.exports;
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
// Künstliche Testdaten: Straße 0→1 (100 m) und daneben ein nicht verbundenes Stück 2–3.
const raw={version:1,land:'',names:['verbunden','isoliert'],xyz:[0,0,0,1000,0,0,500,50,0,600,50,0],edges:[0,1,2,0,30,3,2,3,2,1,30,3]};
const alt=mode=>({mode,alternativeAccess:true});
for(const mode of ['walk','cycle']){
  test(`${mode}: ohne Schalter bleibt der nächste Straßenpunkt maßgeblich`,()=>{
    const r=plan(network(raw),[[0,0],[60,5]],{mode});
    assert.equal(r.legs[0].error,'disconnected');
    assert.equal(r.stops[1].alternativeAccess,undefined);
  });
  test(`${mode}: Schalter wählt eine vorhandene verbundene Straße, ohne Weg zum Ort zu erfinden`,()=>{
    const r=plan(network(raw),[[0,0],[60,5]],alt(mode));
    assert.equal(r.stops[1].alternativeAccess,true);
    assert.equal(r.stops[1].gap,5);
    assert.equal(r.legs[0].meters,60);
    assert.equal(r.legs[0].line.at(-1).join(),'60,0');
  });
  test(`${mode}: Schalter ändert verbundene Ziele, Mehrstopptouren und Filter nicht`,()=>{
    const g=network(raw);
    for(const points of [[[0,0],[30,0]],[[0,0],[60,5],[80,0]]])same(plan(g,points,alt(mode)),plan(g,points,{mode}));
    const priv=network({...raw,edges:[0,1,7,0,30,3,2,3,2,1,30,3]}),opt={mode,publicOnly:true},points=[[0,0],[60,5]];
    same(plan(priv,points,{...opt,alternativeAccess:true}),plan(priv,points,opt));
  });
  test(`${mode}: keine Zufahrt außerhalb von 180 m`,()=>{
    const far=network({...raw,xyz:[0,0,0,1000,0,0,500,2500,0,600,2500,0]});
    assert.equal(plan(far,[[0,0],[60,250]],alt(mode)).legs[0].error,'disconnected');
  });
}
test('Rad: andere Zufahrt hält die Einbahnrichtung ein, zu Fuß gilt sie nicht',()=>{
  const oneWay=network({...raw,edges:[0,1,2,0,30,1,2,3,2,1,30,3]});
  assert.equal(plan(oneWay,[[0,0],[60,5]],alt('cycle')).legs[0].meters,60);
  assert.equal(plan(oneWay,[[100,0],[60,5]],alt('cycle')).legs[0].error,'disconnected');
  assert.equal(plan(oneWay,[[100,0],[60,5]],alt('walk')).legs[0].meters,40);
});
test('Auto, Boot und Luftlinie ignorieren den Schalter',()=>{
  const g=network(raw),points=[[0,0],[60,5]];
  for(const mode of ['fast','short','boat','air'])same(plan(g,points,alt(mode)),plan(g,points,{mode}));
});
test('Straßennetz: Jason → Chip’s Body Shop nur mit anderer Zufahrt erreichbar',()=>{
  const g=network(JSON.parse(fs.readFileSync('public/roads-20261217.json','utf8')));
  const points=[[-2354,-5532],[-2976,-6461]];
  for(const mode of ['walk','cycle']){
    const before=plan(g,points,{mode}),r=plan(g,points,alt(mode));
    assert.equal(before.legs[0].error,'disconnected');
    assert.equal(r.stops[1].alternativeAccess,true);
    assert.ok(r.stops[1].gap>before.stops[1].gap&&r.stops[1].gap<=180);
    assert.ok(r.legs[0].meters>0&&r.legs[0].steps.length>0);
    same(plan(g,points,{mode}),before); // Netz bleibt nach der Suche unverändert
  }
});
