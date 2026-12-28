import {readFileSync} from 'node:fs';
import {validateCatalog} from './catalog-contract.mjs';
try {
 if(process.argv.length!==3)throw Error('Usage: node devkit/catalog-sample-consumer.mjs catalog.json');
 const catalog=JSON.parse(readFileSync(process.argv[2],'utf8'));validateCatalog(catalog);
 const occurrences=new Map(catalog.guide.records.map(r=>[r.uid,r]));
 console.log(JSON.stringify({schema:catalog.schema,stats:catalog.stats,entities:catalog.entities.map(e=>({uid:e.uid,name:e.name,occurrences:e.links.map(l=>({uid:l.occurrenceUid,relation:l.relation,position:occurrences.get(l.occurrenceUid).position}))}))},null,2));
}catch(e){console.error(e.message);process.exitCode=1;}
