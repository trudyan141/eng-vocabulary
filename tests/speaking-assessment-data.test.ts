import 'fake-indexeddb/auto';
import {beforeEach,test} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {closeDB,getRawDB} from '../src/services/storage';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {standalone} from '../src/lib/learning/curriculum';
import {curatedContent} from '../src/lib/learning/curated';
import {base,type Attempt} from '../src/lib/learning/types';
import {putRecord,saveCheckpoint,commitAttempt,exportSkills,allRecords} from '../src/lib/learning/repository';
import {encodeLearning,decodeLearning,mergeSkills} from '../src/lib/learning/backup';
import {RUBRICS} from '../src/lib/speaking-assessment/rubrics';
import {assertAssessment} from '../src/lib/speaking-assessment/validation';
import type {SpeakingAssessment} from '../src/lib/speaking-assessment/types';
import {assertBackup} from '../src/lib/backup';
import {validateSyncEntity} from '../src/lib/cloud/validation';
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');setScopeForInitialization('guest')});
function rating(subject:SpeakingAssessment['subject']):SpeakingAssessment{return {version:'speaking-assessment-1',resultId:'result',subject,inputHash:'a'.repeat(64),preset:'productive',rubricVersion:'productive-audio-1',source:'audio',model:'gemini-fixture',assessedAt:1,quality:'usable',criteria:Object.keys(RUBRICS.productive.weights).map(id=>({id,score:70,positive:'Rõ.',advice:'Nói lại cụm.',practice:'Nói một câu.',corrections:[]})),overallScore:70,estimatedLevel:'B1',strength:'Rõ.',priorities:[],rewrite:'I study every day.'}}
test('audio-only Skills result commits and survives backup; immutable import collision remaps nested identities',async()=>{
 const exercise=await standalone('vocab_activator','A2'),content=curatedContent(exercise);await putRecord('skillContents',content);assert.equal(content.items.length,1);
 const item=content.items[0],assessment=rating({feature:'skills',exerciseId:exercise.id,contentKey:content.id,itemId:item.id,attemptId:'attempt',submissionId:'submission'});assertAssessment(assessment);
 const answer={itemId:item.id,text:'',choice:null,status:'submitted' as const,score:70,explanation:'Synthetic assessment',assisted:false,activeMs:1000,recording:new Blob(['synthetic-take'],{type:'audio/wav'}),recordedMs:1000,assessment};
 const checkpoint=await saveCheckpoint({...base('session:'+exercise.id),exerciseId:exercise.id,contentKey:content.id,attemptId:'attempt',cursor:0,draft:'',choice:null,answers:[answer],activeMs:1000,epoch:0,completed:false,hints:[]});
 const attempt:Attempt={...base('attempt'),exerciseId:exercise.id,contentKey:content.id,roadmapId:null,revisionId:null,dayId:null,answers:[answer],status:'completed',score:70,activeMs:1000,timezone:'Asia/Ho_Chi_Minh'};await commitAttempt(attempt,checkpoint);
 const backup=await exportSkills(),encoded=await encodeLearning(backup),decoded=decodeLearning(encoded) as typeof backup;assert.equal(await decoded.skillAttempts[0].answers[0].recording?.text(),'synthetic-take');assert.equal(decoded.skillAttempts[0].answers[0].assessment?.overallScore,70);
 const changed=decoded.skillAttempts[0];changed.answers[0].assessment!.criteria.forEach(c=>{c.score=80});changed.answers[0].assessment!.overallScore=80;changed.score=80;changed.answers[0].score=80;changed.answers[0].explanation='Different valid incoming assessment';
 await mergeSkills(decoded);const rows=await allRecords('skillAttempts');assert.equal(rows.length,2);const incoming=rows.find(r=>r.id!=='attempt')!;assert.equal(incoming.answers[0].assessment!.subject.attemptId,incoming.id);assert.equal(incoming.answers[0].assessment!.originSubject?.attemptId,'attempt');assert.equal(incoming.answers[0].assessment!.inputHash,assessment.inputHash);assert.equal(rows.find(r=>r.id==='attempt')!.answers[0].assessment!.overallScore,70);
 const raw=await getRawDB();assert(!JSON.stringify(await raw.getAll('cloudOutbox')).includes('c3ludGhldGljLXRha2U='));
});
test('malformed nested ratings are rejected on import and sync before they can be rendered',()=>{
 const assessment=rating({feature:'ipa',word:'sit',attemptId:'ipa',submissionId:'ipa'});assessment.preset='ipa';assessment.rubricVersion='ipa-audio-3';assessment.criteria=[assessment.criteria[0]];assessment.estimatedLevel=null;assertAssessment(assessment);
 const row={soundId:'ipa-sit',score:70,lastPracticed:1,assessment};validateSyncEntity('local','ipa-pronunciation-scores',{'ipa-sit':row},false);
 const corrupted=structuredClone(row);corrupted.assessment.criteria[0].score=900;assert.throws(()=>validateSyncEntity('local','ipa-pronunciation-scores',{'ipa-sit':corrupted},false));
 assert.throws(()=>assertBackup({version:1,vocabulary:{words:[],flashcards:[]},roleplay:{},ipaScores:{'ipa-sit':corrupted}}));
});
