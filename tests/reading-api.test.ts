import {test} from 'node:test';import assert from 'node:assert/strict';
import {POST as generate} from '../src/app/api/reading/generate/route';
import {POST as questions} from '../src/app/api/reading/questions/route';
import {POST as assist} from '../src/app/api/reading/assist/route';
import {openCuratedReading,curatedQuestionSet,curatedReadings} from '../src/lib/reading/curated';
import {materialForStory} from '../src/lib/reading/blocks';
const request=(body:unknown,signal?:AbortSignal)=>new Request('http://local/api/reading',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':'synthetic-key','x-gemini-model':'gemini-test-model'},body:JSON.stringify(body),signal});
async function upstream(run:()=>Promise<void>,mock:typeof fetch){const original=globalThis.fetch;globalThis.fetch=mock;try{await run()}finally{globalThis.fetch=original}}
const envelope=(value:unknown)=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(value)}]}}]});
test('generation rejects explicit invalid fields before any provider call and legacy defaults remain deterministic',async()=>{
 await upstream(async()=>{for(const body of [null,{}, {mode:'unknown'},{cefrLevel:'B9'},{duration:0},{duration:4},{prompt:'x'.repeat(1001)},{topic:'x'.repeat(121)},{schemaVersion:1}]){const r=await generate(request(body));if(body&&Object.keys(body).length===0)assert.equal(r.status,502);else assert.equal(r.status,400)}},async()=>{throw Error('synthetic no provider')});
 const sample=await openCuratedReading(curatedReadings()[1].id);
 await upstream(async()=>{for(let i=0;i<2;i++){const r=await generate(request({prompt:'a short story'}));assert.equal(r.status,200);const s=(await r.json()).story;assert.equal(s.cefrLevel,'B1');assert.equal(s.duration,3);assert.equal(s.readingSpec.topic,'Đời sống');assert.equal(s.materialSource,'ai');assert.equal(s.contentHash.length,64);assert(s.estimatedDurationMinutes>0)}},async()=>envelope({title:sample.title,content:sample.content,vocabularyWords:sample.vocabularyWords}));
});
test('generation fails closed on wrong length, malformed content and cancelled requests',async()=>{
 await upstream(async()=>{assert.equal((await generate(request({prompt:'Fixture'}))).status,422)},async()=>envelope({title:'Too short',content:'Only three words.',vocabularyWords:[]}));
 const controller=new AbortController();controller.abort();await upstream(async()=>{assert.equal((await generate(request({prompt:'Fixture'},controller.signal))).status,499)},async(_,init)=>{init?.signal?.throwIfAborted();throw Error()});
});
test('questions validates hash/anchors/count/types; malformed or external evidence never becomes a saved set',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id),material=await materialForStory(story),set=await curatedQuestionSet(story);
 const body={schemaVersion:1,requestId:'fixture',storyId:story.id,...material,cefrLevel:story.cefrLevel,revision:1};
 await upstream(async()=>{const r=await questions(request(body));assert.equal(r.status,200);assert.equal((await r.json()).questionSet.questions.length,3)},async()=>envelope({questions:set.questions}));
 await upstream(async()=>{assert.equal((await questions(request({...body,contentHash:'f'.repeat(64)}))).status,422)},async()=>{assert.fail('mismatch must not call provider')});
 for(const bad of [[],[{...set.questions[0],evidence:[{blockId:material.blocks[0].id,start:0,end:2,quote:'WRONG'}]},...set.questions.slice(1)],set.questions.map(q=>({...q,correctOptionId:'missing'}))])await upstream(async()=>{assert.equal((await questions(request(body))).status,422)},async()=>envelope({questions:bad}));
});
test('assistance sends only selected block and verifies exact spans/output; it never synthesizes audio',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id),material=await materialForStory(story),block=material.blocks[0];const body={schemaVersion:1,requestId:'fixture',contentHash:material.contentHash,blockId:block.id,blockText:block.text,selection:{start:0,end:3,quote:'Mai'},kind:'context-gloss'};
 await upstream(async()=>{const r=await assist(request(body));assert.equal(r.status,200);assert.equal((await r.json()).assistance.textVi,'Tên nhân vật trong bài.')},async(url,init)=>{assert.match(String(url),/generateContent$/);assert(!String(init?.body).includes(material.blocks[1].text));return envelope({textVi:'Tên nhân vật trong bài.'})});
 await upstream(async()=>{assert.equal((await assist(request({...body,selection:{start:1,end:4,quote:'Mai'}}))).status,400)},async()=>{assert.fail('must validate before provider')});
 await upstream(async()=>{assert.equal((await assist(request(body))).status,422)},async()=>envelope({textVi:'Mai'}));
});

test('questions grounds exact unique quotes server-side when provider offsets are absent or miscounted',async()=>{
 const story=await openCuratedReading(curatedReadings()[0].id),material=await materialForStory(story),set=await curatedQuestionSet(story);
 const body={schemaVersion:1,requestId:'grounding-fixture',storyId:story.id,...material,cefrLevel:story.cefrLevel,revision:1};
 for(const offsets of ['missing','wrong'])await upstream(async()=>{const r=await questions(request(body));assert.equal(r.status,200,`exact ${offsets} evidence must remain usable`);const saved=(await r.json()).questionSet;for(const q of saved.questions)for(const e of q.evidence){const b=material.blocks.find(b=>b.id===e.blockId)!;assert.equal(b.text.slice(e.start,e.end),e.quote)}},async()=>envelope({questions:set.questions.map(q=>({...q,evidence:q.evidence.map(e=>offsets==='missing'?{blockId:e.blockId,quote:e.quote}:{...e,start:e.start+1,end:e.end+1})}))}));
});
test('question evidence rejects absent/wrong-block/ambiguous quotes and resolves Unicode offsets exactly',async()=>{
 const {canonicalMaterial}=await import('../src/lib/reading/blocks');const {groundQuestionEvidence}=await import('../src/lib/reading/question-evidence');
 const material=await canonicalMaterial('conversation','Synthetic dialogue',[{kind:'line',speaker:'Alex',text:'😀 Café grows. Café grows. A unique 🌱 grows here.'},{kind:'line',speaker:'Sam',text:'Another speaker replies.'}]);const quote='A unique 🌱 grows here.',blockId=material.blocks[0].id;
 const rows=(e:unknown)=>Array.from({length:3},(_,i)=>({id:`q${i}`,evidence:[e]}));
 const result=groundQuestionEvidence(rows({blockId,quote,start:0,end:4}),material);for(const q of result)assert.deepEqual(q.evidence[0],{blockId,quote,start:material.blocks[0].text.indexOf(quote),end:material.blocks[0].text.indexOf(quote)+quote.length});
 for(const e of [{blockId,quote:'Not in this passage.'},{blockId:material.blocks[1].id,quote},{blockId,quote:'Café grows.'},{blockId:'unknown',quote}])assert.throws(()=>groundQuestionEvidence(rows(e),material));
 const repeated=groundQuestionEvidence(rows({blockId,quote:'Café grows.',start:3,end:14}),material);assert.equal(repeated[0].evidence[0].start,3);
});
test('questions requests exact quotation-only evidence and explicit CEFR kind composition with the selected model',async()=>{
 const story=await openCuratedReading(curatedReadings()[1].id),material=await materialForStory(story),set=await curatedQuestionSet(story);let calls=0;
 await upstream(async()=>{const r=await questions(request({schemaVersion:1,requestId:'kind-fixture',storyId:story.id,...material,cefrLevel:'B1',revision:1}));assert.equal(r.status,200);assert.equal(calls,1)},async(url,init)=>{calls++;assert.match(String(url),/gemini-test-model:generateContent$/);const payload=JSON.parse(String(init?.body));assert.match(payload.contents[0].parts[0].text,/gist, detail, vocabulary, reference/);const evidence=payload.generationConfig.responseJsonSchema.properties.questions.items.properties.evidence.items;assert.deepEqual(evidence.required,['blockId','quote']);assert.equal(evidence.properties.start,undefined);return envelope({questions:set.questions.map(q=>({...q,evidence:q.evidence.map(e=>({blockId:e.blockId,quote:e.quote}))}))})});
});
