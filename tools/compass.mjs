// Outbound and reverse costs on the same split graph.
import fs from 'node:fs';
import vm from 'node:vm';
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of 'data gebiete funde community orte positionen data-en nachtrag lage sammelziele dezember atlas-data field-notes compass-data ortsbezug'.split(' '))vm.runInContext(fs.readFileSync('public/'+f+'.js','utf8'),ctx);
const m={exports:{}};vm.runInNewContext(fs.readFileSync('public/road-worker.js','utf8'),{module:m,atob});
const {network,prepare,solve}=m.exports;
const g=network(JSON.parse(fs.readFileSync('public/roads-20261217.json')));
const all=ctx.LH.ORTE,os=all.filter(o=>o.p),start=os.findIndex(o=>o.id==="jason-haus");
const detail=new Map();
for(const mode of ["fast","walk","cycle"]){
 const opt={mode},graph=prepare(g,os.map(o=>o.p),opt),s=graph.stops[start].id;
 const reverse=graph.nodes.map(()=>[]);
 graph.adj.forEach((arcs,i)=>arcs.forEach(({to,edge,m})=>reverse[to].push({to:i,edge,m})));
 const out=solve(graph,s,null,opt),back=solve({...graph,adj:reverse},s,null,opt);
 graph.stops.forEach((v,i)=>{
   const o=os[i],d=detail.get(o)||[];
   d.push(v?Number.isFinite(out[v.id])&&Number.isFinite(back[v.id])?2:1:0);
   detail.set(o,d);
   if(mode==="fast"&&v)o.road=[Math.round(v.gap),v.edge.name||"",...v.point.slice(0,2).map(Math.round)];
 });
 console.log(mode,graph.stops.filter(Boolean).length,graph.stops.filter(v=>v&&Number.isFinite(out[v.id])&&Number.isFinite(back[v.id])).length);
}
const rows=all.map(o=>[o.id,o.n,...(o.p||["",""]),o.g,o.atlas?.ref||o.field?.ref,o.shift,...(detail.get(o)||["","",""]),...(o.road||["","","",""]),o.at,(o.src||[]).join(" ")]);
const csv=r=>r.map(a=>a.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
fs.writeFileSync("research/compass.csv",csv([["ID","Ort","X","Y","Genauigkeit","OGM","Verschiebung_m","Auto","Fuß","Rad","Abstand_m","Straße","Zugang_X","Zugang_Y","Verweis","Quellen"],...rows]));
fs.writeFileSync("public/access.js","// Derived from gtadb.org, CC BY 4.0.\n((rows)=>{for(const o of window.LH.ORTE)if(rows[o.id])o.access=rows[o.id];})(\n"+JSON.stringify(Object.fromEntries(os.map(o=>[o.id,[...detail.get(o),...(o.road||[])]])))+");\n");
console.log(os.length,all.length,os.filter(o=>o.atlas?.image||o.field).length);
