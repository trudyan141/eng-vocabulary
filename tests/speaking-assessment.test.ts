import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assessmentScore, assessmentSummary} from '../src/lib/speaking-assessment/scoring';
import {assertAssessment} from '../src/lib/speaking-assessment/validation';
import {RUBRICS} from '../src/lib/speaking-assessment/rubrics';
import type {SpeakingAssessment} from '../src/lib/speaking-assessment/types';
function result(scores:(number|null)[]=[60,65,72,62,76,85]):SpeakingAssessment {
 const criteria=Object.keys(RUBRICS.productive.weights).map((id,i)=>({id,score:scores[i],positive:'Ý chính rõ.',advice:'Nói rõ hơn.',practice:'Nói lại câu.',corrections:[]}));
 return {version:'speaking-assessment-1',resultId:'r',subject:{feature:'skills',attemptId:'a',submissionId:'s'},inputHash:'a'.repeat(64),preset:'productive',rubricVersion:'productive-audio-1',source:'audio',model:'gemini-fixture',assessedAt:1,quality:scores.includes(null)?'partial':'usable',criteria,overallScore:assessmentScore('productive',criteria),estimatedLevel:'B1',strength:'Ý chính rõ.',priorities:[{criterionId:'grammar',action:'Luyện chia động từ.'}],rewrite:'I study every day.'};
}
test('productive scoring rounds once and never converts a missing acoustic score to zero',()=>{
 const a=result();assert.equal(a.overallScore,68);assertAssessment(a);
 const b=result([null,65,72,62,76,85]);b.estimatedLevel=null;assert.equal(b.overallScore,null);assertAssessment(b);
 assert.equal(result([100,100,100,100,100,100]).overallScore,100);
 assert.equal(result([0,0,0,0,0,0]).overallScore,0);
});
test('invalid provider scores, duplicated criteria and fabricated totals are rejected',()=>{
 for(const mutate of [(a:SpeakingAssessment)=>{a.criteria[0].score=101},(a:SpeakingAssessment)=>{a.criteria[0].score=60.5},(a:SpeakingAssessment)=>{a.criteria[0].id='grammar'},(a:SpeakingAssessment)=>{a.overallScore=99}]){const a=result();mutate(a);assert.throws(()=>assertAssessment(a))}
});
test('text cannot claim pronunciation; scripted and IPA cannot claim general CEFR',()=>{
 const a=result();a.source='text';assert.throws(()=>assertAssessment(a));
 for(const preset of ['scripted','ipa'] as const){const b={...result(),preset,rubricVersion:RUBRICS[preset].version,priorities:[],criteria:Object.keys(RUBRICS[preset].weights).map(id=>({id,score:70,positive:'Rõ.',advice:'Luyện tiếp.',practice:'Nói lại.',corrections:[]})),overallScore:70};assert.throws(()=>assertAssessment(b));b.estimatedLevel=null;assertAssessment(b)}
});
test('summary isolates audio from text, excludes missing results and retains coverage',()=>{
 const a=result();const b=result([null,65,72,62,76,85]);b.estimatedLevel=null;
 const summary=assessmentSummary([a,b]);assert.equal(summary.length,1);assert.equal(summary[0].overallScore,68);assert.equal(summary[0].graded,1);assert.equal(summary[0].total,2);
 const c={...a,preset:'content' as const,rubricVersion:RUBRICS.content.version,source:'text' as const,criteria:Object.keys(RUBRICS.content.weights).map(id=>({id,score:90,positive:'Rõ.',advice:'Luyện tiếp.',practice:'Nói lại.',corrections:[]})),overallScore:90};assertAssessment(c);assert.equal(assessmentSummary([a,c]).length,2);
});
