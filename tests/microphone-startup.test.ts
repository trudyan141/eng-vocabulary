import test from 'node:test';
import assert from 'node:assert/strict';
import {warmMicrophoneInput} from '../src/lib/microphone-startup';

function input(){const track={muted:true,readyState:'live'},context={state:'suspended',currentTime:0};return {track,context,stream:{getAudioTracks:()=>[track]} as unknown as MediaStream};}
test('muted input and suspended audio cannot pass startup on wall time alone',async t=>{
 t.mock.timers.enable({apis:['setTimeout','setInterval']});const f=input();let ready=false;
 const pending=warmMicrophoneInput(f.stream,new AbortController().signal,f.context as AudioContext).then(()=>{ready=true});
 t.mock.timers.tick(1000);await Promise.resolve();assert.equal(ready,false);
 f.track.muted=false;f.context.state='running';t.mock.timers.tick(20);f.context.currentTime=.3;t.mock.timers.tick(20);await Promise.resolve();assert.equal(ready,false);
 f.context.currentTime=.6;t.mock.timers.tick(20);await pending;assert.equal(ready,true);
});
test('an input mute during warm-up restarts the uninterrupted live interval',async t=>{
 t.mock.timers.enable({apis:['setTimeout','setInterval']});const f=input();f.track.muted=false;f.context.state='running';let ready=false;
 const pending=warmMicrophoneInput(f.stream,new AbortController().signal,f.context as AudioContext).then(()=>{ready=true});
 t.mock.timers.tick(20);f.context.currentTime=.4;t.mock.timers.tick(20);f.track.muted=true;t.mock.timers.tick(20);f.context.currentTime=1;f.track.muted=false;t.mock.timers.tick(20);f.context.currentTime=1.3;t.mock.timers.tick(20);await Promise.resolve();assert.equal(ready,false);
 f.context.currentTime=1.6;t.mock.timers.tick(20);await pending;
});
test('aborted, ended or stuck input fails bounded startup instead of playing the model',async t=>{
 t.mock.timers.enable({apis:['setTimeout','setInterval']});
 const a=input(),controller=new AbortController(),aborted=warmMicrophoneInput(a.stream,controller.signal,a.context as AudioContext);controller.abort();await assert.rejects(aborted,{name:'AbortError'});
 const b=input(),ended=warmMicrophoneInput(b.stream,new AbortController().signal,b.context as AudioContext);b.track.readyState='ended';t.mock.timers.tick(20);await assert.rejects(ended,/ngắt/);
 const c=input(),stuck=warmMicrophoneInput(c.stream,new AbortController().signal,c.context as AudioContext);t.mock.timers.tick(3000);await assert.rejects(stuck,/chưa sẵn sàng/);
});
