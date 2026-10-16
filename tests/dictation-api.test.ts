import test from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/dictation/generate/route';
import {DICTATION_SAMPLES} from '../src/lib/dictation/samples';
const spec={schemaVersion:1,topic:'A quiet morning',level:'A1',sentenceCount:10,extraInstructions:''};
const request=(body:unknown,signal?:AbortSignal)=>new Request('http://local/api/dictation/generate',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':'synthetic-key','x-gemini-model':'gemini-test-model'},body:JSON.stringify(body),signal});
async function mock(run:()=>Promise<void>,fetcher:typeof fetch){const original=globalThis.fetch;globalThis.fetch=fetcher;try{await run()}finally{globalThis.fetch=original}}
const envelope=(value:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(value)}]}}]});
test('generation uses selected model and returns validated exact-count material',async()=>{
 await mock(async()=>{const r=await POST(request(spec));assert.equal(r.status,200);const body=await r.json();assert.equal(body.material.sentences.length,10);assert.equal(body.spec.level,'A1');assert.equal(r.headers.get('cache-control'),'no-store')},async(url,init)=>{assert.match(String(url),/gemini-test-model:generateContent/);assert.equal(new Headers(init?.headers).get('x-goog-api-key'),'synthetic-key');return envelope(DICTATION_SAMPLES[0])});
});
test('invalid spec is rejected before provider, malformed/count/duplicate output fails closed',async()=>{
 await mock(async()=>{for(const value of [null,{}, {...spec,level:'B9'},{...spec,sentenceCount:31},{...spec,topic:''}])assert.equal((await POST(request(value))).status,400)},async()=>{assert.fail('invalid input must not call provider')});
 for(const value of [{title:'Bad',sentences:[]},{title:'Bad',sentences:Array(10).fill('A repeated sentence.')}])await mock(async()=>assert.equal((await POST(request(spec))).status,422),async()=>envelope(value));
});
test('quota and cancellation are preserved without retry loops or returned provider bodies',async()=>{
 let calls=0;await mock(async()=>{const r=await POST(request(spec));assert.equal(r.status,429);assert.equal(calls,1);assert((await r.json()).retryAfter>0)},async()=>{calls++;return Response.json({error:{message:'synthetic quota'}},{status:429,headers:{'Retry-After':'60'}})});
 const c=new AbortController();c.abort();await mock(async()=>assert.equal((await POST(request(spec,c.signal))).status,499),async(_,init)=>{init?.signal?.throwIfAborted();throw Error('should not run')});
});
