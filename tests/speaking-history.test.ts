import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmptySession } from '../src/components/roleplay/utils';
import { initLearning, addAttempt } from '../src/lib/speaking-learning';
import { speakingHistoryRow, filterSpeakingHistory } from '../src/lib/speaking-history';
import { readSpeakingArchive } from '../src/services/speakingStorage';
function storage(entries: Record<string,string>):Storage { const data=new Map(Object.entries(entries));return {get length(){return data.size},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v)},removeItem:k=>{data.delete(k)},clear:()=>data.clear()}; }
test('archive discovers unindexed backups, active legacy and corrupt entries without writes',()=>{
 const s=initLearning({...createEmptySession(),id:'fixture',speakingType:'custom_qa',topic:'Interview'},['One?','Two?']);
 const legacy={...createEmptySession(),id:'legacy',speakingType:'custom_qa',customQuestions:['Old?']};
 const store=storage({roleplay_session_fixture:JSON.stringify(s),roleplay_session:JSON.stringify(legacy),roleplay_session_broken:'{broken'});
 const before=Array.from({length:store.length},(_,i)=>store.getItem(store.key(i)!));const result=readSpeakingArchive(store);
 assert.equal(result.rows.length,2);assert.equal(result.warnings,1);assert.equal(result.rows.find(r=>r.id==='legacy')!.percent,null);assert.deepEqual(Array.from({length:store.length},(_,i)=>store.getItem(store.key(i)!)),before);
});
test('history distinguishes ended session from completed learning, filters mode/progress/search/review',()=>{
 let s=initLearning({...createEmptySession(),speakingType:'custom_qa',topic:'Interview'},['One?','Two?']);s=addAttempt(s,'My answer','typed');s.isCompleted=true;s.learning.questions[0].status='review';
 const partial=speakingHistoryRow(s);assert.equal(partial.percent,50);assert.equal(partial.answered,1);
 const empty=speakingHistoryRow(initLearning({...createEmptySession(),id:'other',speakingType:'opinions',topic:'Travel'},['Why?']));
 assert.equal(filterSpeakingHistory([partial,empty],'interview','custom_qa','ended','in_progress').length,1);
 assert.equal(filterSpeakingHistory([partial,empty],'','all','all','complete').length,0);
 assert.equal(filterSpeakingHistory([partial,empty],'','all','all','review').length,1);
 assert.equal(filterSpeakingHistory([partial,empty],'','opinions','active','not_started').length,1);
});
test('roleplay progress counts unique objectives instead of one answered scenario claiming 100%',()=>{
 let s=initLearning({...createEmptySession(),scenario:{title:'Café',context:'Order',userRole:'Guest',aiRole:'Waiter',objectives:[{id:'a',description:'Order'},{id:'b',description:'Pay'}],rules:{tone:'friendly',maxUserSentences:3,aiResponseLength:'short'}}},['Café']);s=addAttempt(s,'Hello','typed');s.completedObjectiveIds=['a','a','unknown'];
 assert.equal(speakingHistoryRow(s).percent,50);
});
