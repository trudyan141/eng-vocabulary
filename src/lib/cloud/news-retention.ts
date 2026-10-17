import type {IDBPDatabase} from 'idb';
import type {VocabularyDB} from '@/services/storage';
import {assertScopeWritable,currentScope} from './scope';
import {notifyLocalCommit} from './notifications';
import type {CloudEntity,CloudMutation} from './types';

export const SAVED_NEWS_LIMIT=50;
/** Last article activity, rather than sync arrival time, determines eviction. */
export function excessNews(rows:CloudEntity[]){
 return rows.filter(r=>!r.deleted).sort((a,b)=>{
  const time=(r:CloudEntity)=>Number((r.value as {updatedAt?:number})?.updatedAt)||0;
  return time(b)-time(a)||a.key.localeCompare(b.key);
 }).slice(SAVED_NEWS_LIMIT);
}
/** Content-free tombstones retain server revisions and prevent stale cloud resurrection. */
export async function pruneSavedNews(db:IDBPDatabase<VocabularyDB>,scope=currentScope()){
 assertScopeWritable(scope);const tx=db.transaction(['cloudEntities','cloudOutbox'],'readwrite');
 try{
  const rows=await tx.objectStore('cloudEntities').index('by-scope-kind').getAll([scope,'news']);
  const removed=excessNews(rows);
  for(const old of removed){
   const next={...old,value:null,deleted:true,localVersion:old.localVersion+1,updatedAt:Date.now()};
   await tx.objectStore('cloudEntities').put(next);
   const job:CloudMutation={id:crypto.randomUUID(),scope,entityId:old.id,kind:'news',key:old.key,value:null,deleted:true,baseRevision:old.revision,localVersion:next.localVersion};
   await tx.objectStore('cloudOutbox').put(job);
  }
  await tx.done;if(removed.length)notifyLocalCommit();
 }catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
}
