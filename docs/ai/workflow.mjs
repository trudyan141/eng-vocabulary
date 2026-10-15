/** Read-only task router/guard. No installs, network, claims or source mutations. */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ownFile = fileURLToPath(import.meta.url);
const root = resolve(dirname(ownFile), '../..');
const work = 'docs/work/approved-rebuild-v3/';
const read = p => readFileSync(resolve(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const states = new Set(['pending', 'in_progress', 'blocked', 'partial', 'done']);
const checks = new Set(['DOCS','TOOLCHAIN','DATA','PROVIDER','GENERATION','FLOW','ASSESSMENT','RUNNERS','UI','AUDIO','PROGRESS','PERF','RELEASE']);
function local(p) {
  return typeof p === 'string' && !isAbsolute(p) && !relative(root, resolve(root, p)).startsWith('..') && existsSync(resolve(root, p));
}
function walk(p) {
  const full = resolve(root, p);
  if (!statSync(full).isDirectory()) return [p.replaceAll('\\', '/')];
  return readdirSync(full).sort().flatMap(n => walk(`${p.replace(/\/$/, '')}/${n}`));
}
export function section(text, id) {
  return text.match(new RegExp(`^## ${id}\\r?\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'))?.[1]?.trim() || '';
}
export function selectNext(tasks) {
  const done = new Set(tasks.filter(t => t.status === 'done').map(t => t.id));
  const ready = t => t.dependsOn.every(d => done.has(d));
  return tasks.find(t => t.status === 'in_progress' && ready(t)) ||
    tasks.find(t => t.status === 'pending' && ready(t));
}
export function validateGraph(tasks) {
  const errors = [], ids = new Set();
  for (const t of tasks) {
    if (!/^W[0-5]-[A-Z]+$/.test(t.id) || ids.has(t.id)) errors.push(`Invalid/duplicate task ID: ${t.id}`);
    ids.add(t.id);
    if (!states.has(t.status)) errors.push(`Invalid status: ${t.id}`);
    if (!Array.isArray(t.dependsOn)) errors.push(`Missing dependency list: ${t.id}`);
    if (['in_progress','blocked','partial'].includes(t.status) && !t.owner) errors.push(`Missing owner: ${t.id}`);
    if (t.status === 'blocked' && !t.note) errors.push(`Missing blocking reason: ${t.id}`);
  }
  const byId = new Map(tasks.map(t => [t.id, t]));
  const visited = new Set(), visiting = new Set();
  const visit = t => {
    if (visiting.has(t.id)) { errors.push(`Dependency cycle: ${t.id}`); return; }
    if (visited.has(t.id)) return;
    visiting.add(t.id);
    for (const d of t.dependsOn || []) {
      if (!byId.has(d)) errors.push(`Unknown dependency ${d} in ${t.id}`);
      else { visit(byId.get(d)); if (['done','in_progress'].includes(t.status) && byId.get(d).status !== 'done') errors.push(`Unfinished prerequisite ${d} for ${t.id}`); }
    }
    visiting.delete(t.id); visited.add(t.id);
  };
  tasks.forEach(visit);
  if (tasks.filter(t => t.status === 'in_progress').length > 1) errors.push('Multiple active tasks: single-writer default; explicit delegation requires separate task scopes.');
  return errors;
}
function load() { return { manifest: json(work+'tasks.json'), coverage: json(work+'route-coverage.json') }; }
export function inspect(manifest, coverage) {
  const errors = validateGraph(manifest.tasks);
  if (manifest.project !== 'eng-vocabulary' || manifest.schemaVersion !== 1) errors.push('Wrong project/schema');
  const ids = new Set(manifest.tasks.map(t => t.id));
  for (const t of manifest.tasks) {
    for (const p of [t.packet, ...t.contracts, ...t.sourcePaths]) if (!local(p)) errors.push(`${t.id}: missing/outside path ${p}`);
    if (local(t.packet) && !section(read(t.packet), t.id)) errors.push(`${t.id}: missing packet section`);
    for (const c of t.checks) if (!checks.has(c)) errors.push(`${t.id}: unknown check ${c}`);
    if (t.status === 'done' && !t.evidence.length) errors.push(`${t.id}: done without evidence`);
    const proved = new Set();
    for (const p of t.evidence) {
      if (!local(p)) { errors.push(`${t.id}: missing evidence ${p}`); continue; }
      let e;
      try { e=json(p); } catch { errors.push(`${t.id}: evidence must be compact JSON: ${p}`); continue; }
      if (e.taskId !== t.id || !e.inputs || !e.result) errors.push(`${t.id}: incomplete evidence ${p}`);
      if (e.result === 'pass') for (const c of e.checks || []) proved.add(c);
    }
    if (t.status === 'done') for (const c of t.checks) if (!proved.has(c)) errors.push(`${t.id}: no passing evidence for ${c}`);
  }
  const sourcePages = new Set(walk('src/app').filter(p => p.endsWith('/page.tsx')));
  const routes = new Set(), covered = new Set();
  for (const r of coverage.routes) {
    if (!ids.has(r.ownerTask)) errors.push(`Unknown route owner: ${r.route}`);
    if (routes.has(r.route) || covered.has(r.source)) errors.push(`Duplicate route mapping: ${r.route}`);
    routes.add(r.route); covered.add(r.source);
    if (!sourcePages.has(r.source)) errors.push(`Stale route source: ${r.source}`);
    const expected='/'+r.source.slice('src/app/'.length).replace(/\/?page\.tsx$/, '');
    if (r.route !== expected) errors.push(`Route/path mismatch: ${r.route}`);
    if (!r.journey || !r.requiredStates?.length) errors.push(`Missing route acceptance: ${r.route}`);
  }
  for (const p of sourcePages) if (!covered.has(p)) errors.push(`Unassigned page: ${p}`);
  const bootstrap=['AGENTS.md','docs/ai/START.md',work+'progress.md'];
  const baseBytes=bootstrap.reduce((sum,p)=>sum+Buffer.byteLength(read(p)),0);
  if (baseBytes > 8500) errors.push(`Bootstrap grew to ${baseBytes} bytes; trim repeated instructions`);
  return {errors, tasks:manifest.tasks.length, routes:sourcePages.size, bootstrapBytes:baseBytes};
}
export function main(args = process.argv.slice(2)) {
  const {manifest,coverage}=load();
  const command=args[0] || 'next';
  if (command === 'check') {
    const report=inspect(manifest,coverage); console.log(JSON.stringify(report,null,2));
    if (report.errors.length) process.exitCode=1;
    return;
  }
  const graphErrors=validateGraph(manifest.tasks);
  if (graphErrors.length) throw new Error(graphErrors.join('\n'));
  if (command === 'status') {
    for (const t of manifest.tasks) console.log(`${t.id}\t${t.status}\t${t.title}`);
    return;
  }
  const task=command==='next'?selectNext(manifest.tasks):manifest.tasks.find(t=>t.id===args[1]);
  if (!task) {
    if(command==='next'){console.log('No automatically ready task. Inspect blocked/partial tasks and checkpoint; do not infer completion.');return;}
    throw new Error('Unknown task. Usage: node docs/ai/workflow.mjs next|status|check|context TASK_ID|fingerprint TASK_ID');
  }
  if (command === 'next') {
    console.log(`${task.id} · ${task.title}\nStatus: ${task.status}\nRead-only selection; claim in tasks.json before implementation.\nNext: node docs/ai/workflow.mjs context ${task.id}`); return;
  }
  if(command==='context') {
    const card=section(read(task.packet),task.id);
    console.log(JSON.stringify({id:task.id,status:task.status,owner:task.owner,dependsOn:task.dependsOn,contracts:task.contracts,sourcePaths:task.sourcePaths,checks:task.checks,evidence:task.evidence,note:task.note},null,2));
    console.log(`\n## ${task.id}\n${card}\n\nValidation: docs/ai/VALIDATION.md (selected rows only). Read referenced contracts, then affected code/callers. Do not load the full plan/audit.`); return;
  }
  if(command==='fingerprint') {
    const paths=new Set([...task.sourcePaths.flatMap(walk),...task.contracts,task.packet,'package.json','package-lock.json','.nvmrc','playwright.config.ts']);
    const files=Object.fromEntries([...paths].sort().map(p=>[p,createHash('sha256').update(readFileSync(resolve(root,p))).digest('hex')]));
    console.log(JSON.stringify({taskId:task.id,files},null,2));return;
  }
  throw new Error('Unsupported command');
}
if (process.argv[1] && resolve(process.argv[1])===ownFile) {
  try { main(); } catch(e) { console.error(e.message); process.exitCode=1; }
}
