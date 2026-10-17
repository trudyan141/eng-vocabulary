import 'fake-indexeddb/auto';
import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {closeDB,getDB,getRawDB} from '../src/services/storage';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {entityId} from '../src/lib/cloud/types';
import {refreshActivityTimeline,pageActivities} from '../src/lib/cloud/activity-timeline';
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');setScopeForInitialization('guest');await getDB()});
async function seed(count=23,scope='guest'){
 const db=await getRawDB(),tx=db.transaction('cloudEntities','readwrite');
 for(let i=0;i<count;i++){const key=`event-${i}`,value={id:key,feature:i%2?'writing':'vocabulary',resourceId:`fixture-${i}`,type:'lookup',at:10000-i};await tx.store.put({id:entityId(scope,'events',key),scope,kind:'events',key,value,revision:0,localVersion:1,deleted:false,updatedAt:Date.now()})}
 await tx.done;
}
test('DB pages read five payloads, stable next cursors reach every row and preserve scope/filter',async()=>{
 await seed();await seed(3,'user:other');await refreshActivityTimeline();
 const first=await pageActivities({since:0});assert.equal(first.rows.length,5);assert.equal(first.rows[0].id,'event:event-0');assert(first.next);
 const seen=first.rows.map(row=>row.id);let next:import('../src/lib/cloud/activity-timeline').ActivityCursor|null=first.next;while(next){const page=await pageActivities({since:0,before:next});assert(page.rows.length<=5);seen.push(...page.rows.map(row=>row.id));next=page.next}
 assert.equal(seen.length,23);assert.equal(new Set(seen).size,23);
 const filtered=await pageActivities({since:0,feature:'writing'});assert.equal(filtered.rows.length,5);assert(filtered.rows.every(row=>row.feature==='writing'));
 const bounded=await pageActivities({since:9997});assert.equal(bounded.rows.length,4);assert.equal(bounded.next,null);
 const raw=await getRawDB();assert.equal((await raw.getAll('progressActivities')).length,23);
});
test('incremental refresh updates changed titles and removes tombstones without stale material',async()=>{
 await seed(6);await refreshActivityTimeline();const db=await getRawDB(),id=entityId('guest','events','event-0'),row=(await db.get('cloudEntities',id))!;
 await db.put('cloudEntities',{...row,value:{...(row.value as object),resourceId:'updated-fixture'},updatedAt:Date.now()});await refreshActivityTimeline();assert.match((await pageActivities({since:0})).rows[0].title,/updated-fixture/);
 await db.put('cloudEntities',{...row,deleted:true,updatedAt:Date.now()});await refreshActivityTimeline();const page=await pageActivities({since:0});assert.equal(page.rows.length,5);assert.equal(page.next,null);assert(!page.rows.some(row=>row.id==='event:event-0'));
});
test('ties paginate without duplicates, and refreshing never creates sync work',async()=>{
 await seed(12);const db=await getRawDB();for(const row of await db.getAll('cloudEntities'))await db.put('cloudEntities',{...row,value:{...(row.value as object),at:10000}});
 const pending=await db.count('cloudOutbox');await refreshActivityTimeline();const one=await pageActivities({since:0}),two=await pageActivities({since:0,before:one.next});assert.equal(new Set([...one.rows,...two.rows].map(row=>row.id)).size,10);assert.equal(await db.count('cloudOutbox'),pending);
});

test('v5 upgrade is additive: canonical data, queue, cursor and legacy reviews remain intact',async()=>{
 const {openDB}=await import('idb');closeDB();await deleteDB('vocabulary-app');
 const old=await openDB('vocabulary-app',5,{upgrade(db){const e=db.createObjectStore('cloudEntities',{keyPath:'id'});e.createIndex('by-scope','scope');e.createIndex('by-scope-kind',['scope','kind']);for(const name of ['cloudOutbox','cloudConflicts']){const s=db.createObjectStore(name,{keyPath:'id'});s.createIndex('by-scope','scope')}db.createObjectStore('cloudMeta',{keyPath:'id'});db.createObjectStore('words',{keyPath:'id'});db.createObjectStore('flashcards',{keyPath:'wordId'})}});
 const row={id:entityId('guest','words','keep'),scope:'guest',kind:'words',key:'keep',value:{id:'keep',word:'synthetic'},deleted:false,revision:7,localVersion:9,updatedAt:1};
 await old.put('cloudEntities',row);await old.put('cloudOutbox',{id:'queue',scope:'guest',entityId:row.id});await old.put('cloudMeta',{id:'migration:scoped-v1:guest',value:true});await old.put('cloudMeta',{id:'cursor:guest',value:'123'});await old.put('words',{id:'legacy',word:'legacy fixture'});await old.put('flashcards',{wordId:'legacy',interval:77});old.close();
 await getDB();const db=await getRawDB();assert.equal(db.version,6);assert.deepEqual(await db.get('cloudEntities',row.id),row);assert.equal(await db.count('cloudOutbox'),1);assert.equal((await db.get('cloudMeta','cursor:guest'))?.value,'123');assert.equal((await db.get('flashcards','legacy'))?.interval,77);assert(db.objectStoreNames.contains('progressActivities'));assert(db.transaction('cloudEntities').store.indexNames.contains('by-scope-updated'));
});
