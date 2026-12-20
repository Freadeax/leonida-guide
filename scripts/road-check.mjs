import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const mod={exports:{}};
vm.runInNewContext(fs.readFileSync("public/road-worker.js","utf8"),{module:mod,atob});
const {network,plan,solve,prepare}=mod.exports;
const fake=(flags,kind=2,land="")=>network({version:1,land,names:["A","B"],
  xyz:[0,0,0,1000,0,0,500,-500,100,500,500,100],
  edges:[0,1,kind,0,30,flags,2,3,kind,1,30,3]});
const road=fake(1);
const leg=(g,x,y,opt)=>plan(g,[x,y],opt).legs[0];
assert.equal(leg(road,[10,0],[90,0]).meters,80);
assert.equal(leg(road,[90,0],[10,0]).error,"disconnected");
assert.equal(leg(road,[10,0],[50,35]).error,"disconnected");
assert.equal(leg(road,[10,0],[1000,0]).error,"access");
assert.equal(leg(road,[10,0],[10,0]).meters,0);
assert.equal(leg(fake(3,2,"AA=="),[0,30],[10,0]).error,"access");
for(const [kind,opt] of [[5,{paved:true}],[7,{publicOnly:true}],[0,{noHighway:true}]]){
  assert.equal(leg(fake(3,kind),[0,0],[9,0],opt).error,"access");
}
const points=[0,80,20,100].map(x=>[x,0]);
assert.equal(plan(road,points,{optimize:true}).order.join(),"0,2,1,3");
assert.equal(plan(road,points.reverse(),{optimize:true}).error,"optimization");
const many=[0,3,2,1,4,5,6,7,8,9,10,11,12].map(x=>[x,0]);
assert.equal(plan(fake(3),many,{optimize:true}).order.join(),"0,3,2,1,4,5,6,7,8,9,10,11,12");
const data=JSON.parse(fs.readFileSync("public/roads-20261217.json"));
const graph=network(data);
assert.equal(graph.nodes.length,65483);
assert.equal(graph.edges.length,72902);
assert.ok(graph.edges.every(e=>e.speed<=45&&e.speed>0));
const a=[-2354,-5532],b=[-1249,1187];
const fast=leg(graph,a,b),short=leg(graph,a,b,{short:true});
assert.ok(fast.seconds<short.seconds&&short.meters<fast.meters);
assert.equal(Math.round(fast.meters),8466);
assert.equal(Math.round(short.meters),7862);
for(const opt of [{},{short:true},{noHighway:true}]){
  const g=prepare(graph,[a,b],opt),[start,end]=g.stops.map(s=>s.id);
  const exact=solve(g,start,null,opt)[end];
  const l=leg(graph,a,b,opt);
  if(!Number.isFinite(exact)){assert.equal(l.error,"disconnected");continue;}
  assert.ok(Math.abs((opt.short?l.meters:l.seconds)-exact)<1e-6);
  assert.ok(Math.abs(l.steps.reduce((s,x)=>s+x.m,0)-l.meters)<1e-6);
}
assert.equal(plan(graph,[a,b,null,a]).legs.filter(l=>l.error).length,2);
console.log("Routing OK · 65 483 Knoten · 72 902 Straßenabschnitte");
const batch=plan(road,[[0,0],[90,0],[15,0],null,[50,35],[35,0]],{collect:2});
assert.equal(batch.order.join(),"0,2,5");
assert.equal(batch.unavailable,1);
assert.equal(batch.unselected,2);
assert.equal(plan(road,[null,[10,0]],{collect:3}).error,"origin");
assert.equal(plan(road,[[90,0],[10,0]],{collect:3}).legs.length,0);
assert.equal(leg(road,[90,0],[10,0],{mode:"walk"}).meters,80);
assert.equal(leg(road,[90,0],[10,0],{mode:"cycle"}).error,"disconnected");
assert.equal(leg(road,[10,0],[40,0],{mode:"cycle"}).seconds,6);
assert.equal(leg(road,[0,0],[270,360],{mode:"air"}).seconds,10);
const grid=Buffer.alloc(375000,255);
const wet=(x,y)=>{const i=y*1500+x;grid[i>>3]&=~(1<<(i&7));};
wet(500,500);wet(501,500);wet(502,500);wet(503,501);
const sea={land:grid.toString("latin1")};
assert.equal(leg(sea,[-5995,5995],[-5975,5995],{mode:"boat"}).meters,20);
assert.equal(leg(sea,[-5995,5995],[-5965,5985],{mode:"boat"}).error,"disconnected");
assert.equal(leg(sea,[-5995,5995],[0,0],{mode:"boat"}).error,"access");
