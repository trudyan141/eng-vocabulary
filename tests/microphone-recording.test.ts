import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMicrophoneRecording, RECORDING_BYTE_LIMIT } from '../src/lib/microphone-recording';
async function fixture(run: (recorders: FakeRecorder[], stopped: () => number) => Promise<void>) {
    const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), mr = Object.getOwnPropertyDescriptor(globalThis, 'MediaRecorder');
    const instances: FakeRecorder[] = []; let stops = 0;
    class Recorder extends FakeRecorder { constructor() { super(); instances.push(this); } }
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() { stops++; } }] }) } } });
    Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: Recorder });
    try { await run(instances, () => stops); }
    finally { if (nav) Object.defineProperty(globalThis, 'navigator', nav); else Reflect.deleteProperty(globalThis, 'navigator'); if (mr) Object.defineProperty(globalThis, 'MediaRecorder', mr); else Reflect.deleteProperty(globalThis, 'MediaRecorder'); }
}
class FakeRecorder {
    static isTypeSupported(type: string) { return type === 'audio/mp4'; }
    state = 'inactive'; mimeType = 'audio/mp4';
    ondataavailable: ((event: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    onerror: (() => void) | null = null;
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; queueMicrotask(() => { this.ondataavailable?.({ data: new Blob(['final chunk'], { type: this.mimeType }) }); this.onstop?.(); }); }
}
test('normal stop waits final chunks and uses recorder MIME, releasing all tracks', async () => fixture(async (instances, stopped) => {
    const recording = await openMicrophoneRecording(new AbortController().signal, { maxDurationMs: 1000 });
    const pending = recording.stop(); assert.equal(stopped(), 0); assert.equal(instances[0].state, 'inactive');
    const result = await pending; assert.equal(await result.audio?.text(), 'final chunk'); assert.equal(result.audio?.type, 'audio/mp4'); assert.equal(stopped(), 1);
    assert.equal(result.report.signal.level, 'unknown');
}));
test('cancel releases immediately and ignores late chunks; no abandoned audio', async () => fixture(async (instances, stopped) => {
    const controller = new AbortController(); const recording = await openMicrophoneRecording(controller.signal, { maxDurationMs: 1000 });
    controller.abort(); assert.equal(stopped(), 1); const result = await recording.stop(); assert.equal(result.audio, null); assert.equal(instances[0].ondataavailable, null);
}));
test('byte overflow discards incomplete container and reports bounded limit', async () => fixture(async (instances, stopped) => {
    let limits = 0; const recording = await openMicrophoneRecording(new AbortController().signal, { maxDurationMs: 1000, onLimit: () => { limits++; } });
    instances[0].ondataavailable?.({ data: new Blob([new Uint8Array(RECORDING_BYTE_LIMIT + 1)]) });
    const result = await recording.stop(); assert.equal(result.audio, null); assert.equal(result.report.limitReached, true); assert.equal(limits, 1); assert.equal(stopped(), 1); assert.match(result.warning, /5 MiB/);
}));
test('inactive recorder still awaits queued final bytes instead of discarding the take', async () => fixture(async (instances) => {
    const recording = await openMicrophoneRecording(new AbortController().signal, { maxDurationMs: 1000 });
    instances[0].state = 'inactive';
    queueMicrotask(() => { instances[0].ondataavailable?.({ data: new Blob(['last bytes'], { type: 'audio/mp4' }) }); instances[0].onstop?.(); });
    const result = await recording.stop(); assert.equal(await result.audio?.text(), 'last bytes');
}));

test('headphone shadow capture balances quiet input without playback cancellation; raw and standard callers keep defaults',async()=>{
 const nav=Object.getOwnPropertyDescriptor(globalThis,'navigator'),mr=Object.getOwnPropertyDescriptor(globalThis,'MediaRecorder');
 const requests:MediaStreamConstraints[]=[];
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:async(options:MediaStreamConstraints)=>{requests.push(options);return {getTracks:()=>[{stop(){}}]}}}}});
 Object.defineProperty(globalThis,'MediaRecorder',{configurable:true,value:FakeRecorder});
 try{const {openRawCapture}=await import('../src/lib/shadowing/audio-controller');const capture=await openRawCapture(new AbortController().signal,'headphones');await capture.stop();assert.deepEqual(requests[0].audio,{echoCancellation:false,noiseSuppression:false,autoGainControl:true});assert.equal(capture.report?.()?.processing,'headphones');const raw=await openRawCapture(new AbortController().signal,'unprocessed');await raw.stop();assert.deepEqual(requests[1].audio,{echoCancellation:false,noiseSuppression:false,autoGainControl:false});const standard=await openMicrophoneRecording(new AbortController().signal,{maxDurationMs:1000});await standard.stop();assert.deepEqual(requests[2].audio,{echoCancellation:true,noiseSuppression:true});}
 finally{if(nav)Object.defineProperty(globalThis,'navigator',nav);if(mr)Object.defineProperty(globalThis,'MediaRecorder',mr);else Reflect.deleteProperty(globalThis,'MediaRecorder');}
});
