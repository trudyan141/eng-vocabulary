import test from 'node:test';
import assert from 'node:assert/strict';
import {FORM_ITEMS,TEST_FORMS} from '../src/lib/learning/diagnostic-forms';
import {validateBank} from '../src/lib/learning/diagnostic';
import {normalizeAnswer} from '../src/lib/learning/grade';

test('context and advanced detail answer content is specific to each of the thirty situations',()=>{
 for(const band of ['A1','A2','B1','B2','C1','C2']){
  for(const tag of ['context','detail']){
   const items=FORM_ITEMS.filter(i=>i.level===band&&i.tag===tag);
   assert.equal(new Set(items.map(i=>normalizeAnswer(i.answer))).size,30,`${band}:${tag}: shared answer boilerplate`);
  }
 }
});

test('dictation grading treats straight and typographic apostrophes consistently',()=>{
 assert.equal(normalizeAnswer("the decision's benefits"),normalizeAnswer('the decision’s benefits'));
});

test('every context target is spoken and advanced detail answers are literal audio excerpts',()=>{
 for(const item of FORM_ITEMS){
  if(item.tag==='context'){
   const target=/What does "([^"]+)" mean in this recording\?/.exec(item.prompt)?.[1];
   assert.ok(target&&normalizeAnswer(item.script).includes(normalizeAnswer(target)),item.id);
   assert.ok(target&&normalizeAnswer(item.evidence!).includes(normalizeAnswer(target)),item.id);
  }
  if(item.tag==='detail'&&['C1','C2'].includes(item.level))assert.ok(normalizeAnswer(item.evidence!).includes(normalizeAnswer(item.answer)),item.id);
  assert.equal(new Set(item.options.map(normalizeAnswer)).size,item.options.length,`${item.id}: ambiguous normalized choices`);
 }
});

test('no full spoken sentence is injected into unrelated current situations',()=>{
 const owners=new Map<string,string>();
 for(const item of FORM_ITEMS.filter(i=>i.tag==='gist')){
  const [form,,scene]=item.id.split(':');const owner=form+':'+scene;
  for(const sentence of item.script.split(/(?<=[.!?])\s+/)){
   const key=normalizeAnswer(sentence);
   assert.ok(!owners.has(key)||owners.get(key)===owner,`${item.id}: cross-situation sentence: ${sentence}`);
   owners.set(key,owner);
  }
 }
});

test('unrelated situations have distinct closing sentences throughout the current bank',()=>{
 const closingScenes=new Map<string,string>();
 for(const level of ['A1','A2','B1','B2','C1','C2']){
  const passages=FORM_ITEMS.filter(i=>i.level===level&&i.tag==='gist');
  const endings=passages.map(i=>i.script.split(/(?<=[.!?])\s+/).at(-1)!);
  assert.equal(new Set(endings).size,30,`${level}: closing sentences must describe their own situation`);
  for(const item of passages)assert.doesNotMatch(item.script,/Some members still prefer a different plan\./);
  for(const item of passages){
   const closing=item.script.split(/(?<=[.!?])\s+/).at(-1)!;
   const [form,,scene]=item.id.split(':');const identity=form+':'+scene;
   assert.ok(!closingScenes.has(closing)||closingScenes.get(closing)===identity,`${item.id}: closing borrowed from another situation`);
   closingScenes.set(closing,identity);
  }
 }
});

test('bank validation rejects supporting quotes missing from the recording and duplicate choices',()=>{
 const item=FORM_ITEMS.find(i=>i.options.length)!;
 assert.throws(()=>validateBank([{...item,evidence:'This sentence was never spoken.'}]));
 assert.throws(()=>validateBank([{...item,options:[item.answer,item.answer,'Other']} ]));
});

test('every current listening answer has an exact supporting quote in its own audio',()=>{
 for(const item of FORM_ITEMS){
  const evidence=(item as typeof item & {evidence?:string}).evidence;
  assert.ok(evidence&&item.script.includes(evidence),`${item.id}: missing supporting audio evidence`);
  assert.ok(!item.options.length||new Set(item.options).size===4,`${item.id}: duplicated choices`);
  if(item.tag==='connected')assert.equal(item.answer,item.script.split(/(?<=[.!?])\s+/)[0]);
 }
});

test('fact-only A1 questions never infer an unspoken purpose; context tests a word actually spoken',()=>{
 for(const item of FORM_ITEMS.filter(i=>i.level==='A1')){
  if(item.tag==='gist')assert.doesNotMatch(item.answer,/purpose|arrangement to|uncertain|causal/);
  if(item.tag==='context'){
   const target=/What does "([^"]+)" mean in this recording\?/.exec(item.prompt)?.[1];
   assert.ok(target&&item.script.toLowerCase().includes(target.toLowerCase()),item.id);
  }
 }
});

test('gist choices identify the actual situation, not one generic answer across a whole level',()=>{
 for(const form of TEST_FORMS)for(const band of ['A1','A2','B1','B2','C1','C2']){
  const items=FORM_ITEMS.filter(i=>i.id.startsWith(form.version+':')&&i.level===band&&i.tag==='gist');
  assert.equal(new Set(items.map(i=>i.answer)).size,3,`${form.version}:${band}`);
 }
});

test('the A1 book-returning summary does not invent a destination absent from the audio',()=>{
 const item=FORM_ITEMS.find(i=>i.id===TEST_FORMS[3].version+':A1:1:gist')!;
 assert.doesNotMatch(item.script,/library/i);
 assert.doesNotMatch(item.answer,/library/i);
});

test('v6 gives every selection four unique choices with one key and balances A–D positions',async()=>{
 const {V5_ITEMS}=await import('../src/lib/learning/diagnostic-forms');
 const positions=[0,0,0,0];
 for(const item of FORM_ITEMS){
  const prior=V5_ITEMS.find(old=>old.id===item.id.replace('-6-','-5-'))!;
  assert.equal(item.script,prior.script);assert.equal(item.answer,prior.answer);assert.equal(item.evidence,prior.evidence);
  if(item.tag==='connected'){assert.deepEqual(item.options,[]);continue;}
  assert.equal(item.options.length,4);assert.equal(new Set(item.options.map(normalizeAnswer)).size,4,item.id);
  assert.equal(item.options.filter(o=>o===item.answer).length,1);
  for(const option of prior.options)assert(item.options.includes(option),item.id);
  positions[item.options.indexOf(item.answer)]++;
  const fourth=item.options.find(option=>!prior.options.includes(option))!;
  assert(fourth.trim().length>0);assert.notEqual(normalizeAnswer(fourth),normalizeAnswer(item.answer));
 }
 assert.equal(positions.reduce((a,b)=>a+b),540);assert(Math.max(...positions)-Math.min(...positions)<=2,JSON.stringify(positions));
 const choice=FORM_ITEMS.find(i=>i.tag==='gist')!;
 assert.throws(()=>validateBank([{...choice,options:choice.options.slice(0,3)}]));
});
