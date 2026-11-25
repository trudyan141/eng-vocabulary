import {notifyLocalCommit} from './notifications';
import {pruneSavedNews} from './news-retention';
import type {IDBPDatabase} from 'idb';
import type {VocabularyDB} from '@/services/storage';
import {getRawDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from './scope';
import {entityId,LEGACY_KEYS,localOnly,cloudValue,type CloudEntity} from './types';
let initialized:Promise<void>|null=null;
let ready=false;
let cache=new Map<string,string>();
let committed=new Map<string,string>();
let versions=new Map<string,number>();
let pending=new Set<string>();
let chain:Promise<void>=Promise.resolve();
let failure:unknown=null;
let scheduled=false;
export function storageReady(){return ready}
export function resetCloudStorageForTests(){initialized=null;ready=false;cache=new Map();committed=new Map();pending=new Set();chain=Promise.resolve();failure=null;versions=new Map();scheduled=false}
function legacyStorage(){return typeof localStorage==='undefined'?null:localStorage}
export function initializeCloudStorage(db:IDBPDatabase<VocabularyDB>):Promise<void> {
 if(initialized)return initialized;
 initialized=(async()=>{
 const scope=currentScope();const marker=`migration:scoped-v1:${scope}`;
 if(!await db.get('cloudMeta',marker)){
  const kinds=['words','flashcards','settings','skillAssessments','skillProfiles','skillRoadmaps','skillRoadmapRevisions','skillExercises','skillContents','skillAttempts','skillCheckpoints','skillActivity','readingLearning','readingGeneration','skillGeneration','audioCache'] as const;
  const source=scope==='guest'?await Promise.all(kinds.map(async kind=>({kind,values:await db.getAll(kind)}))):[];
  const local:Record<string,string>={};const legacy=legacyStorage();if(scope==='guest'&&legacy)for(let i=0;i<legacy.length;i++){const key=legacy.key(i);if(key&&LEGACY_KEYS.test(key)){const text=legacy.getItem(key);if(text!==null)local[key]=text}}
  if(scope==='guest'&&legacy)for(const key of ['coach_skill_profile','coach_learning_roadmap','reading_stories','reading_history','roleplay_session','roleplay_history','dictation_history','ipa-pronunciation-scores','word-pronunciation-scores','custom_news_sources','toeic_history']){const text=legacy.getItem(key);if(text!==null)local[key]=text}
  const tx=db.transaction(['cloudEntities','cloudMeta'],'readwrite');
  if(await tx.objectStore('cloudMeta').get(marker)){await tx.done;await reloadProjection(db);ready=true;return}
  for(const {kind,values} of source)for(const value of values){const v=value as unknown as Record<string,unknown>;const key=String(kind==='flashcards'?v.wordId:v.id);const row:CloudEntity={id:entityId(scope,kind,key),scope,kind,key,value,revision:0,deleted:false,localVersion:1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(row)}
  for(const [key,text] of Object.entries(local)){let value:unknown;try{value=JSON.parse(text)}catch{value={legacyRaw:text}}await tx.objectStore('cloudEntities').put({id:entityId(scope,'local',key),scope,kind:'local',key,value,revision:0,deleted:false,localVersion:1,updatedAt:Date.now()})}
  await tx.objectStore('cloudMeta').put({id:marker,value:true});await tx.done;
 }
 await pruneSavedNews(db,scope);await reloadProjection(db);ready=true;
 })().catch(e=>{initialized=null;throw e});return initialized;
}
export async function reloadProjection(db?:IDBPDatabase<VocabularyDB>){const raw=db||await getRawDB();const rows=await raw.getAllFromIndex('cloudEntities','by-scope-kind',[currentScope(),'local']);const edits=new Map<string,string|undefined>();for(const key of new Set([...cache.keys(),...committed.keys()]))if(cache.get(key)!==committed.get(key))edits.set(key,cache.get(key));const oldVersions=new Map(versions);cache=new Map(rows.filter(r=>!r.deleted).map(r=>[r.key,JSON.stringify(r.value)]));committed=new Map(cache);versions=new Map(rows.map(r=>[r.key,r.localVersion]));for(const [key,value] of edits){if(value===undefined)cache.delete(key);else cache.set(key,value);versions.set(key,oldVersions.get(key)||0)}}
function schedule(key:string){pending.add(key);if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;enqueue()})}}
function enqueue(){if(!pending.size)return;const keys=[...pending];pending.clear();const captured=new Map(keys.map(k=>[k,cache.get(k)]));const scope=currentScope();
 const work=chain.catch(()=>{}).then(async()=>{
  assertScopeWritable(scope);const db=await getRawDB(),tx=db.transaction(['cloudEntities','cloudOutbox'],'readwrite');
  try{for(const [key,text] of captured){const id=entityId(scope,'local',key),old=await tx.objectStore('cloudEntities').get(id);if((old?.localVersion||0)!==(versions.get(key)||0)){tx.abort();throw Error('Bài đã đổi ở tab khác. Bản nháp vẫn được giữ; mở lại để chọn phiên mới.')}let value:unknown=null;if(text!==undefined){try{value=JSON.parse(text)}catch{value={legacyRaw:text}}}
   const next:CloudEntity={id,scope,kind:'local',key,value,revision:old?.revision||0,deleted:text===undefined,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(next);
   if(!localOnly('local',key))await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:'local',key,value:cloudValue(value),deleted:next.deleted,baseRevision:next.revision,localVersion:next.localVersion});
  }await tx.done;}catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}for(const [k,v] of captured){if(v===undefined)committed.delete(k);else committed.set(k,v);versions.set(k,(versions.get(k)||0)+1)}failure=null;notifyLocalCommit();
 }).catch(e=>{failure=e;for(const [k,v] of captured)if(cache.get(k)===v){const previous=committed.get(k);if(previous===undefined)cache.delete(k);else cache.set(k,previous)}if(typeof window!=='undefined'&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('cloud-storage-error'));throw e});
 chain=work;void work.catch(()=>{});
}
export async function flushLearningStorage(){if(!ready)return;enqueue();await chain;if(failure)throw failure}
/** Synchronous projection for legacy readers; canonical writes are committed to IDB + outbox together. Writers must await flushLearningStorage before a saved claim. */
export const learningStorage:Storage={
 get length(){return ready?cache.size:legacyStorage()?.length||0},
 key(i){return ready?[...cache.keys()][i]??null:legacyStorage()?.key(i)??null},
 getItem(k){return ready?cache.get(k)??null:legacyStorage()?.getItem(k)??null},
 setItem(k,v){if(!ready){legacyStorage()?.setItem(k,v);return}assertScopeWritable();cache.set(k,String(v));schedule(k)},
 removeItem(k){if(!ready){legacyStorage()?.removeItem(k);return}assertScopeWritable();cache.delete(k);schedule(k)},
 clear(){if(!ready)throw Error('Cannot clear legacy learning data');for(const k of cache.keys()){cache.delete(k);schedule(k)}}
};

/** Commit generated Reading material/history/job under the SAME lease and IDB transaction. */
export async function commitStagedReading(fence:{id:string;owner:string;epoch:number}){
 await flushLearningStorage();const scope=currentScope(),db=await getRawDB();assertScopeWritable(scope);
 const tx=db.transaction(['cloudEntities','cloudOutbox'],'readwrite');
 try{
  const jobId=entityId(scope,'readingGeneration',fence.id),stored=await tx.objectStore('cloudEntities').get(jobId);const job=stored?.value as import('@/lib/reading/types').ReadingLease|undefined;
  if(!stored||!job?.stagedStory||job.owner!==fence.owner||job.epoch!==fence.epoch||job.leaseUntil<Date.now()||job.state!=='staged')throw Error('Yêu cầu đã thay đổi hoặc hết hạn. Chọn lưu lại bài đã tạo.');
  const story=job.stagedStory;const historyId=entityId(scope,'local','reading_stories'),historyRow=await tx.objectStore('cloudEntities').get(historyId),legacy=await tx.objectStore('cloudEntities').get(entityId(scope,'local','reading_history'));
  const rows=(historyRow&&!historyRow.deleted?historyRow.value:legacy?.value)||[];if(!Array.isArray(rows))throw Error('Lịch sử Reading bị lỗi; dữ liệu gốc vẫn được giữ.');const previous=rows.find((r:{id:string})=>r.id===story.id);
  const item={id:story.id,title:story.title,cefrLevel:story.cefrLevel,duration:story.duration,createdAt:story.createdAt,mode:story.mode||'story',progress:previous?.progress||0,isRead:previous?.isRead||false};
  for(const [key,value] of [[`story_${story.id}`,story],['reading_stories',[item,...rows.filter((r:{id:string})=>r.id!==story.id)]]] as const){const id=entityId(scope,'local',key),old=await tx.objectStore('cloudEntities').get(id);const row:CloudEntity={id,scope,kind:'local',key,value,deleted:false,revision:old?.revision||0,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(row);await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:'local',key,value:cloudValue(value),deleted:false,baseRevision:row.revision,localVersion:row.localVersion})}
  await tx.objectStore('cloudEntities').put({...stored,value:{...job,state:'ready',storyId:story.id,updatedAt:Date.now(),leaseUntil:Date.now()+60000},localVersion:stored.localVersion+1,updatedAt:Date.now()});await tx.done;await reloadProjection(db);notifyLocalCommit();return story;
 }catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
}
