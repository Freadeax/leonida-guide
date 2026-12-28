// Read-only baseline regression, no candidate required.
// node current-limitations-regression.mjs /path/to/leonida-guide
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import vm from 'node:vm';
const root=path.resolve(process.argv[2]||'.');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const m={exports:{}};vm.runInNewContext(read('public/road-worker.js')+'\nmodule.exports.debug={waterStop,waterPoint,waterPath}',{module:m,atob});
const {network,plan,debug}=m.exports,{waterStop,waterPoint,waterPath}=debug;
const g=network(JSON.parse(read('public/roads-20261217.json')));
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of 'data gebiete funde community orte positionen data-en nachtrag lage sammelziele dezember atlas-data field-notes compass-data'.split(' '))vm.runInContext(read('public/'+f+'.js'),ctx);
const find=id=>{const o=ctx.LH.ORTE.find(v=>v.id===id);assert.ok(o?.p,id);return o.p;};
// Actual existing road graph: nearest approach to Chip's Body Shop is disconnected
// for walk and cycle; a 5 m farther point on Lemon Street routes successfully.
const jason=find('jason-haus'),chips=find('kl-chips'),alternate=[-2951.357678033751,-6436.647587703942];
for(const mode of ['walk','cycle']){
 const near=plan(g,[jason,chips],{mode});assert.equal(near.legs[0].error,'disconnected');
 assert.ok(Math.abs(near.stops[1].gap-29.60557379953976)<1e-6);
 const connected=plan(g,[jason,alternate],{mode});assert.ok(!connected.legs[0].error);
 assert.ok(Math.abs(connected.legs[0].meters-1688.6161358333884)<1e-6);
 assert.ok(Math.hypot(alternate[0]-chips[0],alternate[1]-chips[1])<35);
 console.log(mode,'nearest=disconnected; alternate existing road distance',connected.legs[0].meters);
}
// Boat: nearest cells for these two documented existing places are disconnected;
// a 4.81 m larger unverified access gap reaches a water cell connected to the second point.
const brian=find('brian-lockup'),cal=find('c-cals-angel-challenge-stoplight-parrotfis');
const wet=i=>i>=0&&i<3000000&&g.land.length===375000&&!(g.land.charCodeAt(i>>3)&(1<<(i&7)));
const nearest=plan(g,[brian,cal],{mode:'boat'});
assert.equal(nearest.legs[0].error,'disconnected');
const alt=2511847,point=waterPoint(alt),dest=waterStop(wet,cal);
assert.ok(wet(alt));assert.ok(Math.hypot(point[0]-brian[0],point[1]-brian[1])<=220);
const route=waterPath(wet,{id:alt},dest);
assert.ok(!route.error);assert.ok(Math.abs(route.meters-194.8528137423857)<1e-6);
// Expand every compressed segment into grid steps; check water and diagonal no-corner-cut.
const id=([x,y])=>Math.round((10995-y)/10)*1500+Math.round((x+10995)/10);
let length=0;
for(let i=1;i<route.line.length;i++){
 const a=route.line[i-1],b=route.line[i],dx=Math.sign(b[0]-a[0])*10,dy=Math.sign(b[1]-a[1])*10;
 let p=[...a],guard=0;assert.ok(wet(id(p)));
 while(p[0]!==b[0]||p[1]!==b[1]){
  assert.ok(++guard<3000000,'line not on 10m grid');
  if(dx&&dy){assert.ok(wet(id([p[0]+dx,p[1]])));assert.ok(wet(id([p[0],p[1]+dy])));}
  p=[p[0]+dx,p[1]+dy];assert.ok(wet(id(p)),'route over land');length+=Math.hypot(dx,dy);
 }
}
assert.ok(Math.abs(length-route.meters)<1e-6);
console.log('boat nearest=disconnected; alternate existing water grid distance',route.meters,'(no land cells crossed)');
console.log('Baseline limitations reproduced; no repo files written');
