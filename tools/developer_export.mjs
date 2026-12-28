// Exports existing guide metadata, not game files, models, textures or executable mods.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {snapshot} from './site_inventory.mjs';

export const SCHEMA='leonida.guide-export/v1';
export const FRAME='leonida-guide-gtadb-xy-v1';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const accuracy=['search-area','near-reference','map-anchor'];
const evidence={e:'single-source',m:'multiple-sources',u:'conflicting-sources'};
const fail=m=>{throw Error(m)};
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9._-]+$/.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const stableId=id=>'leonida:place:'+id;
function canonical(x){return JSON.stringify(x);}
function digest(x){return createHash('sha256').update(canonical(x)).digest('hex');}
const localized=(de,en)=>({de:de??null,en:en??null});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,fields)=>object(x)&&Object.keys(x).sort().join('|')===fields.slice().sort().join('|');
const pair=x=>exact(x,['de','en'])&&[x.de,x.en].every(v=>v===null||typeof v==='string');
const status=x=>x===null||typeof x==='string'&&/^\d{3}$/.test(x);
const ATTRIBUTION=Object.freeze({project:'Leonida Guide',repository:'https://github.com/Freadeax/leonida-guide',mapData:'GTADB.ORG and contributors (CC BY 4.0)',mapLicense:'https://creativecommons.org/licenses/by/4.0/',notice:'No blanket license for external game content or third-party assets. Reuse subject to the applicable source and license.'});
function sourceRecord(id,s){
  let u;try{u=new URL(s.url);}catch{fail('Invalid source URL: '+id);}
  if(u.protocol!=='https:'||u.username||u.password||!text(s.name))fail('Invalid source: '+id);
  return {id,name:s.name,url:s.url,previousHttpStatus:s.audit??null,checkedOn:null};
}
function selectRecords(records,filter){
  const rules=['ids','categories','types'].filter(k=>filter[k]?.length);
  if(filter.all&&rules.length)fail('--all cannot be combined with selectors');
  if(!filter.all&&!rules.length)fail('Explicit --all, --id, --category or --type required');
  for(const id of filter.ids??[])if(!records.some(o=>o.id===id))fail('Unknown guide ID: '+id);
  for(const c of filter.categories??[])if(!records.some(o=>o.categoryId===c))fail('Unknown category: '+c);
  for(const t of filter.types??[])if(!records.some(o=>[o.type.de,o.type.en].includes(t)))fail('Unknown type: '+t);
  const out=records.filter(o=>(!filter.ids?.length||filter.ids.includes(o.id))&&(!filter.categories?.length||filter.categories.includes(o.categoryId))&&(!filter.types?.length||[o.type.de,o.type.en].some(t=>filter.types.includes(t)))&&(!filter.positioned||o.position!==null));
  if(!out.length)fail('No matching guide records');
  return out;
}
/** Build a deterministic, versioned data bundle from the trusted maintenance snapshot. */
export function buildExport(snap,filter,revision={commit:null,workingTreeDirty:null}){
  if(!snap?.de?.places||!snap?.en?.places||snap.de.errors.length||snap.en.errors.length||snap.mismatches.length||snap.tiles.missing.length||snap.tiles.packErrors.length)fail('Inventory not valid');
  const en=new Map(snap.en.places.map(o=>[o.id,o])),ids=new Set();
  if(en.size!==snap.en.places.length||en.size!==snap.de.places.length)fail('DE/EN inventory counts differ');
  const records=snap.de.places.map(d=>{
    const e=en.get(d.id);if(!e||!key(d.id)||ids.has(d.id)||!text(d.n)||!text(e.n)||!key(d.k))fail('Invalid or duplicate guide ID '+d.id);
    ids.add(d.id);
    if(JSON.stringify([d.k,d.p,d.g,d.at,d.src])!==JSON.stringify([e.k,e.p,e.g,e.at,e.src]))fail('DE/EN structural mismatch '+d.id);
    if(!Array.isArray(d.src)||!d.src.length||!d.src.every(s=>Object.hasOwn(snap.de.sources,s)))fail('Unresolved source for '+d.id);
    if(d.p&&(!Array.isArray(d.p)||d.p.length!==2||!d.p.every(Number.isFinite)||!accuracy[d.g]))fail('Invalid guide position '+d.id);
    return {id:d.id,uid:stableId(d.id),kind:'guide-place',mode:'story',categoryId:d.k,type:localized(d.typ,e.typ),name:localized(d.n,e.n),
      region:localized(d.r,e.r),position:d.p?{frame:FRAME,x:d.p[0],y:d.p[1],z:null,accuracy:accuracy[d.g],status:'guide-approximation',engineNative:false}:null,
      linkedPlaceId:d.at??null,sourceIds:[...new Set(d.src)].sort(),sourceConfidence:evidence[d.q]??'unknown',
      gameVersion:null,engineReference:null,verification:'legacy-guide-record',runtimeCompatibility:'unverified'};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  for(const o of records)if(o.linkedPlaceId!==null&&!ids.has(o.linkedPlaceId))fail('Unresolved guide link '+o.id);
  const selected=selectRecords(records,filter),sourceIds=[...new Set(selected.flatMap(o=>o.sourceIds))].sort();
  const sources=sourceIds.map(id=>sourceRecord(id,snap.de.sources[id]));
  const payload={records:selected,sources};
  const bundle={schema:SCHEMA,revision,contentSha256:digest(payload),coordinateSystem:{id:FRAME,axes:{x:'east',y:'north',z:'unknown'},bounds:snap.de.limits,engineNative:false,unit:'guide-grid-unit'},compatibility:{story:'guide-reference-only',online:'unverified',modRuntime:'unverified'},attribution:{...ATTRIBUTION},stats:{records:selected.length,withPosition:selected.filter(o=>o.position!==null).length,sourceCount:sources.length},...payload};
  validateExport(bundle);return bundle;
}
/** Strict validation for our generated v1 contract; not verification of the game itself. */
export function validateExport(b){
  if(!exact(b,['schema','revision','contentSha256','coordinateSystem','compatibility','attribution','stats','records','sources'])||b.schema!==SCHEMA||!Array.isArray(b.records)||!b.records.length||!Array.isArray(b.sources)||!b.sources.length||!exact(b.coordinateSystem,['id','axes','bounds','engineNative','unit'])||b.coordinateSystem.id!==FRAME||b.coordinateSystem.engineNative!==false||b.coordinateSystem.unit!=='guide-grid-unit'||!exact(b.coordinateSystem.axes,['x','y','z'])||b.coordinateSystem.axes.x!=='east'||b.coordinateSystem.axes.y!=='north'||b.coordinateSystem.axes.z!=='unknown'||!exact(b.compatibility,['story','online','modRuntime'])||b.compatibility.story!=='guide-reference-only'||b.compatibility.online!=='unverified'||b.compatibility.modRuntime!=='unverified'||!Array.isArray(b.coordinateSystem.bounds)||b.coordinateSystem.bounds.length!==4||!b.coordinateSystem.bounds.every(Number.isFinite))fail('Invalid export contract');
  if(!exact(b.revision,['commit','workingTreeDirty'])||!(b.revision.commit===null||typeof b.revision.commit==='string'&&/^[a-f0-9]{40}$/.test(b.revision.commit))||!(b.revision.workingTreeDirty===null||typeof b.revision.workingTreeDirty==='boolean')||!exact(b.attribution,Object.keys(ATTRIBUTION))||!Object.entries(ATTRIBUTION).every(([k,v])=>b.attribution[k]===v))fail('Invalid revision or missing attribution');
  const sources=new Set(),ids=new Set(),usedSources=new Set();
  for(const s of b.sources){if(!exact(s,['id','name','url','previousHttpStatus','checkedOn'])||!status(s.previousHttpStatus)||s.checkedOn!==null)fail('Invalid source metadata');sourceRecord(s.id,s);if(!key(s.id)||sources.has(s.id))fail('Duplicate/invalid source');sources.add(s.id);}
  const [west,south,east,north]=b.coordinateSystem.bounds;
  if(!(west<east&&south<north))fail('Invalid coordinate bounds');
  for(const o of b.records){
    if(!exact(o,['id','uid','kind','mode','categoryId','type','name','region','position','linkedPlaceId','sourceIds','sourceConfidence','gameVersion','engineReference','verification','runtimeCompatibility'])||!pair(o.type)||!pair(o.name)||!pair(o.region)||!(o.linkedPlaceId===null||key(o.linkedPlaceId))||![...Object.values(evidence),'unknown'].includes(o.sourceConfidence)||!key(o.id)||ids.has(o.id)||o.uid!==stableId(o.id)||o.kind!=='guide-place'||o.mode!=='story'||!text(o.name?.de)||!text(o.name?.en)||!key(o.categoryId)||!Array.isArray(o.sourceIds)||!o.sourceIds.length||new Set(o.sourceIds).size!==o.sourceIds.length||!o.sourceIds.every(s=>sources.has(s))||o.engineReference!==null||o.gameVersion!==null||o.verification!=='legacy-guide-record'||o.runtimeCompatibility!=='unverified')fail('Invalid guide record: '+o.id);
    ids.add(o.id); o.sourceIds.forEach(s=>usedSources.add(s));
    const p=o.position;
    if(p!==null&&(!exact(p,['frame','x','y','z','accuracy','status','engineNative'])||p.frame!==FRAME||p.engineNative!==false||p.z!==null||p.status!=='guide-approximation'||!accuracy.includes(p.accuracy)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<west||p.x>=east||p.y<south||p.y>=north))fail('Invalid or native position');
  }
  if(usedSources.size!==sources.size||!exact(b.stats,['records','withPosition','sourceCount'])||b.stats.records!==b.records.length||b.stats.withPosition!==b.records.filter(o=>o.position!==null).length||b.stats.sourceCount!==b.sources.length||digest({records:b.records,sources:b.sources})!==b.contentSha256)fail('Export counts or content hash mismatch');
  return true;
}
function cli(args){
  const f={ids:[],categories:[],types:[]}, options={site:path.join(ROOT,'public')};
  function value(flag){const v=args.shift();if(!v||v.startsWith('--'))fail('Missing value for '+flag);return v;}
  while(args.length){const a=args.shift();
    if(a==='--all')f.all=true;else if(a==='--positioned')f.positioned=true;
    else if(a==='--id')f.ids.push(value(a));else if(a==='--category')f.categories.push(value(a));else if(a==='--type')f.types.push(value(a));
    else if(a==='--site')options.site=path.resolve(value(a));else if(a==='--output')options.output=path.resolve(value(a));else if(a==='--check')options.check=true;
    else if(a==='--help'){console.log('npm run devkit -- [--all | --id ID | --category ID | --type TEXT] [--positioned] [--output /path/new.json] or --check');return;}
    else fail('Unknown option: '+a);
  }
  if(options.check&&(f.all||f.ids.length||f.categories.length||f.types.length||f.positioned||options.output))fail('--check is a read-only complete check');
  if(options.check)f.all=true;
  const site=path.resolve(options.site);let revision={commit:null,workingTreeDirty:null};
  try{const git=(...args)=>execFileSync('git',['-C',site,...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();revision={commit:git('rev-parse','HEAD'),workingTreeDirty:!!git('status','--porcelain','--',site)};}catch{}
  const b=buildExport(snapshot(site),f,revision);
  if(options.check){console.log('Developer Kit OK: '+JSON.stringify(b.stats)+' · no game assets or native IDs');return;}
  const data=JSON.stringify(b,null,2)+'\n';
  if(options.output){
    const dest=path.join(fs.realpathSync(path.dirname(options.output)),path.basename(options.output));
    const protect=[fs.realpathSync(site),fs.realpathSync(ROOT)];
    if(protect.some(p=>dest===p||dest.startsWith(p+path.sep)))fail('Choose a new export file outside the Leonida repository/site');
    fs.writeFileSync(dest,data,{flag:'wx'});console.log(dest);
  }else process.stdout.write(data);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{cli(process.argv.slice(2));}catch(e){console.error('Developer Kit: '+e.message);process.exitCode=1;}
