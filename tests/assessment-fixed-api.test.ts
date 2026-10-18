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
 try{const r=await POST(req({action:'speaking-task',formVersion:form.id,taskId:task.id,turns:turns()}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.kind,'task');assert.deepEqual(out.result.attemptIds,['synthetic-0','synthetic-1']);const parts=(payload!.contents as {parts:{inlineData?:{data:string}}[]}[])[0].parts;assert.deepEqual(parts.filter(p=>p.inlineData).map(p=>p.inlineData!.data),turns().map(t=>t.audio));assert(!JSON.stringify(payload).includes('evidence required'))}finally{globalThis.fetch=before}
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
