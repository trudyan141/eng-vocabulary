import {getDB,getRawDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from './scope';
import {entityId,cloudValue} from './types';
import {notifyLocalCommit} from './notifications';
export interface StudyEvent {id:string;feature:string;resourceId:string;type:'active'|'review'|'answer'|'pronunciation'|'saved'|'lookup';at:number;start?:number;end?:number;rating?:number;score?:number|null;assisted?:boolean;wordId?:string;href?:string}
export interface PracticeDraft {id:string;updatedAt:number;feature:string;href:string;title:string;data:unknown}
export async function recordStudyEvent(event:StudyEvent){const db=await getDB();const old=await db.get('events',event.id);if(!old)await db.add('events',event)}
// Loaded-version fences prevent an open editor overwriting a newer tab/device draft.
const versions=new WeakMap<object,Map<string,number>>();
const queues=new Map<string,Promise<void>>();
function versionMap(db:object){let map=versions.get(db);if(!map){map=new Map();versions.set(db,map)}return map}
export async function savePractice(draft:PracticeDraft){
 const scope=currentScope(),id=entityId(scope,'practice',draft.id),raw=await getRawDB(),map=versionMap(raw);
 const previous=queues.get(id)||Promise.resolve();const work=previous.catch(()=>{}).then(async()=>{
  assertScopeWritable(scope);const tx=raw.transaction(['cloudEntities','cloudOutbox','cloudConflicts'],'readwrite');
  try{const old=await tx.objectStore('cloudEntities').get(id);const expected=map.get(id)??old?.localVersion??0;
   if(expected!==(old?.localVersion||0)){
    await tx.objectStore('cloudConflicts').put({id,scope,entityId:id,kind:'practice',key:draft.id,local:cloudValue(draft),remote:cloudValue(old?.value),remoteRevision:old?.revision||0,remoteDeleted:old?.deleted||false,createdAt:Date.now()});await tx.done;notifyLocalCommit();throw Error('Bản nháp đã đổi ở tab hoặc thiết bị khác. Hai bản được giữ trong Cài đặt → Xung đột.');
   }
   const next={id,scope,kind:'practice',key:draft.id,value:draft,revision:old?.revision||0,deleted:false,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await tx.objectStore('cloudEntities').put(next);await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:'practice',key:draft.id,value:cloudValue(draft),deleted:false,baseRevision:next.revision,localVersion:next.localVersion});await tx.done;map.set(id,next.localVersion);notifyLocalCommit();
  }catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
 });queues.set(id,work);try{await work}finally{if(queues.get(id)===work)queues.delete(id)}
}
export async function loadPractice(key:string){await getDB();const raw=await getRawDB(),id=entityId(currentScope(),'practice',key),row=await raw.get('cloudEntities',id);versionMap(raw).set(id,row?.localVersion||0);return row&&!row.deleted?row.value as PracticeDraft:undefined}
