// Editorial targets and legacy rows are deliberately NOT canonical verified counts.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {snapshot,inventory} from './site_inventory.mjs';
const types={'story.card':['Sammelkarte'],'story.basketball':['Basketballkorb'],'story.stunt.jump':['Stuntsprung'],'story.stunt.under-bridge':['Unter-Brücke'],'story.stunt.knife-flight':['Messerflug'],'story.stunt.base-jump':['BASE-Sprung']};
const fail=m=>{throw Error(m)};
const posInt=n=>Number.isSafeInteger(n)&&n>0;
const bilingual=t=>t&&typeof t.de==='string'&&t.de.trim()&&typeof t.en==='string'&&t.en.trim();
function checkRefs(refs,sources){if(!Array.isArray(refs)||!refs.length||!refs.every(r=>Object.hasOwn(sources,r)))fail('Missing evidence reference');}
function checkSources(sources){for(const v of Object.values(sources)){let u;try{u=new URL(v.url)}catch{fail('Invalid source URL')}if(u.protocol!=='https:'||u.username||u.password||!v.accessed_at||!v.grade||!v.evidence)fail('Invalid evidence source');}}
export function coverage(targets,candidates,inv){
 if(targets.status!=='editorial-targets-not-item-register'||candidates.status!=='review-required'||targets.mode!=='story'||candidates.mode!=='story')fail('Research-only data required');
 checkSources(targets.sources);checkSources(candidates.sources);
 const seen=new Set(),counts=[];
 for(const c of targets.categories){
  if(seen.has(c.id)||!posInt(c.expected))fail('Invalid or duplicate category');seen.add(c.id);checkRefs(c.source_refs,targets.sources);
  for(const group of [c.sets,c.counties,c.types].filter(Boolean)){
   if(group.some(r=>!posInt(r.expected))||group.reduce((n,r)=>n+r.expected,0)!==c.expected)fail('Subtotal mismatch: '+c.id);
  }
  const subt=types[c.id]?.map(t=>inv.typen[t]??{eintraege:0,mitPosition:0});
  counts.push({id:c.id,editorial_target:c.expected,legacy_rows:subt?subt.reduce((n,t)=>n+t.eintraege,0):null,legacy_rows_with_position:subt?subt.reduce((n,t)=>n+t.mitPosition,0):null,canonical_verified:null});
 }
 const stunt=targets.categories.filter(c=>c.id.startsWith('story.stunt.')).reduce((n,c)=>n+c.expected,0);
 if(stunt!==targets.categories.find(c=>c.id==='story.stunt.jump')?.progress_rule?.pool_expected)fail('Stunt pool mismatch');
 const ids=new Set();
 for(const c of candidates.items){if(ids.has(c.id)||!bilingual(c.title)||!bilingual(c.description)||c.position!==null||c.position_status!=='unverified')fail('Unsafe or duplicate candidate');ids.add(c.id);checkRefs(c.source_refs,candidates.sources);for(const r of c.source_ordinals??[])if(!c.source_refs.includes(r.source_id)||!posInt(r.ordinal))fail('Invalid source ordinal');}
 return {notice:'Editorial targets and technical legacy rows, not coverage of unique verified game objects. No automatic import.',counts,research_candidates:candidates.items.length,verified_new_pins:0};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const read=n=>JSON.parse(fs.readFileSync(new URL('../research/'+n,import.meta.url),'utf8'));
 console.log(JSON.stringify(coverage(read('coverage-targets.json'),read('candidate-evidence.json'),inventory(snapshot(process.argv[2]))),null,2));
}
