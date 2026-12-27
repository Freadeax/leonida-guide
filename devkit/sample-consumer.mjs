// Example for our own independent tools. No game runtime, game file access or mod loader.
import {readFileSync} from "node:fs";
import {validateExport} from "../tools/developer_export.mjs";
const args=process.argv.slice(2);
if(args.length!==1)throw Error("Usage: node devkit/sample-consumer.mjs bundle.json");
const bundle=JSON.parse(readFileSync(args[0],"utf8"));
validateExport(bundle);
const points=bundle.records.filter(r=>r.position!==null).map(r=>({id:r.uid,name:r.name,guideXY:[r.position.x,r.position.y],accuracy:r.position.accuracy,sourceIds:r.sourceIds}));
console.log(JSON.stringify({referenceSystem:bundle.coordinateSystem.id,notice:"Guide coordinates only; not native engine coordinates",points},null,2));
