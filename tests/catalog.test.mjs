import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {snapshot} from '../tools/site_inventory.mjs';
import {buildExport} from '../tools/developer_export.mjs';
import {buildCatalog,validateCatalog,validateRegistry} from '../devkit/catalog-contract.mjs';
const snap=snapshot(new URL('../public/',import.meta.url).pathname),full=buildExport(snap,{all:true}),registry=JSON.parse(readFileSync(new URL('../devkit/entity-registry.json',import.meta.url)));
const c=buildCatalog(full,full,registry);
test('all guide records preserved independent of explicitly linked entities',()=>{
 assert.equal(validateCatalog(c),true);assert.deepEqual(c.guide,full);assert.equal(c.stats.guideOccurrences,full.stats.records);assert.equal(c.stats.mappedOccurrences+c.stats.unmappedOccurrences,full.stats.records);assert.ok(c.stats.unmappedOccurrences>0);
 const e=c.entities.find(e=>e.id==='collectible-foiled');assert.equal(e.links.length,2);assert.equal(e.links.filter(l=>l.relation==='alternate-copy').length,1);assert.equal(e.engineReference,null);assert.equal(e.license,null);
});
test('selective export preserves stable entity ID and source closure; unmapped input stays unmapped',()=>{
 const s=buildCatalog(full,buildExport(snap,{ids:['c-foiled']}),registry);assert.equal(s.entities.length,1);assert.equal(s.entities[0].uid,'leonida:entity:collectible-foiled');assert.equal(s.entities[0].links.length,1);assert.equal(s.stats.guideOccurrences,1);
 const u=buildCatalog(full,buildExport(snap,{ids:['medi-1']}),registry);assert.equal(u.entities.length,0);assert.equal(u.stats.unmappedOccurrences,1);assert.equal(validateCatalog(u),true);
});
test('registry rejects missing, stale and duplicate mappings',()=>{
 for(const mod of [r=>r.entities[0].links[0].guideId='unknown',r=>r.entities[0].links[0].expectedName.en='changed',r=>r.entities[0].links.push(r.entities[0].links[0]),r=>r.entities.push(r.entities[0])]){const r=structuredClone(registry);mod(r);assert.throws(()=>validateRegistry(r,full));}
});
test('reject corrupt links, licenses, identities, provenance, counters and fingerprint',()=>{
 for(const mod of [b=>b.entities[0].links[0].occurrenceUid='leonida:place:wrong',b=>b.entities[0].license='MIT',b=>b.entities[0].fieldSourceIds.name=[],b=>b.entities[0].engineReference='native',b=>b.stats.links++,b=>b.contentSha256='0'.repeat(64)]){const b=structuredClone(c);mod(b);assert.throws(()=>validateCatalog(b));}
});
test('determinism and selected revision mismatch',()=>{assert.equal(buildCatalog(full,full,registry).contentSha256,c.contentSha256);const subset=buildExport(snap,{ids:['jason-haus']},{commit:'a'.repeat(40),workingTreeDirty:false});assert.throws(()=>buildCatalog(full,subset,registry),/exact subset/);});
