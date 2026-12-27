import test from 'node:test';
import assert from 'node:assert/strict';
import {buildExport,validateExport,SCHEMA,FRAME} from '../tools/developer_export.mjs';
import {snapshot} from '../tools/site_inventory.mjs';
const snap=snapshot(new URL('../public/',import.meta.url).pathname);
const original=JSON.stringify(snap);
const all=buildExport(snap,{all:true});
test('all current valid bilingual records included; stable IDs; no invented engine identifiers',()=>{
 assert.equal(all.schema,SCHEMA);assert.equal(all.records.length,snap.de.places.length);assert.equal(all.stats.withPosition,snap.de.places.filter(o=>o.p).length);
 assert.ok(all.records.every(o=>o.uid==='leonida:place:'+o.id&&o.engineReference===null&&o.gameVersion===null&&o.runtimeCompatibility==='unverified'));
 assert.ok(all.records.every(o=>!o.position||(o.position.frame===FRAME&&o.position.z===null&&o.position.engineNative===false)));
 assert.equal(JSON.stringify(snap),original);assert.equal(validateExport(all),true);
});
test('subset preserves exact IDs, DE+EN, sources and coordinates without false precision',()=>{
 const b=buildExport(snap,{ids:['jason-haus']});const r=b.records[0];assert.equal(b.stats.records,1);assert.equal(r.uid,'leonida:place:jason-haus');assert.equal(r.name.de,'Jasons Haus');assert.ok(r.name.en);assert.equal(r.position.accuracy,'map-anchor');assert.equal(r.position.status,'guide-approximation');assert.equal(b.sources.length,r.sourceIds.length);
});
test('filter category plus positioned, preserve nulls without manufacturing coordinates',()=>{
 const b=buildExport(snap,{categories:['samm'],positioned:true});assert.ok(b.records.every(x=>x.categoryId==='samm'&&x.position));assert.ok(all.records.some(x=>x.position===null));
});
test('determinism and original source scope',()=>{assert.equal(buildExport(snap,{all:true}).contentSha256,all.contentSha256);assert.ok(all.sources.every(s=>s.url.startsWith('https://')&&s.checkedOn===null));});
test('unknown, missing and contradictory filters rejected',()=>{assert.throws(()=>buildExport(snap,{}),/Explicit/);assert.throws(()=>buildExport(snap,{ids:['no-such-id']}),/Unknown/);assert.throws(()=>buildExport(snap,{all:true,ids:['jason-haus']}),/combined/);});
test('tampering with location accuracy, engine hash, runtime or sources rejected',()=>{
 for(const edit of [b=>b.records[0].engineReference='invented',b=>b.compatibility.modRuntime='verified',b=>b.records[0].position={frame:FRAME,x:0,y:0,z:100,accuracy:'map-anchor',engineNative:true},b=>b.sources.pop(),b=>b.records[0].name.de+='tampered']){
  const b=structuredClone(all);edit(b);assert.throws(()=>validateExport(b));
 }
});
test('damaged bilingual inventory rejected',()=>{const s=structuredClone(snap);s.en.places[0].p=[0,0];assert.throws(()=>buildExport(s,{all:true}),/structural mismatch/);});
