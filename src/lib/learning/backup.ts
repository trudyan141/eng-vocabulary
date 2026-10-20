import {withoutCredentials} from '@/lib/backup';
import {STORES,type SkillsBackup,type SkillStore} from './types';
import {assertSkillsBackup,object} from './schema';
import {exportSkills,learningDB} from './repository';
/** Optional recordings are included up to 5MiB each / 25MiB total. No silent omission. */
export async function encodeLearning(value:unknown,budget={bytes:0}):Promise<unknown>{
 if(value instanceof Blob){budget.bytes+=value.size;if(value.size>5*1024*1024||budget.bytes>25*1024*1024)throw new Error('Recorded audio exceeds backup limit (5 MB each, 25 MB total). Export recordings separately before retrying.');const bytes=new Uint8Array(await value.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return {__learningBlob:true,type:value.type,data:btoa(binary)}}
 if(Array.isArray(value))return Promise.all(value.map(v=>encodeLearning(v,budget)));
 if(object(value)){const result:Record<string,unknown>={};for(const [k,v]of Object.entries(value))result[k]=await encodeLearning(v,budget);return result}return value;
}
export function decodeLearning(value:unknown,budget={bytes:0}):unknown {
 if(Array.isArray(value))return value.map(v=>decodeLearning(v,budget));
 if(object(value)){if(value.__learningBlob===true){if(typeof value.data!=='string'||value.data.length>7*1024*1024||typeof value.type!=='string'||!value.type.startsWith('audio/'))throw new Error('Invalid recording backup');const binary=atob(value.data);budget.bytes+=binary.length;if(budget.bytes>25*1024*1024)throw new Error('Recording backup too large');return new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:value.type})}return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,decodeLearning(v,budget)]))}return value;
}
async function recordingDigests(root:unknown,map:WeakMap<Blob,string>):Promise<void>{if(root instanceof Blob){if(!map.has(root))map.set(root,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await root.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join(''));return}if(Array.isArray(root)){for(const value of root)await recordingDigests(value,map)}else if(object(root))for(const value of Object.values(root))await recordingDigests(value,map)}
const named=(prefix:string,id:string)=>`${prefix}${id}`;
export async function mergeSkills(incoming:SkillsBackup){
 assertSkillsBackup(incoming);const clean=withoutCredentials(incoming);const current=await exportSkills();
 const digests=new WeakMap<Blob,string>();await recordingDigests(clean,digests);await recordingDigests(current,digests);const signature=(v:unknown):string=>JSON.stringify(v,(key,value)=>key==='updatedAt'?undefined:value instanceof Blob?{size:value.size,type:value.type,sha256:digests.get(value)}:value);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(signature(clean))))).map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,12);const prefix=`import-${hash}-`;
 const maps=Object.fromEntries(STORES.map(s=>[s,new Map(clean[s].map(r=>[r.id,r.id]))])) as Record<SkillStore,Map<string,string>>;
 const existing=Object.fromEntries(STORES.map(s=>[s,new Map(current[s].map(r=>[r.id,r]))])) as Record<SkillStore,Map<string,unknown>>;
 // Mutable cursors/jobs merge by progress; immutable collisions get a stable namespace.
 for(const s of STORES.filter(s=>!['skillCheckpoints','skillGeneration','skillActivity'].includes(s)))for(const row of clean[s]){const old=existing[s].get(row.id);if(old&&signature(old)!==signature(row))maps[s].set(row.id,named(prefix,row.id))}
 // A content conflict must also fork its exercise, never overwrite used content.
 for(const c of clean.skillContents)if(maps.skillContents.get(c.id)!==c.id)maps.skillExercises.set(c.exerciseId,named(prefix,c.exerciseId));
 const map=(s:SkillStore,id:unknown)=>typeof id==='string'?(maps[s].get(id)||id):id;
 const days=new Map<string,string>();
 function rewrite(s:SkillStore,row:unknown):Record<string,unknown>{
  const r=structuredClone(row) as Record<string,unknown>;r.id=map(s,r.id);
  if(object(r.shadowingReview)&&Array.isArray(r.shadowingReview.reviewedAttemptIds))r.shadowingReview.reviewedAttemptIds=r.shadowingReview.reviewedAttemptIds.map(id=>map('skillAttempts',id));
  if('roadmapId'in r)r.roadmapId=map('skillRoadmaps',r.roadmapId);
  if('revisionId'in r)r.revisionId=map('skillRoadmapRevisions',r.revisionId);
  if('profileRevisionId'in r)r.profileRevisionId=map('skillProfiles',r.profileRevisionId);
  if('assessmentId'in r)r.assessmentId=map('skillAssessments',r.assessmentId);
  if(object(r.shadowing)&&r.shadowing.policyVersion==='shadowing-policy-1'){r.shadowing.profileId=map('skillProfiles',r.shadowing.profileId);if(Array.isArray(r.shadowing.evidenceIds))r.shadowing.evidenceIds=r.shadowing.evidenceIds.map(id=>map('skillAssessments',id));}
  if('profileId'in r)r.profileId=map('skillProfiles',r.profileId);
  if('activeRevisionId'in r)r.activeRevisionId=map('skillRoadmapRevisions',r.activeRevisionId);
  if('priorRevisionId'in r)r.priorRevisionId=map('skillRoadmapRevisions',r.priorRevisionId);
  if('replacementExerciseId'in r)r.replacementExerciseId=map('skillExercises',r.replacementExerciseId);
  if('exerciseId'in r)r.exerciseId=map('skillExercises',r.exerciseId);
  if('contentKey'in r)r.contentKey=map('skillContents',r.contentKey);
  if('attemptId'in r)r.attemptId=map('skillAttempts',r.attemptId);
  if(typeof r.dayId==='string')r.dayId=days.get(r.dayId)||r.dayId;
  if(s==='skillContents')r.id=`${r.exerciseId}:v${r.specVersion}`;
  if(s==='skillActivity')r.id=`complete:${r.attemptId}`;
  if(s==='skillCheckpoints')r.id=`session:${r.exerciseId}`;
  // Imported immutable collisions may fork parent IDs. Preserve the source fingerprint/lineage,
  // while updating the references used to attach the saved result to its imported parent.
  function assessmentReferences(value:unknown):void{
   if(Array.isArray(value)){value.forEach(assessmentReferences);return}
   if(!object(value))return;
   if(value.version==='speaking-assessment-1'&&object(value.subject)){
    const original={...value.subject},subject={...original};
    if(subject.feature==='skills')subject.attemptId=map('skillAttempts',subject.attemptId);
    if(subject.assessmentId!==undefined)subject.assessmentId=map('skillAssessments',subject.assessmentId);
    if(subject.exerciseId!==undefined)subject.exerciseId=map('skillExercises',subject.exerciseId);
    if(subject.contentKey!==undefined)subject.contentKey=map('skillContents',subject.contentKey);
    if(JSON.stringify(subject)!==JSON.stringify(original)){value.originSubject=value.originSubject||original;value.subject=subject}
   }
   for(const child of Object.values(value))assessmentReferences(child);
  }
  assessmentReferences(r);
  if(s==='skillRoadmapRevisions')r.days=(r.days as {id:string;exerciseIds:string[]}[]).map(d=>({...d,id:days.get(d.id)||d.id,exerciseIds:d.exerciseIds.map(id=>map('skillExercises',id))}));
  return r;
 }
 // Propagate changed references through cycles before any write.
 for(let round=0;round<20;round++){
  let changed=false;days.clear();for(const r of clean.skillRoadmapRevisions)for(const d of r.days)days.set(d.id,map('skillRoadmapRevisions',r.id)===r.id?d.id:named(prefix,d.id));
  for(const c of clean.skillContents)maps.skillContents.set(c.id,`${map('skillExercises',c.exerciseId)}:v${c.specVersion}`);
  for(const s of STORES.filter(s=>!['skillContents','skillCheckpoints','skillGeneration','skillActivity'].includes(s)))for(const row of clean[s]){const rewritten=rewrite(s,row);const old=existing[s].get(String(rewritten.id));if(old&&signature(old)!==signature(rewritten)&&maps[s].get(row.id)===row.id){maps[s].set(row.id,named(prefix,row.id));changed=true}}
  if(!changed)break;if(round===19)throw new Error('Import references could not be resolved safely');
 }
 const merged=Object.fromEntries(STORES.map(s=>[s,clean[s].map(r=>rewrite(s,r))])) as unknown as SkillsBackup;
 for(const j of merged.skillGeneration)if(j.state==='running'){j.state='cancelled';j.leaseUntil=0;j.error='cancelled'}
 assertSkillsBackup(merged);
 const db=await learningDB(),tx=db.transaction(STORES,'readwrite');
 for(const s of STORES)for(const row of merged[s]){
  const store=tx.objectStore(s),old=await store.get(row.id);
  if(old){
   if(s==='skillCheckpoints'){const a=old as import('./types').Checkpoint,b=row as import('./types').Checkpoint;if(a.completed||!b.completed&&(a.answers.length>b.answers.length||a.answers.length===b.answers.length&&a.updatedAt>=b.updatedAt))continue}
   else continue; // Immutable records or existing ready jobs/history always win.
  }
  await store.put(row);
 }
 await tx.done;
}
