import {test} from 'node:test';
import assert from 'node:assert/strict';
import {closestDictationGrade,nearestDictationFeedback} from '../src/lib/dictation/grading';
const visible=(answer:string,response:string,alternatives:string[]=[])=>nearestDictationFeedback(closestDictationGrade(response,answer,alternatives));
test('Skills and Dictation show only the nearest correction after the correct prefix',()=>{
 const result=visible('Living in a bustling neighbourhood keeps me curious.','living in a Postling neighbourhood');
 assert.deepEqual(result.slice(0,4),[{text:'living',status:'correct'},{text:'in',status:'correct'},{text:'a',status:'correct'},{text:'bustling',status:'hint'}]);
 assert(result.slice(4).every(token=>token.status==='hidden'));assert(!result.slice(4).some(token=>token.text==='neighbourhood'));
});
test('after the correction is typed the next missing word becomes the hint',()=>{
 const result=visible('We can learn together.','We can learn');assert.deepEqual(result.at(-1),{text:'together',status:'hint'});
 assert.equal(closestDictationGrade("I'm ready.",'I am ready.').correct,true);
 assert.equal(closestDictationGrade('Hello world!','Hello, WORLD.').correct,true);
 assert.equal(closestDictationGrade('We feel happy today.','We are happy today.',['We feel happy today.']).correct,true);
});
test('extra words cannot turn into a correct answer; alternative selection keeps the nearest correction',()=>{
 assert.equal(closestDictationGrade('We really can learn together','We can learn together').correct,false);
 const result=visible('We are happy today.','We feel happy',['We feel happy today.']);assert.equal(result.filter(t=>t.status==='hint').length,1);assert.equal(result.at(-1)?.text,'today');
});

test('listening grading agrees with the shown correction for contractions and alternatives',async()=>{
 const {gradeLocal}=await import('../src/lib/learning/grade');
 const item={kind:'text' as const,id:'fixture',prompt:'Listen',script:'I am ready.',answer:'I am ready.',alternatives:['We are ready.'],explanation:'Fixture'};
 assert.equal(gradeLocal(item,"I'm ready.",null,false,0,true).status,'correct');
 assert.equal(gradeLocal(item,"We're ready.",null,true,0,true).assisted,true);
 assert.equal(gradeLocal(item,'I really am ready.',null,false,0,true).status,'incorrect');
 assert.equal(gradeLocal(item,"I'm ready.",null,false,0).status,'incorrect');
});
