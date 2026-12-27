// Canonical read-only inventory uses the same DE/EN data load order as the app.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
export function snapshot(site='public'){
  const x=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./maintenance_snapshot.mjs',import.meta.url)),resolve(site)],{maxBuffer:32*1024*1024}));
  if(x.de.errors.length||x.en.errors.length||x.mismatches.length||x.tiles.missing.length||x.tiles.packErrors.length)throw Error('Bestandsprüfung fehlgeschlagen: '+JSON.stringify([x.de.errors,x.en.errors,x.mismatches,x.tiles.missing,x.tiles.packErrors]));
  return x;
}
export function inventory(x){
  const typen=Object.create(null),g=x.de.refGroups.groups;
  for(const o of x.de.places){const k=o.typ||o.k;typen[k]??={eintraege:0,mitPosition:0};typen[k].eintraege++;if(o.p)typen[k].mitPosition++;}
  const en=new Map(x.en.places.map(o=>[o.id,o]));
  const legendMismatches=x.de.places.filter(o=>JSON.stringify(o.legend)!==JSON.stringify(en.get(o.id)?.legend)).map(o=>o.id);
  return {orte:x.de.places.length,quellen:Object.keys(x.de.sources).length,positionen:x.de.places.filter(o=>o.p).length,typen,
    flamingos:{routenpositionen:x.de.refGroups.flamingos.length,verknuepft:x.de.refGroups.flamingos.filter(Boolean).length},
    scans:Object.entries(g).filter(([k])=>!/^h\d+$/.test(k)).reduce((n,[,v])=>n+v.length,0),
    unterwasser:g.h16?.length,decks:g.h32?.length,legendMismatches,tiles:x.tiles};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const r=inventory(snapshot(process.argv[2]));console.log(JSON.stringify(r,null,2));if(r.legendMismatches.length)process.exitCode=1;
}
