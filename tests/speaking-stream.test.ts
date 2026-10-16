import {test} from 'node:test';import assert from 'node:assert/strict';
import {readEventStream,partialReply} from '../src/lib/speaking-stream';
import {POST} from '../src/app/api/speaking-coach/route';
import {lowLatencyThinking} from '../src/lib/learning/provider.server';
const req=()=>new Request('http://local/api/speaking-coach',{method:'POST',headers:{'x-gemini-api-key':'synthetic-stream-key','x-gemini-model':'gemini-3.5-flash-lite'},body:JSON.stringify({action:'reply',stream:true,mode:'CEFR',targetLevel:'B1',speakingType:'roleplay',question:'Lunch?',answer:'Pasta, please.'})});
const provider=(text:string,thought=false)=>`data: ${JSON.stringify({candidates:[{content:{parts:[{text,thought}]}}]})}\n\n`;
test('progressive JSON strings decode punctuation/escapes and withhold unfinished escapes',()=>{
 assert.equal(partialReply('{"aiMessage":"Hello'), 'Hello');assert.equal(partialReply('{"aiMessage":"Say \\"hello'), 'Say "hello');assert.equal(partialReply('{"aiMessage":"Hi\\'), 'Hi');assert.equal(partialReply('{"aiMessage":"Hi\\nthere"}'),'Hi\nthere');
});
test('SSE handles byte-split UTF8, CRLF frames and cancels source after consumer exit',async()=>{
 const bytes=new TextEncoder().encode('data: {"text":"Chào"}\r\n\r\n');let cancel=false,index=0;const response=new Response(new ReadableStream({pull(c){if(index<bytes.length)c.enqueue(bytes.slice(index,++index));else return new Promise<void>(()=>{})},cancel(){cancel=true}}));
 const iterator=readEventStream(response);assert.deepEqual((await iterator.next()).value,{text:'Chào'});await iterator.return(undefined);assert(cancel);
});
test('server streams first visible answer before completion, omits suggestions and preserves selected fast model',async()=>{
 const old=globalThis.fetch;let release!:()=>void;const gate=new Promise<void>(r=>{release=r});let body:Record<string,unknown>={};
 globalThis.fetch=async(url,init)=>{assert.match(String(url),/gemini-3.5-flash-lite:streamGenerateContent\?alt=sse$/);body=JSON.parse(String(init?.body));return new Response(new ReadableStream({start(c){c.enqueue(new TextEncoder().encode(provider('Do not show thoughts',true)+provider('{"aiMessage":"Of course')));void gate.then(()=>{c.enqueue(new TextEncoder().encode(provider('! Would you like a drink?","objectiveIds":["order","order"]}')));c.close()})}}),{headers:{'Content-Type':'text/event-stream'}})};
 try{const response=await POST(req());const events=readEventStream(response);assert.deepEqual((await events.next()).value,{type:'delta',text:'Of course'});release();const rest=[];for await(const e of events)rest.push(e);assert.deepEqual(rest.at(-1),{type:'complete',aiMessage:'Of course! Would you like a drink?',suggestions:[],objectiveIds:['order']});const cfg=body.generationConfig as Record<string,unknown>;assert.equal(cfg.maxOutputTokens,512);assert.deepEqual(cfg.thinkingConfig,{thinkingLevel:'minimal'});assert(!JSON.stringify(rest).includes('thoughts'))}finally{release?.();globalThis.fetch=old}
});
test('truncated streams end with recoverable error rather than a completed bot turn',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>new Response(provider('{"aiMessage":"Partial'),{headers:{'Content-Type':'text/event-stream'}});try{const r=await POST(req());const events=[];for await(const e of readEventStream(r))events.push(e);assert.equal((events.at(-1) as {type:string}).type,'error');assert(!events.some(e=>(e as {type:string}).type==='complete'))}finally{globalThis.fetch=old}
});
test('fast reasoning settings are scoped to documented families only',()=>{assert.deepEqual(lowLatencyThinking('gemini-3.8-flash'),{thinkingConfig:{thinkingLevel:'low'}});assert.deepEqual(lowLatencyThinking('gemini-2.5-flash'),{thinkingConfig:{thinkingBudget:0}});assert.deepEqual(lowLatencyThinking('gemini-future-custom'),{})});

test('explicit end-of-conversation signal survives the streamed protocol',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>new Response(provider('{"aiMessage":"Goodbye!","objectiveIds":[],"sessionComplete":true}'),{headers:{'Content-Type':'text/event-stream'}});
 try{const response=await POST(req());const events=[];for await(const e of readEventStream(response))events.push(e);assert.deepEqual(events.at(-1),{type:'complete',aiMessage:'Goodbye!',suggestions:[],objectiveIds:[],sessionComplete:true})}finally{globalThis.fetch=old}
});
