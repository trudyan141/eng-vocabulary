import {test} from 'node:test';import assert from 'node:assert/strict';
import {POST} from '../src/app/api/speaking-coach/route';
const base={mode:'CEFR',targetLevel:'B1',speakingType:'opinions',question:'Is daily practice useful?',answer:'I believe daily practice helps because small habits are easy to maintain.'};
const request=(action:string,extra={})=>new Request('http://local/api/speaking-coach',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-api-key':'synthetic-key','x-gemini-model':'gemini-3.5-flash-lite'},body:JSON.stringify({...base,action,...extra})});
const feedback=()=>({upgrade:{fromLevel:'A1',toLevel:'A2',text:'I believe daily practice is useful because it builds a habit.',why:'Thêm mệnh đề lý do.'},quality:'sufficient',strength:'Ý kiến rõ.',improvement:'Thêm ví dụ cụ thể.',rewrite:'I find daily practice useful because it helps me build a habit.',criteria:['Relevance','Organisation','Vocabulary','Grammar'].map(name=>({name,score:3,evidence:'daily practice',advice:'Giữ ý rõ ràng.'}))});
test('brief replies retain selected model, bounded output, structured shape and no forced grading',async()=>{
 const old=globalThis.fetch;let body:Record<string,unknown>={};let url='';globalThis.fetch=async(u,i)=>{url=String(u);body=JSON.parse(String(i?.body));return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({aiMessage:'That is a clear reason.',suggestions:['I practise every day.','A short routine helps me.']})}]}}]})};
 try{const r=await POST(request('reply'));assert.equal(r.status,200);assert.match(url,/gemini-3.5-flash-lite:generateContent/);assert.equal((body.generationConfig as {maxOutputTokens:number}).maxOutputTokens,1024);assert.equal((await r.json()).assessment,undefined)}finally{globalThis.fetch=old}
});
test('hello never yields acoustic/proficiency scores; evidence and fixed rubric validated',async()=>{
 const old=globalThis.fetch;let result=feedback();globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
 try{
  result.criteria=result.criteria.map(c=>({...c,evidence:'hello'}));const r=await POST(request('feedback',{answer:'hello'}));assert.equal(r.status,200);const f=(await r.json()).feedback;assert.equal(f.rubric,'speaking-text-v3');assert(f.criteria.every((c:{score:unknown})=>c.score===3));assert.equal(f.acoustic.score,null);assert.equal(f.estimatedCEFR,undefined);assert.equal(f.source,'text');
  result=feedback();result.criteria[0].evidence='invented quote';assert.equal((await POST(request('feedback'))).status,422);
  result=feedback();result.criteria[0].name='Grammar';assert.equal((await POST(request('feedback'))).status,422);
 }finally{globalThis.fetch=old}
});
test('mode-specific prompt keeps opposing views neutral and never grades professional expertise',async()=>{
 const old=globalThis.fetch;const prompts:string[]=[];globalThis.fetch=async(_,i)=>{const b=JSON.parse(String(i?.body));prompts.push(b.contents[0].parts[0].text);return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(feedback())}]}}]})};
 try{for(const speakingType of ['opinions','custom_qa','roleplay'])assert.equal((await POST(request('feedback',{speakingType}))).status,200);assert.match(prompts[0],/never agreement/);assert.match(prompts[1],/Do not certify domain expertise/);assert.match(prompts[2],/Communicative intent/)}finally{globalThis.fetch=old}
});
test('invalid input rejected before provider; malformed reply and abort remain failures',async()=>{
 const old=globalThis.fetch;let called=0;globalThis.fetch=async()=>{called++;return Response.json({candidates:[{content:{parts:[{text:'{"aiMessage":{},"suggestions":[]}'}]}}]})};
 try{assert.equal((await POST(request('reply',{answer:42}))).status,400);assert.equal(called,0);assert.equal((await POST(request('reply'))).status,422)}finally{globalThis.fetch=old}
});

test('short unfinished replies require four numeric text scores and reject incomplete grading',async()=>{
 const old=globalThis.fetch;let prompt='';const result=feedback();result.criteria=result.criteria.map(c=>({...c,evidence:'I am ready',score:2}));result.criteria[1]={name:'Organisation',evidence:'I am ready',score:2,advice:'Hoàn thành câu trước khi nối thêm ý.'};result.rewrite='Good morning! I am ready to order.';
 globalThis.fetch=async(_,i)=>{prompt=JSON.parse(String(i?.body)).contents[0].parts[0].text;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]})};
 try{const response=await POST(request('feedback',{speakingType:'roleplay',answer:'Good morning I am ready To'}));assert.equal(response.status,200);const f=(await response.json()).feedback;assert.equal(f.criteria[0].score,2);assert.equal(f.criteria[1].score,2);result.criteria[1].score=null as unknown as number;assert.equal((await POST(request('feedback',{answer:'Good morning I am ready To'}))).status,422);assert.equal(f.rewrite,result.rewrite);assert.match(prompt,/Do not use a minimum word count/);assert.doesNotMatch(prompt,/Under 8 words/)}finally{globalThis.fetch=old}
});
test('hints offer three complete alternatives for the current AI utterance, with explicit context',async()=>{
 const old=globalThis.fetch;let prompt='';globalThis.fetch=async(_,i)=>{prompt=JSON.parse(String(i?.body)).contents[0].parts[0].text;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({suggestions:['Water, please.','Tea, please.','Coffee, please.']})}]}}]})};
 try{const r=await POST(request('hints',{speakingType:'roleplay',question:'Restaurant',replyTo:'What would you like to drink?',answer:''}));assert.equal(r.status,200);assert.equal((await r.json()).suggestions.length,3);assert.match(prompt,/CURRENT AI utterance/);assert.match(prompt,/What would you like to drink/);assert.match(prompt,/DISTINCT complete English replies/)}finally{globalThis.fetch=old}
});

test('selected model translates quoted questions, rejects source echoes and permits empty answer',async()=>{
 const old=globalThis.fetch;let translated='Bạn học tiếng Anh như thế nào?';let url='';globalThis.fetch=async u=>{url=String(u);return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({translated})}]}}]})};
 try{const r=await POST(request('translate',{question:'How do you learn English?',answer:''}));assert.equal(r.status,200);assert.match(url,/gemini-3.5-flash-lite/);assert.equal((await r.json()).translated,translated);translated='How do you learn English?';assert.equal((await POST(request('translate',{question:translated,answer:''}))).status,422)}finally{globalThis.fetch=old}
});

test('one-step practice upgrades preserve a separate complexity label and malformed jumps fail',async()=>{
 const old=globalThis.fetch,result=feedback();globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});try{let response=await POST(request('feedback'));assert.equal(response.status,200);const f=(await response.json()).feedback;assert.equal(f.upgrade.toLevel,'A2');assert.equal(f.estimatedCEFR,undefined);result.upgrade.toLevel='C1';response=await POST(request('feedback'));assert.equal(response.status,422)}finally{globalThis.fetch=old}
});

test('feedback grades the current AI turn and treats edited ASR as confirmed text, not acoustic evidence', async () => {
 const old=globalThis.fetch; let prompt=''; let calls=0;
 const result=feedback();result.criteria=result.criteria.map(c=>({...c,evidence:'Water'}));
 globalThis.fetch=async(_,i)=>{calls++;prompt=JSON.parse(String(i?.body)).contents[0].parts[0].text;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]})};
 try{
  const r=await POST(request('feedback',{speakingType:'roleplay',question:'Order a restaurant meal',replyTo:'What would you like to drink?',answer:'Water, please.',source:'speech',transcriptEdited:true}));
  assert.equal(r.status,200);assert.equal(calls,1);
  assert.match(prompt,/"assessmentQuestion":"What would you like to drink\?"/);
  assert.match(prompt,/recognition errors/);assert.match(prompt,/confirmed text/);
  assert.equal((await r.json()).feedback.acoustic.score,null);
 }finally{globalThis.fetch=old}
});
