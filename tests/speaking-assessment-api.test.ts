import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/skills/exercise/route';
import {makeAssessmentRequest,assessmentFromResponse} from '../src/lib/speaking-assessment/client';
import {assessmentInputHash} from '../src/lib/speaking-assessment/hashing';
import {RUBRICS} from '../src/lib/speaking-assessment/rubrics';
import type {AssessmentRequest,AssessmentPreset} from '../src/lib/speaking-assessment/types';
delete process.env.GEMINI_API_KEY;
function provider(preset:AssessmentPreset='productive',usable=true){return {quality:usable?'usable':'insufficient',estimatedLevel:usable&&!['dialogue','scripted','ipa'].includes(preset)?'B1':null,strength:usable?'Ý chính rõ.':'Thu lại gần micro, sau đó bấm Đánh giá lại.',priorities:[],rewrite:usable?'I learn every day.':null,contextWords:['curious','outside-target'],criteria:Object.keys(RUBRICS[preset].weights).map(id=>({id,score:usable?70:null,positive:usable?'Rõ.':'',advice:'Luyện lại câu ngắn.',practice:'Nói một câu.',corrections:[]}))}}
async function input(audio=true){return makeAssessmentRequest({subject:{feature:'skills',exerciseId:'e',contentKey:'c',itemId:'i',attemptId:'a',submissionId:'s'},task:{exerciseType:'vocab_activator',prompt:'Describe your routine.',targetLevel:'A2',targetWords:['curious']},transcript:audio?'':'I am curious.',...(audio?{audio:new Blob(['synthetic-audio'],{type:'audio/wav'}),takeId:'take-1',durationMs:1200}:{})},'gemini-fixture')}
function request(b:AssessmentRequest,key='synthetic-key'){return new Request('http://local/api/skills/exercise',{method:'POST',headers:{'x-gemini-model':'gemini-fixture','x-gemini-api-key':key},body:JSON.stringify(b)})}
test('audio with empty ASR reaches selected Gemini with original bytes and structured scores',async()=>{
 const old=fetch;let calls=0;globalThis.fetch=async(url,init)=>{calls++;assert(String(url).includes('gemini-fixture:generateContent'));const body=JSON.parse(String(init?.body));const audio=body.contents[0].parts.find((p:{inlineData?:unknown})=>p.inlineData).inlineData;assert.equal(Buffer.from(audio.data,'base64').toString(),'synthetic-audio');assert.equal((init!.headers as Record<string,string>)['x-goog-api-key'],'synthetic-key');return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider())}]}}]})};
 try{const b=await input(),r=await POST(request(b));assert.equal(r.status,200);const response=await r.json(),a=assessmentFromResponse(response,b,'gemini-fixture');assert.equal(a.overallScore,70);assert.equal(a.source,'audio');assert.equal(a.estimatedLevel,'B1');assert.deepEqual(a.contextWords,['curious']);assert.equal(calls,1)}finally{globalThis.fetch=old}
});
test('an incomplete initial rating gets a bounded final Gemini evaluation instead of a dead end',async()=>{
 const old=fetch;let calls=0;globalThis.fetch=async(_url,init)=>{calls++;if(calls===2)assert(String(init?.body).includes('FINAL_ASSESSMENT'));return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider('productive',calls===2))}]}}]})};
 try{const r=await POST(request(await input()));assert.equal(r.status,200);assert.equal((await r.json()).data.assessment.overallScore,70);assert.equal(calls,2)}finally{globalThis.fetch=old}
});
test('unreadable provider JSON also reaches the final Gemini assessment',async()=>{
 const old=fetch;let calls=0;globalThis.fetch=async()=>{calls++;return Response.json({candidates:[{content:{parts:[{text:calls===1?'broken JSON':JSON.stringify(provider())}]}}]})};
 try{const r=await POST(request(await input()));assert.equal(r.status,200);assert.equal(calls,2);assert.equal((await r.json()).data.assessment.overallScore,70)}finally{globalThis.fetch=old}
});
test('invalid scores retry the final assessor but never become default points',async()=>{
 const old=fetch;let calls=0;globalThis.fetch=async()=>{calls++;const out=provider();out.criteria[0].score=900;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(out)}]}}]})};
 try{const r=await POST(request(await input()));assert.equal(r.status,422);assert.equal(calls,2);assert.match((await r.json()).error.message,/Đánh giá lại/)}finally{globalThis.fetch=old}
});
test('key/quota/network errors remain retryable errors, not successful unscored completion',async()=>{
 const b=await input();assert.equal((await POST(request(b,''))).status,401);
 const old=fetch;globalThis.fetch=async()=>new Response('',{status:429});
 try{const r=await POST(request(b));assert.equal(r.status,429);assert.equal((await r.json()).data,undefined)}finally{globalThis.fetch=old}
});
test('wrong input hash, duplicate attachment and oversized body do not reach provider',async()=>{
 const old=fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw Error('must not call')};
 try{const b=await input();b.inputHash='f'.repeat(64);assert.equal((await POST(request(b))).status,422);const duplicate=await input();duplicate.audio=[duplicate.audio!,duplicate.audio!] as never;duplicate.inputHash=await assessmentInputHash(duplicate,'gemini-fixture');assert.equal((await POST(request(duplicate))).status,422);const huge=new Request('http://local',{method:'POST',body:'x'.repeat(7*1024*1024+1)});assert.equal((await POST(huge)).status,413);assert.equal(calls,0)}finally{globalThis.fetch=old}
});
test('typed feedback stays content-only and client rejects a result for another take',async()=>{
 const old=fetch;globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider('content'))}]}}]});
 try{const b=await input(false),response=await (await POST(request(b))).json();const a=assessmentFromResponse(response,b,'gemini-fixture');assert.equal(a.source,'text');assert(!a.criteria.some(c=>c.id==='pronunciation'));a.subject.submissionId='other';assert.throws(()=>assessmentFromResponse(response,b,'gemini-fixture'))}finally{globalThis.fetch=old}
});
test('context badges require the actual target word and a next-step example keeps its own complexity labels',async()=>{
 const old=fetch;globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify({...provider('content'),upgrade:{fromLevel:'A2',toLevel:'B1',text:'Learning something new helps me stay active.',why:'Danh động từ làm chủ ngữ.'}})}]}}]});
 try{const b=await input(false);b.transcript='Curiosity helps me learn.';b.inputHash=await assessmentInputHash(b,'gemini-fixture');const response=await (await POST(request(b))).json(),a=assessmentFromResponse(response,b,'gemini-fixture');assert.deepEqual(a.contextWords,[]);assert.equal(a.upgrade?.toLevel,'B1');assert.equal(a.source,'text')}finally{globalThis.fetch=old}
});
test('all three dialogue types use actual audio and cannot assign a learner level per turn',async()=>{
 const {POST:chat}=await import('../src/app/api/speaking-coach/route');const old=fetch;
 globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider('dialogue'))}]}}]});
 try{for(const speakingType of ['roleplay','opinions','custom_qa']){const b=await input();b.subject={feature:'chat',sessionId:'session',questionId:'q',attemptId:'a',submissionId:'s'};b.task={speakingType,question:'What do you enjoy?',replyTo:'What do you enjoy?',history:[]};b.inputHash=await assessmentInputHash(b,'gemini-fixture');const r=await chat(new Request('http://local',{method:'POST',headers:{'x-gemini-api-key':'synthetic','x-gemini-model':'gemini-fixture'},body:JSON.stringify({...b,action:'feedback',speakingType})}));assert.equal(r.status,200);const a=assessmentFromResponse(await r.json(),b,'gemini-fixture');assert.equal(a.preset,'dialogue');assert.equal(a.estimatedLevel,null);assert.equal(a.criteria.length,7)}}finally{globalThis.fetch=old}
});
test('fixed placement rubric2 separates grammar/vocabulary while keeping original form manifest',async()=>{
 const {POST:placement}=await import('../src/app/api/skills/assessment/route');const {FIXED_FORMS,manifestFor}=await import('../src/lib/learning/assessment-fixed-bank');const form=FIXED_FORMS[0],task=form.speaking[0],old=fetch;
 globalThis.fetch=async(_url,init)=>{const parts=JSON.parse(String(init?.body)).contents[0].parts;assert.equal(parts.filter((p:{inlineData?:unknown})=>p.inlineData).length,2);return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider('placement'))}]}}]})};
 try{const r=await placement(new Request('http://local',{method:'POST',headers:{'x-gemini-api-key':'synthetic','x-gemini-model':'gemini-fixture'},body:JSON.stringify({assessmentVersion:'speaking-assessment-1',assessmentId:'assessment',action:'speaking-task',formVersion:form.id,taskId:task.id,turns:['main','followup'].map((kind,i)=>({turnId:task.id+':'+kind,attemptId:'attempt-'+i,status:'submitted',audio:btoa('synthetic-'+i),mimeType:'audio/wav',durationMs:1000}))})}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.result.assessment.rubricVersion,'fixed-speaking-2');assert.deepEqual(out.result.attemptIds,['attempt-0','attempt-1']);assert(out.result.assessment.criteria.some((c:{id:string})=>c.id==='grammar'));assert(out.result.assessment.criteria.some((c:{id:string})=>c.id==='vocabulary'));assert.equal(manifestFor(form).rubricVersion,'fixed-speaking-1')}finally{globalThis.fetch=old}
});
test('new IPA returns a structured single-word rating with no general CEFR',async()=>{
 const {POST:ipa}=await import('../src/app/api/speaking/ipa/assess/route');const old=fetch;globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(provider('ipa'))}]}}]});
 try{const r=await ipa(new Request('http://local',{method:'POST',headers:{'x-gemini-api-key':'synthetic','x-gemini-model':'gemini-fixture'},body:JSON.stringify({assessmentVersion:'speaking-assessment-1',subject:{feature:'ipa',word:'sit',attemptId:'ipa',submissionId:'ipa'},consent:true,audio:btoa('synthetic'),mimeType:'audio/wav',durationMs:1000,referenceText:'sit',targetSound:'ɪ'})}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.rubricVersion,'ipa-audio-3');assert.equal(out.assessment.criteria.length,1);assert.equal(out.practiceScore,70);assert.equal(out.assessment.estimatedLevel,null)}finally{globalThis.fetch=old}
});
test('Shadowing adds criteria in the existing second pass and retains the content cap',async()=>{
 const {POST:shadow}=await import('../src/app/api/shadowing/assess/route');const old=fetch;let calls=0;
 globalThis.fetch=async(_url,init)=>{calls++;const prompt=JSON.parse(String(init?.body)).contents[0].parts[0].text;const out=prompt.includes('BLIND_AUDIO_TRANSCRIPTION')?{transcript:'I study every day.',language:'en',speakers:'single',quality:'usable'}:{assessment:provider('scripted'),language:'en',contentRelation:'target-attempt',quality:'usable',feedback:'Luyện thêm trọng âm.',practiceScore:65,corrections:[]};return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(out)}]}}]})};
 try{const r=await shadow(new Request('http://local',{method:'POST',headers:{'x-gemini-api-key':'synthetic','x-gemini-model':'gemini-fixture'},body:JSON.stringify({assessmentVersion:'speaking-assessment-1',subject:{feature:'shadowing',itemId:'i',attemptId:'take',submissionId:'take'},consent:true,audio:btoa('synthetic'),mimeType:'audio/wav',durationMs:1000,referenceText:'I study every day.',mode:'shadow',captureMode:'headphones'})}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.rubricVersion,'shadow-audio-5');assert.equal(out.practiceScore,65);assert.equal(out.assessment.overallScore,65);assert.equal(out.assessment.criteria.length,4);assert.equal(calls,2)}finally{globalThis.fetch=old}
});
