import {notifyLocalCommit} from './notifications';
import {excessNews} from './news-retention';
import type {IDBPDatabase} from 'idb';
import type {VocabularyDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from './scope';
import {entityId,cloudValue,localOnly,type CloudEntity,type CloudMutation} from './types';
type Value=Record<string,unknown>;
const indexes:Record<string,string>={'by-word':'word','by-date':'createdAt','by-created':'createdAt','by-updated':'updatedAt','by-due':'dueDate'};
export function scopedDatabase(raw:IDBPDatabase<VocabularyDB>):IDBPDatabase<VocabularyDB> {
 const scope=currentScope();
 const transaction=(names:string|string[],mode:IDBTransactionMode='readonly')=>{
  const kinds=typeof names==='string'?[names]:names;
  const tx=raw.transaction(['cloudEntities','cloudOutbox'],mode as 'readwrite');
  const entities=tx.objectStore('cloudEntities');
  const all=async(kind:string)=>(await entities.index('by-scope-kind').getAll([scope,kind])).filter(r=>!r.deleted);
  const store=(kind:string)=>{
   if(!kinds.includes(kind))throw Error('Store outside transaction');
   const get=async(key:IDBValidKey)=>{const row=await entities.get(entityId(scope,kind,String(key)));return row&&!row.deleted?row.value:undefined};
   const put=async(value:unknown,explicit?:IDBValidKey,add=false)=>{
    assertScopeWritable(scope);const row=value as Value;const key=String(explicit??(kind==='flashcards'?row.wordId:row.id));if(key==='undefined')throw Error('Missing record identity');
    const id=entityId(scope,kind,key),old=await entities.get(id);if(add&&old&&!old.deleted)throw new DOMException('Duplicate key','ConstraintError');
    const next:CloudEntity={id,scope,kind,key,value,revision:old?.revision||0,deleted:false,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await entities.put(next);
    if(!localOnly(kind,key)){const job:CloudMutation={id:crypto.randomUUID(),scope,entityId:id,kind,key,value:cloudValue(value),deleted:false,baseRevision:next.revision,localVersion:next.localVersion};await tx.objectStore('cloudOutbox').put(job)}
    if(kind==='words'&&!old){const event={id:`word-saved:${key}`,feature:'vocabulary',resourceId:key,wordId:key,type:'saved',at:Date.now(),href:'/vocabulary/my-words'};const eventKey=entityId(scope,'events',event.id);await entities.put({id:eventKey,scope,kind:'events',key:event.id,value:event,revision:0,deleted:false,localVersion:1,updatedAt:Date.now()});await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:eventKey,kind:'events',key:event.id,value:event,deleted:false,baseRevision:0,localVersion:1})}
    if(kind==='news')for(const stale of excessNews(await all('news')))await remove(stale.key);
    return key;
   };
   const remove=async(key:IDBValidKey)=>{assertScopeWritable(scope);const id=entityId(scope,kind,String(key)),old=await entities.get(id);const next:CloudEntity={id,scope,kind,key:String(key),value:null,revision:old?.revision||0,deleted:true,localVersion:(old?.localVersion||0)+1,updatedAt:Date.now()};await entities.put(next);if(!localOnly(kind,String(key)))await tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind,key:String(key),value:null,deleted:true,baseRevision:next.revision,localVersion:next.localVersion})};
   const index=(name:string)=>{const field=indexes[name];if(!field)throw Error('Unknown index');const rows=async(query?:IDBValidKey)=>(await all(kind)).filter(r=>query===undefined||(r.value as Value)[field]===query).sort((a,b)=>{const x=(a.value as Value)[field],y=(b.value as Value)[field];return x===y?0:x!<y!?-1:1});return {get:async(q:IDBValidKey)=>(await rows(q))[0]?.value,getAll:async(q?:IDBValidKey)=>(await rows(q)).map(r=>r.value),count:async(q?:IDBValidKey)=>(await rows(q)).length,getKey:async(q:IDBValidKey)=>(await rows(q))[0]?.key}};
   const safeWrite=<T>(operation:()=>Promise<T>)=>operation().catch(async error=>{try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error});
   return {indexNames:{contains:(name:string)=>Boolean(indexes[name])},get,put:(v:unknown,k?:IDBValidKey)=>safeWrite(()=>put(v,k)),add:(v:unknown,k?:IDBValidKey)=>safeWrite(()=>put(v,k,true)),delete:(key:IDBValidKey)=>safeWrite(()=>remove(key)),getAll:async()=>(await all(kind)).map(r=>r.value),getAllKeys:async()=>(await all(kind)).map(r=>r.key),count:async()=>(await all(kind)).length,clear:async()=>{for(const r of await all(kind))await remove(r.key)},index};
  };
  // Notifications only follow a committed transaction; abort never reports saved.
  void tx.done.then(()=>{if(mode==='readwrite')notifyLocalCommit()}).catch(()=>{});
  return {objectStore:store,store:kinds.length===1?store(kinds[0]):undefined,done:tx.done,abort:()=>tx.abort()};
 };
 const direct=async(name:string,method:string,args:unknown[],write=false)=>{const t=transaction(name,write?'readwrite':'readonly');const s=t.objectStore(name) as unknown as Record<string,(...a:unknown[])=>Promise<unknown>>;const result=await s[method](...args);await t.done;return result};
 return new Proxy(raw,{get(target,prop){if(Object.prototype.hasOwnProperty.call(target,prop)){const own=Reflect.get(target,prop,target);return typeof own==='function'?own.bind(target):own}if(prop==='transaction')return transaction;if(['get','getAll','getAllKeys','count','put','add','delete','clear'].includes(String(prop)))return (name:string,...args:unknown[])=>direct(name,String(prop),args,['put','add','delete','clear'].includes(String(prop)));if(['getFromIndex','getAllFromIndex','countFromIndex'].includes(String(prop)))return async(name:string,index:string,...args:unknown[])=>{const t=transaction(name);const i=t.objectStore(name).index(index) as unknown as Record<string,(...a:unknown[])=>Promise<unknown>>;const result=await i[prop==='getFromIndex'?'get':prop==='getAllFromIndex'?'getAll':'count'](...args);await t.done;return result};const value=Reflect.get(target,prop,target);return typeof value==='function'?value.bind(target):value}}) as IDBPDatabase<VocabularyDB>;
}
