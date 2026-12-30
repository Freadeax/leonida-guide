import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const lies=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sw=lies('public/sw.js'),html=lies('public/index.html'),cfg=JSON.parse(lies('vercel.json'));
test('sw.js carries the markers the build fills in and stays inert without a build',()=>{
 assert.match(sw,/const DATEIEN = \/\*LISTE\*\/\[\]\/\*ENDE\*\/;/);
 assert.match(sw,/const FASSUNG = \/\*FASSUNG\*\/"dev"\/\*ENDE\*\/;/);
 assert.match(lies('scripts/build.mjs'),/setze\("LISTE", liste\); setze\("FASSUNG"/);
});
test('service worker uses only addresses relative to its own location',()=>{
 assert.doesNotMatch(sw,/["'`]\/(?!\*)[\w-]/); // kein absoluter Pfad: Pages liegt in einem Unterpfad
 assert.doesNotMatch(sw,/https?:\/\//);
 assert.match(lies('public/offline.js'),/register\("sw\.js"\)/);
 assert.match(html,/<script src="offline\.js"><\/script>/);
});
test('Vercel never marks sw.js, index or build id as immutable',()=>{
 const cache=path=>cfg.headers.filter(h=>new RegExp('^'+h.source+'$').test(path)).flatMap(h=>h.headers).filter(h=>h.key==='Cache-Control').map(h=>h.value);
 for(const p of ['/sw.js','/offline.js','/build.json','/'])for(const v of cache(p))assert.doesNotMatch(v,/immutable/);
});
