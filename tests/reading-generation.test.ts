import 'fake-indexeddb/auto';import {test,beforeEach} from 'node:test';import assert from 'node:assert/strict';import {deleteDB} from 'idb';
import {getDB,closeDB} from '../src/services/storage';
import {generateReading,recoverReadingJob} from '../src/services/readingGeneration';
import {getReadingLease,claimReadingLease,updateReadingJob,saveStagedReading} from '../src/services/readingLearningStorage';
import {loadReadingHistory,loadReadingStory,READING_STORAGE_KEY} from '../src/services/readingStorage';
import {openCuratedReading,curatedReadings} from '../src/lib/reading/curated';import {DEFAULT_READING_SPEC} from '../src/lib/reading/spec';
import {sha256} from '../src/lib/reading/blocks';
class Storage {items=new Map<string,string>();fail=false;getItem(k:string){return this.items.get(k)??null}setItem(k:string,v:string){if(this.fail&&k===READING_STORAGE_KEY)throw Error('Synthetic full');this.items.set(k,v)}removeItem(k:string){this.items.delete(k)}}
const storage=new Storage();Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});Object.defineProperty(globalThis,'window',{value:{},configurable:true});
const settings={geminiApiKey:'synthetic-key',geminiSkillsModel:'gemini-fixture'},spec={...DEFAULT_READING_SPEC,cefrLevel:'A2' as const};
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');storage.items.clear();storage.fail=false});
test('one active spec across tabs calls provider once, validates and stages before ready; ready result reused',async()=>{
 const previous=globalThis.fetch;let calls=0;const story={...await openCuratedReading(curatedReadings()[0].id),readingSpec:spec,materialSource:'ai' as const};let finish!:()=>void;const held=new Promise<void>(r=>{finish=r});globalThis.fetch=async()=>{calls++;await held;return Response.json({success:true,story})};
 try{const a=generateReading(spec,settings,new AbortController().signal,'tab-a');await new Promise(r=>setTimeout(r,30));const b=generateReading(spec,settings,new AbortController().signal,'tab-b');finish();const [first,second]=await Promise.all([a,b]);assert.equal(calls,1);assert.equal(first.id,second.id);assert.equal(loadReadingHistory().length,1);await generateReading(spec,settings,new AbortController().signal,'tab-c');assert.equal(calls,1)}finally{globalThis.fetch=previous}
});
test('failed canonical save keeps staged result; recovery retries storage without another provider request',async(t)=>{
 const original=IDBObjectStore.prototype.put;t.mock.method(IDBObjectStore.prototype,'put',function(this:IDBObjectStore,value:unknown,key?:IDBValidKey){const row=value as {key?:string};if(storage.fail&&this.name==='cloudOutbox'&&row.key===READING_STORAGE_KEY)throw Error('Synthetic full');return key===undefined?original.call(this,value):original.call(this,value,key)});
 const previous=globalThis.fetch;let calls=0;const story={...await openCuratedReading(curatedReadings()[0].id),readingSpec:spec,materialSource:'ai' as const};globalThis.fetch=async()=>{calls++;return Response.json({success:true,story})};storage.fail=true;
 try{await assert.rejects(generateReading(spec,settings,new AbortController().signal,'tab-a'),/full/);const db=await getDB(),job=(await db.getAll('readingGeneration'))[0];assert.equal(job.state,'staged');assert.equal(calls,1);storage.fail=false;const saved=await recoverReadingJob(job.id,'tab-b');assert.equal(saved.id,story.id);assert.equal(loadReadingHistory().length,1);assert.equal(calls,1);assert.equal((await getReadingLease(job.id))?.state,'ready')}finally{globalThis.fetch=previous}
});
test('stale epoch cannot write a staged story and cancelled late provider cannot stage/open it',async()=>{
 const story={...await openCuratedReading(curatedReadings()[0].id),readingSpec:spec,materialSource:'ai' as const},claim=await claimReadingLease('fixture','old','material-job');const fence={id:'fixture',owner:'old',epoch:claim.lease.epoch};await updateReadingJob(fence,{state:'staged',stagedStory:story});await claimReadingLease('fixture','new','material-job',true);await assert.rejects(saveStagedReading(fence),/thay đổi/);assert.equal(loadReadingStory(story.id),null);
 const previous=globalThis.fetch,controller=new AbortController();globalThis.fetch=async()=>{controller.abort();return Response.json({success:true,story})};try{await assert.rejects(generateReading(spec,settings,controller.signal,'tab-c'));assert.equal(loadReadingStory(story.id),null);const id='material:'+await sha256(JSON.stringify({spec,model:settings.geminiSkillsModel,nonce:''}));assert.equal((await getReadingLease(id))?.stagedStory,undefined)}finally{globalThis.fetch=previous}
});
