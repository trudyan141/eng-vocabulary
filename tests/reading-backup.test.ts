import 'fake-indexeddb/auto';import {test,beforeEach} from 'node:test';import assert from 'node:assert/strict';import {deleteDB} from 'idb';
import {closeDB,getDB,saveSettings,getSettings} from '../src/services/storage';
import {exportData,importData} from '../src/services/dataTransfer';
import {saveReadingStory,loadReadingHistory,loadReadingStory} from '../src/services/readingStorage';
import {ensureReadingRecord,mutateReading,allReadingRecords,deleteReadingLearning} from '../src/services/readingLearningStorage';
import {openCuratedReading,curatedReadings} from '../src/lib/reading/curated';import {materialForStory} from '../src/lib/reading/blocks';
import {DEFAULT_SETTINGS} from '../src/constants/settings';import {DEFAULT_READING_PREFERENCES} from '../src/lib/reading/spec';
import type {ReadingRecord} from '../src/lib/reading/types';
class MemoryStorage {items=new Map<string,string>();get length(){return this.items.size}key(i:number){return [...this.items.keys()][i]??null}getItem(k:string){return this.items.get(k)??null}setItem(k:string,v:string){this.items.set(k,v)}removeItem(k:string){this.items.delete(k)}clear(){this.items.clear()}}
const storage=new MemoryStorage();Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});Object.defineProperty(globalThis,'window',{value:{},configurable:true});
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');storage.clear()});
test('Reading preferences/context backup roundtrip, repeated import and word remap preserve local schedule and credentials',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id),material=await materialForStory(story);await saveReadingStory(story);await ensureReadingRecord(story,material);await saveSettings({...DEFAULT_SETTINGS,geminiApiKey:'synthetic-secret',reading:{...DEFAULT_READING_PREFERENCES,fontSize:22}});
 const db=await getDB(),block=material.blocks[0],start=block.text.indexOf('seeds');
 const word={id:'remote-word',word:'seeds',meanings:[],examples:[],createdAt:1,updatedAt:1};await db.put('words',word);await db.put('flashcards',{wordId:word.id,easeFactor:2.5,interval:7,repetitions:2,dueDate:100});
 await mutateReading(story.id,material,r=>{r.contexts.push({id:'context',kind:'word',selectedText:'seeds',quote:'seeds',normalizedText:'seeds',start,end:start+5,blockId:block.id,meaningVi:'hạt giống',sentence:block.text,storyId:story.id,contentHash:material.contentHash,savedWordId:word.id,createdAt:1,reviewDueLocalDate:'2026-10-18',savedTimeZone:'Asia/Ho_Chi_Minh'})});
 const backup=await exportData();assert(!backup.includes('synthetic-secret'));assert(!backup.includes('readingGeneration'));
 closeDB();await deleteDB('vocabulary-app');const local=await getDB();await local.put('words',{...word,id:'local-word',word:'SEEDS'});await local.put('flashcards',{wordId:'local-word',easeFactor:2.8,interval:99,repetitions:8,dueDate:999});await saveSettings({...DEFAULT_SETTINGS,geminiApiKey:'local-secret'});
 assert.equal((await importData(backup)).success,true);assert.equal((await importData(backup)).success,true);const records=await allReadingRecords();const r=records[0] as ReadingRecord;assert.equal(r.contexts.length,1);assert.equal(r.contexts[0].savedWordId,'local-word');assert.equal((await local.get('flashcards','local-word'))?.interval,99);assert.equal((await getSettings()).geminiApiKey,'local-secret');assert.equal((await getSettings()).reading?.fontSize,22);
});
test('nested invalid/conflicting Reading backup is rejected before preferences/Words/Skills writes',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id),material=await materialForStory(story);await saveReadingStory(story);await ensureReadingRecord(story,material);await saveSettings({...DEFAULT_SETTINGS,theme:'dark'});const backup=JSON.parse(await exportData());backup.settings.theme='light';backup.reading.learning.records[0].contentHash='f'.repeat(64);assert.equal((await importData(JSON.stringify(backup))).success,false);assert.equal((await getSettings()).theme,'dark');assert.equal((await allReadingRecords())[0].contentHash,material.contentHash);
 backup.reading.learning.records[0].contentHash=material.contentHash;backup.reading.learning.records[0].sessions=[{id:'invalid'}];assert.equal((await importData(JSON.stringify(backup))).success,false);assert.equal((await getSettings()).theme,'dark');
});
test('more than fifty histories remain and tombstones prevent older backups resurrecting deleted stories',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id);for(let i=0;i<55;i++)await saveReadingStory({...story,id:`h${i}`});assert.equal(loadReadingHistory().length,55);const material=await materialForStory(story);await saveReadingStory(story);await ensureReadingRecord(story,material);const backup=await exportData();await deleteReadingLearning(story.id);assert.equal(loadReadingStory(story.id),null);assert.equal((await importData(backup)).success,true);assert.equal(loadReadingStory(story.id),null);assert(!JSON.parse(await exportData()).reading.stories.some((s:{id:string})=>s.id===story.id));
});
