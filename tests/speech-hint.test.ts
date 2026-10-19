delete process.env.GEMINI_API_KEY;
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/skills/hint/route';
import {validSpeechSample} from '../src/lib/learning/speech-hint';
import {curatedContent} from '../src/lib/learning/curated';
import {base,type Exercise} from '../src/lib/learning/types';
const sample='Last month, I made a plan to practice English every day. A helpful friend joined me after school. We told short stories and learned from our mistakes. After a few weeks, I felt more confident about speaking to new people.';
const body={exerciseType:'vocab_activator',difficulty:'B1',prompt:'Tell a short story about learning English.',targetWords:['plan','practice','helpful','confident'],forbiddenWords:[]};
const request=(patch={},key=true)=>new Request('http://local/api/skills/hint',{method:'POST',headers:{'x-gemini-model':'gemini-hint-fixture',...(key?{'x-gemini-api-key':'synthetic-hint-key'}:{})},body:JSON.stringify({...body,...patch})});
test('model examples require a paragraph, all target words and no forbidden tokens or inflections',()=>{
 assert(validSpeechSample(sample,body));assert(!validSpeechSample('A helpful friend.',body));assert(!validSpeechSample(sample,{...body,targetWords:['unmatched']}));assert(!validSpeechSample(sample+' Phones are useful.',{targetWords:[],forbiddenWords:['phone']}));assert(validSpeechSample(sample+' The telephone rang.',{targetWords:[],forbiddenWords:['phone']}));
});
test('hint endpoint uses selected model and task only, rejects bad outputs and never returns a score',async()=>{
 const old=globalThis.fetch;let output:unknown={sample};let calls=0;
 globalThis.fetch=async(url,init)=>{calls++;assert(String(url).includes('/gemini-hint-fixture:generateContent'));const payload=JSON.parse(String(init?.body));const prompt=JSON.stringify(payload.contents);assert(prompt.includes(body.prompt));assert(prompt.includes('confident'));assert(!prompt.includes('private-draft-sentinel'));return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}]})};
 try{
  const response=await POST(request({transcript:'private-draft-sentinel'}));assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.deepEqual(await response.json(),{sample});assert.equal(calls,1);
  for(output of [{sample:'Too short.'},{sample:sample.replace('confident','ready')},{sample:sample+' Phones are useful.'},{sample:'Hãy chia sẻ câu chuyện vui bằng tiếng Anh. Nhớ dùng các từ: plan, practice, helpful, confident.'},{sample:'Please share a happy story in English about your experience. Remember to use these words: plan, practice, helpful, confident.'}]){const bad=await POST(request({forbiddenWords:['phone']}));assert.equal(bad.status,422)}
 }finally{globalThis.fetch=old}
});
test('invalid task, missing key and quota have actionable failures without fake model text',async()=>{
 const old=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;return new Response('',{status:429})};
 try{assert.equal((await POST(request({exerciseType:'dictation_pro'}))).status,422);assert.equal((await POST(request({},false))).status,401);assert.equal(calls,0);const response=await POST(request());assert.equal(response.status,429);assert.equal((await response.json()).error.code,'quota');assert.equal(calls,1)}finally{globalThis.fetch=old}
});
test('fresh curated speaking tasks provide useful models without a key at every level',()=>{
 for(const difficulty of ['A1','A2','B1','B2','C1','C2'] as const)for(const type of ['vocab_activator','speaking_sprint_432','forbidden_word'] as const){
  const e:Exercise={...base('synthetic-model'),roadmapId:null,revisionId:null,dayId:null,profileRevisionId:'p',type,difficulty,minutes:15,title:'Practice',topic:'learning',target:'context',wordIds:[],words:[],specVersion:1};
  for(const item of curatedContent(e).items){assert.equal(item.kind,'speech');if(item.kind==='speech')assert(validSpeechSample(item.script,item),`${type}/${difficulty}`)}
 }
});

test('task instructions are not English model answers even when they contain every target word',()=>{
 assert(!validSpeechSample('Hãy chia sẻ câu chuyện vui bằng tiếng Anh. Nhớ dùng các từ: plan, practice, helpful, confident.',body));
 assert(!validSpeechSample('Please share a happy story in English about your experience. Remember to use these words: plan, practice, helpful, confident.',body));
 assert(!validSpeechSample(body.prompt+' Use plan, practice, helpful and confident when you answer this task in English.',body));
});
