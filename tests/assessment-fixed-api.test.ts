import test from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/skills/assessment/route';
import {FIXED_FORMS} from '../src/lib/learning/assessment-fixed-bank';
const form=FIXED_FORMS[0],task=form.speaking[0];
const headers={'Content-Type':'application/json','x-gemini-api-key':'synthetic-key','x-gemini-model':'gemini-2.5-flash'};
const turns=()=>['main','followup'].map((kind,i)=>({turnId:`${task.id}:${kind}`,attemptId:`synthetic-${i}`,status:'submitted',audio:Buffer.from(`synthetic audio ${i}`).toString('base64'),mimeType:'audio/webm',durationMs:1000}));
const req=(body:unknown)=>new Request('http://localhost/api/skills/assessment',{method:'POST',headers,body:JSON.stringify(body)});
const success=(v:unknown)=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(v)}]}}]}),{headers:{'Content-Type':'application/json'}});
test('Speaking submits both original attachments to the selected model without transcript substitution',async()=>{
 const before=globalThis.fetch;let payload:Record<string,unknown>|undefined;
 globalThis.fetch=async(input,init)=>{assert(String(input).includes('gemini-2.5-flash'));assert.equal((init!.headers as Record<string,string>)['x-goog-api-key'],'synthetic-key');payload=JSON.parse(String(init!.body));return success({result:'scored',scores:{task:70,language:65,organisation:60,pronunciation:75,fluency:66},feedback:'Câu trả lời rõ.',suggestion:'Luyện nối ý.'})};
 try{const r=await POST(req({action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.kind,'task');assert.deepEqual(out.result.attemptIds,['synthetic-0','synthetic-1']);const parts=(payload!.contents as {parts:{inlineData?:{data:string}}[]}[])[0].parts;assert.deepEqual(parts.filter(p=>p.inlineData).map(p=>p.inlineData!.data),turns().map(t=>t.audio));assert(!JSON.stringify(payload).includes('evidence required'));assert.deepEqual((payload!.generationConfig as Record<string,unknown>).thinkingConfig,{thinkingBudget:0})}finally{globalThis.fetch=before}
});
test('missing key, foreign turn, malformed base64, empty and excessive audio do not call the provider',async()=>{
 const before=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw Error('must not call')};
 try{
  const body={action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()};
  const noKey=new Request('http://localhost/api/skills/assessment',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-model':'gemini-2.5-flash'},body:JSON.stringify(body)});assert.equal((await POST(noKey)).status,401);
  for(const changed of [{...turns()[0],turnId:'foreign'},{...turns()[0],audio:'bad!'}, {...turns()[0],audio:''},{...turns()[0],durationMs:0}])assert.equal((await POST(req({...body,turns:[changed,turns()[1]]}))).status,422);
  assert.equal(calls,0);
 }finally{globalThis.fetch=before}
});
test('unusable recordings return retry without scores; malformed model scores are rejected',async()=>{
 const before=globalThis.fetch;
 try{globalThis.fetch=async()=>success({result:'retry',scores:null,feedback:'Thu lại nơi yên tĩnh.',suggestion:'Nói gần micro.'});let r=await POST(req({action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()}));assert.equal(r.status,200);assert.equal((await r.json()).kind,'retry');
  globalThis.fetch=async()=>success({result:'scored',scores:{task:101,language:50,organisation:50,pronunciation:50,fluency:50},feedback:'A',suggestion:'B'});r=await POST(req({action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()}));assert.equal(r.status,422);
 }finally{globalThis.fetch=before}
});
test('Listening summary derives correctness from fixed answer IDs and never trusts client correctness',async()=>{
 const before=globalThis.fetch;let prompt='';globalThis.fetch=async(_input,init)=>{const b=JSON.parse(String(init!.body));prompt=b.contents[0].parts[0].text;return success({level:'A2',feedback:'Luyện chi tiết.',suggestion:'Nghe bài A2.',pronunciation:null,fluency:null})};
 try{const responses=form.passages.flatMap(p=>p.questions.map(q=>({itemId:q.id,response:'__skip__',correct:true})));const r=await POST(req({action:'listening-summary',formVersion:form.id,responses}));assert.equal(r.status,200);assert(prompt.includes('"correct":false'));const out=await r.json();assert.equal(out.summary.level,'A2');assert(!('pronunciation'in out.summary));assert.equal(out.summary.source,'gemini')
 }finally{globalThis.fetch=before}
});

test('Speaking summary uses fast reasoning while preserving the selected model',async()=>{
 const before=globalThis.fetch;
 globalThis.fetch=async(input,init)=>{assert(String(input).includes('gemini-2.5-flash'));const payload=JSON.parse(String(init!.body));assert.deepEqual(payload.generationConfig.thinkingConfig,{thinkingBudget:0});return success({level:'A2',feedback:'Diễn đạt rõ.',suggestion:'Luyện nối ý.',pronunciation:60,fluency:60})};
 try{const result={taskId:task.id,attemptIds:['synthetic-0','synthetic-1'],scores:{task:60,language:60,organisation:60,pronunciation:60,fluency:60},feedback:'Rõ.',suggestion:'Luyện thêm.',model:headers['x-gemini-model']};const r=await POST(req({action:'speaking-summary',formVersion:form.id,results:[result]}));assert.equal(r.status,200)}finally{globalThis.fetch=before}
});
test('stalled grading reaches its deadline and cancelled grading returns no score',async()=>{
 const before=globalThis.fetch,timeout=AbortSignal.timeout;
 try{
  for(const cancelled of [false,true]){
   const stop=new AbortController(),requestStop=new AbortController();let calls=0;
   AbortSignal.timeout=(ms:number)=>{assert.equal(ms,45000);return stop.signal};
   globalThis.fetch=async(_input,init)=>{calls++;return new Promise((_resolve,reject)=>{init!.signal!.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError')),{once:true});if(cancelled)requestStop.abort();else stop.abort()})};
   const request=new Request(req({action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()}),{signal:requestStop.signal});
   const r=await POST(request),out=await r.json();assert.equal(r.status,cancelled?499:504);assert.equal(out.error.code,cancelled?'cancelled':'timeout');assert.equal(out.result,undefined);assert.equal(calls,1);
  }
 }finally{globalThis.fetch=before;AbortSignal.timeout=timeout}
});
