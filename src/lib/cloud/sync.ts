import {losesShadowRecordings,retainShadowRecordings} from './shadow-recordings';
import {mergeConcurrentEntity} from './merge';
import {pruneSavedNews} from './news-retention';
import {countLearningResources} from './resource-count';
import {normalizedTerm} from '@/lib/reading/blocks';
import {notifyRemoteChange} from './notifications';
import {getRawDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from './scope';
import {entityId,cloudValue,localOnly,type CloudEntity,type CloudMutation} from './types';
import {flushLearningStorage,reloadProjection} from './storage';
import {validateSyncEntity} from './validation';
export interface SyncStatus {phase:'idle'|'syncing'|'offline'|'error'|'synced';pending:number;conflicts:number;lastSync:number|null;error:string}
let running:Promise<SyncStatus>|null=null;
const json=(url:string,init?:RequestInit)=>fetch(url,{...init,cache:'no-store',signal:AbortSignal.timeout(25000)}).then(async r=>{if(!r.ok){let reason='';try{const b=await r.json();if(b?.details)reason=` (${b.details})`;else if(b?.error)reason=` (${b.error})`}catch{}throw Error(r.status===401?'Phiên đăng nhập đã hết hạn. Đăng nhập lại để đồng bộ.':`Chưa đồng bộ được${reason}. Kiểm tra kết nối và SQL/env rồi thử lại.`)}return r.json()});
export async function syncCounts(){const db=await getRawDB(),scope=currentScope();return {pending:(await db.getAllFromIndex('cloudOutbox','by-scope',scope)).length,conflicts:(await db.getAllFromIndex('cloudConflicts','by-scope',scope)).length,lastSync:(await db.get('cloudMeta',`lastSync:${scope}`))?.value as number||null}}
export async function syncNow(verifiedUserId?:string):Promise<SyncStatus>{if(running)return running;running=run(verifiedUserId).finally(()=>{running=null});return running}
async function run(verifiedUserId?:string):Promise<SyncStatus>{const scope=currentScope();try{
 if(!scope.startsWith('user:'))return {phase:'idle',...await syncCounts(),error:''};
 if(typeof navigator!=='undefined'&&!navigator.onLine)return {phase:'offline',...await syncCounts(),error:''};
 await flushLearningStorage();
 const userId=verifiedUserId||(await json('/api/cloud/session')).user?.id;
 if(userId!==scope.slice(5))throw Error('Tài khoản đã đổi. Tải lại để tiếp tục.');assertScopeWritable(scope);const db=await getRawDB();
 // Keep one in-flight value per entity; coalesce only locally unacknowledged snapshots.
 for(let round=0;round<100;round++){
  const all=await db.getAllFromIndex('cloudOutbox','by-scope',scope);if(!all.length)break;
  const groups=new Map<string,CloudMutation[]>();for(const job of all)groups.set(job.entityId,[...(groups.get(job.entityId)||[]),job]);
  const selected=[...groups.values()].slice(0,20).map(jobs=>jobs.sort((a,b)=>a.localVersion-b.localVersion).at(-1)!);
  const payload=[];for(const job of selected){validateSyncEntity(job.kind,job.key,job.value,job.deleted);payload.push(job)}
  const response=await json('/api/cloud/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:payload})});assertScopeWritable(scope);
  if(!Array.isArray(response.results)||response.results.length!==selected.length)throw Error('Máy chủ trả kết quả đồng bộ chưa đầy đủ.');
  const seen=new Set<string>();for(const result of response.results){const sent=selected.find(j=>j.id===result.id);if(!sent||seen.has(result.id)||!Number.isSafeInteger(result.revision)||result.revision<1||!['accepted','conflict'].includes(result.status))throw Error('Phản hồi đồng bộ không hợp lệ.');seen.add(result.id);if(result.status==='conflict'){if(typeof result.deleted!=='boolean')throw Error('Invalid conflict');validateSyncEntity(sent.kind,sent.key,result.value,result.deleted)}}
  const tx=db.transaction(['cloudEntities','cloudOutbox','cloudConflicts'],'readwrite');
  try{for(const result of response.results){const sent=selected.find(j=>j.id===result.id);if(!sent||!Number.isSafeInteger(result.revision))throw Error('Phản hồi đồng bộ không hợp lệ.');const row=await tx.objectStore('cloudEntities').get(sent.entityId);if(!row)continue;
   if(result.status==='accepted'){await tx.objectStore('cloudEntities').put({...row,revision:result.revision});for(const job of await tx.objectStore('cloudOutbox').index('by-scope').getAll(scope))if(job.entityId===row.id){if(job.localVersion<=sent.localVersion)await tx.objectStore('cloudOutbox').delete(job.id);else await tx.objectStore('cloudOutbox').put({...job,baseRevision:result.revision})}}
   else if(result.status==='conflict'){
    const merged=!result.deleted?mergeConcurrentEntity(row.kind,row.key,cloudValue(row.value),result.value):null;
    if(merged!==null){const version=row.localVersion+1;await tx.objectStore('cloudEntities').put({...row,value:retainShadowRecordings(row.value,merged),revision:result.revision,localVersion:version});for(const job of await tx.objectStore('cloudOutbox').index('by-scope').getAll(scope))if(job.entityId===row.id)await tx.objectStore('cloudOutbox').delete(job.id);await tx.objectStore('cloudOutbox').put({...sent,id:crypto.randomUUID(),value:cloudValue(merged),baseRevision:result.revision,localVersion:version});continue}
    await tx.objectStore('cloudConflicts').put({id:row.id,scope,entityId:row.id,kind:row.kind,key:row.key,local:cloudValue(row.value),remote:result.value,remoteRevision:result.revision,remoteDeleted:result.deleted,createdAt:Date.now()});for(const job of await tx.objectStore('cloudOutbox').index('by-scope').getAll(scope))if(job.entityId===row.id)await tx.objectStore('cloudOutbox').delete(job.id)}else throw Error('Unknown sync result');
  }await tx.done;}catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
 }
 for(let page=0;page<200;page++){
  const cursor=String((await db.get('cloudMeta',`cursor:${scope}`))?.value||'0'),batch=await json(`/api/cloud/sync?cursor=${encodeURIComponent(cursor)}`);assertScopeWritable(scope);
  if(!Array.isArray(batch.changes)||!/^\d+$/.test(batch.cursor))throw Error('Cursor đồng bộ không hợp lệ.');
  // Validate the complete batch before writing any part or advancing its cursor.
  for(const row of batch.changes){if(!Number.isSafeInteger(row.revision)||row.revision<1||typeof row.deleted!=='boolean')throw Error('Invalid remote revision');validateSyncEntity(row.kind,row.key,row.value,row.deleted)}
  const tx=db.transaction(['cloudEntities','cloudOutbox','cloudConflicts','cloudMeta'],'readwrite');
  try{const pending=await tx.objectStore('cloudOutbox').index('by-scope').getAll(scope);
  for(const change of batch.changes){const id=entityId(scope,change.kind,change.key),old=await tx.objectStore('cloudEntities').get(id);if(old&&old.revision>=change.revision)continue;
   const conflict=await tx.objectStore('cloudConflicts').get(id);if(conflict||pending.some(j=>j.entityId===id)||losesShadowRecordings(old?.value,change.deleted?null:change.value)){await tx.objectStore('cloudConflicts').put({id,scope,entityId:id,kind:change.kind,key:change.key,local:cloudValue(old?.value),remote:change.value,remoteRevision:change.revision,remoteDeleted:change.deleted,createdAt:Date.now()});continue}
   // Keep local credentials and local-only recording blobs when hydrating a cloud snapshot.
   let value=retainShadowRecordings(old?.value,change.value) as typeof change.value;if(change.kind==='settings'&&old?.value){value={...old.value as object,...change.value,tts:{...((old.value as {tts?:object}).tts),...change.value?.tts}}}
   await tx.objectStore('cloudEntities').put({id,scope,kind:change.kind,key:change.key,value,deleted:change.deleted,revision:change.revision,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()});
  }await tx.objectStore('cloudMeta').put({id:`cursor:${scope}`,value:batch.cursor});await tx.done;}catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}if(!batch.hasMore)break;
 }
 await pruneSavedNews(db,scope);
 await db.put('cloudMeta',{id:`lastSync:${scope}`,value:Date.now()});await reloadProjection(db);notifyRemoteChange();const counts=await syncCounts();return {phase:counts.pending?'idle':'synced',...counts,error:''};
 }catch(e){return {phase:'error',...await syncCounts(),error:e instanceof Error?e.message:'Chưa đồng bộ được.'}}}
export async function adoptGuest(){
 const db=await getRawDB(),scope=currentScope();if(!scope.startsWith('user:'))throw Error('Đăng nhập trước khi gộp.');assertScopeWritable(scope);
 const guest=await db.getAllFromIndex('cloudEntities','by-scope','guest');const current=await db.getAllFromIndex('cloudEntities','by-scope',scope);
 const wordMap=new Map<string,string>(),words=new Map(current.filter(r=>r.kind==='words'&&!r.deleted).map(r=>[normalizedTerm(String((r.value as {word:string}).word)),r.key]));
 for(const r of guest.filter(r=>r.kind==='words'&&!r.deleted)){const text=normalizedTerm(String((r.value as {word:string}).word));const same=words.get(text);const collision=current.some(v=>v.kind==='words'&&v.key===r.key);const id=same||(collision?crypto.randomUUID():r.key);wordMap.set(r.key,id);words.set(text,id)}
 const remap=(value:unknown,key=''):unknown=>{if(typeof value==='string'){if(['wordId','savedWordId','resourceId'].includes(key))return wordMap.get(value)||value;if(key==='href')for(const [from,to] of wordMap)if(value===`/exercise/${encodeURIComponent(from)}`)return `/exercise/${encodeURIComponent(to)}`;return value}if(Array.isArray(value))return value.map(v=>key==='wordIds'&&typeof v==='string'?wordMap.get(v)||v:remap(v));if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,remap(v,k)]));return value};
 const tx=db.transaction(['cloudEntities','cloudOutbox','cloudConflicts','cloudMeta'],'readwrite');if(await tx.objectStore('cloudMeta').get(`adopt:${scope}`)){await tx.done;return}
 for(const source of guest){if(localOnly(source.kind,source.key)||source.kind==='recovery')continue;
  let key=source.key;let value=remap(cloudValue(source.value));
  if(source.kind==='words'){key=wordMap.get(key)||key;value={...value as object,id:key}}
  if(source.kind==='flashcards'){key=wordMap.get(key)||key;value={...value as object,wordId:key}}
  if(source.kind==='practice'&&key.startsWith('writing:')){const remapped=wordMap.get(key.slice(8));if(remapped){key=`writing:${remapped}`;value={...value as object,id:key}}}
  const id=entityId(scope,source.kind,key),old=await tx.objectStore('cloudEntities').get(id);
  if(old){if(source.kind==='words'||source.kind==='flashcards')continue;if(JSON.stringify(cloudValue(old.value))!==JSON.stringify(value))await tx.objectStore('cloudConflicts').put({id,scope,entityId:id,kind:source.kind,key,local:value,remote:cloudValue(old.value),remoteRevision:old.revision,remoteDeleted:old.deleted,createdAt:Date.now()});continue}
  const next:CloudEntity={...source,id,scope,key,value,revision:0,localVersion:1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(next);await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:source.kind,key,value,deleted:source.deleted,baseRevision:0,localVersion:1});
 }
 await tx.objectStore('cloudMeta').put({id:`adopt:${scope}`,value:true});await tx.done;await pruneSavedNews(db,scope);await reloadProjection(db);
}
export async function resolveConflict(id:string,choice:'local'|'remote'){
 const db=await getRawDB(),scope=currentScope(),tx=db.transaction(['cloudEntities','cloudConflicts','cloudOutbox'],'readwrite');const c=await tx.objectStore('cloudConflicts').get(id);if(!c||c.scope!==scope)throw Error('Không tìm thấy bản xung đột của tài khoản này.');assertScopeWritable(scope);const old=await tx.objectStore('cloudEntities').get(id);
 // Retain both snapshots as a separate recovery record before choosing the active branch.
 await tx.objectStore('cloudEntities').put({id:entityId(scope,'recovery',`${id}:${Date.now()}`),scope,kind:'recovery',key:id,value:{...c,local:retainShadowRecordings(old?.value,c.local)},deleted:false,revision:0,localVersion:1,updatedAt:Date.now()});
 const value=retainShadowRecordings(old?.value,choice==='remote'?c.remote:c.local);const deleted=choice==='remote'?c.remoteDeleted:old?.deleted||false;const row:CloudEntity={id,scope,kind:c.kind,key:c.key,value,deleted,revision:c.remoteRevision,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(row);for(const job of await tx.objectStore('cloudOutbox').index('by-scope').getAll(scope))if(job.entityId===id)await tx.objectStore('cloudOutbox').delete(job.id);if(choice==='local')await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:row.kind,key:row.key,value:cloudValue(value),deleted,baseRevision:row.revision,localVersion:row.localVersion});await tx.objectStore('cloudConflicts').delete(id);await tx.done;await pruneSavedNews(db,scope);await reloadProjection(db);
}
export interface AdoptPreview {
 guestWords: number;
 guestCards: number;
 guestLessons: number;
 userWords: number;
 userCards: number;
 userLessons: number;
 newWords: number;
 overlapWords: number;
 newCards: number;
 newLessons: number;
 predictedConflicts: number;
 alreadyAdopted: boolean;
}
export interface ScopeStats {
 words: number;
 cards: number;
 lessons: number;
}
export async function getScopeStats(targetScope?: string): Promise<ScopeStats> {
 const db = await getRawDB(), scope = targetScope || currentScope();
 const entities = await db.getAllFromIndex('cloudEntities', 'by-scope', scope);
 const active = entities.filter(r => !r.deleted);
 return {
  words: active.filter(r => r.kind === 'words').length,
  cards: active.filter(r => r.kind === 'flashcards').length,
  lessons: countLearningResources(entities),
 };
}
export async function getGuestAdoptionPreview(): Promise<AdoptPreview> {
 const db = await getRawDB(), scope = currentScope();
 const alreadyAdopted = Boolean((await db.get('cloudMeta', `adopt:${scope}`))?.value);
 const guest = await db.getAllFromIndex('cloudEntities', 'by-scope', 'guest');
 const current = scope.startsWith('user:') ? await db.getAllFromIndex('cloudEntities', 'by-scope', scope) : [];
 const activeGuest = guest.filter(r => !r.deleted && !localOnly(r.kind, r.key) && r.kind !== 'recovery');
 const activeCurrent = current.filter(r => !r.deleted);
 const guestWordsList = activeGuest.filter(r => r.kind === 'words');
 const guestCardsList = activeGuest.filter(r => r.kind === 'flashcards');
 const guestLessonsList = activeGuest.filter(r => r.kind !== 'words' && r.kind !== 'flashcards');
 const userWordsList = activeCurrent.filter(r => r.kind === 'words');
 const userCardsList = activeCurrent.filter(r => r.kind === 'flashcards');
 const userLessonsList = activeCurrent.filter(r => r.kind !== 'words' && r.kind !== 'flashcards');
 const currentTerms = new Set(
  userWordsList.map(r => normalizedTerm(String((r.value as {word?: string})?.word || '')))
 );
 let overlapWords = 0;
 let newWords = 0;
 for (const r of guestWordsList) {
  const term = normalizedTerm(String((r.value as {word?: string})?.word || ''));
  if (term && currentTerms.has(term)) {
   overlapWords++;
  } else {
   newWords++;
   if (term) currentTerms.add(term);
  }
 }
 const currentUserCardKeys = new Set(userCardsList.map(r => r.key));
 let newCards = 0;
 for (const r of guestCardsList) {
  if (!currentUserCardKeys.has(r.key)) {
   newCards++;
  }
 }
 const currentUserLessonKeys = new Map(userLessonsList.map(r => [r.id, r]));
 let newLessons = 0;
 let predictedConflicts = 0;
 for (const r of guestLessonsList) {
  const targetId = entityId(scope, r.kind, r.key);
  const existing = currentUserLessonKeys.get(targetId);
  if (existing) {
   if (JSON.stringify(cloudValue(existing.value)) !== JSON.stringify(cloudValue(r.value))) {
    predictedConflicts++;
   }
  } else {
   newLessons++;
  }
 }
 return {
  guestWords: guestWordsList.length,
  guestCards: guestCardsList.length,
  guestLessons: guestLessonsList.length,
  userWords: userWordsList.length,
  userCards: userCardsList.length,
  userLessons: userLessonsList.length,
  newWords,
  overlapWords,
  newCards,
  newLessons,
  predictedConflicts,
  alreadyAdopted,
 };
}
