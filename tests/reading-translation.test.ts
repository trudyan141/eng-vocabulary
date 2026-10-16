import {test} from 'node:test';import assert from 'node:assert/strict';
import {POST} from '../src/app/api/translate/route';
import {createAsyncCache} from '../src/lib/async-cache';import {validateTranslation} from '../src/lib/translation-response';
const source='One evening, Leo decided to change his routine.',translation='Một buổi tối, Leo quyết định thay đổi thói quen.';
const headers={'Content-Type':'application/json','x-gemini-api-key':'synthetic-key','x-gemini-model':'gemini-3.5-flash-lite'};
const request=(body:unknown={text:source},signal?:AbortSignal)=>new Request('http://local/api/translate',{method:'POST',headers,body:JSON.stringify(body),signal});
const envelope=(translations:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify({translations})}]}}]});
async function upstream(fetcher:typeof fetch,run:()=>Promise<void>){const previous=globalThis.fetch;globalThis.fetch=fetcher;try{await run()}finally{globalThis.fetch=previous}}
test('all translation goes to selected Gemini model with cancellation and validated ordered batch',async()=>{
 await upstream(async(url,init)=>{assert.match(String(url),/gemini-3.5-flash-lite:generateContent$/);assert.deepEqual(JSON.parse(String(init?.body)).generationConfig.thinkingConfig,{thinkingLevel:'minimal'});assert.equal((init?.headers as Record<string,string>)['x-goog-api-key'],'synthetic-key');assert(init?.signal instanceof AbortSignal);return envelope([translation,'Câu thứ hai.'])},async()=>{const r=await POST(request({texts:[source,'Second sentence.']}));assert.equal(r.status,200);assert.deepEqual((await r.json()).translations,[translation,'Câu thứ hai.'])});
 await upstream(async()=>envelope([translation]),async()=>{const r=await POST(request());assert.equal(r.status,200);assert.equal((await r.json()).translated,translation)});
});
test('Gemini translation never treats source echoes, malformed shapes or wrong-length batches as success',async()=>{
 for(const result of [[source],[source.toUpperCase()],[''],[{}],[],[translation,translation]])await upstream(async()=>envelope(result),async()=>{const r=await POST(request());assert.equal(r.status,422);assert.equal((await r.json()).translated,undefined)});
});
test('invalid inputs are rejected before provider; missing key has a clear recoverable error',async()=>{
 await upstream(async()=>{assert.fail('must not fetch')},async()=>{for(const body of [null,{}, {text:' '},{text:'x'.repeat(12001)},{text:source,to:3},{text:source,from:['en']},{texts:['a'.repeat(7000),'b'.repeat(7000)]}])assert.equal((await POST(request(body))).status,400);const previous=process.env.GEMINI_API_KEY;delete process.env.GEMINI_API_KEY;const r=await POST(new Request('http://local/api/translate',{method:'POST',headers:{'x-gemini-model':'gemini-3.5-flash-lite'},body:JSON.stringify({text:source})}));if(previous!==undefined)process.env.GEMINI_API_KEY=previous;assert.equal(r.status,401)});
});
test('quota and cancellation do not call another translation provider or echo English',async()=>{
 let calls=0;await upstream(async()=>{calls++;return new Response('',{status:429})},async()=>{const r=await POST(request());assert.equal(r.status,429);assert.equal((await r.json()).translated,undefined);assert.equal(calls,1)});
 const controller=new AbortController();controller.abort();await upstream(async(_,init)=>{init?.signal?.throwIfAborted();throw new Error('unreachable')},async()=>assert.equal((await POST(request(undefined,controller.signal))).status,499));
});
test('translation cache evicts a source echo and retry succeeds',async()=>{const cache=createAsyncCache<string>();let calls=0;const load=()=>cache.get(source,async()=>validateTranslation(++calls===1?source:translation,source));await assert.rejects(load());assert.equal(await load(),translation);await load();assert.equal(calls,2)});
