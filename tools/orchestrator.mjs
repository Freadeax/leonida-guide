// Dependency-aware release/research planner. No external calls, no agent impersonation, no publication.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROLES = Object.freeze(['orchestrator','maintenance','research','map-routing','architecture','qa-release']);
const STATES = new Set(['todo','in_progress','blocked','review','done']);
const PRIORITIES = ['P0','P1','P2','P3'];
const GATES = new Set(['research-evidence','inventory','unit','chromium','webkit','build','tile-integrity','live-deploy']);
const key = (v) => typeof v === 'string' && /^[a-z][a-z0-9-]{1,63}$/.test(v);
const fail = (m) => { throw new Error(m); };
const record = (v) => v && typeof v === 'object' && !Array.isArray(v);
export function validateRoadmap(r) {
  if (!record(r) || r.schema !== 1 || !Array.isArray(r.tasks) || !r.tasks.length) fail('roadmap schema 1 with nonempty tasks required');
  const byId = new Map();
  for (const t of r.tasks) {
    if (!record(t) || !key(t.id) || byId.has(t.id)) fail(`invalid or duplicate task id: ${t?.id}`);
    if (!PRIORITIES.includes(t.priority) || !ROLES.includes(t.role) || !STATES.has(t.status) || typeof t.title !== 'string' || !t.title.trim()) fail(`invalid task ${t.id}`);
    if (!Array.isArray(t.dependencies) || new Set(t.dependencies).size !== t.dependencies.length || !Array.isArray(t.gates) || new Set(t.gates).size !== t.gates.length || t.gates.some(g => !GATES.has(g))) fail(`invalid dependencies/gates ${t.id}`);
    if (!Array.isArray(t.evidence) || t.evidence.some(e => !record(e) || !GATES.has(e.gate) || typeof e.proof !== 'string' || !e.proof.trim() || !['pass','fail','not-run'].includes(e.result) || !/^\d{4}-\d{2}-\d{2}$/.test(e.date))) fail(`invalid evidence ${t.id}`);
    if (!Array.isArray(t.criteria) || !t.criteria.length || t.criteria.some(x => typeof x !== 'string' || !x.trim())) fail(`missing acceptance criteria ${t.id}`);
    if (t.status === 'blocked' && (typeof t.blocker !== 'string' || !t.blocker.trim())) fail(`blocked task missing blocker ${t.id}`);
    if (t.status === 'done' && t.gates.some(g => t.evidence.filter(e=>e.gate===g).at(-1)?.result !== 'pass')) fail(`task ${t.id} cannot be done without passing all gates`);
    byId.set(t.id,t);
  }
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) fail(`dependency cycle at ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    const t=byId.get(id);
    for (const dep of t.dependencies) {
      if (!byId.has(dep)) fail(`unknown dependency ${dep} in ${id}`);
      if (PRIORITIES.indexOf(byId.get(dep).priority) > PRIORITIES.indexOf(t.priority)) fail(`later priority dependency ${dep} in ${id}`);
      if (t.status==='done' && byId.get(dep).status!=='done') fail(`done task ${id} has unfinished dependency ${dep}`);
      visit(dep);
    }
    visiting.delete(id);visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  return byId;
}
export function plan(r, {max=4, prepare=false}={}) {
  const byId=validateRoadmap(r);
  if (!Number.isInteger(max) || max<1 || max>5) fail('max helpers must be 1..5');
  const unfinished=r.tasks.filter(t=>t.status!=='done');
  const priority=PRIORITIES.find(p=>unfinished.some(t=>t.priority===p))??null;
  const ready=t=>['todo','in_progress','review'].includes(t.status)&&t.dependencies.every(d=>byId.get(d).status==='done');
  const active=unfinished.filter(t=>t.priority===priority&&ready(t));
  const selected=[], used=new Set();
  function pick(ts,kind) {for(const t of ts){if(selected.length>=max)break;if(used.has(t.role))continue;used.add(t.role);selected.push({id:t.id,priority:t.priority,role:t.role,kind,title:t.title,criteria:t.criteria,gates:t.gates,context:t.context??''});}}
  pick(active,'execution');
  // Lower priorities may be researched/designed, but not accepted or published ahead of their gates.
  if(prepare) pick(unfinished.filter(t=>t.priority!==priority&&['todo','in_progress'].includes(t.status)&&t.preparable===true),'preparation-only');
  return {priority,assignments:selected,blocked:unfinished.filter(t=>t.status==='blocked').map(t=>({id:t.id,blocker:t.blocker})),waiting:unfinished.filter(t=>t.dependencies.some(d=>byId.get(d).status!=='done')).map(t=>({id:t.id,dependsOn:t.dependencies.filter(d=>byId.get(d).status!=='done')})),counts:Object.fromEntries([...STATES].map(s=>[s,r.tasks.filter(t=>t.status===s).length]))};
}
export function applyOutcome(r,report) {
  const byId=validateRoadmap(r);
  if(!record(report)||report.schema!==1||!key(report.task)||!STATES.has(report.status)||!Array.isArray(report.evidence))fail('invalid report');
  const old=byId.get(report.task);if(!old)fail('unknown task');
  if(old.status==='done' && report.status!=='done')fail('done tasks cannot silently reopen; create follow-up task');
  const next=structuredClone(r),t=next.tasks.find(z=>z.id===old.id);
  t.status=report.status;t.evidence.push(...structuredClone(report.evidence));
  if(report.status==='blocked')t.blocker=report.blocker;else delete t.blocker;
  if(typeof report.note==='string')t.note=report.note;
  validateRoadmap(next);return next;
}
function cli(args) {
  const cmd=args.shift()??'plan';const val=(flag, fallback)=>{const i=args.indexOf(flag);if(i<0)return fallback;if(i+1>=args.length||args[i+1].startsWith('--'))fail(`missing ${flag}`);return args[i+1];};
  const input=path.resolve(val('--roadmap',path.join(ROOT,'research','roadmap.json')));const r=JSON.parse(fs.readFileSync(input,'utf8'));
  if(cmd==='check') {validateRoadmap(r);console.log(`Roadmap: ${r.tasks.length} Aufgaben, gültig`);}
  else if(cmd==='plan')console.log(JSON.stringify(plan(r,{max:Number(val('--max',4)),prepare:args.includes('--prepare')}),null,2));
  else if(cmd==='review'){const reportFile=val('--report');const outputFile=val('--output');if(!reportFile||!outputFile)fail('review requires --report and --output');const output=path.resolve(outputFile);if(output===input)fail('review output must not overwrite roadmap');fs.writeFileSync(output,JSON.stringify(applyOutcome(r,JSON.parse(fs.readFileSync(reportFile,'utf8'))),null,2)+'\n',{flag:'wx'});console.log(output);}
  else fail('commands: check, plan [--max 1..5] [--prepare], review --report report.json --output candidate.json');
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{cli(process.argv.slice(2));}catch(e){console.error('Orchestrator:',e.message);process.exitCode=1;}
