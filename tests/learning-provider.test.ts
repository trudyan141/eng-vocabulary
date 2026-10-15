delete process.env.GEMINI_API_KEY;
import {test} from 'node:test';import assert from 'node:assert/strict';import {generateJSON as generateSelectedJSON} from '../src/lib/learning/provider.server';import {skillsRequest} from '../src/lib/learning/client';import {POST} from '../src/app/api/skills/generate/route';import {base,type Exercise} from '../src/lib/learning/types';
const generateJSON=(...args:Parameters<typeof generateSelectedJSON>)=>generateSelectedJSON(args[0],args[1],args[2],args[3],args[4]??45000,args[5]??'gemini-fixture');
const spec:Exercise={...base('e'),roadmapId:null,revisionId:null,dayId:null,profileRevisionId:'p',type:'connected_speech',difficulty:'B1',minutes:15,title:'Practice',topic:'school',target:'connected',words:[],wordIds:[],specVersion:1};
test('missing key does not fake AI; explicit curated endpoint is usable and labelled',async()=>{const request=()=>new Request('http://local/api/skills/generate',{method:'POST',body:JSON.stringify({exercise:spec,mode:'curated'})});const r=await POST(request());assert.equal(r.status,200);assert.equal((await r.json()).content.source,'curated');await assert.rejects(generateJSON('test','',new AbortController().signal,{}),{code:'missing_key'})});
test('configured key header and structured output sent, successful JSON returned',async()=>{const old=globalThis.fetch;let count=0;globalThis.fetch=async(_url,init)=>{count++;assert.equal((init?.headers as Record<string,string>)['x-goog-api-key'],'test-sentinel');assert(JSON.parse(String(init?.body)).generationConfig.responseJsonSchema);return Response.json({candidates:[{content:{parts:[{text:'{"valid":true}'}]}}]})};try{assert.deepEqual(await generateJSON('fixture','test-sentinel',new AbortController().signal,{type:'object'}),{valid:true});assert.equal(count,1)}finally{globalThis.fetch=old}});
test('401 and 429 do not retry; transient 5xx retries once and schema garbage fails',async()=>{const old=globalThis.fetch;try{for(const status of [401,429]){let count=0;globalThis.fetch=async()=>{count++;return new Response('',{status,headers:{'Retry-After':'2'}})};await assert.rejects(generateJSON('x','fake',new AbortController().signal,{}),{code:status===401?'invalid_key':'quota'});assert.equal(count,1)}let count=0;globalThis.fetch=async()=>{count++;return new Response('',{status:503})};await assert.rejects(generateJSON('x','fake',new AbortController().signal,{}),{code:'provider'});assert.equal(count,2);globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:'not JSON'}]}}]});await assert.rejects(generateJSON('x','fake',new AbortController().signal,{}),{code:'invalid_content'})}finally{globalThis.fetch=old}});
test('client forwards saved key and cancellation does not become success',async()=>{const old=globalThis.fetch;try{globalThis.fetch=async(_url,init)=>{assert.equal((init?.headers as Record<string,string>)['x-gemini-api-key'],'fixture');return Response.json({content:{}})};await skillsRequest('/api/skills/generate',{},'fixture',new AbortController().signal);globalThis.fetch=(_url,init)=>new Promise((_resolve,reject)=>init?.signal?.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError'))));const controller=new AbortController();const pending=skillsRequest('/api',{},'fixture',controller.signal);controller.abort();await assert.rejects(pending,{code:'cancelled'})}finally{globalThis.fetch=old}});
test('empty legacy evaluations no longer return 80/90 and transcript-only has no invented acoustics',async()=>{const {POST:evaluate}=await import('../src/app/api/skills/exercise/route');const empty=await evaluate(new Request('http://local/api',{method:'POST',body:JSON.stringify({transcript:'   ',exerciseType:'forbidden_word'})}));assert.equal(empty.status,422);const typed=await evaluate(new Request('http://local/api',{method:'POST',body:JSON.stringify({transcript:'I practise every day.',exerciseType:'shadow_master'})}));const body=await typed.json();assert.equal(body.data.score,null);assert.equal(body.data.pronunciation,null);assert.equal(body.data.fluency,null)});
test('provider diagnostics distinguish key, permission, model and request configuration without echoing secrets',async()=>{
 const {providerError}=await import('../src/lib/learning/provider.server');
 for(const [status,reason,code] of [[400,'API_KEY_INVALID','invalid_key'],[400,'','configuration'],[403,'','permission'],[404,'','model']] as const){
  const result=await providerError(Response.json({error:{message:'secret-fixture must never be echoed',details:[{reason}]}},{status}));
  assert.equal(result.code,code);assert(!result.message.includes('secret-fixture'));
 }
});
test('selected model reaches upstream and invalid model identifiers are rejected',async()=>{
 const {requestModel}=await import('../src/lib/learning/provider.server');
 assert.throws(()=>requestModel(new Request('http://local',{headers:{'x-gemini-model':'../bad'}})),{code:'configuration'});
 const old=globalThis.fetch;globalThis.fetch=async url=>{assert(String(url).includes('/gemini-fixture:generateContent'));return Response.json({candidates:[{content:{parts:[{text:'{"ok":true}'}]}}]})};
 try{await generateJSON('fixture','fake',new AbortController().signal,{},1000,'gemini-fixture')}finally{globalThis.fetch=old}
});
test('an explicitly unsupported legacy JSON schema field retries once using responseFormat',async()=>{
 const old=globalThis.fetch;let calls=0;
 globalThis.fetch=async(_url,init)=>{calls++;const config=JSON.parse(String(init?.body)).generationConfig;
  if(calls===1){assert(config.responseJsonSchema);return Response.json({error:{message:'Invalid JSON payload received. Unknown name "responseJsonSchema" at generation_config.'}},{status:400})}
  assert.equal(config.responseFormat.text.mimeType,'application/json');assert.deepEqual(config.responseFormat.text.schema,{type:'object'});assert.equal(config.responseJsonSchema,undefined);
  return Response.json({candidates:[{content:{parts:[{text:'{"ok":true}'}]}}]});
 };
 try{assert.deepEqual(await generateJSON('fixture','fake',new AbortController().signal,{type:'object'}),{ok:true});assert.equal(calls,2)}finally{globalThis.fetch=old}
});
