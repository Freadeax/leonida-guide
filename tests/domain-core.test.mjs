import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/domain-core.js';
const D = globalThis.LeonidaDomains;
const registry = D.createRegistry();
const story = {mode:'story',platform:'ps5',profileId:'p1'};
const online = {mode:'online',platform:'ps5',profileId:'p1',characterId:'slot1'};
const rpA = {mode:'rp',platform:'pc',profileId:'p1',characterId:'char1',serverId:'server-a'};
const rpB = {...rpA,serverId:'server-b'};
const currentVersion = {scheme:'ps5',value:'fixture-1'};
const meta = {version:currentVersion,savedOn:'2026-12-27'};
const memory = () => { const data=new Map(); return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))}; };
const copy = x => JSON.parse(JSON.stringify(x));
const source = {id:'fixture-source',type:'independent',grade:'B',publisher:'Test fixture',url:'https://example.com/fixture',publishedOn:'2026-12-01',checkedOn:'2026-12-27',evidence:{de:'Nur Prüfdaten, keine Spielangabe.',en:'Test data only; not a game fact.'}};
const record = {id:'story:vehicle:fixture',mode:'story',serverId:null,kind:'vehicle',title:{de:'Testfahrzeug',en:'Test vehicle'},description:{de:'Testdatensatz, keine Spielangabe.',en:'Test fixture, not a game fact.'},status:'verified',details:{},platforms:['ps5'],version:currentVersion,versionIndependent:false,sourceIds:[source.id]};
const catalog = (...records) => ({sources:[source],records});
// Purely synthetic enablement fixture: this demonstrates the schema gate but never enters shipped DEFAULT_MANIFEST.
function syntheticRegistry(){
  const m=copy(D.DEFAULT_MANIFEST);
  m.sources.push({...copy(m.sources[0]),id:'synthetic-release',releaseModes:['online','rp'],url:'https://www.rockstargames.com/test-only-fixture',evidence:{de:'Synthetische Testfixture.',en:'Synthetic test fixture.'}});
  for(const mode of ['online','rp']){
    const o=m.modes[mode];Object.assign(o,{state:'released',releaseOn:'2026-12-01',releaseSource:'synthetic-release',platforms:[mode==='rp'?'pc':'ps5']});
    // synthetic release fixture published on or after release; not a real source.
    o.capabilities[0].implemented=true;
    if(mode==='rp') for(const cap of o.capabilities) cap.implemented=true;
  }
  m.sources.at(-1).publishedOn='2026-12-01';
  return D.createRegistry(m);
}
test('current manifest: Story available, Online and RP locked, no PC release claim',()=>{
  assert.equal(registry.canUse('story','map','ps5'),true);
  assert.equal(registry.canUse('story','economy','xbox-series'),true);
  assert.equal(registry.canUse('story','map','pc'),false);
  assert.equal(registry.canUse('online','progress','ps5'),false);
  assert.equal(registry.canUse('rp','characters','pc'),false);
  assert.equal(registry.mode('online').releaseOn,null);
  assert.equal(registry.mode('rp').platforms.length,0);
});
test('summaries and capabilities have DE/EN labels, disabled modes show no active capability',()=>{
  for(const lang of ['de','en']){
    const rows=registry.summary(lang);
    assert.deepEqual(rows.map(x=>x.mode),['story','online','rp']);
    assert.ok(rows.every(x=>x.title.length&&x.detail.length));
    assert.ok(rows.slice(1).every(x=>!x.active&&x.capabilities.every(c=>!c.active)));
  }
  assert.notEqual(registry.summary('de')[0].title,registry.summary('en')[0].title);
});
test('release cannot be enabled by community source or deceptive hostname',()=>{
  const m=copy(D.DEFAULT_MANIFEST); const o=m.modes.online;
  Object.assign(o,{state:'released',releaseOn:'2026-12-01',releaseSource:'fake',platforms:['ps5']});
  m.sources.push({...source,id:'fake',publishedOn:'2026-12-02'});
  assert.throws(()=>D.createRegistry(m),/release-evidence/);
  m.sources[1]={...m.sources[1],type:'official',grade:'A',releaseModes:['online'],url:'https://rockstargames.com.evil.example/fake'};
  assert.throws(()=>D.createRegistry(m),/release-evidence/);
});
test('Story release evidence cannot unlock Online or RP even from the official domain',()=>{
  for(const mode of ['online','rp']){const m=copy(D.DEFAULT_MANIFEST);
    Object.assign(m.modes[mode],{state:'released',releaseOn:'2026-11-19',releaseSource:m.modes.story.releaseSource,platforms:['ps5']});
    assert.throws(()=>D.createRegistry(m),/release-evidence/);
  }
});
test('future placeholders cannot claim platforms or implemented functions',()=>{
  const m=copy(D.DEFAULT_MANIFEST);m.modes.online.platforms=['ps5'];
  assert.throws(()=>D.createRegistry(m),/unconfirmed-mode/);
  m.modes.online.platforms=[];m.modes.online.capabilities[0].implemented=true;
  assert.throws(()=>D.createRegistry(m),/unconfirmed-capability/);
});
test('future release date and pre-release announcement rejected as release evidence',()=>{
  const m=copy(D.DEFAULT_MANIFEST);m.modes.story.releaseOn='2027-01-01';
  assert.throws(()=>D.createRegistry(m),/release-evidence/);
  m.modes.story.releaseOn='2026-12-01';
  assert.throws(()=>D.createRegistry(m),/release-evidence/);
});
test('catalog validates unique namespaced IDs and both languages',()=>{
  assert.equal(D.validateCatalog(catalog(record)).records.length,1);
  assert.throws(()=>D.validateCatalog(catalog(record,record)),/duplicate-or-mismatched/);
  assert.throws(()=>D.validateCatalog(catalog({...record,title:{de:'Nur Deutsch'}})),/invalid-record/);
  assert.throws(()=>D.validateCatalog(catalog({...record,id:'online:vehicle:fixture'})),/duplicate-or-mismatched/);
  assert.throws(()=>D.validateCatalog(catalog({...record,sourceIds:['missing']})),/unresolved-source/);
});
test('verified claims require approved evidence, supported release/platform and explicit version',()=>{
  assert.throws(()=>D.validateCatalog({sources:[{...source,grade:'C'}],records:[record]}),/verified-record-needs-evidence/);
  assert.throws(()=>D.validateCatalog(catalog({...record,version:null})),/verified-record-needs-version/);
  assert.throws(()=>D.validateCatalog(catalog({...record,platforms:['pc']})),/mode-or-platform-unconfirmed/);
  assert.throws(()=>D.validateCatalog(catalog({...record,id:'online:vehicle:fixture',mode:'online'})),/mode-or-platform-unconfirmed/);
});
test('catalog selection respects platform, versions, type and status; no unconfirmed mode facts',()=>{
  assert.equal(D.selectCatalog(catalog(record),story,currentVersion).length,1);
  assert.equal(D.selectCatalog(catalog(record),story,{scheme:'ps5',value:'other'}).length,0);
  assert.equal(D.selectCatalog(catalog(record),story,null).length,0);
  assert.equal(D.selectCatalog(catalog(record),{...story,platform:'xbox-series'},currentVersion).length,0);
  assert.equal(D.selectCatalog(catalog({...record,status:'reported'}),story,currentVersion).length,0);
  assert.equal(D.selectCatalog(catalog({...record,version:null,versionIndependent:true}),story,null).length,1);
  assert.equal(D.selectCatalog(catalog({...record,id:'online:vehicle:fixture',mode:'online',status:'draft'}),online,currentVersion).length,0);
});
test('released mode may stage approved data but cannot expose an unimplemented capability',()=>{
  const r=syntheticRegistry();
  const onlineRecord={...record,mode:'online',id:'online:vehicle:fixture'};
  assert.equal(D.validateCatalog(catalog(onlineRecord),r).records.length,1);
  assert.equal(D.selectCatalog(catalog(onlineRecord),online,currentVersion,r).length,0);
});
test('source date/URL validation and prototype-pollution key rejection',()=>{
  assert.throws(()=>D.validateCatalog({sources:[{...source,url:'javascript:alert(1)'}],records:[record]}),/invalid-source/);
  assert.throws(()=>D.validateCatalog({sources:[{...source,url:'https://user:pass@example.com/secret'}],records:[record]}),/invalid-source/);
  assert.throws(()=>D.validateCatalog({sources:[{...source,checkedOn:'2026-02-31'}],records:[record]}),/invalid-source/);
  assert.throws(()=>D.validateCatalog({sources:[{...source,publishedOn:'2027-01-01'}],records:[record]}),/source-date-order/);
  const malicious=JSON.parse('{"sources":[],"records":[],"__proto__":{"bad":true}}');
  assert.throws(()=>D.validateCatalog(malicious),/invalid-catalog/);
  assert.equal({}.bad,undefined);
});
test('RP records and currency IDs are confined to the named server',()=>{
  const r=syntheticRegistry();
  const rpRecord={...record,mode:'rp',serverId:'server-a',id:'rp:server-a:vehicle:fixture',platforms:['pc']};
  assert.equal(D.selectCatalog(catalog(rpRecord),rpA,currentVersion,r).length,1);
  assert.equal(D.selectCatalog(catalog(rpRecord),rpB,currentVersion,r).length,0);
  assert.throws(()=>D.validateCatalog(catalog({...rpRecord,id:'rp:server-b:vehicle:fixture'}),r),/mismatched-record-id/);
  assert.throws(()=>D.validateCatalog(catalog({...rpRecord,kind:'economy',id:'rp:server-a:economy:fixture',details:{currencyId:'rp:server-b:currency:test'}}),r),/cross-domain-currency/);
  const rule={...rpRecord,kind:'server-rule',id:'rp:server-a:server-rule:fixture'};
  assert.throws(()=>D.validateCatalog(catalog(rule),r),/server-rule-evidence-required/);
  const ruleSource={...source,id:'server-rules',type:'server-official',grade:'A',serverId:'server-a'};
  const ruleWithSource={...rule,sourceIds:['server-rules']};
  assert.equal(D.selectCatalog({sources:[ruleSource],records:[ruleWithSource]},rpA,currentVersion,r).length,1);
  assert.throws(()=>D.validateCatalog({sources:[{...ruleSource,serverId:'server-b'}],records:[ruleWithSource]},r),/cross-server-source/);
  assert.throws(()=>D.validateCatalog({sources:[{...ruleSource,serverId:null}],records:[ruleWithSource]},r),/source-server-context-required/);
});
test('storage keys distinguish profiles, platforms, mode, characters and servers',()=>{
  const keys=[story,{...story,profileId:'p2'},{...story,platform:'xbox-series'},online,{...online,characterId:'slot2'},rpA,rpB];
  assert.equal(new Set(keys.map(D.storageKey)).size,keys.length);
  assert.ok(keys.every(k=>D.storageKey(k).startsWith('leonida-domain-v1:')));
  assert.throws(()=>D.storageKey({...rpA,serverId:null}),/rp-server-required/);
  assert.throws(()=>D.storageKey({...story,characterId:'char'}),/unexpected-scope-fields/);
  assert.throws(()=>D.storageKey({...story,profileId:'__proto__'}),/invalid-scope/);
});
test('manual progress cannot be stored before release and implemented capability',()=>{
  const storage=memory(),store=D.createProgressStore(storage);
  assert.throws(()=>store.save(online,D.emptyProgress(),meta),/domain-progress-disabled/);
  assert.throws(()=>store.load(rpA),/domain-progress-disabled/);
  assert.equal(storage.data.size,0);
});
test('manual progress survives game version change, and does not touch legacy save',()=>{
  const storage=memory(),store=D.createProgressStore(storage);
  storage.setItem('leonida-helper-v3','original');
  const p=D.emptyProgress();p.completed.push('story:mission:fixture');
  p.vehicles.push({instanceId:'mycar',modelId:'story:vehicle:fixture',note:''});
  p.ledger.push({id:'job1',currencyId:'story:currency:fixture',amountMinor:1200,bookedOn:'2026-12-27',note:'manual'});
  store.save(story,p,meta);
  store.save(story,store.load(story).data,{version:{scheme:'ps5',value:'fixture-2'},savedOn:'2026-12-28'});
  assert.equal(store.load(story).data.completed.length,1);
  assert.equal(store.load(story).version.value,'fixture-2');
  assert.equal(storage.getItem('leonida-helper-v3'),'original');
  assert.equal(store.load({...story,profileId:'p2'}).data.completed.length,0);
  assert.equal(JSON.parse(store.exportData(story)).data.ledger[0].amountMinor,1200);
});
test('progress rejects another mode, server or currency and invalid money',()=>{
  const store=D.createProgressStore(memory(),syntheticRegistry());
  const p=D.emptyProgress();p.completed.push('story:mission:fixture');
  assert.throws(()=>store.save(online,p,meta),/cross-domain/);
  p.completed[0]='rp:server-a:mission:fixture';
  assert.throws(()=>store.save(rpB,p,meta),/cross-domain/);
  p.completed=[];p.ledger.push({id:'entry1',currencyId:'story:currency:fixture',amountMinor:100,bookedOn:'2026-12-27',note:''});
  assert.throws(()=>store.save(rpA,p,meta),/invalid-economy-ledger/);
  p.ledger[0].currencyId='rp:server-a:currency:fixture';p.ledger[0].amountMinor=1.5;
  assert.throws(()=>store.save(rpA,p,meta),/invalid-economy-ledger/);
});
test('synthetic future storage isolates servers, characters and Story',()=>{
  const store=D.createProgressStore(memory(),syntheticRegistry());
  const p=D.emptyProgress();p.roleIds.push('rp:server-a:role:fixture');
  store.save(rpA,p,meta);
  assert.equal(store.load(rpA).data.roleIds[0],p.roleIds[0]);
  assert.deepEqual(store.load(rpB).data,D.emptyProgress());
  assert.deepEqual(store.load({...rpA,characterId:'char2'}).data,D.emptyProgress());
  assert.deepEqual(store.load(story).data,D.emptyProgress());
});
test('corrupt data and unsupported schemas are never silently overwritten',()=>{
  const storage=memory(),store=D.createProgressStore(storage),key=D.storageKey(story);
  storage.setItem(key,'{broken');
  assert.throws(()=>store.save(story,D.emptyProgress(),meta),/corrupt-progress/);
  assert.equal(storage.getItem(key),'{broken');
  storage.setItem(key,'{"schema":2}');
  assert.throws(()=>store.save(story,D.emptyProgress(),meta),/corrupt-or-incompatible/);
  assert.equal(storage.getItem(key),'{"schema":2}');
});
test('legacy Story adapter is read-only and does not invent a platform',()=>{
  const profile={done:{'o:foo':1,'m:m1-1':1,'t:bar':0},name:'p1'};const before=copy(profile);
  const s=D.legacyStorySummary(profile);assert.equal(s.count,2);assert.deepEqual(s.completedKeys,['m:m1-1','o:foo']);assert.deepEqual(profile,before);
  assert.equal(s.platform,undefined);
});
