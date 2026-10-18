import 'fake-indexeddb/auto';
import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {learningStorage,flushLearningStorage} from '../src/lib/cloud/storage';
import {closeDB,saveSettings,getSettings,getDB} from '../src/services/storage';
import {DEFAULT_SETTINGS} from '../src/constants/settings';
import {exportData,importData} from '../src/services/dataTransfer';
import {sampleDictation} from '../src/lib/dictation/samples';
import {emptyLearning,emptyAttempt} from '../src/lib/dictation/schema';
import {writeDictation,loadDictation,dictationDeletionKey} from '../src/services/dictationStorage';
class MemoryStorage implements Storage{map=new Map<string,string>();get length(){return this.map.size}key(i:number){return [...this.map.keys()][i]??null}getItem(k:string){return this.map.get(k)??null}setItem(k:string,v:string){this.map.set(k,v)}removeItem(k:string){this.map.delete(k)}clear(){this.map.clear()}}
const store=new MemoryStorage();Object.defineProperty(globalThis,'localStorage',{value:store,configurable:true});Object.defineProperty(globalThis,'window',{value:{},configurable:true});
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');store.clear()});
test('generated and legacy sessions roundtrip without credentials; merge keeps local drafts/first results and flashcard schedule',async()=>{
 await saveSettings({...DEFAULT_SETTINGS,geminiApiKey:'synthetic-secret'});const db=await getDB();await db.put('words',{id:'word',word:'test',meanings:[],examples:[],createdAt:1,updatedAt:1});await db.put('flashcards',{wordId:'word',interval:77,easeFactor:2.5,repetitions:5,dueDate:999});
 const generated=sampleDictation('morning');generated.learning=emptyLearning();generated.learning.drafts[0]='backup draft';generated.learning.attempts[0]={...emptyAttempt(),checks:1,first:{correct:false,assisted:false,at:1}};writeDictation(generated,null);
 const legacy={id:'legacy',videoId:'synthetic001',title:'Legacy',url:'https://youtube.com/watch?v=synthetic001',createdAt:'2026-01-01T00:00:00Z',level:'Beginner' as const,segments:[{id:1,text:'Hello world.',start:0,duration:2}],completedSegments:[1],progress:100};writeDictation(legacy,null);
 const backup=await exportData();assert(!backup.includes('synthetic-secret'));assert(!backup.includes('dictation_staged'));const current=loadDictation(generated.id)!;current.learning!.drafts[0]='local newer draft';current.learning!.currentIndex=4;writeDictation(current,current.revision!);
 assert.equal((await importData(backup)).success,true);assert.equal((await importData(backup)).success,true);const restored=loadDictation(generated.id)!;assert.equal(restored.learning?.drafts[0],'local newer draft');assert.equal(restored.learning?.currentIndex,4);assert.equal(restored.learning?.attempts[0].first?.at,1);assert.equal(loadDictation('legacy')?.progress,100);assert.equal((await getSettings()).geminiApiKey,'synthetic-secret');assert.equal((await db.get('flashcards','word'))?.interval,77);
 learningStorage.clear();await flushLearningStorage();assert.equal((await importData(backup)).success,true);assert.equal(loadDictation(generated.id)?.learning?.drafts[0],'backup draft');assert.equal(loadDictation('legacy')?.segments[0].text,'Hello world.');
});
test('invalid/conflicting dictation backup is rejected before settings/words writes; tombstone blocks resurrection',async()=>{
 await saveSettings({...DEFAULT_SETTINGS,theme:'dark'});const s=sampleDictation('morning');writeDictation(s,null);const backup=JSON.parse(await exportData());backup.settings.theme='light';backup.dictation.sessions[s.id].segments.pop();assert.equal((await importData(JSON.stringify(backup))).success,false);assert.equal((await getSettings()).theme,'dark');assert.equal(loadDictation(s.id)?.segments.length,10);
 const good=await exportData();learningStorage.setItem(dictationDeletionKey(s.id),'123');assert.equal((await importData(good)).success,true);assert.equal(loadDictation(s.id),null);assert(!JSON.parse(await exportData()).dictation.history.some((h:{id:string})=>h.id===s.id));
});

test('old backup manual marks stored only in history survive a fresh import',async()=>{
 await saveSettings(DEFAULT_SETTINGS);
 const legacy={id:'old-manual',videoId:'synthetic001',title:'Old manual mark',url:'https://youtube.com/watch?v=synthetic001',createdAt:'2026-01-01T00:00:00Z',level:'Beginner',segments:[{id:1,text:'Hello world.',start:0,duration:2}],completedSegments:[],progress:0};
 learningStorage.setItem('dictation_sessions_old-manual',JSON.stringify(legacy));learningStorage.setItem('dictation_history',JSON.stringify([{id:legacy.id,videoId:legacy.videoId,title:legacy.title,url:legacy.url,level:legacy.level,duration:1,totalSegments:1,completedSegments:0,progress:100,createdAt:legacy.createdAt}]));
 const backup=await exportData();learningStorage.clear();await flushLearningStorage();assert.equal((await importData(backup)).success,true);assert.equal(loadDictation(legacy.id)?.manualComplete,true);assert.equal(loadDictation(legacy.id)?.progress,0);assert.equal(loadDictation(legacy.id)?.completedSegments.length,0);
});

test('listening automation is off for legacy settings and explicit switches survive backup roundtrip',async()=>{
 const legacy=await getSettings();assert.equal(legacy.dictationAutoNext,false);assert.equal(legacy.listeningAutoPlay,false);
 await saveSettings({...legacy,dictationAutoNext:true,listeningAutoPlay:true});const backup=await exportData();
 await saveSettings({...legacy,dictationAutoNext:false,listeningAutoPlay:false});assert.equal((await importData(backup)).success,true);
 assert.equal((await getSettings()).dictationAutoNext,true);assert.equal((await getSettings()).listeningAutoPlay,true);
 const invalid=JSON.parse(backup);invalid.settings.listeningAutoPlay='true';assert.equal((await importData(JSON.stringify(invalid))).success,false);assert.equal((await getSettings()).listeningAutoPlay,true);
});
