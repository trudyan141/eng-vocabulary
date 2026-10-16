import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createEmptySession} from '../src/components/roleplay/utils';
import {initLearning,addAttempt,patchAttempt,currentQuestion,sessionSummary,restoreSpeaking,assertSpeakingSession,previewQuestions} from '../src/lib/speaking-learning';
import {writeSpeaking,readSpeaking,SpeakingStorageError} from '../src/services/speakingStorage';
import {assertBackup} from '../src/lib/backup';
class MemoryStorage implements Storage {
 map=new Map<string,string>();failKey='';get length(){return this.map.size}clear(){this.map.clear()}key(i:number){return [...this.map.keys()][i]||null}getItem(k:string){return this.map.get(k)??null}removeItem(k:string){this.map.delete(k)}setItem(k:string,v:string){if(k===this.failKey){this.failKey='';throw new Error('quota')}this.map.set(k,v)}
}
const fixture=()=>initLearning({...createEmptySession(),speakingType:'custom_qa',customQuestions:['Same?','Same?']},['Same?','Same?']);
test('duplicate questions, retry attempts, navigation and delayed assessment retain independent identity',()=>{
 let s=fixture();assert.notEqual(s.learning.questions[0].id,s.learning.questions[1].id);
 s=addAttempt(s,'First answer','typed');const first=s.learning.attempts[0];s=addAttempt(s,'Retry answer','speech');
 s.learning.currentQuestionId=s.learning.questions[1].id;s=patchAttempt(s,first.id,{reply:'Late reply',replyStatus:'done'});
 assert.equal(currentQuestion(s).text,'Same?');assert.equal(s.learning.attempts[0].reply,'Late reply');assert.equal(sessionSummary(s).answered,1);assert.equal(sessionSummary(s).attempts,2);
 assertSpeakingSession(s);assert.equal(patchAttempt(s,'unknown',{replyStatus:'done'}),s);
});
test('legacy read is deterministic and never mutates original or fabricates per-question scores',()=>{
 const legacy={...createEmptySession(),speakingType:'custom_qa' as const,customQuestions:['A','A'],currentQuestionIndex:1,finalScore:88};const raw=JSON.stringify(legacy);
 const a=restoreSpeaking(legacy),b=restoreSpeaking(legacy);assert.equal(a.learning.currentQuestionId,b.learning.currentQuestionId);assert.equal(a.learning.attempts.length,0);assert.equal(a.finalScore,88);assert.equal(a.learning.legacy,true);assert.equal(JSON.stringify(legacy),raw);
});
test('canonical save/resume, stale tab conflict, rollback on history quota and corrupt protection',()=>{
 const store=new MemoryStorage();const initial=fixture();const saved=writeSpeaking(store,initial);assert.equal(readSpeaking(store)?.id,saved.id);
 assert.throws(()=>writeSpeaking(store,initial),(e:unknown)=>e instanceof SpeakingStorageError&&e.code==='conflict');
 const before=[...store.map];store.failKey='roleplay_history';assert.throws(()=>writeSpeaking(store,addAttempt(saved,'Hello','typed')));assert.deepEqual([...store.map],before);
 store.setItem('roleplay_history','broken');assert.throws(()=>writeSpeaking(store,saved));assert.equal(readSpeaking(store,saved.id)?.revision,1);
});
test('intake keeps headings and statements; malformed v2 backup rejected before writes',()=>{
 assert.deepEqual(previewQuestions('Part 1\nTell me about home\nSame?\nSame?'),['Part 1','Tell me about home','Same?','Same?']);
 const s=fixture();const backup={version:1,vocabulary:{words:[]},roleplay:{history:[],sessions:{[s.id]:s}}};assert.doesNotThrow(()=>assertBackup(backup));
 s.learning.attempts.push({id:'bad'} as never);assert.throws(()=>assertBackup(backup));
});
test('corrupt scenario, history and orphan attempts fail closed without changing stored bytes',()=>{
 const store=new MemoryStorage();const s=fixture();store.setItem('roleplay_session',JSON.stringify({...s,scenario:{title:'broken'}}));const raw=store.getItem('roleplay_session');assert.throws(()=>readSpeaking(store));assert.equal(store.getItem('roleplay_session'),raw);
 const bad=fixture();bad.learning.attempts.push({id:'orphan',sessionId:bad.id,questionId:'missing'} as never);assert.throws(()=>assertSpeakingSession(bad));
});

test('historical IELTS AUTO target remains readable',()=>{
 const session={...createEmptySession(),mode:'IELTS' as const,targetLevel:'AUTO' as const};assert.equal(restoreSpeaking(session).targetLevel,'AUTO');
});
test('hint caches are scoped to the latest roleplay AI turn and never reused by question identity alone',async()=>{
 const {speakingHintContext,speakingHints}=await import('../src/lib/speaking-learning');const s=initLearning({...createEmptySession(),speakingType:'roleplay',messages:[{id:'ai-1',role:'ai',content:'Drink?',timestamp:1}]},['Restaurant']);s.learning.questions[0].hints=['Water.','Tea.','Coffee.'];s.learning.questions[0].hintsContextId=speakingHintContext(s);assert.deepEqual(speakingHints(s),[]);s.learning.questions[0].hintsKind='alternatives';assert.equal(speakingHints(s).length,3);s.messages.push({id:'ai-2',role:'ai',content:'Dessert?',timestamp:2});assert.deepEqual(speakingHints(s),[]);assertSpeakingSession(s);
});

test('deleting a single Speaking session preserves others and blocks stale-tab resurrection',async()=>{
 const {deleteSpeakingRecord,readSpeakingArchive,speakingDeletionKey}=await import('../src/services/speakingStorage');
 const store=new MemoryStorage(),first=writeSpeaking(store,fixture()),second=writeSpeaking(store,fixture());
 store.setItem('unrelated','keep');deleteSpeakingRecord(store,first.id);
 assert.equal(store.getItem(`roleplay_session_${first.id}`),null);assert.equal(readSpeaking(store)?.id,second.id);assert.equal(store.getItem('unrelated'),'keep');assert(store.getItem(speakingDeletionKey(first.id)));assert.deepEqual(readSpeakingArchive(store).rows.map(r=>r.id),[second.id]);
 assert.throws(()=>writeSpeaking(store,first),{code:'conflict'});deleteSpeakingRecord(store,second.id);assert.equal(readSpeaking(store),null);
});
test('failed history deletion rolls back only its target/index and never reports a missing record',async()=>{
 const {deleteSpeakingRecord}=await import('../src/services/speakingStorage');const store=new MemoryStorage(),s=writeSpeaking(store,fixture());const before=[...store.map].sort();store.failKey='roleplay_history';assert.throws(()=>deleteSpeakingRecord(store,s.id),{code:'write'});assert.deepEqual([...store.map].sort(),before);
});
