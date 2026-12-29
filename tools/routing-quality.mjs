// Read-only audit. Run: node routing-quality.mjs /path/to/leonida-guide
// Optional: --worker /path/to/road-worker.js for candidate tests.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import vm from 'node:vm';
const root=path.resolve(process.argv[2]||'.');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const worker=process.argv.includes('--worker')?fs.readFileSync(process.argv[process.argv.indexOf('--worker')+1],'utf8'):read('public/road-worker.js');
const mod={exports:{}};
vm.runInNewContext(worker+'\n;module.exports.debug={allowed,snap,crossesWater,waterPath,waterStop,waterPoint,speed};',{module:mod,atob});
const {network,plan,solve,prepare,debug}=mod.exports;
const {allowed,snap,crossesWater,waterPath,waterStop,waterPoint,speed}=debug;
const g=network(JSON.parse(read('public/roads-20261217.json')));
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of 'data gebiete funde community orte positionen data-en nachtrag lage sammelziele dezember atlas-data field-notes compass-data ortsbezug access'.split(' '))vm.runInContext(read('public/'+f+'.js'),ctx);
const os=ctx.LH.ORTE.filter(o=>o.p),start=os.findIndex(o=>o.id==='jason-haus');
const count=(items,fn)=>items.reduce((s,v)=>s+Number(Boolean(fn(v))),0);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Alternate endpoint candidates from the existing snapshot only; no map scraping/new edges.
function alternative(p,opt,out,back,roundtrip=false){
 let best=null,score=Infinity;
 const cell=x=>Math.floor(x/100);
 for(let x=cell(p[0]-180);x<=cell(p[0]+180);x++)for(let y=cell(p[1]-180);y<=cell(p[1]+180);y++){
  for(const e of g.tiles.get(x*65536+y)||[]){
   if(!allowed(e,opt))continue;
   const a=g.nodes[e.a],b=g.nodes[e.b],dx=b[0]-a[0],dy=b[1]-a[1];
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
   const point=[a[0]+t*dx,a[1]+t*dy],gap=dist(point,p);
   const rank=gap+(e.kind===7?12:e.kind<=1&&gap>8?22:0);
   if(rank>=score||gap>180||crossesWater(g.land,p,point,gap))continue;
   const forward=opt.mode==='walk'||e.flags&1,reverse=opt.mode==='walk'||e.flags&2;
   const endpoint=t<=1e-8?e.a:t>=1-1e-8?e.b:null;
   const from=endpoint===null?(forward&&Number.isFinite(out[e.a])||reverse&&Number.isFinite(out[e.b])):Number.isFinite(out[endpoint]);
   const to=endpoint===null?(forward&&Number.isFinite(back[e.b])||reverse&&Number.isFinite(back[e.a])):Number.isFinite(back[endpoint]);
   if(!from||roundtrip&&!to)continue;
   score=rank;best={gap,point,name:e.name,kind:e.kind,score};
  }
 }
 return best;
}
const summary={roads:g.edges.length,nodes:g.nodes.length,places:os.length,total:ctx.LH.ORTE.length,modes:{}};
for(const mode of ['fast','walk','cycle']){
 const opt={mode},graph=prepare(g,os.map(o=>o.p),opt),s=graph.stops[start].id;
 const reverse=graph.nodes.map(()=>[]);
 graph.adj.forEach((arcs,i)=>arcs.forEach(({to,edge,m})=>reverse[to].push({to:i,edge,m})));
 const out=solve(graph,s,null,opt),back=solve({...graph,adj:reverse},s,null,opt);
 const access=count(graph.stops,v=>v),outbound=count(graph.stops,v=>v&&Number.isFinite(out[v.id])),inbound=count(graph.stops,v=>v&&Number.isFinite(back[v.id]));
 const roundtrip=count(graph.stops,v=>v&&Number.isFinite(out[v.id])&&Number.isFinite(back[v.id]));
 const statusIdx=['fast','walk','cycle'].indexOf(mode);
 const mismatch=[];
 const alt=[];
 for(let i=0;i<os.length;i++){
  const o=os[i],v=graph.stops[i],status=v?Number.isFinite(out[v.id])&&Number.isFinite(back[v.id])?2:1:0;
  if(o.access?.[statusIdx]!==status)mismatch.push({id:o.id,actual:status,stored:o.access?.[statusIdx]??null});
  // Audit nearest-snap route misses where a farther endpoint on an already connected road exists.
  if(v&&!Number.isFinite(out[v.id])){
   const a=alternative(o.p,opt,out,back,true);
   if(a)alt.push({id:o.id,name:o.n,p:o.p,nearest:{gap:Math.round(v.gap),name:v.edge.name},alternate:{...a,gap:Math.round(a.gap)}});
  }
 }
 // Verify independently that A* results agree with Dijkstra on reachable endpoints,
 // for both shortest and fastest variants (current actual graph, deterministic sample).
 const targets=graph.stops.map((v,i)=>[v,i]).filter(([v,i])=>v&&i!==start&&Number.isFinite(out[v.id]));
 const chosen=Array.from({length:Math.min(12,targets.length)},(_,i)=>targets[Math.floor(i*targets.length/Math.min(12,targets.length))]);
 let aStar=0;
 for(const short of [false,true]){
  const o={mode,short},exact=solve(graph,s,null,o);
  for(const [v] of chosen){
   const route=solve(graph,s,v.id,o); assert.ok(route);
   const weight=route.reduce((sum,a)=>sum+(short?a.m:a.m/speed(a.edge,o)),0);
   assert.ok(Math.abs(weight-exact[v.id])<1e-6,'A* vs Dijkstra');
   assert.ok(route.every(a=>allowed(a.edge,o)),'Filtered arc');
   aStar++;
  }
 }
 summary.modes[mode]={eligibleEdges:count(g.edges,e=>allowed(e,opt)),access,outbound,inbound,roundtrip,accessSnapshotMismatches:mismatch.length,mismatchExamples:mismatch.slice(0,10),nearerDisconnectedAlternateRoundTrip:alt.length,examples:alt.slice(0,6),astarComparisons:aStar};
}
// Boat-grid topology audit: counts wet cells and labels all 4-connected components.
// Worker disallows diagonal corner-cutting, so 4-neighbor components are equivalent.
const N=3e6,W=1500,H=2000;
assert.equal(g.land.length,375000,'terrain raster size');
const wet=i=>i>=0&&i<N&&!(g.land.charCodeAt(i>>3)&(1<<(i&7)));
const labels=new Int32Array(N),queue=new Int32Array(N);let comp=0,wetCount=0;const sizes=[0];
for(let i=0;i<N;i++){
 if(labels[i]||!wet(i))continue;
 const label=++comp;let head=0,tail=1;queue[0]=i;labels[i]=label;
 while(head<tail){const k=queue[head++],x=k%W,y=(k/W)|0;
  const visit=n=>{if(!labels[n]&&wet(n)){labels[n]=label;queue[tail++]=n;}};
  if(x>0)visit(k-1);if(x<W-1)visit(k+1);if(y>0)visit(k-W);if(y<H-1)visit(k+W);
 }
 sizes.push(tail);wetCount+=tail;
}
const max=sizes.reduce((a,b,i)=>b>sizes[a]?i:a,0);
const stops=os.map(o=>waterStop(wet,o.p));
let nearestOnSmallAlternateOcean=0;const boatExamples=[];
for(let i=0;i<stops.length;i++){
 const s=stops[i];if(!s||labels[s.id]===max)continue;
 const p=os[i].p, x=Math.floor((p[0]+11000)/10),y=Math.floor((11000-p[1])/10);let best=Infinity;
 for(let j=Math.max(0,y-22);j<=Math.min(H-1,y+22);j++)for(let k=Math.max(0,x-22);k<=Math.min(W-1,x+22);k++)if(labels[j*W+k]===max){const gap=dist(p,waterPoint(j*W+k));if(gap<=220&&gap<best)best=gap;}
 if(best<Infinity){nearestOnSmallAlternateOcean++;if(boatExamples.length<6)boatExamples.push({id:os[i].id,name:os[i].n,gap:Math.round(s.gap),component:sizes[labels[s.id]],alternateGap:Math.round(best)});}
}
summary.boat={wetCells:wetCount,components:comp,largestComponentCells:sizes[max],nearWater:count(stops,Boolean),nearestOnLargest:count(stops,s=>s&&labels[s.id]===max),nearestOnSmallAlternateLargest:nearestOnSmallAlternateOcean,examples:boatExamples};
// Independent synthetic water test (does not add anything to game data): no crossing a corner.
const a=500*W+500,b=a+W+1,wetPair=i=>i===a||i===b;
assert.equal(waterPath(wetPair,{id:a},{id:b}).error,'disconnected');
const wetSquare=i=>[a,a+1,a+W,b].includes(i);
assert.ok(Math.abs(waterPath(wetSquare,{id:a},{id:b}).meters-Math.sqrt(2)*10)<1e-9);
console.log(JSON.stringify(summary,null,2));
