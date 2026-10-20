import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runAssessmentQueue} from '../src/lib/speaking-assessment/queue';
import {summarizeWithGemini} from '../src/lib/speaking-assessment/summary.server';
import {assessmentSummary} from '../src/lib/speaking-assessment/scoring';
import {recapHash} from '../src/lib/speaking-assessment/hashing';
import type {SpeakingAssessment} from '../src/lib/speaking-assessment/types';
import {RUBRICS} from '../src/lib/speaking-assessment/rubrics';
const sample=(id:string):SpeakingAssessment=>({version:'speaking-assessment-1',resultId:id,subject:{feature:'chat',sessionId:'s',questionId:'q',attemptId:id,submissionId:id},inputHash:id.repeat(64),preset:'dialogue',rubricVersion:'dialogue-audio-1',source:'audio',model:'gemini-fixture',assessedAt:1,quality:'usable',criteria:Object.keys(RUBRICS.dialogue.weights).map(id=>({id,score:70,positive:'Rõ.',advice:'Nối ý.',practice:'Nói lại.',corrections:[]})),overallScore:70,estimatedLevel:null,targetLevel:'A2',strength:'Rõ.',priorities:[],rewrite:'I study every day.'});
test('end grading is bounded to two workers without dropping attempts',async()=>{
 let active=0,peak=0;const visited:number[]=[];await runAssessmentQueue([1,2,3,4,5],async n=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,5));visited.push(n);active--});assert.equal(peak,2);assert.deepEqual(visited.sort(),[1,2,3,4,5]);
});
test('summary uses all actual ratings and descriptor-based IELTS bands, never numeric score conversion',async()=>{
 const old=fetch;globalThis.fetch=async(_url,init)=>{const body=JSON.parse(String(init?.body));assert(String(body.contents[0].parts[0].text).includes('ALL supplied actual ratings'));return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({estimatedLevel:'B1',strength:'Nêu được ý chính.',priorities:[{criterionId:'grammar',action:'Luyện agreement.'}],ieltsCriteria:[5,6,5,6]})}]}}]})};
 try{const results=[sample('a'),sample('b')],recap=await summarizeWithGemini(results,'IELTS','synthetic','gemini-fixture',new AbortController().signal);assert.equal(recap.estimatedLevel,'B1');assert.equal(recap.ieltsEstimate?.overall,5.5);assert.equal(recap.groups[0].overallScore,70);assert.equal(recap.groups[0].total,2);assert.equal(recap.inputHash,await recapHash(results));assert.notEqual(recap.inputHash,await recapHash(results.slice(0,1)));assert.equal(assessmentSummary(results).length,1)}finally{globalThis.fetch=old}
});
test('typed-only summary never claims an IELTS acoustic band even if provider proposes one',async()=>{
 const old=fetch;globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify({estimatedLevel:'A2',strength:'Ý rõ.',priorities:[],ieltsCriteria:[9,9,9,9]})}]}}]});
 try{const a=sample('a');a.preset='content';a.rubricVersion='content-text-1';a.source='text';a.criteria=Object.keys(RUBRICS.content.weights).map(id=>({id,score:70,positive:'Rõ.',advice:'Nối ý.',practice:'Nói lại.',corrections:[]}));const recap=await summarizeWithGemini([a],'IELTS','synthetic','gemini-fixture',new AbortController().signal);assert.equal(recap.ieltsEstimate,undefined);assert.equal(recap.groups[0].source,'text')}finally{globalThis.fetch=old}
});
