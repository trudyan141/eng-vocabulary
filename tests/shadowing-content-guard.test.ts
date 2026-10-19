import test from 'node:test';import assert from 'node:assert/strict';
import {POST} from '../src/app/api/shadowing/assess/route';
const reference='I practise English with my friends every Saturday.';
const req=(mode='shadow')=>new Request('http://localhost/api/shadowing/assess',{method:'POST',headers:{'x-gemini-api-key':'synthetic-key','x-gemini-model':'gemini-2.5-flash'},body:JSON.stringify({captureMode:'headphones',consent:true,audio:'eA==',mimeType:'audio/wav',durationMs:3000,referenceText:reference,mode})});
const envelope=(output:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}]});
const grade={language:'en',contentRelation:'target-attempt',quality:'usable',practiceScore:90,feedback:'Synthetic overly generous feedback',corrections:[]};
async function fixture(transcript:string,language='en',options:{quality?:string;speakers?:string;mode?:string;relation?:string}={}){
 const original=globalThis.fetch;const calls:{prompt:string;audio:unknown}[]=[];
 globalThis.fetch=async(_url,init)=>{const body=JSON.parse(String(init?.body));const prompt=body.contents[0].parts[0].text;calls.push({prompt,audio:body.contents[0].parts[1].inlineData});return prompt.includes('BLIND_AUDIO_TRANSCRIPTION')?envelope({transcript,language,quality:options.quality||'usable',speakers:options.speakers||'single'}):envelope({...grade,language,contentRelation:options.relation||'target-attempt'})};
 try{const response=await POST(req(options.mode));return {status:response.status,result:await response.json(),calls};}finally{globalThis.fetch=original}
}
test('Vietnamese and unrelated English cannot inherit a high reference-anchored score',async()=>{
 for(const [transcript,language] of [['Hôm nay tôi đi mua trái cây ở chợ.','vi'],['The train will arrive at platform seven after midnight.','en']]){const r=await fixture(transcript,language,{relation:'unrelated'});assert.equal(r.status,200);assert.equal(r.result.practiceScore,0);assert.equal(r.result.rubricVersion,'shadow-audio-4');assert.equal(r.calls.length,2);assert(!r.calls[0].prompt.includes(reference));assert.deepEqual(r.calls[0].audio,{mimeType:'audio/wav',data:'eA=='});}
});
test('exact match still needs raw audio grade, omissions limit content score; extra unrelated speech is penalized',async()=>{
 const exact=await fixture(reference);assert.equal(exact.result.practiceScore,90);assert.equal(exact.calls.length,2);assert(!exact.calls[0].prompt.includes(reference));assert(exact.calls[1].prompt.includes(reference));assert.deepEqual(exact.calls[0].audio,exact.calls[1].audio);
 const omitted=await fixture('I practise English.');assert(omitted.result.practiceScore<80);assert.equal(omitted.calls.length,2);
 const extra=await fixture(reference+' The train will arrive at platform seven after midnight.');assert(extra.result.practiceScore<80);
});
test('mixed speakers, silence, unknown language never become a numeric score',async()=>{
 for(const option of [{speakers:'multiple'},{quality:'insufficient'},{language:'unknown'}]){const r=await fixture(reference,option.language||'en',option);assert.equal(r.result.quality,'insufficient');assert.equal(r.result.practiceScore,null);assert.equal(r.calls.length,1);}
});
test('retell permits English paraphrase instead of a verbatim word match',async()=>{const r=await fixture('On Saturdays my friends and I work on our English together.','en',{mode:'retell'});assert.equal(r.result.practiceScore,90);assert.equal(r.calls.length,2)});
test('a malformed blind transcription fails rather than falling back to a flattering grade',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>envelope({quality:'usable',feedback:'Synthetic',practiceScore:90,corrections:[]});try{const r=await POST(req());assert.equal(r.status,422)}finally{globalThis.fetch=original}});

test('an imperfect target attempt is assessed from audio rather than rounded down to zero by ASR',async()=>{
 const r=await fixture('I practice with friends.');assert.equal(r.status,200);assert.equal(r.calls.length,2);assert(r.result.practiceScore>0);assert(r.result.practiceScore<80);assert.equal(r.result.contentMatch,'partial');assert(r.calls[1].prompt.includes('not a pronunciation score'));
});
test('audio and transcript disagreement cannot turn unrelated speech into a passing grade',async()=>{const r=await fixture('The train will arrive at platform seven after midnight.');assert(r.result.practiceScore<80);});

test('a mistaken first-pass language label must be checked against audio before assigning zero',async()=>{const original=globalThis.fetch;let calls=0;globalThis.fetch=async()=>envelope(++calls===1?{transcript:'Synthetic misrecognition',language:'vi',quality:'usable',speakers:'single'}:{...grade,practiceScore:65});try{const r=await POST(req());const f=await r.json();assert.equal(calls,2);assert.equal(f.practiceScore,65)}finally{globalThis.fetch=original}});

test('contradictory language detection is inconclusive rather than a false wrong-language zero',async()=>{const original=globalThis.fetch;let calls=0;globalThis.fetch=async()=>envelope(++calls===1?{transcript:reference,language:'en',quality:'usable',speakers:'single'}:{...grade,language:'vi'});try{const r=await POST(req());const f=await r.json();assert.equal(f.practiceScore,null);assert.equal(f.contentMatch,'unavailable');assert.equal(f.quality,'insufficient')}finally{globalThis.fetch=original}});
