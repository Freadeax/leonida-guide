// Ordnet eine manuelle URL-Wiedervorlage den Quellen-IDs und Guide-Vorkommen zu.
// Liest nur; ändert weder public/ noch Quellenregister. Kein Netzabruf.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const STATUSES=['ok','ok-changed','gone','blocked','tool-refused','error'];
const fail=m=>{throw Error(m)};

export function parseCsv(text){
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}
    else if(c==='"')q=true;
    else if(c===','){row.push(cell);cell='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';if(row.length>1||row[0]!=='')rows.push(row);row=[];}
    else cell+=c;
  }
  if(cell!==''||row.length){row.push(cell);rows.push(row);}
  if(!rows.length)return[];
  const head=rows[0].map(h=>h.replace(/^\uFEFF/,''));
  return rows.slice(1).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])));
}

// rows: Zeilen der Wiedervorlage; bundle: Ausgabe von tools/developer_export.mjs --all
export function impact(rows,bundle){
  const seen=new Set();
  for(const r of rows){
    if(!/^https:\/\//.test(r.url))fail('Keine HTTPS-Adresse: '+r.url);
    if(!STATUSES.includes(r.status))fail('Unbekannter Status: '+r.status);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(r.checked_on))fail('Abrufdatum fehlt: '+r.url);
    if(seen.has(r.url))fail('Doppelte Adresse: '+r.url);
    if(r.replacement_url&&!/^https:\/\//.test(r.replacement_url))fail('Ersatzadresse ohne HTTPS: '+r.url);
    seen.add(r.url);
  }
  const sourceIds=new Set(bundle.sources.map(s=>s.id));
  const statusOf=new Map();
  for(const r of rows)for(const id of r.ids.split(/\s+/).filter(Boolean))if(sourceIds.has(id))statusOf.set(id,r.status);
  const usedBy=new Map();
  for(const rec of bundle.records)for(const id of rec.sourceIds||[]){if(!usedBy.has(id))usedBy.set(id,[]);usedBy.get(id).push(rec.id);}
  const perUrl=rows.map(r=>{
    const ids=r.ids.split(/\s+/).filter(Boolean);
    const known=ids.filter(id=>sourceIds.has(id));
    const records=[...new Set(known.flatMap(id=>usedBy.get(id)||[]))].sort();
    return {url:r.url,status:r.status,previousHttp:r.http_2026_12_20||null,sourceIds:known,otherIds:ids.filter(id=>!sourceIds.has(id)),records:records.length,replacement:r.replacement_url||null};
  });
  const gone=id=>statusOf.get(id)==='gone'||statusOf.get(id)==='ok-changed';
  // Vorkommen, deren sämtliche Quellen nachweislich verschwunden/umgewidmet sind
  const orphaned=bundle.records.filter(rec=>(rec.sourceIds||[]).length&&rec.sourceIds.every(gone)).map(r=>r.id).sort();
  // Vorkommen mit mindestens einer verschwundenen Quelle, aber weiteren Belegen
  const weakened=bundle.records.filter(rec=>(rec.sourceIds||[]).some(gone)&&!rec.sourceIds.every(gone)).map(r=>r.id).sort();
  const counts=Object.fromEntries(STATUSES.map(s=>[s,rows.filter(r=>r.status===s).length]));
  return {schema:'leonida.source-recheck/v1',urls:rows.length,counts,perUrl,recordsAllSourcesGone:orphaned,recordsSomeSourcesGone:weakened,
    note:'Erreichbarkeit ist kein Wahrheitsbeleg; blocked/tool-refused/error sagen nichts über die Existenz der Seite.'};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null;};
  const csv=arg('--csv'),bundle=arg('--bundle'),out=arg('--output');
  if(!csv||!bundle)fail('Aufruf: node tools/source_recheck.mjs --csv wiedervorlage.csv --bundle export.json [--output neu.json]');
  const result=impact(parseCsv(fs.readFileSync(csv,'utf8')),JSON.parse(fs.readFileSync(bundle,'utf8')));
  const text=JSON.stringify(result,null,1)+'\n';
  if(out){if(fs.existsSync(out))fail('Ausgabe existiert bereits: '+out);fs.writeFileSync(out,text);}
  console.log(JSON.stringify({urls:result.urls,counts:result.counts,recordsAllSourcesGone:result.recordsAllSourcesGone.length,recordsSomeSourcesGone:result.recordsSomeSourcesGone.length}));
}
