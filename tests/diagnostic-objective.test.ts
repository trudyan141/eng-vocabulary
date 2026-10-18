import 'fake-indexeddb/auto';
import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {closeDB} from '../src/services/storage';
import {base,type Assessment} from '../src/lib/learning/types';
import {putRecord,getRecord} from '../src/lib/learning/repository';
import {FORM_ITEMS} from '../src/lib/learning/diagnostic-forms';
import {answerDiagnostic} from '../src/lib/learning/diagnostic';

beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app')});

test('all 720 current questions grade their displayed answer and reject every distractor',async t=>{
 let cases=0;
 for(const item of FORM_ITEMS){
  const responses=item.options.length?item.options:[item.answer,` \n${item.answer.toUpperCase().replace(/'/g,'’')} \n`,'Synthetic incorrect transcription.'];
  for(let index=0;index<responses.length;index++){
   const value:Assessment={...base('synthetic-objective-grading'),bankVersion:item.id.split(':')[0],state:'draft',step:'listening',startLevel:item.level,currentItemId:item.id,responses:[],speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null};
   await putRecord('skillAssessments',value);
   const saved=await answerDiagnostic(value.id,item.id,responses[index]);
   const expected=item.options.length?responses[index]===item.answer:index!==2;
   assert.equal(saved.responses[0].correct,expected,`${item.id}: wrong grading for response ${index}`);
   assert.equal(saved.responses[0].itemId,item.id);
   assert.equal(saved.responses[0].response,responses[index]);
   assert.deepEqual((await getRecord('skillAssessments',value.id))?.responses,saved.responses);
   cases++;
  }
 }
 assert.equal(cases,2700);t.diagnostic('720 questions / 2700 persisted grading checks; synthetic storage only');
});
