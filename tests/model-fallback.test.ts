import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withModelFallback} from '../src/services/model-fallback';
test('selected model first; empty/error results advance through discovered models once',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>Response.json({models:['gemini-test-b','gemini-test-b','gemini-test-c','gemini-image']});
 try{const calls:string[]=[];const result=await withModelFallback({geminiApiKey:'synthetic',geminiSkillsModel:'gemini-test-a'},async model=>{calls.push(model);if(model!=='gemini-test-c')throw new Error('empty');return 'IPA'});assert.equal(result,'IPA');assert.deepEqual(calls,['gemini-test-a','gemini-test-b','gemini-test-c'])}finally{globalThis.fetch=original}
});
test('cancellation stops the chain; exhaustion tries every candidate without duplicates',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>Response.json({models:[]});
 try{const calls:string[]=[];await assert.rejects(withModelFallback({geminiApiKey:'synthetic',geminiSkillsModel:'gemini-test-a'},async model=>{calls.push(model);throw new Error('empty')}),/empty/);assert.equal(calls.length,new Set(calls).size);assert.ok(calls.length>4);
 const c=new AbortController();let count=0;await assert.rejects(withModelFallback({geminiApiKey:'synthetic'},async()=>{count++;c.abort();throw new Error('empty')},c.signal));assert.equal(count,1)}finally{globalThis.fetch=original}
});
