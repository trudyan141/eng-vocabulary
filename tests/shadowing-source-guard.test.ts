import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {POST} from '../src/app/api/shadowing/assess/route';
const envelope=(value:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(value)}]}}]});
async function assess(captureMode?:string,mode='shadow',extra:Record<string,unknown>={}){
 const original=globalThis.fetch;let calls=0;
 // A deliberately flattering provider: a single clear TTS voice is still not
 // proof that the learner spoke. Use synthetic model-only audio, never user audio.
 globalThis.fetch=async()=>envelope(++calls===1?{transcript:'Hello there.',language:'en',quality:'usable',speakers:'single'}:{language:'en',contentRelation:'target-attempt',quality:'usable',feedback:'Synthetic high score',practiceScore:90,corrections:[]});
 try{const response=await POST(new Request('http://localhost/api/shadowing/assess',{method:'POST',headers:{'x-gemini-api-key':'synthetic-key','x-gemini-model':'gemini-2.5-flash'},body:JSON.stringify({consent:true,audio:readFileSync('tests/fixtures/shadowing-synthetic/reference.wav').toString('base64'),mimeType:'audio/wav',durationMs:6000,referenceText:'Hello there.',mode,captureMode,...extra})}));return {status:response.status,result:await response.json(),calls};}finally{globalThis.fetch=original}
}
const independent={version:'shadow-source-1',durationMs:6000,renderFrames:200,micCoherence:.18,residualCoherence:.02,residualRmsDbfs:-28};
test('speaker recordings with independent microphone activity are graded rather than blocked by mode',async()=>{
 const r=await assess('speaker','shadow',{sourceCheck:independent});assert.equal(r.status,200);assert.equal(r.result.practiceScore,90);assert.equal(r.calls,2);
});
test('model-dominated source observations cannot be overridden by requesting a manual score',async()=>{
 const r=await assess('speaker','shadow',{sourceCheck:{...independent,micCoherence:.96},sourceReview:'learner-confirmed'});assert.equal(r.result.practiceScore,null);assert.equal(r.calls,0);
});
test('old recordings can receive an explicitly requested reference score without inventing capture evidence',async()=>{
 const r=await assess(undefined,'shadow',{sourceReview:'learner-confirmed'});assert.equal(r.status,200);assert.equal(r.result.practiceScore,90);assert.equal(r.result.sourceReview,'learner-confirmed');assert.equal(r.calls,2);
});
test('invalid, short, missing-render and quiet source observations do not enable automatic grading',async()=>{
 for(const sourceCheck of [{...independent,micCoherence:NaN},{...independent,renderFrames:4},{...independent,durationMs:500},{...independent,residualRmsDbfs:-70},{...independent,durationMs:1000}]){const r=await assess('speaker','shadow',{sourceCheck});assert.equal(r.calls,0);assert.notEqual(r.result.practiceScore,90)}
});
test('model-only speaker recording cannot receive90 even if the provider would award it',async()=>{
 const r=await assess('speaker');assert.equal(r.status,200);assert.equal(r.result.practiceScore,null);assert.equal(r.result.quality,'insufficient');assert.equal(r.result.contentMatch,'unavailable');assert.equal(r.calls,0);
});
test('legacy recordings with unknown capture source fail closed without deleting or uploading audio',async()=>{
 const r=await assess();assert.equal(r.result.practiceScore,null);assert.equal(r.calls,0);
});
test('solo/headphone recordings retain independent audio grading and retell keeps its own path',async()=>{
 for(const [capture,mode] of [['solo','shadow'],['headphones','shadow'],[undefined,'retell']] as const){const r=await assess(capture,mode);assert.equal(r.status,200);assert.equal(r.result.practiceScore,90);assert.equal(r.calls,2)}
});
test('unknown capture source values are rejected instead of treated as a solo recording',async()=>{const r=await assess('not-a-source');assert.equal(r.status,422);assert.equal(r.calls,0)});
test('client blocks speaker/unknown recordings before reading or uploading their Blob',async()=>{
 const {requestShadowAudioFeedback}=await import('../src/lib/shadowing/audio-assessment'),{shadowGradingBlock}=await import('../src/lib/shadowing/capture-policy');
 const before=globalThis.fetch;let calls=0,reads=0;globalThis.fetch=async()=>{calls++;throw Error('must not upload')};
 const blob=new Blob(['synthetic'],{type:'audio/wav'});blob.arrayBuffer=async()=>{reads++;throw Error('must not read')};
 try{for(const captureMode of ['speaker',undefined] as const){const take={id:'synthetic',itemId:'synthetic',mode:'shadow' as const,kind:'recorded' as const,at:1,playbackStart:1,playbackEnd:2,captureStart:0,captureEnd:3000,audioReference:'synthetic',quality:'signal-present' as const,recording:blob,captureMode};assert.ok(shadowGradingBlock(take));await assert.rejects(requestShadowAudioFeedback(take,'Hello',true,'synthetic','gemini-2.5-flash',new AbortController().signal),/giọng/)}assert.equal(calls,0);assert.equal(reads,0)}finally{globalThis.fetch=before}
});
test('manual legacy client request carries review intent and rejects an unlabelled score response',async()=>{
 const {requestShadowAudioFeedback}=await import('../src/lib/shadowing/audio-assessment');const before=globalThis.fetch;
 const take={id:'synthetic',itemId:'synthetic',mode:'shadow' as const,kind:'recorded' as const,at:1,playbackStart:1,playbackEnd:2,captureStart:0,captureEnd:3000,audioReference:'synthetic',quality:'signal-present' as const,recording:new Blob(['synthetic'],{type:'audio/wav'})};
 let labelled=false,calls=0;globalThis.fetch=async(_url,init)=>{calls++;const b=JSON.parse(String(init?.body));assert.equal(b.sourceReview,'learner-confirmed');return Response.json({provider:'Gemini',model:'synthetic',assessedAt:1,reason:'Synthetic result',pronunciation:null,fluency:null,prosody:null,rubricVersion:'shadow-audio-4',quality:'usable',contentMatch:'matched',practiceScore:90,corrections:[],...(labelled?{sourceReview:'learner-confirmed'}:{})})};
 try{await assert.rejects(requestShadowAudioFeedback(take,'Hello',true,'synthetic','synthetic',new AbortController().signal,true),/cách chấm/);labelled=true;const r=await requestShadowAudioFeedback(take,'Hello',true,'synthetic','synthetic',new AbortController().signal,true);assert.equal(r.sourceReview,'learner-confirmed');assert.equal(calls,2)}finally{globalThis.fetch=before}
});
