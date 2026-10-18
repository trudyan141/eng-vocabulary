import test,{beforeEach} from 'node:test';import assert from 'node:assert/strict';import 'fake-indexeddb/auto';import {deleteDB} from 'idb';
import {BANK,BANK_VERSION,validateBank,createLegacyDiagnostic as createDiagnostic,beginDiagnostic,nextDiagnostic,answerDiagnostic,diagnosticState,saveSpeaking,finalizeDiagnostic,latestDraft,retiredDiagnosticBank} from '../src/lib/learning/diagnostic';
import {getRecord,allRecords,putRecord,saveCheckpoint} from '../src/lib/learning/repository';import {closeDB} from '../src/services/storage';import {practiceProfile,startCourse,reviseCourse,currentCourse} from '../src/lib/learning/curriculum';import {base} from '../src/lib/learning/types';import {curatedContent} from '../src/lib/learning/curated';
import {assertStored} from '../src/lib/learning/schema';
import {validateSyncEntity} from '../src/lib/cloud/validation';
import {validSelectionBank,nextSelectionBank} from '../src/lib/learning/diagnostic-versions';
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app')});
test('an adaptive test never asks the identical question/answer again at another level',async()=>{
 const {TEST_FORMS}=await import('../src/lib/learning/diagnostic-forms');
 for(const form of TEST_FORMS){
  const a={...await createDiagnostic(),id:'synthetic-semantic-repeat',bankVersion:form.version};const asked=new Set<string>();
  while(!diagnosticState(a).stopped){
   const item=nextDiagnostic(a)!;const key=JSON.stringify([item.prompt,item.answer,[...item.options].sort()]);
   assert(!asked.has(key),`${item.id}: repeated question across levels`);asked.add(key);
   a.responses.push({itemId:item.id,level:item.level,tag:item.tag,correct:true,response:item.answer});
  }
 }
});
test('selection revisions permit only registered forward same-form transitions',()=>{
 for(const [from,to] of [[3,4],[3,5],[4,5],[3,6],[4,6],[5,6]])assert(validSelectionBank(`authored-placement-${from}-form-7`,`authored-placement-${to}-form-7`));
 for(const [from,to] of [[5,5],[4,4],[5,4],[2,5],[6,6],[6,5],[4,7]])assert.equal(validSelectionBank(`authored-placement-${from}-form-7`,`authored-placement-${to}-form-7`),false);
 assert.equal(validSelectionBank('authored-placement-4-form-7','authored-placement-5-form-8'),false);
 assert.equal(nextSelectionBank('authored-placement-3-form-7'),'authored-placement-6-form-7');
 assert.equal(nextSelectionBank('authored-placement-4-form-7'),'authored-placement-6-form-7');
 assert.equal(nextSelectionBank('authored-placement-5-form-7'),'authored-placement-6-form-7');
 assert.equal(nextSelectionBank('authored-placement-6-form-7'),undefined);
});

for(const startingBank of ['authored-placement-4-form-1','authored-placement-3-form-1'])test(`existing ${startingBank} with v4 current item upgrades future selections without rewriting responses`,async()=>{
 const current=BANK.find(i=>i.id==='authored-placement-4-form-1:B1:0:context')!;
 const prior=BANK.find(i=>i.id==='authored-placement-3-form-1:B1:1:gist')!;
 const a={...await createDiagnostic(),bankVersion:startingBank,...(startingBank.includes('-3-')?{selectionBankVersion:'authored-placement-4-form-1'}:{}),step:'listening' as const,currentItemId:current.id,responses:[{itemId:prior.id,level:prior.level,tag:prior.tag,response:prior.answer,correct:true}]};
 await putRecord('skillAssessments',a);assert.deepEqual(await beginDiagnostic(a.id),a);
 const next=await answerDiagnostic(a.id,current.id,current.answer);
 assert.equal(next.bankVersion,startingBank);assert.equal(next.selectionBankVersion,'authored-placement-6-form-1');
 assert.deepEqual(next.responses[0],a.responses[0]);assert.equal(next.responses[1].itemId,current.id);
 assert(next.currentItemId?.startsWith('authored-placement-6-form-1:'));
 assertStored('skillAssessments',next);
});
test('v3 drafts finish the frozen current question then select v6 without repeating or regrading prior answers',async()=>{
 const {V3_ITEMS}=await import('../src/lib/learning/diagnostic-forms');
 const pick=(suffix:string)=>V3_ITEMS.find(i=>i.id==='authored-placement-3-form-1:B1:'+suffix)!;
 const previous=[pick('0:gist'),pick('1:detail'),pick('2:connected')];
 const current=pick('0:context');
 const a={...await createDiagnostic(),bankVersion:'authored-placement-3-form-1',step:'listening' as const,currentItemId:current.id,responses:previous.map((i,n)=>({itemId:i.id,tag:i.tag,level:i.level,correct:n!==2,response:n!==2?i.answer:'synthetic wrong answer'}))};
 const snapshot=JSON.stringify(V3_ITEMS);
 await putRecord('skillAssessments',a);
 assert.deepEqual(await beginDiagnostic(a.id),a);
 assert.equal((await getRecord('skillAssessments',a.id))?.currentItemId,current.id);
 let saved=await answerDiagnostic(a.id,current.id,current.answer);
 assert.equal(saved.bankVersion,a.bankVersion);
 assert.equal(saved.selectionBankVersion,'authored-placement-6-form-1');
 assert.deepEqual(saved.responses.slice(0,3),a.responses);
 assert.equal(saved.responses[3].itemId,current.id);assert.equal(saved.responses[3].correct,true);
 assert(saved.currentItemId?.startsWith('authored-placement-6-form-1:'));
 assert.deepEqual(await answerDiagnostic(a.id,current.id,current.answer),saved);
 assert.doesNotThrow(()=>assertStored('skillAssessments',saved));
 assert.doesNotThrow(()=>validateSyncEntity('skillAssessments',saved.id,saved,false));
 for(const version of ['authored-placement-4-form-2','authored-placement-4-form-11','authored-placement-3-form-1'])assert.throws(()=>assertStored('skillAssessments',{...saved,selectionBankVersion:version}));
 while(saved.step==='listening'){
  const item=BANK.find(i=>i.id===saved.currentItemId)!;
  saved=await answerDiagnostic(saved.id,item.id,item.answer);
  const canonical=saved.responses.map(r=>r.itemId.replace(/^authored-placement-[3456]-/,'current-'));
  assert.equal(new Set(canonical).size,canonical.length);
  assert.equal(nextDiagnostic(saved)?.id||null,saved.currentItemId);
 }
 assert(diagnosticState(saved).coverage);
 assert.deepEqual(saved.responses.slice(0,3),a.responses);
 assert.equal(JSON.stringify(V3_ITEMS),snapshot);
});
test('defective v2 drafts remain intact but cannot resume, submit or finalize; new tests ignore their level',async()=>{
 const a={...await createDiagnostic(),bankVersion:'authored-placement-2-form-1',step:'listening' as const,currentItemId:'authored-placement-2-form-1:A1:0:gist'};
 await putRecord('skillAssessments',a);
 assert(retiredDiagnosticBank(a.bankVersion));
 assert.equal(await latestDraft(),undefined);
 await assert.rejects(beginDiagnostic(a.id),/Bộ đề cũ/);
 await assert.rejects(answerDiagnostic(a.id,a.currentItemId,BANK.find(i=>i.id===a.currentItemId)!.answer),/Bộ đề cũ/);
 assert.deepEqual(await getRecord('skillAssessments',a.id),a);
 const speaking={...a,step:'speaking' as const,speakingDraft:'A preserved synthetic speaking response.'};
 await putRecord('skillAssessments',speaking);
 await assert.rejects(finalizeDiagnostic(a.id,'unscored',null),/Bộ đề cũ/);
 assert.deepEqual(await getRecord('skillAssessments',a.id),speaking);
 await putRecord('skillProfiles',{...base('old-profile'),assessmentId:a.id,listening:'C2',speaking:null,subscores:{},acoustic:{pronunciation:null,fluency:null},source:'diagnostic',confidence:'coverage-met',targetListening:'B2',targetSpeaking:'B2'});
 const next=await createDiagnostic();assert.equal(next.startLevel,'B1');assert(next.bankVersion.startsWith('authored-placement-6-form-'));
 assert.deepEqual(await getRecord('skillAssessments',a.id),speaking);
});

test('all ten current forms persist correct/wrong/mixed runs with scores grounded in submitted answers',async()=>{
 const {TEST_FORMS}=await import('../src/lib/learning/diagnostic-forms');
 for(const form of TEST_FORMS)for(const mode of ['correct','wrong','mixed']){
  let a={...await createDiagnostic(),bankVersion:form.version};await putRecord('skillAssessments',a);a=await beginDiagnostic(a.id);
  while(a.step==='listening'){
   const item=BANK.find(i=>i.id===a.currentItemId)!;
   const correct=mode==='correct'||mode==='mixed'&&a.responses.length%2===0;
   const response=correct?item.answer:item.options.find(o=>o!==item.answer)||'synthetic incorrect transcription';
   const before=a.responses.length;a=await answerDiagnostic(a.id,item.id,response);
   assert.equal(a.responses.length,before+1);assert.equal(a.responses.at(-1)?.correct,correct);
   assert.deepEqual((await getRecord('skillAssessments',a.id))?.responses,a.responses);
   assert(a.responses.length<=20);
  }
  const state=diagnosticState(a);assert(state.coverage);assert(a.responses.length>=12);
  if(mode==='wrong')assert.equal(state.level,'A1');if(mode==='correct')assert.equal(state.level,'C2');
 }
});
test('listening rotates passages across tags before reusing audio at the same band',async()=>{
 const {TEST_FORMS}=await import('../src/lib/learning/diagnostic-forms');
 for(const version of [BANK_VERSION,...TEST_FORMS.map(f=>f.version)]){
  const a={...await createDiagnostic(),id:'synthetic-listening-repeat',bankVersion:version};
  const heard=new Map<string,number>();
  for(let n=0;n<7;n++){
   const item=nextDiagnostic(a)!;
   const candidates=BANK.filter(i=>i.id.startsWith(version+':')&&i.level===item.level&&i.tag===item.tag&&!a.responses.some(r=>r.itemId===i.id));
   const minimum=Math.min(...candidates.map(i=>heard.get(i.script)||0));
   assert.equal(heard.get(item.script)||0,minimum,`${version}: question ${n+1} must prefer less-used audio`);
   if(n>0){const previous=BANK.find(i=>i.id===a.responses.at(-1)!.itemId)!;
    assert.notEqual(item.script,previous.script,`${version}: consecutive questions must rotate passages`);
   }
   assert.equal(nextDiagnostic(a)?.id,item.id);
   heard.set(item.script,(heard.get(item.script)||0)+1);
   a.responses.push({itemId:item.id,tag:item.tag,level:item.level,correct:true,response:'synthetic'});
  }
 }
});
test('original bank has 72 distinct IDs, complete band/tag coverage and rejects invalid answers',()=>{const legacy=BANK.filter(i=>i.id.startsWith(BANK_VERSION+':'));assert.equal(legacy.length,72);for(const l of ['A1','A2','B1','B2','C1','C2'])for(const t of ['gist','detail','connected','context'])assert.equal(legacy.filter(i=>i.level===l&&i.tag===t).length,3);assert.throws(()=>validateBank([{...BANK[0],options:['wrong']}]))});
test('deterministic no-repeat diagnostic persists exact item, bounded stopping and measured coverage',async()=>{let a=await beginDiagnostic((await createDiagnostic()).id);const ids=new Set();while(a.step==='listening'){const i=BANK.find(i=>i.id===a.currentItemId)!;assert(!ids.has(i.id));ids.add(i.id);assert.equal(nextDiagnostic(a)?.id,i.id);assert.equal((await getRecord('skillAssessments',a.id))?.currentItemId,i.id);await assert.rejects(answerDiagnostic(a.id,i.id,''));a=await answerDiagnostic(a.id,i.id,i.answer);const replay=await answerDiagnostic(a.id,i.id,i.answer);assert.equal(replay.responses.length,a.responses.length)}assert(a.responses.length>=12&&a.responses.length<=20);const s=diagnosticState(a);assert(s.coverage);assert.equal(s.level,'C2');assert.equal(s.subscores.gist!.correct,s.subscores.gist!.total);const partial={...a,responses:a.responses.filter(r=>r.tag!=='detail')};assert.equal(diagnosticState(partial).level,null)});
test('blank speaking rejected, finalization idempotent, independent history and null acoustics',async()=>{let a=await beginDiagnostic((await createDiagnostic()).id);while(a.step==='listening'){const i=BANK.find(i=>i.id===a.currentItemId)!;a=await answerDiagnostic(a.id,i.id,'not the answer')}await assert.rejects(finalizeDiagnostic(a.id,'feedback',null));await saveSpeaking(a.id,'I enjoy learning with my friends.');await assert.rejects(finalizeDiagnostic(a.id,'feedback',null,'stale text'));const p=await finalizeDiagnostic(a.id,'Unscored local transcript.',null);await finalizeDiagnostic(a.id,'duplicate','C2');assert.equal((await allRecords('skillProfiles')).length,1);assert.equal(p.speaking,null);assert.equal(p.acoustic.pronunciation,null);await createDiagnostic();assert.equal((await allRecords('skillAssessments')).length,2);assert.equal((await getRecord('skillAssessments',a.id))?.state,'finalized')});
test('retest revision preserves opened specs, frozen words, draft and old revision',async()=>{const p=await practiceProfile('A2','A1');const old=await startCourse(p,[{id:'word-1',word:'curious'}]);const e=old.exercises[0],content=curatedContent(e);await putRecord('skillContents',content);await saveCheckpoint({...base('session:'+e.id),exerciseId:e.id,contentKey:content.id,attemptId:'a',cursor:0,draft:'my draft',choice:null,answers:[],activeMs:1000,epoch:0,completed:false,hints:[]});const newer=await reviseCourse({...p,id:'new-profile',listening:'B2'},'retest');assert.notEqual(newer.revision.id,old.revision.id);assert.deepEqual(newer.exercises[0],e);assert.equal(newer.exercises[1].difficulty,'B2');assert.equal((await currentCourse())?.exercises[0].id,e.id);assert.equal((await getRecord('skillCheckpoints','session:'+e.id))?.draft,'my draft');assert(await getRecord('skillRoadmapRevisions',old.revision.id))});
test('day28/56 assessment substitutes the scheduled15minute block without fabricating a lesson attempt',async()=>{const p=await practiceProfile(),course=await startCourse(p),slot=course.exercises[27*4+2];assert(slot.assessmentSlot);assert.equal(slot.minutes,15);assert(course.exercises[55*4+2].assessmentSlot);let a=await beginDiagnostic((await createDiagnostic(slot.id)).id);while(a.step==='listening'){const item=BANK.find(i=>i.id===a.currentItemId)!;a=await answerDiagnostic(a.id,item.id,item.answer)}await saveSpeaking(a.id,'I learned to practise with a friend.');await finalizeDiagnostic(a.id,'No AI speaking estimate.',null);const {completedExerciseIds}=await import('../src/lib/learning/repository');assert((await completedExerciseIds()).has(slot.id));assert.equal((await allRecords('skillAttempts')).length,0);const revised=await reviseCourse({...p,id:'retest-p'},'Retest');assert.equal(revised.exercises[27*4+2].id,slot.id)});

test('ten authored forms cover all levels/tags and are frozen without repeats over ten new sessions',async()=>{const {TEST_FORMS,FORM_ITEMS,speakingPrompt}=await import('../src/lib/learning/diagnostic-forms');assert.equal(TEST_FORMS.length,10);assert.equal(FORM_ITEMS.length,720);assert.equal(new Set(FORM_ITEMS.map(i=>i.script)).size,180);const versions=new Set<string>(),prompts=new Set<string>();for(let n=0;n<10;n++){const a=await createDiagnostic();versions.add(a.bankVersion);prompts.add(speakingPrompt(a));const pool=BANK.filter(i=>i.id.startsWith(a.bankVersion+':'));assert.equal(pool.length,72);for(const l of ['A1','A2','B1','B2','C1','C2'])for(const t of ['gist','detail','connected','context'])assert.equal(pool.filter(i=>i.level===l&&i.tag===t).length,3);const started=await beginDiagnostic(a.id);assert(started.currentItemId?.startsWith(a.bankVersion));assert.equal(nextDiagnostic((await getRecord('skillAssessments',a.id))!)?.id,started.currentItemId)}assert.equal(versions.size,10);assert.equal(prompts.size,10)});
test('original bank drafts retain their exact items after adding authored forms',async()=>{let a=await createDiagnostic();a={...a,bankVersion:BANK_VERSION};await putRecord('skillAssessments',a);a=await beginDiagnostic(a.id);const first=a.currentItemId;assert(first?.startsWith(BANK_VERSION));const item=BANK.find(i=>i.id===first)!;a=await answerDiagnostic(a.id,item.id,item.answer);assert(a.currentItemId?.startsWith(BANK_VERSION));assert.equal((await getRecord('skillAssessments',a.id))?.responses[0].itemId,first)});

test('every new form reaches measured tag coverage in12–20 answers under varied response paths',async()=>{const {TEST_FORMS}=await import('../src/lib/learning/diagnostic-forms');for(const form of TEST_FORMS)for(const mode of ['correct','wrong','mixed']){const a={...await createDiagnostic(),bankVersion:form.version};const seen=new Set<string>();while(!diagnosticState(a).stopped){const item=nextDiagnostic(a);assert(item);assert(!seen.has(item.id));seen.add(item.id);a.responses.push({itemId:item.id,tag:item.tag,level:item.level,response:'synthetic',correct:mode==='correct'||mode==='mixed'&&a.responses.length%2===0});assert(a.responses.length<=20)}assert(a.responses.length>=12);assert(diagnosticState(a).coverage);assert.equal(nextDiagnostic(a),null)}});

test('advanced connected-speech answers use the actual complex opening sentence, not the elementary seed',async()=>{const {FORM_ITEMS}=await import('../src/lib/learning/diagnostic-forms');for(const item of FORM_ITEMS.filter(i=>i.tag==='connected'&&['B2','C1','C2'].includes(i.level))){assert.equal(item.answer,item.script.split(/(?<=[.!?])\s+/)[0]);const elementary=FORM_ITEMS.find(i=>i.id===item.id.replace(':'+item.level+':',':A1:'))!;assert(item.answer.length>elementary.answer.length*1.5)}});

test('v5 current three-choice item stays frozen on reload; submission advances to four choices in v6',async()=>{
 const {V5_ITEMS}=await import('../src/lib/learning/diagnostic-forms');
 const current=V5_ITEMS.find(i=>i.id==='authored-placement-5-form-1:B1:0:gist')!;
 const snapshot=JSON.stringify(V5_ITEMS);
 const a={...await createDiagnostic(),bankVersion:'authored-placement-5-form-1',step:'listening' as const,currentItemId:current.id};
 await putRecord('skillAssessments',a);assert.deepEqual(await beginDiagnostic(a.id),a);assert.equal(current.options.length,3);
 const saved=await answerDiagnostic(a.id,current.id,current.answer);
 assert.equal(saved.bankVersion,a.bankVersion);assert.equal(saved.responses[0].itemId,current.id);assert.equal(saved.selectionBankVersion,'authored-placement-6-form-1');
 assert.equal(BANK.find(i=>i.id===saved.currentItemId)!.options.length,4);assert.equal(JSON.stringify(V5_ITEMS),snapshot);
 assert.doesNotThrow(()=>assertStored('skillAssessments',saved));assert.doesNotThrow(()=>validateSyncEntity('skillAssessments',saved.id,saved,false));
});
