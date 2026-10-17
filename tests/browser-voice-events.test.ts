import {test} from 'node:test';
import assert from 'node:assert/strict';
import {watchDeviceVoices} from '../src/lib/browser-voice-events';
test('refreshes on late voice arrival and foreground, never while hidden or after cleanup',()=>{
 const synth=new EventTarget(),doc=Object.assign(new EventTarget(),{hidden:false});let refreshes=0;
 const stop=watchDeviceVoices(synth as SpeechSynthesis,doc as unknown as Document,()=>refreshes++);
 synth.dispatchEvent(new Event('voiceschanged'));assert.equal(refreshes,1);
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(refreshes,1);
 doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(refreshes,2);
 stop();synth.dispatchEvent(new Event('voiceschanged'));doc.dispatchEvent(new Event('visibilitychange'));assert.equal(refreshes,2);
});
