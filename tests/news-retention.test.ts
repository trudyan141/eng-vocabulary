import 'fake-indexeddb/auto';
import {beforeEach,test} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {getDB,getRawDB,closeDB} from '../src/services/storage';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {entityId} from '../src/lib/cloud/types';
const article=(n:number)=>({id:`news-${n}`,url:`https://example.com/${n}`,title:`Synthetic ${n}`,content:'Synthetic content',contentHash:'a'.repeat(64),updatedAt:n,read:false,bookmark:0});
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');setScopeForInitialization('guest')});
test('news writes keep 50 most recently updated snapshots and queue content-free tombstones',async()=>{
 const db=await getDB();for(let n=1;n<=50;n++)await db.put('news',article(n));
 await db.put('news',{...article(1),updatedAt:100});await db.put('news',article(51));
 assert.equal(await db.count('news'),50);assert(await db.get('news','news-1'));assert.equal(await db.get('news','news-2'),undefined);
 const raw=await getRawDB();const removed=await raw.get('cloudEntities',entityId('guest','news','news-2'));
 assert.equal(removed?.deleted,true);assert.equal(removed?.value,null);
 assert((await raw.getAll('cloudOutbox')).some(r=>r.key==='news-2'&&r.deleted&&r.value===null));
 closeDB();assert.equal(await(await getDB()).count('news'),50);
});
test('eviction and new article roll back together if deletion cannot be queued',async t=>{
 const db=await getDB();for(let n=1;n<=50;n++)await db.put('news',article(n));
 const original=IDBObjectStore.prototype.put;t.mock.method(IDBObjectStore.prototype,'put',function(this:IDBObjectStore,value:unknown,key?:IDBValidKey){if(this.name==='cloudOutbox'&&(value as {deleted?:boolean}).deleted)throw new DOMException('Synthetic full','QuotaExceededError');return key===undefined?original.call(this,value):original.call(this,value,key)});
 await assert.rejects(db.put('news',article(51)));assert.equal(await db.count('news'),50);assert(await db.get('news','news-1'));assert.equal(await db.get('news','news-51'),undefined);
});
test('startup bounds existing snapshots only in active scope and keeps study history',async()=>{
 const raw=await getRawDB();for(const scope of ['guest','user:other'])for(let n=1;n<=52;n++)await raw.put('cloudEntities',{id:entityId(scope,'news',`news-${n}`),scope,kind:'news',key:`news-${n}`,value:article(n),revision:4,deleted:false,localVersion:1,updatedAt:n});
 await raw.put('cloudEntities',{id:entityId('guest','events','keep'),scope:'guest',kind:'events',key:'keep',value:{id:'keep'},revision:0,deleted:false,localVersion:1,updatedAt:1});
 closeDB();const db=await getDB();assert.equal(await db.count('news'),50);assert.equal(await db.count('events'),1);
 assert.equal((await(await getRawDB()).getAllFromIndex('cloudEntities','by-scope-kind',['user:other','news'])).filter(r=>!r.deleted).length,52);
});
test('cloud pull is bounded and later sync sends revision-aware deletions',async t=>{
 const {syncNow}=await import('../src/lib/cloud/sync');const account='11111111-1111-4111-8111-111111111111';setScopeForInitialization(`user:${account}`);
 Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
 let pulled=false;const deleted:string[]=[];
 t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,init?:RequestInit)=>{
  if(String(input).includes('/session'))return Response.json({user:{id:account}});
  if(init?.method==='POST'){
   const {mutations}=JSON.parse(String(init.body));for(const m of mutations){assert.equal(m.deleted,true);assert.equal(m.value,null);assert.equal(m.baseRevision,7);deleted.push(m.key)}
   return Response.json({results:mutations.map((m:{id:string})=>({id:m.id,status:'accepted',revision:8}))});
  }
  const changes=pulled?[]:Array.from({length:52},(_,i)=>({kind:'news',key:`news-${i+1}`,value:article(i+1),revision:7,deleted:false}));pulled=true;
  return Response.json({changes,cursor:'52',hasMore:false});
 });
 await getDB();await syncNow();assert.equal(await(await getDB()).count('news'),50);await syncNow();assert.deepEqual(deleted.sort(),['news-1','news-2']);assert.equal(await(await getDB()).count('news'),50);
});
