import 'fake-indexeddb/auto';
import {beforeEach,test} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {getDB,getRawDB,closeDB} from '../src/services/storage';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {syncNow,adoptGuest,resolveConflict,getGuestAdoptionPreview,getScopeStats} from '../src/lib/cloud/sync';
import {entityId} from '../src/lib/cloud/types';
import {learningStorage,flushLearningStorage} from '../src/lib/cloud/storage';
import {validateSyncEntity} from '../src/lib/cloud/validation';
const id='11111111-1111-4111-8111-111111111111',scope=`user:${id}`;
Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');setScopeForInitialization(scope)});
const draft=(text:string)=>({id:'draft',feature:'writing',title:'Synthetic',updatedAt:1,href:'/practice',data:{text}});
test('existing numeric deletion markers sync with other pending records and survive remote pull',async t=>{
 const stamp=1792288800000;
 let pushed=0;
 t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,init?:RequestInit)=>{
  if(String(input).includes('/session'))return Response.json({user:{id}});
  if(init?.method==='POST'){
   const {mutations}=JSON.parse(String(init.body));
   for(const m of mutations){validateSyncEntity(m.kind,m.key,m.value,m.deleted);pushed++}
   return Response.json({results:mutations.map((m:{id:string})=>({id:m.id,status:'accepted',revision:1}))});
  }
  return Response.json({changes:[{kind:'local',key:'speaking_deleted_remote-synthetic',value:stamp,deleted:false,revision:1}],cursor:'1',hasMore:false});
 });
 const db=await getDB();
 learningStorage.setItem('speaking_deleted_synthetic',String(stamp));
 learningStorage.setItem('dictation_deleted_synthetic',String(stamp));
 await flushLearningStorage();
 await db.put('practice',draft('synthetic draft to preserve'));
 const raw=await getRawDB();
 const queued=await raw.getAllFromIndex('cloudOutbox','by-scope',scope);
 assert.equal(queued.length,3);
 assert.equal(queued.find(m=>m.key==='dictation_deleted_synthetic')?.value,stamp);
 const result=await syncNow();
 assert.equal(result.error,'');assert.equal(result.phase,'synced');assert.equal(result.pending,0);assert.equal(pushed,3);
 for(const key of ['speaking_deleted_synthetic','dictation_deleted_synthetic','speaking_deleted_remote-synthetic'])assert.equal(learningStorage.getItem(key),String(stamp));
 assert.deepEqual((await db.get('practice','draft'))?.data,{text:'synthetic draft to preserve'});
 assert.equal((await raw.get('cloudMeta',`cursor:${scope}`))?.value,'1');
});
test('lost ack retry uses mutation ID, leaves pending until ack and never duplicates server writes',async t=>{let revision=0,lose=true,writes=0;const dedupe=new Map<string,unknown>();
 t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,init?:RequestInit)=>{const url=String(input);if(url.includes('/session'))return Response.json({user:{id}});if(init?.method==='POST'){const {mutations}=JSON.parse(String(init.body));const results=mutations.map((m:{id:string})=>{if(!dedupe.has(m.id)){writes++;dedupe.set(m.id,{id:m.id,status:'accepted',revision:++revision})}return dedupe.get(m.id)});if(lose){lose=false;throw Error('synthetic lost ack')}return Response.json({results})}return Response.json({changes:[],cursor:'0',hasMore:false})});
 await(await getDB()).put('practice',draft('first'));const first=await syncNow();assert.equal(first.phase,'error');assert.equal(first.pending,1);const second=await syncNow();assert.equal(second.phase,'synced');assert.equal(second.pending,0);assert.equal(writes,1);
});
test('conflicting draft keeps local and remote; explicit choice archives recovery before replacing active',async t=>{
 t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,init?:RequestInit)=>{if(String(input).includes('/session'))return Response.json({user:{id}});if(init?.method==='POST'){const m=JSON.parse(String(init.body)).mutations[0];return Response.json({results:[{id:m.id,status:'conflict',revision:3,deleted:false,value:draft('remote branch')}]})}return Response.json({changes:[],cursor:'0',hasMore:false})});
 await(await getDB()).put('practice',draft('local branch'));const state=await syncNow();assert.equal(state.conflicts,1);assert.deepEqual((await(await getDB()).get('practice','draft'))?.data,{text:'local branch'});await resolveConflict(entityId(scope,'practice','draft'),'remote');assert.deepEqual((await(await getDB()).get('practice','draft'))?.data,{text:'remote branch'});const rows=await(await getRawDB()).getAllFromIndex('cloudEntities','by-scope',scope);assert(rows.some(r=>r.kind==='recovery'));
});
test('account mismatch stops before push and keeps original owner outbox',async t=>{let pushes=0;t.mock.method(globalThis,'fetch',async(_input:RequestInfo|URL,init?:RequestInit)=>{if(init?.method==='POST')pushes++;return Response.json({user:{id:'22222222-2222-4222-8222-222222222222'}})});await(await getDB()).put('practice',draft('private synthetic'));const state=await syncNow();assert.equal(state.phase,'error');assert.equal(pushes,0);assert.equal(state.pending,1)});
test('guest adoption is explicit/idempotent, keeps original data and excludes API credentials from new owner',async()=>{setScopeForInitialization('guest');await(await getDB()).put('settings',{id:'app-settings',geminiApiKey:'synthetic-secret'} as never);await(await getDB()).put('practice',draft('guest'));closeDB();setScopeForInitialization(scope);await getDB();assert.equal(await(await getDB()).count('practice'),0);await adoptGuest();await adoptGuest();assert.equal(await(await getDB()).count('practice'),1);const raw=await getRawDB();assert.equal((await raw.getAllFromIndex('cloudOutbox','by-scope',scope)).length,2);assert(!JSON.stringify(await raw.getAllFromIndex('cloudOutbox','by-scope',scope)).includes('synthetic-secret'));assert.equal((await raw.getAllFromIndex('cloudEntities','by-scope','guest')).filter(r=>r.kind==='practice').length,1)});
test('malformed pull never advances cursor or partially applies a preceding valid item',async t=>{t.mock.method(globalThis,'fetch',async (input:RequestInfo|URL)=>String(input).includes('/session')?Response.json({user:{id}}):Response.json({changes:[{kind:'practice',key:'valid',value:draft('ok'),revision:1,deleted:false},{kind:'settings',key:'app-settings',value:{tts:{apiKey:'synthetic'}},revision:1,deleted:false}],cursor:'99',hasMore:false}));await getDB();const result=await syncNow();assert.equal(result.phase,'error');const raw=await getRawDB();assert.equal(await raw.get('cloudMeta',`cursor:${scope}`),undefined);assert.equal(await(await getDB()).count('practice'),0)});
test('guest word dedupe remaps contexts and preserves an existing account review schedule',async()=>{setScopeForInitialization('guest');const guest=await getDB();await guest.put('words',{id:'guest-word',word:'Hello',meanings:[],examples:[],createdAt:1,updatedAt:1});await guest.put('flashcards',{wordId:'guest-word',easeFactor:2.5,interval:1,repetitions:0,dueDate:1});closeDB();setScopeForInitialization(scope);const account=await getDB();await account.put('words',{id:'account-word',word:'HELLO',meanings:[],examples:[],createdAt:1,updatedAt:1});await account.put('flashcards',{wordId:'account-word',easeFactor:2.8,interval:99,repetitions:8,dueDate:999});await adoptGuest();assert.equal(await account.count('words'),1);assert.equal((await account.get('flashcards','account-word'))?.interval,99);assert.equal(await account.get('flashcards','guest-word'),undefined)});
test('a malformed second acknowledgement cannot partially clear a valid first mutation',async t=>{t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,init?:RequestInit)=>{if(String(input).includes('/session'))return Response.json({user:{id}});const jobs=JSON.parse(String(init?.body)).mutations;return Response.json({results:[{id:jobs[0].id,status:'accepted',revision:1},{id:jobs[1].id,status:'accepted',revision:-1}]})});const db=await getDB();await db.put('practice',draft('first'));await db.put('practice',{...draft('second'),id:'second'});const result=await syncNow();assert.equal(result.phase,'error');assert.equal(result.pending,2);assert.equal((await(await getRawDB()).get('cloudEntities',entityId(scope,'practice','draft')))?.revision,0)});
test('guest adoption preview compares guest words, account words, overlaps and staged entities accurately',async()=>{setScopeForInitialization('guest');const guest=await getDB();await guest.put('words',{id:'g-1',word:'Apple',meanings:[],examples:[],createdAt:1,updatedAt:1});await guest.put('words',{id:'g-2',word:'Banana',meanings:[],examples:[],createdAt:1,updatedAt:1});await guest.put('flashcards',{wordId:'g-1',easeFactor:2.5,interval:1,repetitions:0,dueDate:1});closeDB();setScopeForInitialization(scope);const account=await getDB();await account.put('words',{id:'u-1',word:'apple',meanings:[],examples:[],createdAt:1,updatedAt:1});await account.put('flashcards',{wordId:'u-1',easeFactor:2.5,interval:1,repetitions:0,dueDate:1});const preview=await getGuestAdoptionPreview();assert.equal(preview.guestWords,2);assert.equal(preview.userWords,1);assert.equal(preview.overlapWords,1);assert.equal(preview.newWords,1);assert.equal(preview.alreadyAdopted,false);const guestStats=await getScopeStats('guest');assert.equal(guestStats.words,2);assert.equal(guestStats.cards,1);const userStats=await getScopeStats(scope);assert.equal(userStats.words,1);assert.equal(userStats.cards,1);await adoptGuest();const afterPreview=await getGuestAdoptionPreview();assert.equal(afterPreview.alreadyAdopted,true)});

