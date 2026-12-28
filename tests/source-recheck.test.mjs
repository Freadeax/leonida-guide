import test from 'node:test';
import assert from 'node:assert/strict';
import {impact,parseCsv} from '../tools/source_recheck.mjs';

const bundle={sources:[{id:'a'},{id:'b'},{id:'c'}],records:[
  {id:'r1',sourceIds:['a']},{id:'r2',sourceIds:['a','b']},{id:'r3',sourceIds:['c']},{id:'r4',sourceIds:[]}]};
const row=(ids,url,status,extra={})=>({ids,url,http_2026_12_20:'403',status,checked_on:'2026-12-29',replacement_url:'',...extra});

test('parses quoted CSV cells with commas, quotes and line breaks',()=>{
  const r=parseCsv('ids,url,note\r\na,"https://x.example/1","Titel, mit ""Zitat""\nzweite Zeile"\n');
  assert.equal(r.length,1);assert.equal(r[0].note,'Titel, mit "Zitat"\nzweite Zeile');
});
test('maps gone sources to records and separates sole-source records',()=>{
  const r=impact([row('a x-ort','https://x.example/a','gone'),row('b','https://x.example/b','ok'),row('c','https://x.example/c','blocked')],bundle);
  assert.deepEqual(r.recordsAllSourcesGone,['r1']);
  assert.deepEqual(r.recordsSomeSourcesGone,['r2']);
  assert.equal(r.counts.gone,1);assert.equal(r.counts.blocked,1);
  assert.deepEqual(r.perUrl[0].otherIds,['x-ort']);assert.equal(r.perUrl[0].records,2);
});
test('blocked or refused fetches never count as gone',()=>{
  const r=impact([row('a','https://x.example/a','blocked'),row('c','https://x.example/c','tool-refused')],bundle);
  assert.deepEqual(r.recordsAllSourcesGone,[]);assert.deepEqual(r.recordsSomeSourcesGone,[]);
});
test('rejects unknown status, duplicates, missing date and non-HTTPS',()=>{
  assert.throws(()=>impact([row('a','https://x.example/a','fine')],bundle),/Status/);
  assert.throws(()=>impact([row('a','https://x.example/a','ok'),row('b','https://x.example/a','ok')],bundle),/Doppelte/);
  assert.throws(()=>impact([row('a','https://x.example/a','ok',{checked_on:''})],bundle),/Abrufdatum/);
  assert.throws(()=>impact([row('a','http://x.example/a','ok')],bundle),/HTTPS/);
});
