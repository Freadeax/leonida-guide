// Read-only catalog preparation from the existing repository. No new in-game claims.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {snapshot} from './site_inventory.mjs';
import {buildExport} from './developer_export.mjs';
import {buildCatalog} from '../devkit/catalog-contract.mjs';
const registry=JSON.parse(readFileSync(new URL('../devkit/entity-registry.json',import.meta.url),'utf8'));
try {
 const args=process.argv.slice(2),filter={ids:[],categories:[],types:[]};let check=false;
 while(args.length){const a=args.shift();if(a==='--check')check=true;else if(a==='--all')filter.all=true;else if(a==='--positioned')filter.positioned=true;else if(['--id','--category','--type'].includes(a)){const v=args.shift();if(!v||v.startsWith('--'))throw Error('Missing selector: '+a);filter[{'--id':'ids','--category':'categories','--type':'types'}[a]].push(v);}else throw Error('Usage: catalog --check | --all | --id ID | --category ID | --type TEXT [--positioned]');}
 if(check&&(filter.all||filter.positioned||filter.ids.length||filter.types.length||filter.categories.length))throw Error('--check cannot be combined with selectors');
 if(check)filter.all=true;
 const site=new URL('../public/',import.meta.url).pathname;
 let revision={commit:null,workingTreeDirty:null};
 try { const git=(...args)=>execFileSync('git',['-C',site,...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();revision={commit:git('rev-parse','HEAD'),workingTreeDirty:!!git('status','--porcelain')}; } catch {}
 const snap=snapshot(site),full=buildExport(snap,{all:true},revision);
 const bundle=buildCatalog(full,buildExport(snap,filter,revision),registry);
 console.log(check?'Developer Catalog OK: '+JSON.stringify(bundle.stats):JSON.stringify(bundle,null,2));
}catch(e){console.error('Developer Catalog: '+e.message);process.exitCode=1;}
