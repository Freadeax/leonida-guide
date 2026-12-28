"use strict";
// GTADB game metres, east/north/up. Only shared node IDs create intersections.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],(a[2]||0)-(b[2]||0));
const compass=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI;
const delta=(a,b)=>((b-a+540)%360)-180;
const bucket=(x,y)=>x*65536+y;
const cell=x=>Math.floor(x/100);
function network(data){
  if(data.version!==1)throw Error("graph");
  const nodes=[],adj=[],tiles=new Map(),edges=[];
  const land=atob(data.land);
  for(let i=0;i<data.xyz.length;i+=3){
    nodes.push([data.xyz[i]/10,data.xyz[i+1]/10,data.xyz[i+2]/10]);adj.push([]);
  }
  for(let i=0;i<data.edges.length;i+=6){
    const [a,b,kind,name,mph,flags]=data.edges.slice(i,i+6);
    const p=nodes[a],q=nodes[b],m=dist(p,q);
    const edge={a,b,kind,name:data.names[name],flags,speed:(mph||20)*0.44704,m};
    if(flags&1)adj[a].push({to:b,edge,m});
    if(flags&2)adj[b].push({to:a,edge,m});
    edges.push(edge);
    for(let x=cell(Math.min(p[0],q[0]));x<=cell(Math.max(p[0],q[0]));x++)
      for(let y=cell(Math.min(p[1],q[1]));y<=cell(Math.max(p[1],q[1]));y++){
        const key=bucket(x,y);
        if(!tiles.has(key))tiles.set(key,[]);
        tiles.get(key).push(edge);
      }
  }
  return {nodes,adj,tiles,land,edges};
}
// Water cells on GTADB terrain grid. Coastline access is a gap, never a sailed segment.
const waterPoint=i=>[(i%1500)*10-10995,10995-Math.floor(i/1500)*10];
function waterStop(wet,p){
  if(!p||!p.every(Number.isFinite))return null;
  let best=null,limit=220;
  const x=Math.floor((p[0]+11000)/10),y=Math.floor((11000-p[1])/10);
  for(let j=Math.max(0,y-22);j<=Math.min(1999,y+22);j++)
    for(let i=Math.max(0,x-22);i<=Math.min(1499,x+22);i++){
      const id=j*1500+i;
      if(!wet(id))continue;
      const point=waterPoint(id),gap=dist(point,p);
      if(gap<=limit){limit=gap;best={id,gap,point};}
    }
  return best;
}
function waterPath(wet,a,b){
  const heap=[{id:a.id,cost:0,f:0}],costs=new Map([[a.id,0]]),prev=new Map();
  while(heap.length){
    const {id,cost}=pop(heap);
    if(cost!==costs.get(id))continue;
    if(id===b.id){
      const line=[];
      let last=0;
      for(let n=id;n!=null;n=prev.get(n)){
        const d=n-prev.get(n);
        if(d!==last)line.push(waterPoint(n));
        last=d;
      }
      return {line:line.reverse(),meters:cost,seconds:cost/12,steps:[],warnings:[]};
    }
    if(costs.size>350000)return {error:"limit"};
    const x=id%1500;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if((!dx&&!dy)||x+dx<0||x+dx>=1500)continue;
      const next=id+dx+dy*1500;
      if(!wet(next)||dx&&dy&&(!wet(id+dx)||!wet(id+dy*1500)))continue;
      const value=cost+(dx&&dy?Math.SQRT2*10:10);
      if(value>=(costs.get(next)??Infinity))continue;
      prev.set(next,id);costs.set(next,value);
      const u=Math.abs(next%1500-b.id%1500),v=Math.abs(Math.floor(next/1500)-Math.floor(b.id/1500));
      push(heap,{id:next,cost:value,f:value+10*(Math.max(u,v)+(Math.SQRT2-1)*Math.min(u,v))});
    }
  }
  return {error:"disconnected"};
}
function terrainPlan(g,points,boat){
  const wet=i=>i>=0&&i<3000000&&g.land.length===375000&&!(g.land.charCodeAt(i>>3)&(1<<(i&7)));
  const stops=points.map(p=>boat?waterStop(wet,p):p&&{point:p,gap:0});
  const legs=stops.slice(1).map((b,i)=>{
    const a=stops[i];if(!a||!b)return {error:"access"};
    if(boat)return waterPath(wet,a,b);
    const meters=dist(a.point,b.point);
    return {meters,seconds:meters/45,line:[a.point,b.point],steps:[],warnings:[]};
  });
  return {stops,legs,order:stops.map((_,i)=>i)};
}
function speed(e,opt){
  if(opt.mode==="walk")return 1.4;
  if(opt.mode==="cycle")return e.kind===5?3:5;
  return e.speed;
}

function allowed(e,opt){
  if(["cycle","walk"].includes(opt.mode)&&(e.kind<=1||e.flags&4))return false;
  return !(opt.noHighway && (e.kind<=1 || e.flags&4)) && !(opt.paved && e.kind===5) && !(opt.publicOnly && e.kind===7);
}
function crossesWater(land,p,q,d){
  if(!land || d<12)return false;
  let run=0;
  for(let m=0;m<d;m+=5){
    const x=Math.floor((11000+p[0]+(q[0]-p[0])*m/d)/10);
    const y=Math.floor((11000-p[1]-(q[1]-p[1])*m/d)/10);
    const i=y*1500+x;
    if(x<0||x>=1500||y<0||y>=2000)return true;
    if(land.charCodeAt(i>>3)&(1<<(i&7)))run=0;
    else if(++run>=3)return true;
  }
  return false;
}
function snap(g,p,opt,accept=()=>true){
  if(!p||!p.every(Number.isFinite))return null;
  let best=null,score=Infinity;
  for(let x=cell(p[0]-180);x<=cell(p[0]+180);x++)
    for(let y=cell(p[1]-180);y<=cell(p[1]+180);y++){
      for(const edge of g.tiles.get(bucket(x,y))||[]){
        if(!allowed(edge,opt))continue;
        const a=g.nodes[edge.a],b=g.nodes[edge.b],dx=b[0]-a[0],dy=b[1]-a[1];
        const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
        const point=[a[0]+t*dx,a[1]+t*dy,a[2]+t*(b[2]-a[2])];
        const gap=Math.hypot(point[0]-p[0],point[1]-p[1]);
        const rank=gap+(edge.kind===7?12:edge.kind<=1&&gap>8?22:0);
        if(rank>=score||gap>180||!accept(edge,t)||crossesWater(g.land,p,point,gap))continue;
        best={edge,point,gap,t};score=rank;
      }
    }
  return best;
}
// Split each affected segment once, even when several stops share the same one-way road.
function prepare(base,points,opt,overrides=new Map()){
  const nodes=base.nodes.slice(),adj=base.adj.slice(),splits=new Map();
  if(opt.mode==="walk"){
    for(const e of base.edges){
      if((e.flags&3)===3||!allowed(e,opt))continue;
      const [a,b]=e.flags&1?[e.b,e.a]:[e.a,e.b];
      if(adj[a]===base.adj[a])adj[a]=adj[a].slice();
      adj[a].push({to:b,edge:e,m:e.m});
    }
  }
  const stops=points.map((p,i)=>overrides.has(i)?overrides.get(i):snap(base,p,opt));
  for(const s of stops){
    if(!s)continue;
    if(!splits.has(s.edge))splits.set(s.edge,[]);
    splits.get(s.edge).push(s);
  }
  for(const [edge,items] of splits){
    const {a,b}=edge,flags=opt.mode==="walk"?3:edge.flags;
    adj[a]=adj[a].filter(x=>x.edge!==edge);adj[b]=adj[b].filter(x=>x.edge!==edge);
    let last=a;
    function link(next){
      if(last===next)return;
      const m=dist(nodes[last],nodes[next]);
      if(flags&1)adj[last].push({to:next,edge,m});
      if(flags&2)adj[next].push({to:last,edge,m});
      last=next;
    }
    for(const s of items.sort((x,y)=>x.t-y.t)){
      if(s.t<=1e-8)s.id=a;
      else if(s.t>=1-1e-8)s.id=b;
      else if(dist(nodes[last],s.point)<.001)s.id=last;
      else {s.id=nodes.length;nodes.push(s.point);adj.push([]);}
      link(s.id);
    }
    link(b);
  }
  return {nodes,adj,stops};
}
function push(h,x){
  let i=h.length;
  while(i>0){
    const p=(i-1)>>1;
    if(h[p].f<=x.f)break;
    h[i]=h[p];i=p;
  }
  h[i]=x;
}
function pop(h){
  const top=h[0],end=h.pop();
  if(h.length){
    let i=0;
    while(2*i+1<h.length){
      let j=2*i+1;
      if(j+1<h.length && h[j+1].f<h[j].f)j++;
      if(h[j].f>=end.f)break;
      h[i]=h[j];i=j;
    }
    h[i]=end;
  }
  return top;
}
// A* for a single leg. With no goal, Dijkstra supplies a directed cost matrix.
function solve(g,src,dst,opt){
  const costs=new Float64Array(g.nodes.length).fill(Infinity);
  const prev=dst==null?null:new Array(g.nodes.length);
  const heap=[{id:src,cost:0,f:0}];costs[src]=0;
  while(heap.length){
    const {id,cost}=pop(heap);
    if(cost>costs[id])continue;
    if(id===dst)break;
    for(const arc of g.adj[id]){
      const {to,edge,m}=arc;
      if(!allowed(edge,opt))continue;
      const weight=opt.short?m:m/speed(edge,opt);
      const next=cost+weight;
      if(next>=costs[to])continue;
      costs[to]=next;
      if(prev)prev[to]={from:id,arc};
      const bound=dst==null?0:dist(g.nodes[to],g.nodes[dst])/(opt.short?1:opt.mode==="walk"?1.4:opt.mode==="cycle"?5:45);
      push(heap,{id:to,cost:next,f:next+bound});
    }
  }
  if(!prev)return costs;
  if(!Number.isFinite(costs[dst]))return null;
  const path=[];
  for(let i=dst;i!==src;i=prev[i].from)path.push(prev[i].arc);
  return path.reverse();
}
function describe(g,start,path,opt){
  let prior=null;
  const line=[g.nodes[start]],steps=[],warnings=new Set();
  let meters=0,seconds=0,previous=null,from=start;
  for(const arc of path){
    const e=arc.edge;
    if(e.kind===7)warnings.add("private");
    if(e.kind===5)warnings.add("dirt");
    if(!arc.m)continue;
    const here=line.at(-1),next=g.nodes[arc.to],heading=compass(here,next);
    const angle=previous===null?0:delta(previous,heading);
    const action=e.flags&8?"circle":e.flags&4?"ramp":"road";
    const last=steps.at(-1);
    // Directed forks can have just two exits. Ignore a reverse arc and filtered roads.
    const turn=Math.abs(angle)>=36 && new Set(g.adj[from].filter(a=>allowed(a.edge,opt)&&a.to!==prior).map(a=>a.to)).size>1;
    if(!last||last.action!==action||last.name!==e.name||turn&&action!=="circle"){
      steps.push({at:line.length-1,action,name:e.name,kind:e.kind,angle,m:0});
    }
    steps.at(-1).m+=arc.m;meters+=arc.m;seconds+=arc.m/speed(e,opt);
    prior=from;previous=heading;from=arc.to;line.push(next);
  }
  return {meters,seconds,line:line.map(p=>p.slice(0,2)),steps,warnings:[...warnings]};
}
// Fixed first and last stop. Exact subset DP for up to 12 stops, directed segment reversals above that.
function optimize(g,ids,opt){
  const n=ids.length;
  if(n<4||n>25||ids.some(i=>i==null))return null;
  const matrix=ids.map(src=>{
    const row=solve(g,src,null,opt);
    return ids.map(id=>row[id]);
  });
  const base=ids.map((_,i)=>i);
  const cost=seq=>seq.slice(1).reduce((s,j,i)=>s+matrix[seq[i]][j],0);
  let order=base;
  if(n<=12){
    const memo=new Map();
    function visit(at,left){
      if(!left)return {value:matrix[at][n-1],rest:[n-1]};
      const key=left*n+at;
      if(memo.has(key))return memo.get(key);
      let result={value:Infinity,rest:[]};
      for(let i=1;i<n-1;i++)if(left&(1<<i)){
        const res=visit(i,left^(1<<i)),value=matrix[at][i]+res.value;
        if(value<result.value)result={value,rest:[i,...res.rest]};
      }
      memo.set(key,result);return result;
    }
    const result=visit(0,(1<<(n-1))-2);
    if(!Number.isFinite(result.value))return null;
    order=[0,...result.rest];
  }else{
    for(let round=0;round<n;round++){
      let improved=false;
      for(let i=1;i<n-2;i++)for(let j=i+1;j<n-1;j++){
        const candidate=[...order.slice(0,i),...order.slice(i,j+1).reverse(),...order.slice(j+1)];
        if(cost(candidate)<cost(order)-.001){order=candidate;improved=true;}
      }
      if(!improved)break;
    }
  }
  if(!Number.isFinite(cost(order)))return null;
  return cost(order)<cost(base)-.001?order:base;
}
// Choose the next reachable stop by directed driving cost. The first point is the origin.
function collect(graph,ids,opt){
  const remaining=new Set(ids.map((_,i)=>i).filter(i=>i&&ids[i]!=null));
  const order=[0];
  if(ids[0]==null)return {error:"origin"};
  const limit=Math.min(24,Math.max(1,Math.floor(opt.collect)));
  while(remaining.size&&order.length<=limit){
    const costs=solve(graph,ids[order.at(-1)],null,opt);
    let next=null,best=Infinity;
    for(const i of remaining){
      const cost=costs[ids[i]];
      if(cost<best){best=cost;next=i;}
    }
    if(next===null)break;
    order.push(next);remaining.delete(next);
  }
  return {order,unavailable:ids.filter(x=>x==null).length,unselected:remaining.size};
}
function plan(base,points,opt={}){
  if(["boat","air"].includes(opt.mode))return terrainPlan(base,points,opt.mode==="boat");
  let graph=prepare(base,points,opt);
  // Experimental, explicitly enabled: a more distant but connected endpoint can be
  // offered on the existing network. Never synthesize edges or access paths.
  // Restricted to two-point walk/cycle requests; preserve the nearest-snap default,
  // multi-stop semantics, and existing access snapshot calculations.
  let alternateEnd=false;
  if(opt.alternativeAccess===true&&["walk","cycle"].includes(opt.mode)&&points.length===2&&!opt.collect&&!opt.optimize){
    const [a,b]=graph.stops;
    if(a&&b&&!solve(graph,a.id,b.id,opt)){
      const costs=solve(graph,a.id,null,opt);
      const alt=snap(base,points[1],opt,(edge,t)=>{
        if(t<=1e-8)return Number.isFinite(costs[edge.a]);
        if(t>=1-1e-8)return Number.isFinite(costs[edge.b]);
        return ((opt.mode==="walk"||edge.flags&1)&&Number.isFinite(costs[edge.a]))||((opt.mode==="walk"||edge.flags&2)&&Number.isFinite(costs[edge.b]));
      });
      if(alt){
        const candidate=prepare(base,points,opt,new Map([[1,alt]]));
        const [from,to]=candidate.stops;
        // Recheck the actual split graph; only return an alternate if it routes.
        if(from&&to&&solve(candidate,from.id,to.id,opt)){graph=candidate;alternateEnd=true;}
      }
    }
  }
  const ids=graph.stops.map(s=>s?.id);
  const batch=opt.collect?collect(graph,ids,opt):null;
  if(batch?.error)return batch;
  const order=batch?batch.order:opt.optimize?optimize(graph,ids,opt):ids.map((_,i)=>i);
  if(!order)return {error:"optimization"};
  const legs=[];
  for(let n=1;n<order.length;n++){
    const a=graph.stops[order[n-1]],b=graph.stops[order[n]];
    if(!a||!b){legs.push({error:"access"});continue;}
    const path=solve(graph,a.id,b.id,opt);
    legs.push(path?describe(graph,a.id,path,opt):{error:"disconnected"});
  }
  return {...batch,order,legs,stops:order.map(i=>{const s=graph.stops[i];return s?{point:s.point.slice(0,2),gap:s.gap,...(alternateEnd&&i===1?{alternativeAccess:true}:{})}:null;})};
}
if(typeof self!=="undefined"){
  let graph;
  self.onmessage=async({data})=>{
    const {id,points,opt}=data;
    try{
      graph??=fetch("roads-20261217.json").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(network);
      self.postMessage({id,result:plan(await graph,points,opt)});
    }catch{graph=null;self.postMessage({id,result:{error:"data"}});}
  };
}else if(typeof module!=="undefined")module.exports={network,plan,solve,prepare};
