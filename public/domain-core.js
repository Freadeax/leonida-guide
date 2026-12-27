/* Leonida domain boundaries — classic script, no dependencies or network. */
(function (root) {
  "use strict";
  const MODES = ["story", "online", "rp"];
  const PLATFORMS = ["ps5", "xbox-series", "pc", "unknown"];
  const KINDS = ["mission", "collectible", "location", "activity", "trophy", "vehicle", "currency", "economy", "role", "server-rule", "legacy"];
  const SCHEMA = 1;
  const PREFIX = "leonida-domain-v1:";
  const ID = /^[a-z0-9][a-z0-9._-]{0,95}$/;
  const FORBIDDEN = new Set(["__proto__", "prototype", "constructor"]);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const fail = message => { throw new Error(message); };
  const requireThat = (ok, message) => { if (!ok) fail(message); };
  const obj = o => !!o && typeof o === "object" && !Array.isArray(o) && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
  const token = x => typeof x === "string" && ID.test(x) && !FORBIDDEN.has(x);
  const text = x => typeof x === "string" && x.trim().length > 0 && x.length <= 4000;
  const localized = x => obj(x) && text(x.de) && text(x.en);
  const date = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x;
  const jsonSafe = (value, depth = 0) => {
    if(depth > 16) return false;
    if(value === null || typeof value === "boolean" || typeof value === "string") return true;
    if(typeof value === "number") return Number.isFinite(value);
    if(Array.isArray(value)) return value.length <= 10000 && value.every(v=>jsonSafe(v,depth+1));
    return obj(value) && Object.keys(value).length <= 10000 && Object.entries(value).every(([k,v])=>!FORBIDDEN.has(k) && jsonSafe(v,depth+1));
  };
  const clone = x => JSON.parse(JSON.stringify(x));
  function freeze(o) { if(o && typeof o === "object" && !Object.isFrozen(o)) { Object.values(o).forEach(freeze); Object.freeze(o); } return o; }
  const choose = (x,lang) => x[lang === "en" ? "en" : "de"];
  function checkedVersion(v) {
    if(v === null) return null;
    requireThat(obj(v) && token(v.scheme) && text(v.value) && v.value.length <= 100, "invalid-version");
    return {scheme:v.scheme,value:v.value};
  }
  function https(url) {
    try {const u=new URL(url);return u.protocol === "https:" && !u.username && !u.password;} catch {return false;}
  }
  function validateSource(s) {
    requireThat(obj(s) && jsonSafe(s) && token(s.id) && https(s.url) && date(s.checkedOn) && (s.publishedOn === null || date(s.publishedOn)) &&
      ["A","B","C","U"].includes(s.grade) && ["official","independent","community","server-official"].includes(s.type) && text(s.publisher) && localized(s.evidence), "invalid-source");
    requireThat(s.publishedOn === null || s.publishedOn <= s.checkedOn, "source-date-order");
    if(own(s,"releaseModes")) {
      requireThat(s.type==="official", "release-source-not-official");
      uniqueTokens(s.releaseModes,"invalid-release-mode-evidence",MODES);
    }
    requireThat(s.type==="server-official"?token(s.serverId):s.serverId==null,"source-server-context-required");
    return clone(s);
  }
  const officialRockstar = (s,mode) => s.type === "official" && s.grade === "A" && s.releaseModes?.includes(mode) && /(^|\.)rockstargames\.com$/i.test(new URL(s.url).hostname);
  function uniqueTokens(values, label, allowed = null) {
    requireThat(Array.isArray(values) && values.every(v=>token(v) && (!allowed||allowed.includes(v))) && new Set(values).size === values.length, label);
    return [...values];
  }
  const STORY_SOURCE = {
    id: "rockstar-story-launch-2026-11-19", type: "official", grade: "A", publisher: "Rockstar Games",
    url: "https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available",
    publishedOn: "2026-11-19", checkedOn: "2026-12-27", releaseModes:["story"],
    evidence: {de:"Offizielle Veröffentlichung für PS5 und Xbox Series X|S; keine Aussage über Online oder RP.",en:"Official release for PS5 and Xbox Series X|S; no statement about Online or RP."}
  };
  const capabilities = {
    story: [["progress","Fortschritt","Progress"],["map","Karte und Routen","Map and routes"],["collections","Sammelobjekte","Collectibles"],["vehicles","Fahrzeuge","Vehicles"],["economy","Wirtschaft","Economy"],["reference","Nachschlagewerk","Reference"]],
    online: [["progress","Online-Fortschritt","Online progress"],["activities","Aktivitäten","Activities"],["vehicles","Fahrzeugbestand","Vehicle inventory"],["economy","Wirtschaft","Economy"],["map","Karte und Routen","Map and routes"]],
    rp: [["characters","RP-Charaktere","RP characters"],["roles","Server-Rollen","Server roles"],["rules","Server-Regeln","Server rules"],["vehicles","Fahrzeugbestand","Vehicle inventory"],["economy","Server-Wirtschaft","Server economy"],["map","Karte und Routen","Map and routes"]]
  };
  const labels = {story:{de:"Story-Modus",en:"Story mode"},online:{de:"Online (vorbereitet)",en:"Online (planned)"},rp:{de:"Roleplay (vorbereitet)",en:"Roleplay (planned)"}};
  const makeCaps = mode => capabilities[mode].map(([key,de,en])=>({id:key,title:{de,en},implemented:mode==="story"}));
  const DEFAULT_MANIFEST = freeze({schema:SCHEMA, checkedOn:"2026-12-27", sources:[STORY_SOURCE], modes:{
    story:{state:"released", title:labels.story, releaseOn:"2026-11-19", releaseSource:STORY_SOURCE.id, platforms:["ps5","xbox-series"], capabilities:makeCaps("story")},
    online:{state:"unconfirmed", title:labels.online, releaseOn:null, releaseSource:null, platforms:[], capabilities:makeCaps("online")},
    rp:{state:"unconfirmed", title:labels.rp, releaseOn:null, releaseSource:null, platforms:[], capabilities:makeCaps("rp")}
  }});
  function createRegistry(input = DEFAULT_MANIFEST) {
    requireThat(obj(input) && jsonSafe(input) && input.schema===SCHEMA && date(input.checkedOn) && obj(input.modes) && Array.isArray(input.sources), "invalid-manifest");
    const sources = new Map();
    for (const raw of input.sources) { const s=validateSource(raw); requireThat(!sources.has(s.id) && s.checkedOn<=input.checkedOn, "duplicate-or-future-source"); sources.set(s.id,s); }
    requireThat(Object.keys(input.modes).length===MODES.length && MODES.every(m=>own(input.modes,m)),"invalid-modes");
    const registry = Object.create(null);
    for(const mode of MODES){
      const x=input.modes[mode];
      requireThat(obj(x) && ["released","unconfirmed"].includes(x.state) && localized(x.title) && Array.isArray(x.capabilities), "invalid-mode");
      uniqueTokens(x.platforms,"invalid-platforms",PLATFORMS.filter(p=>p!=="unknown"));
      const released=x.state==="released";
      if(released){
        const source=sources.get(x.releaseSource);
        requireThat(date(x.releaseOn) && x.releaseOn<=input.checkedOn && source && officialRockstar(source,mode) && source.publishedOn!==null && source.publishedOn>=x.releaseOn && x.platforms.length>0, "release-evidence-required");
      } else {
        requireThat(x.releaseOn===null && x.releaseSource===null && x.platforms.length===0, "unconfirmed-mode-must-not-claim-release");
      }
      const caps=new Set();
      for(const c of x.capabilities){
        requireThat(obj(c) && token(c.id) && localized(c.title) && typeof c.implemented==="boolean" && !caps.has(c.id), "invalid-capability");
        requireThat(released || !c.implemented,"unconfirmed-capability-disabled");
        caps.add(c.id);
      }
      registry[mode]=freeze(clone(x));
    }
    function canUse(mode,capability,platform="unknown"){
      const m=registry[mode];
      return !!m && m.state==="released" && (m.platforms.includes(platform) || (mode==="story" && platform==="unknown")) && m.capabilities.some(c=>c.id===capability && c.implemented);
    }
    function summary(lang="de"){
      return MODES.map(mode=>{const m=registry[mode];let active=m.state==="released" && m.capabilities.some(c=>c.implemented);
        return {mode,title:choose(m.title,lang),active,state:m.state, detail:active ? choose({de:"Vorhandener Guide; Inhaltsprüfung separat.",en:"Existing guide; content verification is separate."},lang):choose({de:"Nur vorbereitet. Keine bestätigten Spielfunktionen.",en:"Prepared only. No confirmed game features."},lang),
          platforms:[...m.platforms],capabilities:m.capabilities.map(c=>({id:c.id,title:choose(c.title,lang),active:active&&c.implemented}))};});
    }
    return Object.freeze({mode:m=>registry[m]||null,canUse,summary,checkedOn:input.checkedOn});
  }
  function normalizeScope(raw){
    requireThat(obj(raw) && MODES.includes(raw.mode) && PLATFORMS.includes(raw.platform) && token(raw.profileId), "invalid-scope");
    const mode=raw.mode, platform=raw.platform, profileId=raw.profileId;
    if(mode==="story"){
      requireThat(raw.characterId==null && raw.serverId==null,"unexpected-scope-fields");
      return {mode,platform,profileId,characterId:null,serverId:null};
    }
    requireThat(platform!=="unknown" && token(raw.characterId),"character-and-platform-required");
    if(mode==="rp") requireThat(token(raw.serverId),"rp-server-required");
    else requireThat(raw.serverId==null,"unexpected-server");
    return {mode,platform,profileId,characterId:raw.characterId,serverId:mode==="rp"?raw.serverId:null};
  }
  function scopedId(scope,kind,slug){
    requireThat(KINDS.includes(kind)&&token(slug)&&MODES.includes(scope?.mode),"invalid-entity-id");
    requireThat(scope.mode!=="rp"||token(scope.serverId),"rp-server-required");
    requireThat(!["role","server-rule"].includes(kind)||scope.mode==="rp","rp-only");
    return [scope.mode,...(scope.mode==="rp"?[scope.serverId]:[]),kind,slug].join(":");
  }
  function idKind(scope,id){
    if(typeof id!=="string") return null;
    const a=id.split(":"), rp=scope.mode==="rp";
    if(a.length!==(rp?4:3) || a[0]!==scope.mode || (rp&&a[1]!==scope.serverId)) return null;
    const kind=a[rp?2:1];
    return KINDS.includes(kind) && token(a[rp?3:2]) && (!["role","server-rule"].includes(kind)||rp) ? kind : null;
  }
  const storageKey = scope => PREFIX+[scope.mode,scope.platform,scope.profileId,scope.characterId||"-",scope.serverId||"-"].join(":");
  function validateCatalog(input,registry=createRegistry()){
    requireThat(obj(input) && jsonSafe(input) && Array.isArray(input.sources) && Array.isArray(input.records), "invalid-catalog");
    const sources=new Map(),seen=new Set();
    for(const raw of input.sources){const s=validateSource(raw);requireThat(!sources.has(s.id),"duplicate-source");sources.set(s.id,s);}
    for(const r of input.records){
      requireThat(obj(r) && MODES.includes(r.mode)&&KINDS.includes(r.kind)&&localized(r.title)&&localized(r.description)&&["verified","reported","draft"].includes(r.status)&&obj(r.details),"invalid-record");
      requireThat(r.mode==="rp"?token(r.serverId):r.serverId===null,"invalid-record-domain");
      requireThat(idKind(r,r.id)===r.kind && !seen.has(r.id),"duplicate-or-mismatched-record-id");seen.add(r.id);
      const platforms=uniqueTokens(r.platforms,"invalid-record-platforms",PLATFORMS.filter(p=>p!=="unknown"));
      checkedVersion(r.version); requireThat(typeof r.versionIndependent==="boolean" && (!r.versionIndependent||r.version===null),"invalid-version-policy");
      const refs=uniqueTokens(r.sourceIds,"invalid-source-references");requireThat(refs.every(id=>sources.has(id)),"unresolved-source");
      requireThat(refs.every(id=>sources.get(id).serverId==null||r.serverId===sources.get(id).serverId),"cross-server-source");
      if(r.status==="verified"){
        const mode=registry.mode(r.mode);
        requireThat(mode.state==="released" && platforms.length>0 && platforms.every(p=>mode.platforms.includes(p)),"mode-or-platform-unconfirmed");
        requireThat(refs.some(id=>["A","B"].includes(sources.get(id).grade)),"verified-record-needs-evidence");
        requireThat(r.kind!=="server-rule"||refs.some(id=>sources.get(id).type==="server-official"&&sources.get(id).grade==="A"&&sources.get(id).serverId===r.serverId),"server-rule-evidence-required");
        requireThat(r.versionIndependent||r.version!==null,"verified-record-needs-version-policy");
      }
      if(r.kind==="economy" && own(r.details,"currencyId")) requireThat(idKind(r,r.details.currencyId)==="currency","cross-domain-currency");
    }
    return freeze(clone(input));
  }
  function capabilityFor(mode,kind){
    if(kind==="vehicle")return "vehicles";
    if(["currency","economy"].includes(kind))return "economy";
    if(kind==="location")return "map";
    if(mode==="story")return kind==="collectible"?"collections":"progress";
    if(mode==="online")return "activities";
    if(mode==="rp")return kind==="server-rule"?"rules":kind==="role"?"roles":"characters";
    return null;
  }
  function selectCatalog(catalog,rawScope,version,registry=createRegistry()){
    const scope=normalizeScope(rawScope), v=checkedVersion(version);
    const validated=validateCatalog(catalog,registry);
    if(registry.mode(scope.mode).state!=="released" || !registry.mode(scope.mode).platforms.includes(scope.platform)) return [];
    return validated.records.filter(r=>r.status==="verified"&&r.mode===scope.mode&&r.serverId===scope.serverId&&r.platforms.includes(scope.platform)&&registry.canUse(r.mode,capabilityFor(r.mode,r.kind),scope.platform)&&
      (r.versionIndependent || (v&&r.version&&v.scheme===r.version.scheme&&v.value===r.version.value)));
  }
  function emptyProgress(){return {completed:[],vehicles:[],ledger:[],roleIds:[],notes:""};}
  function validateProgress(scope,x){
    requireThat(obj(x)&&jsonSafe(x)&&Object.keys(x).sort().join(",")==="completed,ledger,notes,roleIds,vehicles","invalid-progress");
    requireThat(Array.isArray(x.completed)&&x.completed.every(id=>!!idKind(scope,id))&&new Set(x.completed).size===x.completed.length,"cross-domain-or-duplicate-progress");
    requireThat(Array.isArray(x.vehicles)&&x.vehicles.every(v=>obj(v)&&token(v.instanceId)&&idKind(scope,v.modelId)==="vehicle"&&typeof v.note==="string"&&v.note.length<=4000)&&new Set(x.vehicles.map(v=>v.instanceId)).size===x.vehicles.length,"invalid-vehicle-inventory");
    requireThat(Array.isArray(x.ledger)&&x.ledger.every(v=>obj(v)&&token(v.id)&&idKind(scope,v.currencyId)==="currency"&&Number.isSafeInteger(v.amountMinor)&&date(v.bookedOn)&&typeof v.note==="string"&&v.note.length<=4000)&&new Set(x.ledger.map(v=>v.id)).size===x.ledger.length,"invalid-economy-ledger");
    requireThat(Array.isArray(x.roleIds)&&x.roleIds.every(id=>idKind(scope,id)==="role")&&new Set(x.roleIds).size===x.roleIds.length,"invalid-role-progress");
    requireThat(typeof x.notes==="string"&&x.notes.length<=4000,"invalid-notes");
    return clone(x);
  }
  function createProgressStore(storage,registry=createRegistry()){
    requireThat(storage&&typeof storage.getItem==="function"&&typeof storage.setItem==="function","invalid-storage");
    function allowed(rawScope){
      const scope=normalizeScope(rawScope);
      const cap=scope.mode==="rp"?"characters":"progress";
      requireThat(registry.canUse(scope.mode,cap,scope.platform),"domain-progress-disabled");
      return scope;
    }
    function load(rawScope){
      const scope=allowed(rawScope),raw=storage.getItem(storageKey(scope));
      if(raw===null||raw===undefined) return {schema:SCHEMA,scope,version:null,savedOn:null,data:emptyProgress()};
      let e;try{e=JSON.parse(raw);}catch{fail("corrupt-progress-backup-required");}
      requireThat(obj(e)&&e.schema===SCHEMA&&jsonSafe(e)&&JSON.stringify(normalizeScope(e.scope))===JSON.stringify(scope)&&date(e.savedOn),"corrupt-or-incompatible-progress");
      checkedVersion(e.version);validateProgress(scope,e.data);return clone(e);
    }
    function save(rawScope,data,meta){
      const scope=allowed(rawScope);
      // Refuse to overwrite corrupt or unknown-format progress; caller must preserve and repair/export manually.
      load(scope);
      requireThat(obj(meta)&&date(meta.savedOn),"invalid-save-date");
      const entry={schema:SCHEMA,scope,version:checkedVersion(meta.version),savedOn:meta.savedOn,data:validateProgress(scope,data)};
      storage.setItem(storageKey(scope),JSON.stringify(entry));return clone(entry);
    }
    function exportData(rawScope){return JSON.stringify(load(rawScope),null,2);}
    return Object.freeze({load,save,exportData});
  }
  function legacyStorySummary(profile){
    // Existing Story state remains completely untouched and remains the source of truth.
    requireThat(obj(profile)&&obj(profile.done)&&jsonSafe(profile.done),"invalid-legacy-profile");
    const done=Object.entries(profile.done).filter(([,v])=>!!v).map(([k])=>k).sort();
    return {mode:"story",source:"leonida-helper-v3",completedKeys:done, count:done.length};
  }
  root.LeonidaDomains=freeze({SCHEMA,MODES:[...MODES],PLATFORMS:[...PLATFORMS],KINDS:[...KINDS],DEFAULT_MANIFEST,createRegistry,normalizeScope,scopedId,validateCatalog,selectCatalog,createProgressStore,emptyProgress,legacyStorySummary,storageKey:scope=>storageKey(normalizeScope(scope))});
})(typeof window!=="undefined"?window:globalThis);
