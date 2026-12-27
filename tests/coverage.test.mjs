import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {coverage} from '../tools/coverage.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../research/'+n,import.meta.url),'utf8'));
test('real editorial targets, legacy rows distinct from canonical totals, candidate positions absent',()=>{
 const r=coverage(read('coverage-targets.json'),read('candidate-evidence.json'),{typen:{Sammelkarte:{eintraege:106,mitPosition:80}}});
 assert.equal(r.counts[0].editorial_target,480);assert.equal(r.counts[0].legacy_rows,106);assert.equal(r.counts[0].canonical_verified,null);assert.equal(r.verified_new_pins,0);
});
test('refuses fabricated candidate positions',()=>{const c=read('candidate-evidence.json');c.items[0].position=[1,2];assert.throws(()=>coverage(read('coverage-targets.json'),c,{typen:{}}),/Unsafe/);});
test('refuses inconsistent totals',()=>{const t=read('coverage-targets.json');t.categories[0].sets[0].expected++;assert.throws(()=>coverage(t,read('candidate-evidence.json'),{typen:{}}),/Subtotal/);});
