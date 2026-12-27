/* Read-only release context. Developer exports are independent of game-runtime support. */
(function(root){
  "use strict";
  const MODES=["story","online"], PLATFORMS=["ps5","xbox-series","pc"];
  const freeze=o=>{if(o&&typeof o==="object"&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
  const validDate=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const labels={story:{de:"Story",en:"Story"},online:{de:"GTA VI Online",en:"GTA VI Online"}};
  const manifest=freeze({schema:2,checkedOn:"2026-12-27",sources:[{
    id:"rockstar-story-launch-2026-11-19",url:"https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available",
    publishedOn:"2026-11-19",releaseModes:["story"],grade:"A",type:"official"
  }],modes:{
    story:{state:"released",releaseOn:"2026-11-19",releaseSource:"rockstar-story-launch-2026-11-19",platforms:["ps5","xbox-series"]},
    online:{state:"unconfirmed",releaseOn:null,releaseSource:null,platforms:[]}
  }});
  const requireThat=(ok,message)=>{if(!ok)throw Error(message);};
  function createRegistry(input=manifest){
    requireThat(input&&input.schema===2&&validDate(input.checkedOn)&&Array.isArray(input.sources)&&input.modes&&Object.keys(input.modes).length===MODES.length,"invalid-manifest");
    const sources=new Map();
    for(const s of input.sources){
      let url;try{url=new URL(s.url);}catch{throw Error("invalid-source-url");}
      requireThat(s&&typeof s.id==="string"&&s.id.length>0&&!sources.has(s.id)&&url.protocol==="https:"&&!url.username&&!url.password&&/(^|\.)rockstargames\.com$/i.test(url.hostname)&&s.grade==="A"&&s.type==="official"&&validDate(s.publishedOn)&&s.publishedOn<=input.checkedOn&&Array.isArray(s.releaseModes)&&s.releaseModes.length>0&&new Set(s.releaseModes).size===s.releaseModes.length&&s.releaseModes.every(m=>MODES.includes(m)),"invalid-release-source");
      sources.set(s.id,s);
    }
    const modes=Object.create(null);
    for(const mode of MODES){
      const m=input.modes[mode];
      requireThat(m&&["released","unconfirmed"].includes(m.state)&&Array.isArray(m.platforms)&&new Set(m.platforms).size===m.platforms.length&&m.platforms.every(p=>PLATFORMS.includes(p)),"invalid-mode");
      if(m.state==="released"){
        const s=sources.get(m.releaseSource);
        requireThat(validDate(m.releaseOn)&&m.releaseOn<=input.checkedOn&&s&&s.releaseModes.includes(mode)&&s.publishedOn>=m.releaseOn&&m.platforms.length>0,"release-evidence-required");
      }else requireThat(m.releaseOn===null&&m.releaseSource===null&&m.platforms.length===0,"unconfirmed-release");
      modes[mode]=freeze(JSON.parse(JSON.stringify(m)));
    }
    return Object.freeze({
      mode:m=>modes[m]||null,
      available:(m,p)=>modes[m]?.state==="released"&&modes[m].platforms.includes(p),
      summary(lang="de"){
        const l=lang==="en"?"en":"de";
        return [...MODES.map(m=>({mode:m,title:labels[m][l],active:modes[m].state==="released",detail:modes[m].state==="released"?(l==="en"?"Existing guide; data verification is separate.":"Vorhandener Guide; Inhaltsprüfung separat."):(l==="en"?"No mode-specific release confirmed.":"Keine modusspezifische Veröffentlichung bestätigt.")})),
          {mode:"developer",title:l==="en"?"Developer Kit":"Developer Kit",active:true,detail:l==="en"?"Repository data export; no game integration or verified mod API.":"Datenexport aus dem Repository; keine Spielintegration oder bestätigte Mod-API."}];
      }
    });
  }
  root.LeonidaDomains=freeze({DEFAULT_MANIFEST:manifest,createRegistry});
})(typeof window!=="undefined"?window:globalThis);
