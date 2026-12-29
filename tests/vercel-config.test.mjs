import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const cfg=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
const cache=path=>cfg.headers.filter(h=>new RegExp('^'+h.source+'$').test(path)).flatMap(h=>h.headers).filter(h=>h.key==='Cache-Control').map(h=>h.value);
test('Vercel builds dist with the repository build and never deploys gh-pages',()=>{
 assert.equal(cfg.buildCommand,'node scripts/build.mjs');
 assert.equal(cfg.outputDirectory,'dist');
 assert.equal(cfg.git.deploymentEnabled['gh-pages'],false);
 assert.ok(existsSync(new URL('../scripts/build.mjs',import.meta.url)));
});
test('only versioned tile packs are immutable',()=>{
 assert.match(cache('/tiles/z4_0_1.json')[0],/immutable/);
 for(const path of ['/','/index.html','/build.json','/tiles/index.json'])assert.deepEqual(cache(path),[]);
 for(const path of ['/data.js','/vice.css']){assert.equal(cache(path).length,1);assert.doesNotMatch(cache(path)[0],/immutable/);}
});
test('security headers match public/_headers',()=>{
 const text=readFileSync(new URL('../public/_headers',import.meta.url),'utf8');
 for(const {key,value} of cfg.headers[0].headers)assert.ok(text.includes(`${key}: ${value}`),key);
});
