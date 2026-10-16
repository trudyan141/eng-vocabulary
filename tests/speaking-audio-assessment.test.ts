import {test} from 'node:test';import assert from 'node:assert/strict';
import {assessSpeakingAudio,type SpeakingAudioProvider} from '../src/lib/speaking-audio-assessment';
test('audio scoring fails closed for no consent, no original audio, no provider and insufficient quality',async()=>{
 const signal=new AbortController().signal;
 const input={audio:new Blob(['synthetic-not-real-audio'],{type:'audio/wav'}),locale:'en-US' as const,task:'unscripted' as const,consentToProcess:false};let called=0;
 const provider:SpeakingAudioProvider={async assess(){called++;return{status:'assessed',source:'audio',provider:'fixture',model:'fixture',assessedAt:1,quality:'insufficient',reason:'Too noisy',pronunciation:80,fluency:90}}};
 assert.equal((await assessSpeakingAudio(input,signal,provider)).status,'unavailable');assert.equal(called,0);
 assert.equal((await assessSpeakingAudio({...input,consentToProcess:true,audio:new Blob([])},signal,provider)).status,'unavailable');assert.equal(called,0);
 const missing=await assessSpeakingAudio({...input,consentToProcess:true},signal);assert.equal(missing.pronunciation,null);
 const bad=await assessSpeakingAudio({...input,consentToProcess:true},signal,provider);assert.equal(bad.status,'unavailable');assert.equal(bad.pronunciation,null);
});
test('audio adapter keeps provenance but aborted provider results never become assessed',async()=>{
 const controller=new AbortController();const input={audio:new Blob(['fixture'],{type:'audio/wav'}),locale:'en-US' as const,task:'scripted' as const,referenceText:'Hello.',consentToProcess:true};
 const provider:SpeakingAudioProvider={async assess(){return{status:'assessed',source:'audio',provider:'synthetic-only',model:'fixture-v1',assessedAt:1,quality:'usable',reason:'Fixture shape only',pronunciation:72,fluency:61}}};
 const result=await assessSpeakingAudio(input,controller.signal,provider);assert.equal(result.status,'assessed');if(result.status==='assessed')assert.equal(result.provider,'synthetic-only');
 controller.abort();assert.equal((await assessSpeakingAudio(input,controller.signal,provider)).status,'unavailable');
});
