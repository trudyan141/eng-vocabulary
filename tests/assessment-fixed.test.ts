import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {FIXED_FORMS,manifestFor,validateFixedBank} from '../src/lib/learning/assessment-fixed-bank';
import {newFixedAssessment,scoreFixedListening,submitFixedListening,createFixedDiagnostic,beginFixedDiagnostic,saveFixedTurn,fixedSnapshot} from '../src/lib/learning/assessment-fixed';
import {assertStored} from '../src/lib/learning/schema';
import {putRecord,getRecord} from '../src/lib/learning/repository';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {cloudValue} from '../src/lib/cloud/types';
import {validateSyncEntity} from '../src/lib/cloud/validation';
import {encodeLearning,decodeLearning} from '../src/lib/learning/backup';
test('12 immutable complete forms, separate audio and ordered A1 to C2',()=>{
 assert(validateFixedBank(false));assert.equal(FIXED_FORMS.length,12);
 for(const f of FIXED_FORMS){assert.equal(manifestFor(f).questionIds.length,24);assert.equal(f.speaking.length,6);assert.equal(new Set(f.passages.map(p=>p.script)).size,12);assert.deepEqual(f.passages.map(p=>p.level),['A1','A1','A2','A2','B1','B1','B2','B2','C1','C1','C2','C2'])}
});
test('rules do not promote alternating answers to C2 and retain actual tag counts',()=>{
 for(const [counts,expected]of [[[4,4,3,1,0,0],'B1'],[[4,3,2,1,0,0],'A2'],[[0,0,0,0,0,0],'A1'],[[2,2,2,2,2,2],'A1'],[[4,4,4,4,4,4],'C2']] as const){
  const a=newFixedAssessment(FIXED_FORMS[0]);let n=0;
  for(const p of FIXED_FORMS[0].passages)for(const q of p.questions){const correct=n%4<counts[Math.floor(n/4)];a.responses.push({itemId:q.id,level:q.level,tag:q.tag,correct,response:correct?q.answerOptionId:'__skip__'});n++}
  const result=scoreFixedListening(a);assert.equal(result.level,expected);assert.equal(Object.values(result.subscores).reduce((s,r)=>s+r.total,0),24);
 }
});
test('schema accepts new 24-answer sessions, rejects foreign manifest and wrong option before write',async()=>{
 const a=newFixedAssessment(FIXED_FORMS[0]);assert.doesNotThrow(()=>assertStored('skillAssessments',a));
 const bad=structuredClone(a);bad.fixedForm!.manifest.questionIds[0]='foreign';assert.throws(()=>assertStored('skillAssessments',bad));
 await putRecord('skillAssessments',a);const started=await beginFixedDiagnostic(a.id);
 await assert.rejects(submitFixedListening(started,0,['wrong','wrong']));
 assert.equal((await getRecord('skillAssessments',a.id))!.responses.length,0);
 let saved=started;
 for(let i=0;i<12;i++){const p=FIXED_FORMS[0].passages[i];saved=await submitFixedListening(saved,i,p.questions.map(q=>q.answerOptionId));assertStored('skillAssessments',saved)}
 assert.equal(saved.responses.length,24);assert.equal(saved.step,'speaking');
 const replay=await submitFixedListening(saved,11,FIXED_FORMS[0].passages[11].questions.map(q=>q.answerOptionId));assert.deepEqual(replay.responses,saved.responses);
});
test('roundtrip nested audio, cloud strips bytes, and two snapshots never overwrite each other',async()=>{
 let a=await beginFixedDiagnostic((await createFixedDiagnostic()).id);
 const form=FIXED_FORMS.find(f=>f.id===a.bankVersion)!;
 for(let i=0;i<12;i++)a=await submitFixedListening(a,i,form.passages[i].questions.map(q=>q.answerOptionId));
 const first=await fixedSnapshot(a.id,'listening');assert.equal(first.speaking,null);a=(await getRecord('skillAssessments',a.id)) as typeof a;
 a=await saveFixedTurn(a,{turnId:a.fixedForm!.manifest.turnIds[0],attemptId:'synthetic-audio',status:'submitted',durationMs:1000,audioAvailable:true,recording:new Blob(['synthetic-audio'],{type:'audio/webm'})});
 const decoded=decodeLearning(await encodeLearning(a));assertStored('skillAssessments',decoded);
 const sync=cloudValue(a);validateSyncEntity('skillAssessments',a.id,sync,false);assert(!JSON.stringify(sync).includes('synthetic-audio"}'));
 const complete=await fixedSnapshot(a.id,'complete',true);assert.notEqual(first.id,complete.id);assert.equal((await getRecord('skillProfiles',first.id))!.speaking,null);assert.equal((await getRecord('skillAssessments',a.id))!.state,'finalized');
});
test('a cycle selects all twelve forms once, independent of prior results',async()=>{
 setScopeForInitialization('user:00000000-0000-0000-0000-00000000a123');const forms=new Set<string>();for(let i=0;i<12;i++){const a=await createFixedDiagnostic();forms.add(a.bankVersion);assert.equal(a.startLevel,'A1')};assert.equal(forms.size,12);setScopeForInitialization('guest');
});
test('pair commits fence stale tabs and do not permit a later pair or changed duplicate',async()=>{
 const a=await beginFixedDiagnostic((await createFixedDiagnostic()).id),f=FIXED_FORMS.find(f=>f.id===a.bankVersion)!;
 await assert.rejects(submitFixedListening(a,1,f.passages[1].questions.map(q=>q.answerOptionId)));
 const saved=await submitFixedListening(a,0,f.passages[0].questions.map(q=>q.answerOptionId));
 await assert.rejects(submitFixedListening(a,0,['__skip__','__skip__']));
 await assert.rejects(submitFixedListening(a,1,f.passages[1].questions.map(q=>q.answerOptionId)));
 assert.equal((await getRecord('skillAssessments',a.id))!.responses.length,2);assert.equal(saved.fixedForm.manifest.formVersion,a.bankVersion);
});
test('twelve submitted raw recordings, six results and summary survive backup/cloud metadata and finalise once',async()=>{
 const {saveFixedTaskResult,saveFixedSummary,replaceFixedTurn}=await import('../src/lib/learning/assessment-fixed');
 let a=await beginFixedDiagnostic((await createFixedDiagnostic()).id);const f=FIXED_FORMS.find(f=>f.id===a.bankVersion)!;
 for(let i=0;i<12;i++)a=await submitFixedListening(a,i,f.passages[i].questions.map(q=>q.answerOptionId));
 for(let i=0;i<12;i++)a=await saveFixedTurn(a,{turnId:a.fixedForm.manifest.turnIds[i],attemptId:`fixture-turn-${i}`,status:'submitted',durationMs:1000,audioAvailable:true,recording:new Blob([`synthetic sample ${i}`],{type:'audio/webm'})});
 for(let i=0;i<6;i++){const result={taskId:f.speaking[i].id,attemptIds:a.fixedForm.speaking.turns.slice(i*2,i*2+2).map(t=>t.attemptId),scores:{task:60,language:65,organisation:70,pronunciation:75,fluency:65},feedback:'Synthetic feedback.',suggestion:'Synthetic practice.',model:'synthetic'};await assert.rejects(saveFixedTaskResult(a,{...result,attemptIds:['foreign','foreign']}));a=await saveFixedTaskResult(a,result)}
 const snapshot=structuredClone(a);a=await replaceFixedTurn(a,{...a.fixedForm.speaking.turns[0],attemptId:'replacement'});assert.equal(a.fixedForm.speaking.results.length,5);await assert.rejects(saveFixedSummary(snapshot,'speaking',{level:'B1',feedback:'Synthetic',suggestion:'Practice',source:'gemini',model:'synthetic'}));
 a=await saveFixedTaskResult(a,{...snapshot.fixedForm.speaking.results[0],attemptIds:['replacement','fixture-turn-1']});
 a=await saveFixedSummary(a,'speaking',{level:'B1',feedback:'Synthetic',suggestion:'Practice',source:'gemini',model:'synthetic',pronunciation:75,fluency:65});
 const decoded=decodeLearning(await encodeLearning(a)) as typeof a;assert.equal(decoded.fixedForm.speaking.turns.filter(t=>t.recording instanceof Blob).length,12);assertStored('skillAssessments',decoded);const cloud=cloudValue(decoded);validateSyncEntity('skillAssessments',a.id,cloud,false);assert(!JSON.stringify(cloud).includes('synthetic sample'));
 const p=await fixedSnapshot(a.id,'complete');assert.equal(p.speaking,'B1');assert.equal(p.acoustic.pronunciation,75);assert.deepEqual(await fixedSnapshot(a.id,'complete'),p);
});
test('a write started under another owner is rejected before it reaches the new scope',async()=>{
 const scope='guest',a=await beginFixedDiagnostic((await createFixedDiagnostic()).id);
 setScopeForInitialization('user:00000000-0000-0000-0000-00000000b123');
 try{await assert.rejects(saveFixedTurn(a,{turnId:a.fixedForm.manifest.turnIds[0],attemptId:'old-owner-take',status:'skipped',durationMs:0,audioAvailable:false},scope))}finally{setScopeForInitialization('guest')}
});
test('cloud JSON object key reordering preserves a valid frozen manifest',()=>{
 const a=newFixedAssessment(FIXED_FORMS[0]);const entries=Object.entries(a.fixedForm.manifest).reverse();a.fixedForm.manifest=Object.fromEntries(entries) as typeof a.fixedForm.manifest;assert.doesNotThrow(()=>assertStored('skillAssessments',a));
});

test('every form produces all six listening bands from its own submitted answer keys',async()=>{
 const {saveFixedSummary}=await import('../src/lib/learning/assessment-fixed');
 const levels=['A1','A2','B1','B2','C1','C2'] as const;
 for(const form of FIXED_FORMS)for(const [band,level]of levels.entries()){
  let a=newFixedAssessment(form);await putRecord('skillAssessments',a);a=await beginFixedDiagnostic(a.id);
  for(let i=0;i<12;i++)a=await submitFixedListening(a,i,form.passages[i].questions.map(q=>levels.indexOf(q.level)<=band?q.answerOptionId:'__skip__'));
  assert.equal(a.fixedForm.listening.result?.level,level);
 }
 // A new attempt never inherits a prior Speaking summary or profile band.
 let a=await beginFixedDiagnostic((await createFixedDiagnostic()).id);const form=FIXED_FORMS.find(f=>f.id===a.bankVersion)!;
 for(let i=0;i<12;i++)a=await submitFixedListening(a,i,form.passages[i].questions.map(q=>q.answerOptionId));
 assert.equal(a.fixedForm.speaking.summary,null);
 for(const level of levels){
  a.fixedForm.speaking.results=[{taskId:form.speaking[0].id,attemptIds:['synthetic-main','synthetic-followup'],scores:{task:70,language:70,organisation:70,pronunciation:70,fluency:70},feedback:'Synthetic',suggestion:'Synthetic',model:'synthetic'}];
  // Store the corresponding submitted turns before accepting this synthetic task rating.
  a.fixedForm.speaking.turns=[{turnId:form.speaking[0].id+':main',attemptId:'synthetic-main',status:'submitted',durationMs:1000,audioAvailable:true},{turnId:form.speaking[0].id+':followup',attemptId:'synthetic-followup',status:'submitted',durationMs:1000,audioAvailable:true}];
  a.fixedForm.speaking.cursor=2;await putRecord('skillAssessments',a);
  a=await saveFixedSummary(a,'speaking',{level,feedback:'Synthetic',suggestion:'Synthetic',source:'gemini',model:'synthetic'});
  assert.equal(a.fixedForm.speaking.summary?.level,level);assert.equal(a.fixedForm.listening.result?.level,'C2');
 }
});
