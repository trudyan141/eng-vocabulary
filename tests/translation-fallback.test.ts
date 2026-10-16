import {test} from 'node:test';
import assert from 'node:assert/strict';
import {translateToVietnamese} from '../src/services/translation';
const config={geminiApiKey:'synthetic',geminiSkillsModel:'gemini-test-a'};
test('quota, key, permission, timeout and network failures stop after one translation attempt',async()=>{
 const original=globalThis.fetch;
 try{
  for(const status of [401,403,429,502,504,0]){
   let calls=0;
   globalThis.fetch=async()=>{calls++;if(!status)throw new TypeError('Synthetic network');return Response.json({error:'Synthetic failure'},{status})};
   await assert.rejects(translateToVietnamese('Synthetic source.',undefined,config));
   assert.equal(calls,1,`status ${status} must not discover/try more models`);
  }
 }finally{globalThis.fetch=original}
});
test('invalid translation output or missing model may use the existing fallback',async()=>{
 const original=globalThis.fetch;
 try{
  for(const status of [200,404,422]){
   let attempts=0;
   globalThis.fetch=async(url)=>{
    if(String(url).includes('connection'))return Response.json({models:['gemini-test-b']});
    if(++attempts===1)return Response.json(status===200?{translated:'Synthetic source.'}:{error:'Synthetic invalid model/output',code:status===404?'model':'invalid_content'},{status});
    return Response.json({translated:'Bản dịch thử nghiệm.'});
   };
   assert.equal(await translateToVietnamese('Synthetic source.',undefined,config),'Bản dịch thử nghiệm.');assert.equal(attempts,2);
  }
 }finally{globalThis.fetch=original}
});
