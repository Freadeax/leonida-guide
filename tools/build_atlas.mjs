// node tools/build_atlas.mjs /path/to/Open-GTA-6-Map/public/data/locations.json
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const raw=fs.readFileSync(process.argv[2]);
const data=JSON.parse(raw);
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of 'data gebiete funde community orte positionen data-en nachtrag lage sammelziele'.split(' '))vm.runInContext(fs.readFileSync('public/'+f+'.js','utf8'),ctx);
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const names=new Map(),index=new Map(data.map(o=>[o.id,o]));
for(const row of data){
  const k=norm(row.name);
  if(!names.has(k))names.set(k,[]);
  names.get(k).push(row);
}
const manual={
  'kingfisher-w22':'weapon-spawn-014','donnie-38':'unique-weapon-039',
  'hunter-laird':'unique-weapon-079','killtelligence':'unique-weapon-085',
  'laden-rusty':'ammu-nation-025','dienst-two-wheel-fury-motorsport':'vehicle-mod-shop-008',
  'gang-27':'gang-operation-025','gang-39':'gang-operation-032',
  'golf-3':'mini-golf-001','c-buchtausch-4-goodnight-dollface-goodnigh':'book-swap-004',
  'v9-44ec9ca2':'under-the-bridge-071','v9-06e28801':'under-the-bridge-083',
  'v9-78b72a4c':'under-the-bridge-097','v9-5bfa5a18':'under-the-bridge-113',
  'v9-26277102':'under-the-bridge-122','v9-f820e8b7':'under-the-bridge-139',
  'v9-bebba8bb':'under-the-bridge-202','n-invetero-coquette-d10-randys-wunschliste':'vehicle-request-012',
  'n-haustierfriedhof-friedhof-der-kuscheltiere':'waink-curiosity-008',
  'n-burg-facility-2-ostlich-little-hardin-island':'easter-egg-015',
  'n-burg-facility-3-westlich-wild-hog-point':'easter-egg-024',
  'n-peewees-plakat-4-lummox-county':'waink-curiosity-064'
};
const coords=r=>[Math.round(32*r.x-16384),Math.round(16384-32*r.y)];
const rows=[];
for(const o of ctx.LH.ORTE){
  const matches=names.get(norm(o.en?.n||o.n))||names.get(norm(o.n))||[];
  const deck=o.n.match(/^Brets Deck ([467]):/);
  const r=index.get(manual[o.id]||(deck?'target-deck-00'+deck[1]:null))||(matches.length===1&&matches[0]);
  if(!r||!/^[-a-z0-9_]+$/i.test(r.id))continue;
  const [x,y]=coords(r);
  if(o.p&&Math.hypot(o.p[0]-x,o.p[1]-y)>90)continue;
  if(o.p&&!r.screenshot)continue;
  rows.push([o.id,r.id,x,y,!!r.screenshot]);
}
const cars=data.filter(o=>o.kind==='vehicle'&&o.name.includes("Randy's request")).map(r=>[r.id,r.name.split(' (')[0],...coords(r),!!r.screenshot]);
const payload=JSON.stringify({rows,cars});
const out=`// Open GTA 6 Map (fbritoferreira), CC BY 4.0. Selected, rounded, converted. SHA256 ${createHash('sha256').update(raw).digest('hex')}
((L,{rows,cars})=>{
  L.QUELLEN.openAtlas={name:"Open GTA 6 Map · fbritoferreira · CC BY 4.0",url:"https://github.com/fbritoferreira/gta6"};
  const byId=new Map(L.ORTE.map(o=>[o.id,o]));
  for(const [id,ref,x,y,image] of rows){
    const o=byId.get(id);
    if(!o)throw Error(id);
    if(!o.p){
      o.p=[x,y];o.g=0;o.communityPin=true;
      o.src=[...new Set([...(o.src||[]),"openAtlas"])];
      o.q ||= "e";
    }
    o.atlas={ref,image};
  }
  L.REQUEST_CARS=cars;
})(window.LH,${payload});
`;
fs.writeFileSync("public/atlas-data.js",out);
console.log(rows.length,rows.filter(r=>r[4]).length,rows.filter(r=>!ctx.LH.ORTE.find(o=>o.id===r[0]).p).length,cars.length);
