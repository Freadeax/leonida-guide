// Validation/planning contract for independent data consumers. Never execute module code or claim a mod runtime.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {SCHEMA,validateExport} from '../tools/developer_export.mjs';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,fields)=>object(x)&&Object.keys(x).sort().join('|')===fields.slice().sort().join('|');
const token=x=>typeof x==='string'&&/^[a-zA-Z0-9._-]+$/.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const https=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const fail=m=>{throw Error(m)};
export function validateManifest(m){
  if(!exact(m,['schema','id','version','inputs','target','status'])||m.schema!=='leonida.module/v1'||typeof m.id!=='string'||!/^[a-z][a-z0-9-]{1,63}$/.test(m.id)||typeof m.version!=='string'||!/^\d+\.\d+\.\d+$/.test(m.version)||!['data-only','draft-runtime-adapter'].includes(m.status))fail('Invalid module manifest');
  const i=m.inputs,t=m.target;
  if(!exact(i,['schema','categories','requiresNativeCoordinates'])||i.schema!==SCHEMA||!Array.isArray(i.categories)||new Set(i.categories).size!==i.categories.length||!i.categories.every(token)||typeof i.requiresNativeCoordinates!=='boolean')fail('Invalid module inputs');
  if(!exact(t,['runtime','verifiedVersion','platform','evidenceUrls'])||!text(t.runtime)||!(t.verifiedVersion===null||text(t.verifiedVersion))||!(t.platform===null||text(t.platform))||!Array.isArray(t.evidenceUrls)||new Set(t.evidenceUrls).size!==t.evidenceUrls.length||!t.evidenceUrls.every(https))fail('Invalid target');
  if(m.status==='data-only'&&(t.runtime!=='standalone-json'||t.verifiedVersion!==null||t.platform!==null||t.evidenceUrls.length||i.requiresNativeCoordinates))fail('Data-only module must not claim engine integration');
  return true;
}
export function checkCompatibility(m,b){
  validateManifest(m);validateExport(b);
  const categories=new Set(b.records.map(r=>r.categoryId)), missing=m.inputs.categories.filter(c=>!categories.has(c));
  const blockers=[];
  if(missing.length)blockers.push('missing categories: '+missing.join(', '));
  if(m.inputs.requiresNativeCoordinates)blockers.push('native engine coordinates not available');
  // v1 only establishes guide metadata integrity; even provided URLs do not prove an integration.
  if(m.status==='draft-runtime-adapter')blockers.push('runtime adapter not yet verified or implemented');
  return {module:m.id,version:m.version,schema:b.schema,contentSha256:b.contentSha256,compatible:blockers.length===0,blockers,mode:'data-reference-only'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))try{
  const args=process.argv.slice(2);if(args.length!==2)fail('Usage: node devkit/module-contract.mjs manifest.json bundle.json');
  const r=checkCompatibility(...args.map(p=>JSON.parse(readFileSync(p,'utf8'))));console.log(JSON.stringify(r,null,2));if(!r.compatible)process.exitCode=2;
}catch(e){console.error('Module contract: '+e.message);process.exitCode=1;}
