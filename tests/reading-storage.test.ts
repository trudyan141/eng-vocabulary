import 'fake-indexeddb/auto';
import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB,openDB} from 'idb';
import {getDB,closeDB} from '../src/services/storage';
import {materialForStory,assertSpan} from '../src/lib/reading/blocks';
import {assertReadingStored,mergeReadingRecord} from '../src/lib/reading/schema';
import {ensureReadingRecord,mutateReading,claimReadingLease,openReadingSession,saveReadingContext,preflightReadingBackup,localTomorrow} from '../src/services/readingLearningStorage';
import type {GeneratedStory} from '../src/types/reading';
import type {ReadingContext,ReadingRecord} from '../src/lib/reading/types';
class MemoryStorage {items=new Map<string,string>();getItem(k:string){return this.items.get(k)??null}setItem(k:string,v:string){this.items.set(k,v)}removeItem(k:string){this.items.delete(k)}}
Object.defineProperty(globalThis,'localStorage',{value:new MemoryStorage(),configurable:true});
const story:GeneratedStory={id:'fixture',title:'A shared garden',cefrLevel:'A2',duration:3,content:'Mai plants seeds.\n\nHer neighbours help every Sunday.',createdAt:'2026-10-17T00:00:00Z',vocabularyWords:[]};
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app')});
test('v2 upgrade adds reading stores without altering words/cards/settings/Skills',async()=>{
 const old=await openDB('vocabulary-app',2,{upgrade(db){db.createObjectStore('words',{keyPath:'id'});db.createObjectStore('skillProfiles',{keyPath:'id'});db.createObjectStore('settings',{keyPath:'id'});db.createObjectStore('flashcards',{keyPath:'wordId'})}});
 await old.put('words',{id:'w',word:'Keep'});await old.put('skillProfiles',{id:'profile'});await old.put('settings',{id:'app-settings',theme:'dark'});await old.put('flashcards',{wordId:'w',interval:42});old.close();const db=await getDB();assert.equal(db.version,5);assert.equal((await db.get('words','w'))?.word,'Keep');assert.equal((await db.get('flashcards','w'))?.interval,42);assert.equal((await db.get('settings','app-settings'))?.theme,'dark');assert.equal((await db.get('skillProfiles','profile'))?.id,'profile');assert(db.objectStoreNames.contains('readingLearning'));assert(db.objectStoreNames.contains('readingGeneration'));assert(db.transaction('words').store.indexNames.contains('by-date'));assert(db.transaction('skillProfiles').store.indexNames.contains('by-created'));
});
test('canonical hash and exact UTF16 anchors ignore image URLs and normalize CRLF/NFC',async()=>{
 const a=await materialForStory({...story,content:'Cafe\u0301.\r\n\r\n[[IMAGE:https://one.test]]'}),b=await materialForStory({...story,content:'Café.\n\n[[IMAGE:https://two.test]]'});assert.equal(a.contentHash,b.contentHash);assert.deepEqual(a.blocks.map(b=>b.id),b.blocks.map(b=>b.id));assertSpan({blockId:a.blocks[0].id,start:0,end:4,quote:'Café'},a);assert.throws(()=>assertSpan({blockId:a.blocks[0].id,start:0,end:3,quote:'Café'},a));
});
test('transaction stale revision/fence, idempotent events and separate tab session takeover',async()=>{
 const material=await materialForStory(story);const first=await openReadingSession(story,material,'guided','tab-a');assert(first.fence);const second=await openReadingSession(story,material,'guided','tab-b');assert.equal(second.fence,null);assert.equal(second.session.id,first.session.id);
 const takeover=await claimReadingLease(first.fence.id,'tab-b','session-lease',true);assert(takeover.acquired);await assert.rejects(mutateReading(story.id,material,r=>r.readMarks.push({id:'bad',isRead:true,at:1}),first.fence),/cửa sổ/);
 const fence={id:takeover.lease.id,epoch:takeover.lease.epoch,owner:'tab-b'};
 const next=await mutateReading(story.id,material,r=>r.readMarks.push({id:'read',isRead:true,at:2}),fence,first.record.revision);await assert.rejects(mutateReading(story.id,material,()=>{},fence,first.record.revision),/đã đổi/);assert.equal(next.readMarks.length,1);
});
test('context atomic save deduplicates normalized legacy words without resetting schedule; invalid context rolls back',async()=>{
 const material=await materialForStory(story);await ensureReadingRecord(story,material);const db=await getDB();const word={id:'legacy',word:'MAI',meanings:[{partOfSpeech:'noun',definitions:[{definition:'Fixture',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}],examples:[],createdAt:1,updatedAt:1};await db.put('words',word);await db.put('flashcards',{wordId:'legacy',easeFactor:2.7,interval:42,repetitions:5,dueDate:999});
 const context:ReadingContext={id:'c',kind:'word',selectedText:'Mai',normalizedText:'mai',quote:'Mai',blockId:material.blocks[0].id,start:0,end:3,meaningVi:'Tên nhân vật',sentence:material.blocks[0].text,storyId:story.id,contentHash:material.contentHash,createdAt:2,reviewDueLocalDate:'2026-10-18',savedTimeZone:'Asia/Ho_Chi_Minh'};
 const saved=await saveReadingContext(story.id,material,context,{...word,id:'new',word:'mai'});assert.equal(saved.context.savedWordId,'legacy');assert.equal((await db.get('flashcards','legacy'))?.interval,42);assert.equal((await db.getAll('words')).length,1);
 await assert.rejects(saveReadingContext(story.id,material,{...context,id:'bad',start:4,end:10,quote:'wrong',selectedText:'wrong'},{...word,id:'new',word:'plants'}));assert.equal((await db.getAll('words')).length,1);
});
test('backup preflight rejects content/reference conflicts before writes; merge preserves immutable events/local drafts',async()=>{
 const material=await materialForStory(story);const record=await ensureReadingRecord(story,material);assertReadingStored(record,material);
 await assert.rejects(preflightReadingBackup([{...record,contentHash:'a'.repeat(64)}],[story]));
 const incoming:ReadingRecord={...record,readMarks:[{id:'import',isRead:true,at:10}]};const local:ReadingRecord={...record,readMarks:[{id:'local',isRead:false,at:1}]};const merged=mergeReadingRecord(local,incoming) as ReadingRecord;assert.equal(merged.readMarks.at(-1)?.isRead,false);assert.equal((mergeReadingRecord(merged,incoming) as ReadingRecord).readMarks.length,2);
 assert.throws(()=>mergeReadingRecord(local,{...incoming,readMarks:[{id:'local',isRead:true,at:1}]}));assert.throws(()=>assertReadingStored({...record,sessions:[{id:'broken'}]}));
});
test('explicitly re-saving a deleted word repairs its context link without duplicating context or resetting other cards',async()=>{
 const material=await materialForStory(story);await ensureReadingRecord(story,material);const db=await getDB();const word={id:'original',word:'Mai',meanings:[{partOfSpeech:'noun',definitions:[{definition:'Fixture',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}],examples:[],createdAt:1,updatedAt:1};const context:ReadingContext={id:'context',kind:'word',selectedText:'Mai',quote:'Mai',normalizedText:'mai',start:0,end:3,blockId:material.blocks[0].id,storyId:story.id,contentHash:material.contentHash,meaningVi:'Tên nhân vật',sentence:material.blocks[0].text,createdAt:1,reviewDueLocalDate:'2026-10-18',savedTimeZone:'UTC'};
 await saveReadingContext(story.id,material,context,word);await db.delete('words','original');await db.delete('flashcards','original');const saved=await saveReadingContext(story.id,material,{...context,id:'retry'},{...word,id:'restored'});assert.equal(saved.record.contexts.length,1);assert.equal(saved.context.savedWordId,'restored');assert(await db.get('flashcards','restored'));
});

test('dictionary word saves atomically without optional Vietnamese gloss and creates no misleading context',async()=>{
 const material=await materialForStory(story);await ensureReadingRecord(story,material);const word={id:'no-gloss',word:'seeds',meanings:[{partOfSpeech:'noun',definitions:[{definition:'Plant beginnings',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}],examples:[],createdAt:1,updatedAt:1};
 const result=await saveReadingContext(story.id,material,null,word);const db=await getDB();assert.equal(result.context,null);assert.equal(result.record.contexts.length,0);assert(await db.get('words',word.id));assert(await db.get('flashcards',word.id));
});

test('context review uses next local calendar day across month/year boundaries',()=>{
 assert.equal(localTomorrow(new Date(2026,9,31,23,59)), '2026-11-01');assert.equal(localTomorrow(new Date(2026,11,31,12)), '2027-01-01');assert.equal(localTomorrow(new Date(2028,1,28,12)), '2028-02-29');
});
