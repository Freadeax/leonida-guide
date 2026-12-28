// Reference-only catalog. Explicit mappings, no automatic entity identity or native game IDs.
import {createHash} from 'node:crypto';
import {validateExport} from '../tools/developer_export.mjs';
export const CATALOG='leonida.developer-catalog/v1';
const REGISTRY='leonida.entity-registry/v1';
const KINDS=new Set(['building-reference','item-reference','vehicle-reference','place-reference','service-reference']);
const RELATIONS=new Set(['reference','alternate-copy','related-reference']);
const own=(x,k)=>Object.hasOwn(x,k);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const stable=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{1,79}$/.test(x);
const pair=x=>exact(x,['de','en'])&&[x.de,x.en].every(s=>typeof s==='string'&&s.trim().length>0);
const sameName=(a,b)=>a.de===b.de&&a.en===b.en;
const uid=id=>'leonida:entity:'+id;
const fail=m=>{throw new Error(m)};
const sorted=(xs)=>[...new Set(xs)].sort();
const compare=(a,b)=>a<b?-1:a>b?1:0;
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function validateLinks(entities,records,{registry=false}={}) {
  const ids=new Set(), links=new Set();
  for(const e of entities){
    const fields=registry?['id','kind','name','links']:['id','uid','kind','name','mode','links','fieldSourceIds','license','engineReference','gameVersion','verification'];
    if(!exact(e,fields)||!stable(e.id)||ids.has(e.id)||!KINDS.has(e.kind)||!pair(e.name)||!Array.isArray(e.links)||!e.links.length)fail('Invalid or duplicate entity');
    ids.add(e.id);
    for(const l of e.links){
      if(!exact(l,registry?['guideId','relation','expectedName']:['guideId','occurrenceUid','relation','expectedName','sourceIds'])||!RELATIONS.has(l.relation)||!pair(l.expectedName))fail('Invalid entity link');
      const record=records.get(l.guideId), key=e.id+'\0'+l.guideId;
      if(!record||!sameName(record.name,l.expectedName)||links.has(key))fail('Missing, duplicate or stale guide mapping: '+l.guideId);
      links.add(key);
      if(!registry&&(l.occurrenceUid!==record.uid||JSON.stringify(l.sourceIds)!==JSON.stringify(record.sourceIds)))fail('Link provenance mismatch: '+l.guideId);
    }
    if(!registry){
      const sources=sorted(e.links.flatMap(l=>l.sourceIds));
      if(e.uid!==uid(e.id)||e.mode!=='story'||e.license!==null||e.engineReference!==null||e.gameVersion!==null||e.verification!=='legacy-guide-reference'||!exact(e.fieldSourceIds,['name','kind'])||['name','kind'].some(k=>JSON.stringify(e.fieldSourceIds[k])!==JSON.stringify(sources)))fail('Invalid entity provenance or unsupported game metadata');
    }
  }
}
export function validateRegistry(registry,full){
  validateExport(full);
  if(!exact(registry,['schema','entities'])||registry.schema!==REGISTRY||!Array.isArray(registry.entities))fail('Invalid entity registry');
  validateLinks(registry.entities,new Map(full.records.map(r=>[r.id,r])),{registry:true});
  return true;
}
function stats(guide,entities){
  const linked=new Set(entities.flatMap(e=>e.links.map(l=>l.guideId)));
  return {guideOccurrences:guide.records.length,positioned:guide.stats.withPosition,entities:entities.length,links:entities.reduce((n,e)=>n+e.links.length,0),mappedOccurrences:linked.size,unmappedOccurrences:guide.records.length-linked.size};
}
/** full is the validated complete inventory; guide is a validated subset of that inventory. */
export function buildCatalog(full,guide,registry){
  validateRegistry(registry,full);validateExport(guide);
  const complete=new Map(full.records.map(r=>[r.id,r])),selected=new Map(guide.records.map(r=>[r.id,r]));
  const fullSources=new Map(full.sources.map(s=>[s.id,s]));
  if(JSON.stringify(guide.coordinateSystem)!==JSON.stringify(full.coordinateSystem)||JSON.stringify(guide.revision)!==JSON.stringify(full.revision)||guide.records.some(r=>JSON.stringify(r)!==JSON.stringify(complete.get(r.id)))||guide.sources.some(s=>JSON.stringify(s)!==JSON.stringify(fullSources.get(s.id))))fail('Selected guide is not an exact subset of the full inventory');
  const entities=registry.entities.map(e=>{
    const links=e.links.filter(l=>selected.has(l.guideId)).map(l=>({...l,occurrenceUid:selected.get(l.guideId).uid,sourceIds:[...selected.get(l.guideId).sourceIds]})).sort((a,b)=>compare(a.guideId,b.guideId));
    if(!links.length)return null;
    const sources=sorted(links.flatMap(l=>l.sourceIds));
    return {id:e.id,uid:uid(e.id),kind:e.kind,name:{...e.name},mode:'story',links,fieldSourceIds:{name:sources,kind:[...sources]},license:null,engineReference:null,gameVersion:null,verification:'legacy-guide-reference'};
  }).filter(Boolean).sort((a,b)=>compare(a.id,b.id));
  const payload={guide,entities,stats:stats(guide,entities)};
  const b={schema:CATALOG,contentSha256:digest(payload),...payload};validateCatalog(b);return b;
}
export function validateCatalog(b){
  if(!exact(b,['schema','contentSha256','guide','entities','stats'])||b.schema!==CATALOG||!Array.isArray(b.entities))fail('Invalid catalog contract');
  validateExport(b.guide);
  validateLinks(b.entities,new Map(b.guide.records.map(r=>[r.id,r])));
  const expected=stats(b.guide,b.entities);
  if(!exact(b.stats,Object.keys(expected))||Object.keys(expected).some(k=>b.stats[k]!==expected[k])||digest({guide:b.guide,entities:b.entities,stats:b.stats})!==b.contentSha256)fail('Catalog counts or fingerprint mismatch');
  return true;
}
