// Wartung v0.3: tatsächliche Datenladefolge, ohne UI, Netzwerk oder Browser.
// Nur vertrauenswürdigen Checkout ausführen; vm ist keine Sicherheits-Sandbox.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
const site=process.argv[2], overlay=process.argv[3] || null;
if(!site) throw new Error("Usage: node maintenance_snapshot.mjs public [overlay/public]");
const expected=[
  "koordinaten.js","data.js","gebiete.js","funde.js","community.js","orte.js",
  "positionen.js","data-en.js","i18n.js","i18n-en.js","nachtrag.js","lage.js",
  "sammelziele.js","dezember.js","atlas-data.js","field-notes.js",
  "compass-data.js","ortsbezug.js","access.js","symbole.js","legende.js",
];
const read=name=>readFileSync(overlay && ["nachtrag.js","lage.js","access.js"].includes(name) &&
  existsSync(join(overlay,name)) ? join(overlay,name) : join(site,name), "utf8");
const html=read("index.html");
if(!html.startsWith("<!DOCTYPE html>"))throw Error("DOCTYPE fehlt");
const scripts=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
  .map(m=>m[1].split(/[?#]/)[0]).filter(n=>expected.includes(n));
if(JSON.stringify(scripts)!==JSON.stringify(expected))
  throw Error("Datenscript-Ladefolge geändert – Wartungsadapter redaktionell aktualisieren");
const run=lang=>{
  const ctx=vm.createContext({
    console:{log(){},warn(){},error(){}},
    navigator:{language:lang},
    localStorage:{getItem:key=>key==="leonida-lang"?lang:null},
    document:{documentElement:{},addEventListener(){}},
  },{codeGeneration:{strings:false,wasm:false}});
  ctx.window=ctx;
  for(const name of scripts) vm.runInContext(read(name),ctx,{filename:name,timeout:10000});
  if(ctx.LANG!==lang || !ctx.LH || !Array.isArray(ctx.LH.ORTE))throw Error("Daten oder Sprache fehlen: "+lang);
  const L=ctx.LH,errors=[],ids=new Map(),types=new Set();
  const categories=new Set(L.KATEGORIEN.map(k=>k.id));
  for(const o of L.ORTE){
    if(typeof o.id!=="string"||!o.id||ids.has(o.id))errors.push("Doppelte/fehlende ID: "+o.id);
    ids.set(o.id,o);
    if(!o.n||!categories.has(o.k))errors.push(o.id+": Name/Kategorie fehlt");
    if(o.typ)types.add(o.k+"|"+o.typ);
    if(o.p && (!Array.isArray(o.p)||o.p.length!==2||!ctx.LeonidaXY.valid(o.p)||
      ![0,1,2].includes(o.g)))errors.push(o.id+": ungültige Position");
  }
  const seen=new Set(), links=[], sourcesUsed=new Set();
  function walk(x,path){
    if(!x||typeof x!=="object"||seen.has(x))return;
    seen.add(x);
    for(const [k,v] of Object.entries(x)){
      if(k==="at"&&typeof v==="string"){
        links.push(v);if(!ids.has(v))errors.push(path+": toter Ortsverweis "+v);
      }else if(k==="src"&&Array.isArray(v)){
        for(const s of v){sourcesUsed.add(s);if(!Object.hasOwn(L.QUELLEN,s))errors.push(path+": unbekannte Quelle "+s);}
      }else walk(v,path+"."+k);
    }
  }
  walk(L,"LH");
  const groups={...L.SAMMELZIELE,...L.SCAN_GRUPPEN};
  for(const [group,members] of Object.entries(groups)){
    if(new Set(members).size!==members.length)errors.push(group+": doppelte Sammeleinträge");
    for(const id of members)if(!ids.get(id)?.p)errors.push(group+": Ort/Position fehlt: "+id);
  }
  for(const [i,row] of L.FLAMINGO_ROUTE.entries()){
    if(!ids.get(row[1])?.p||ids.get(row[1]).field?.nr!==i+1)errors.push("Flamingo-Route "+(i+1));
  }
  const refGroups={groups,flamingos:L.FLAMINGO_ROUTE.map(x=>x[1])};
  const legend=o=>ctx.LH_LEGENDE.zeile(o)?.slice(0,4);
  const places=L.ORTE.map(o=>({
    id:o.id,k:o.k,typ:o.typ??null,n:o.n,r:o.r??null,t:o.t??null,
    p:o.p??null,g:o.g??null,anker:o.anker??null,gebiet:o.gebiet??null,
    at:o.at??null,lage:o.lage??null,wege:o.wege??[],q:o.q??null,src:o.src??[],access:o.access??null,
    legend:legend(o),
  }));
  function list(key,transform){return (L[key]||[]).map(o=>({...transform(o),src:o.src||[]}));}
  const lists={
    tipps:list("TIPPS",o=>({thema:o[0],t:o[1]})),
    glitches:list("GLITCHES",o=>({n:o.localizedName||o.n,t:o.t,status:o.status})),
    bugs:list("BUGS",o=>({n:o[0],loesung:o[3],plattform:o[2],schwere:o[1]})),
    autos:list("AUTOS",o=>({titel:o.titel||"",text:o.text||""})),
    lager:list("LAGER",o=>({titel:o.titel||"",text:o.text||""})),
    patches:list("PATCHES",o=>({version:o.version,datum:o.datum,plattform:o.plattform,inhalt:o.inhalt})),
    verpassbar:list("VERPASSBAR",o=>({n:o.n,t:o.t})),
  };
  return {places,sources:L.QUELLEN,categories:[...categories].sort(),types:[...types].sort(),lists,
    links:links.length,sourcesUsed:sourcesUsed.size,errors:[...new Set(errors)].sort(),refGroups,
    limits:ctx.LeonidaXY.limits};
};
const de=run("de"),en=run("en");
const mismatches=[];
const ens=new Map(en.places.map(o=>[o.id,o]));
for(const o of de.places){
  const e=ens.get(o.id);
  if(!e||JSON.stringify([e.k,e.p,e.g,e.at,e.src])!==JSON.stringify([o.k,o.p,o.g,o.at,o.src]))mismatches.push(o.id);
}
if(de.places.length!==en.places.length)mismatches.push("Ortsanzahl");
const tileIndex=JSON.parse(readFileSync(join(site,"tiles/index.json"),"utf8"));
const packs=new Set(tileIndex.packs),cache=new Map(),missing=[],packErrors=[];
for(const pack of packs)if(!existsSync(join(site,"tiles",pack+".json")))packErrors.push(pack);
let checked=0;
for(const o of de.places.filter(o=>o.p))for(let z=0;z<=6;z++){
  const [x,y]=o.p,u=Math.floor((512+x/32)*2**z/256),v=Math.floor((512-y/32)*2**z/256);
  const pack=z<=3?"base":"z"+z+"_"+(u>>4)+"_"+(v>>4);
  if(!cache.has(pack)){
    const p=join(site,"tiles",pack+".json");
    const rows=packs.has(pack)&&existsSync(p)?JSON.parse(readFileSync(p,"utf8")):{};
    cache.set(pack,new Set(Object.keys(rows).filter(k=>rows[k]&&
      (rows[k][0]!=="@"||rows[rows[k].slice(1)]))));
  }
  if(!cache.get(pack).has([z,u,v].join()))missing.push(o.id+"@"+z);else checked++;
}
process.stdout.write(JSON.stringify({de,en,mismatches,tiles:{packs:packs.size,checked,missing,packErrors}}));
