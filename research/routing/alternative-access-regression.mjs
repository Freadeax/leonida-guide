// Run: node alternative-access-regression.mjs /path/to/leonida-guide
// Candidate is not installed into the guide. Synthetic lines here are isolated fixtures only.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(process.argv[2]||'.');
const here=path.dirname(fileURLToPath(import.meta.url));
function load(file){const m={exports:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),{module:m,atob});return m.exports;}
const old=load(path.join(root,'public/road-worker.js'));
const next=load(path.join(here,'road-worker.candidate.js'));
// Two disconnected real-world-style fragments (fixture only). A goal's nearest edge is an isolated spur.
const raw={version:1,land:'',names:['accessible','isolated'],xyz:[0,0,0,1000,0,0,500,50,0,600,50,0],edges:[0,1,2,0,30,3,2,3,2,1,30,3]};
for(const mode of ['walk','cycle']){
 const points=[[0,0],[60,5]],g=next.network(raw),opt={mode};
 const ordinary=next.plan(g,points,opt);assert.equal(ordinary.legs[0].error,'disconnected');
 const r=next.plan(g,points,{...opt,alternativeAccess:true});
 assert.equal(r.stops[1].alternativeAccess,true);assert.equal(r.stops[1].gap,5);assert.equal(r.legs[0].meters,60);
 assert.equal(r.legs[0].line.at(-1).join(), '60,0'); // no synthetic link to the original target
 assert.equal(JSON.stringify(next.plan(g,[[0,0],[30,0]],{...opt,alternativeAccess:true})),JSON.stringify(old.plan(old.network(raw),[[0,0],[30,0]],opt)));
 // No eligible alternate outside 180 m.
 const far={...raw,xyz:[0,0,0,1000,0,0,500,2500,0,600,2500,0]};
 assert.equal(next.plan(next.network(far),[[0,0],[60,250]],{...opt,alternativeAccess:true}).legs[0].error,'disconnected');
 // The optional endpoint alternative does not affect multi-stop planning.
 const multi=[[0,0],[60,5],[80,0]];
 assert.equal(JSON.stringify(next.plan(g,multi,{...opt,alternativeAccess:true})),JSON.stringify(old.plan(old.network(raw),multi,opt)));
 // Respect private-only filtering.
 const priv={...raw,edges:[0,1,7,0,30,3,2,3,2,1,30,3]};
 const filtered=next.plan(next.network(priv),points,{...opt,publicOnly:true,alternativeAccess:true});
 assert.equal(JSON.stringify(filtered),JSON.stringify(old.plan(old.network(priv),points,{...opt,publicOnly:true})));
 assert.ok(!filtered.legs[0].warnings?.includes('private'));
}
// Confirm bicycle direction remains enforced when source is the forward end of a one-way road.
const oneWay={...raw,edges:[0,1,2,0,30,1,2,3,2,1,30,3]};
assert.equal(next.plan(next.network(oneWay),[[100,0],[60,5]],{mode:'cycle',alternativeAccess:true}).legs[0].error,'disconnected');
// Actual current graph regression: documented repo coordinates for Jason and Chip's Body Shop.
const data=JSON.parse(fs.readFileSync(path.join(root,'public/roads-20261217.json'))),base=old.network(data),g=next.network(data);
const points=[[-2354,-5532],[-2976,-6461]];
for(const mode of ['walk','cycle']){
 const opt={mode};
 const a=old.plan(base,points,opt),b=next.plan(g,points,opt);
 assert.equal(a.legs[0].error,'disconnected');assert.equal(JSON.stringify(a),JSON.stringify(b));
 const r=next.plan(g,points,{...opt,alternativeAccess:true});assert.equal(r.stops[1].alternativeAccess,true);assert.ok(r.stops[1].gap<=180);assert.ok(r.legs[0].meters>0);assert.ok(r.legs[0].steps.length>0);
 console.log(mode,JSON.stringify({oldGap:a.stops[1].gap,newGap:r.stops[1].gap,distance:r.legs[0].meters,road:r.legs[0].steps.at(-1).name}));
}
console.log('Alternative access regression passed (opt-in only; no graph modifications)');
