import test from 'node:test';
import assert from 'node:assert/strict';
import { ShadowAudioController, type AudioPorts, type AudioPhase } from '../src/lib/shadowing/audio-controller';
function fixture() { const phases: AudioPhase[] = [], calls: string[] = []; let now = 100; const ports: AudioPorts = { now: () => ++now, capture: async () => { calls.push('capture'); return { stop: async () => { calls.push('final-bytes'); return new Blob(['voice'], { type: 'audio/webm' }); }, cancel: () => calls.push('cancel') }; }, play: async (_, start) => { calls.push('sample'); start(); }, stopPlayback: () => calls.push('stop-sample'), tail: async () => { calls.push('tail'); } }; return { ports, calls, phases, controller: new ShadowAudioController(ports, p => phases.push(p)) }; }
test('shadow captures before actual sample and awaits tail/final bytes', async () => { const f = fixture(), r = await f.controller.run(true); assert(f.calls.indexOf('capture') < f.calls.indexOf('sample')); assert(f.calls.indexOf('tail') < f.calls.indexOf('final-bytes')); assert(r.audio?.size); assert(r.captureStart! < r.playbackStart); assert.deepEqual(f.phases, ['idle','preparing','shadowing','finishing','idle']); });
test('listening has no microphone and missing actual start cannot count as playback', async () => { const f = fixture(); await f.controller.run(false); assert(!f.calls.includes('capture')); f.ports.play = async () => {}; await assert.rejects(f.controller.run(false), /chưa thực sự phát/); });
test('late permission is released and cannot start audio after cancellation', async () => { const f = fixture(); let release!: (value: Awaited<ReturnType<AudioPorts['capture']>>) => void; f.ports.capture = () => new Promise(resolve => { release = resolve; }); const pending = f.controller.run(true); f.controller.stop(); release({stop: async () => new Blob(['x']),cancel: () => f.calls.push('released')}); await assert.rejects(pending, {name:'AbortError'}); assert(f.calls.includes('released')); assert(!f.calls.includes('sample')); });
test('provider failure cancels mic; empty recording cannot become a take', async () => { const f = fixture(); f.ports.play = async () => { throw new Error('provider unavailable'); }; await assert.rejects(f.controller.run(true), /provider unavailable/); assert(f.calls.includes('cancel')); const g = fixture(); g.ports.capture = async () => ({stop: async () => new Blob([]), cancel: () => {}}); await assert.rejects(g.controller.run(true), /rỗng/); });

test('already cancelled raw capture never requests microphone permission',async()=>{const {openRawCapture}=await import('../src/lib/shadowing/audio-controller');const c=new AbortController();c.abort();await assert.rejects(openRawCapture(c.signal),{name:'AbortError'});});

test('continuous processor failure in the middle stops playback and cannot become a saved take',async()=>{
 const f=fixture();let fail!:(error:Error)=>void,started!:()=>void;
 const playing=new Promise<void>(r=>{started=r});
 f.ports.capture=async()=>({stop:async()=>{throw new Error('must not save')},cancel:()=>f.calls.push('cancel'),failed:new Promise<never>((_,reject)=>{fail=reject})});
 f.ports.play=async(signal,start)=>{start();started();await new Promise<void>((_,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('stop','AbortError')),{once:true}))};
 const run=f.controller.run(true);await playing;fail(new Error('processor failed'));await assert.rejects(run,/processor failed/);assert(f.calls.includes('cancel'));assert(f.calls.includes('stop-sample'));
});
