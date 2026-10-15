import test from 'node:test';import assert from 'node:assert/strict';
import {DEFAULT_SKILLS_MODEL,modelSuggestions,isTextGenerationModel} from '../src/constants/skills-models';
import {DEFAULT_SETTINGS} from '../src/constants/settings';
import {generateJSON,requestModel} from '../src/lib/learning/provider.server';
import {POST} from '../src/app/api/skills/connection/route';
test('Settings seed3.5Lite; server requires an explicit selected text model',()=>{
 assert.equal(DEFAULT_SETTINGS.geminiSkillsModel,DEFAULT_SKILLS_MODEL);assert.throws(()=>requestModel(new Request('http://local')),{code:'configuration'});
 assert.equal(requestModel(new Request('http://local',{headers:{'x-gemini-model':'gemini-3.6-flash'}})),'gemini-3.6-flash');
 for(const name of ['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts','gemini-3.5-live-translate-preview','gemini-3.1-flash-image','gemini-3.5-transcribe']){assert(!isTextGenerationModel(name));assert.throws(()=>requestModel(new Request('http://local',{headers:{'x-gemini-model':name}})),{code:'configuration'})}
 assert(modelSuggestions(['gemini-3.8-flash-tts']).includes('gemini-3.5-flash'));assert(!modelSuggestions(['gemini-3.8-flash-tts']).includes('gemini-3.8-flash-tts'));
});
test('connection follows model pagination, filters speech/image models and reports actual access',async()=>{
 const old=globalThis.fetch;let calls=0;globalThis.fetch=async(url,init)=>{calls++;assert.equal((init?.headers as Record<string,string>)['x-goog-api-key'],'synthetic-key');return Response.json(calls===1?{models:[{name:'models/gemini-3.8-flash-tts',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3.8-flash',supportedGenerationMethods:['generateContent']}],nextPageToken:'page-two'}:{models:[{name:'models/gemini-3.5-flash-lite',supportedGenerationMethods:['generateContent']},...(String(url).includes('pageToken=page-two')?[]:[{name:'unexpected'}])]})};
 try{const r=await POST(new Request('http://local',{method:'POST',headers:{'x-gemini-api-key':'synthetic-key','x-gemini-model':DEFAULT_SKILLS_MODEL},body:JSON.stringify({mode:'list'})}));const data=await r.json();assert.equal(r.status,200);assert.equal(calls,2);assert.deepEqual(data.models,['gemini-3.8-flash','gemini-3.5-flash-lite']);assert.equal(data.available,true);assert.equal(data.model,DEFAULT_SKILLS_MODEL)}finally{globalThis.fetch=old}
});
test('3.5Lite generation targets exact model and omits deprecated sampling with structured JSON intact',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async(url,init)=>{assert(String(url).endsWith('/gemini-3.5-flash-lite:generateContent'));const config=JSON.parse(String(init?.body)).generationConfig;assert.equal(config.temperature,undefined);assert.equal(config.topP,undefined);assert(config.responseJsonSchema);return Response.json({candidates:[{content:{parts:[{text:'{"ok":true}'}]}}]})};try{assert.deepEqual(await generateJSON('synthetic','fixture',new AbortController().signal,{},45000,DEFAULT_SKILLS_MODEL),{ok:true})}finally{globalThis.fetch=old}
});
