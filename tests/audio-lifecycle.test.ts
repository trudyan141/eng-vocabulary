import 'fake-indexeddb/auto';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { getAudioPlayback } from '../src/services/tts/playback-state';
import { playURL, speakSentence, stopCurrentAudio } from '../src/services/tts';

class MockAudio {
  static instances: MockAudio[] = [];
  src = ''; volume = 1; currentTime = 0; loop = false;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  paused = false;
  constructor(src = '') { this.src = src; MockAudio.instances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  removeAttribute(name: string) { if (name === 'src') this.src = ''; }
}
class MockUtterance {
  text: string; volume = 1;
  constructor(text: string) { this.text = text; }
}
let utterances = 0;
Object.defineProperty(globalThis, 'Audio', { value: MockAudio, configurable: true });
Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', { value: MockUtterance, configurable: true });
Object.defineProperty(globalThis, 'window', { value: { speechSynthesis: {
  cancel() {}, getVoices() { return []; }, speak() { utterances++; },
} }, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'test' }, configurable: true });

beforeEach(() => { stopCurrentAudio(); MockAudio.instances = []; utterances = 0; });

test('stopping URL playback settles the pending promise and releases the element', async () => {
  const first = playURL('https://example.test/one.mp3');
  const rejected = assert.rejects(first, { name: 'AbortError' });
  const audio = MockAudio.instances[0];
  stopCurrentAudio();
  await rejected;
  assert.equal(audio.paused, true);
  assert.equal(audio.src, '');
  assert.equal(audio.onended, null);
});

test('new playback cancels the previous one without resolving the new playback early', async () => {
  const first = playURL('https://example.test/one.mp3');
  const rejected = assert.rejects(first, { name: 'AbortError' });
  const second = playURL('https://example.test/two.mp3');
  await rejected;
  let finished = false;
  void second.then(() => { finished = true; });
  await Promise.resolve();
  assert.equal(finished, false);
  MockAudio.instances.at(-1)!.onended!();
  await second;
  assert.equal(finished, true);
});

test('a cancelled provider response cannot start playback or browser fallback', async () => {
  let complete: ((response: Response) => void) | undefined;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => new Promise<Response>(resolve => { complete = resolve; });
  try {
    const speech = speakSentence('Cancellation fixture', { provider: 'edge', selectedVoice: 'test-voice' });
    const rejected = assert.rejects(speech, { name: 'AbortError' });
    for (let n = 0; !complete && n < 100; n++) await new Promise(resolve => setImmediate(resolve));
    assert.ok(complete, 'provider request must begin');
    stopCurrentAudio();
    complete(new Response(new Blob(['fake-audio'], { type: 'audio/mpeg' })));
    await rejected;
    assert.equal(utterances, 0);
    assert.equal(MockAudio.instances.some(audio => audio.src.startsWith('blob:')), false);
  } finally { globalThis.fetch = originalFetch; }
});

test('browser cancellation settles even when the browser never emits an end event', async () => {
  const speech = speakSentence('Browser fixture', { provider: 'browser' });
  const rejected = assert.rejects(speech, { name: 'AbortError' });
  stopCurrentAudio();
  await rejected;
  assert.equal(utterances, 1);
});


test('a late Edge response cannot discard the newer request cancellation handle', async () => {
  const edge = await import('../src/services/tts/edge');
  const originalFetch = globalThis.fetch;
  const requests: { signal: AbortSignal; resolve: (response: Response) => void }[] = [];
  globalThis.fetch = (_input, init) => new Promise<Response>(resolve => { requests.push({ signal: init!.signal!, resolve }); });
  try {
    const first = edge.speak('first fixture');
    const second = edge.speak('second fixture');
    assert.equal(requests[0].signal.aborted, true);
    requests[0].resolve(new Response('fake audio'));
    await first;
    edge.cancel();
    assert.equal(requests[1].signal.aborted, true);
    requests[1].resolve(new Response('fake audio'));
    await second;
  } finally { edge.cancel(); globalThis.fetch = originalFetch; }
});

test('URL playback starts only on actual playing, never at request time; cancel clears the event',async()=>{
 let started=0;
 const pending=playURL('https://example.test/delayed.mp3',()=>{started++});
 const audio=MockAudio.instances.at(-1)! as MockAudio & {onplaying:(()=>void)|null};
 assert.equal(started,0);
 audio.onplaying!();assert.equal(started,1);
 audio.onended!();await pending;assert.equal(audio.onplaying,null);
});
test('selected provider failure never silently switches voice by default',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>new Response('',{status:500});
 try{await assert.rejects(speakSentence('Selected voice fixture',{provider:'edge',selectedVoice:'chosen-voice'},undefined,()=>{}));assert.equal(utterances,0)}finally{globalThis.fetch=old}
});

const longScript = 'A student told a funny story at school. ' + 'The teacher smiled as the class listened to the story. '.repeat(10);
async function until(check: () => boolean) {
  for (let n = 0; !check() && n < 1000; n++) await new Promise(resolve => setImmediate(resolve));
  assert.ok(check(), 'expected audio lifecycle transition');
}

test('long Edge speech starts before the remainder is ready, preserves config/order and reuses cached chunks', async () => {
  const old = globalThis.fetch;
  const requests: { body: { text: string; voiceId: string; speed: number; pitch: number }; resolve: (r: Response) => void }[] = [];
  globalThis.fetch = (_url, init) => new Promise(resolve => requests.push({ body: JSON.parse(String(init!.body)), resolve }));
  const settings = { provider: 'edge' as const, selectedVoice: 'chunk-fixture', speed: 1.25 };
  try {
    let starts = 0;
    let finished = false;
    const speech = speakSentence(longScript, settings, { pitch: 1.1 }, () => { starts++; });
    void speech.then(() => { finished = true; });
    await until(() => requests.length === 1);
    assert.ok(requests[0].body.text.length <= 240);
    requests[0].resolve(new Response('opening audio'));
    await until(() => MockAudio.instances[0]?.src.startsWith('blob:') && requests.length === 2);
    // Second provider response is deliberately held: first playback must already be usable.
    const audio = MockAudio.instances[0] as MockAudio & { onplaying: (() => void) | null };
    audio.onplaying!();
    assert.equal(starts, 1);
    assert.equal(finished, false);
    assert.equal(requests.map(r => r.body.text).join(''), longScript);
    for (const r of requests) assert.deepEqual({ ...r.body, text: '' }, { text: '', voiceId: 'chunk-fixture', speed: 1.25, pitch: 1.1 });
    requests[1].resolve(new Response('remaining audio'));
    const previousUrl = audio.src;
    audio.onended!();
    await until(() => audio.src.startsWith('blob:') && audio.src !== previousUrl);
    audio.onplaying!();audio.onended!();
    await speech;
    assert.equal(starts, 2);
    const { getCachedAudio } = await import('../src/services/storage');
    // Wait for optional background cache writes, then replay without any provider calls.
    for (const r of requests) {
      let cached: Blob | undefined;
      for (let n = 0; !cached && n < 100; n++) cached = await getCachedAudio(r.body.text, 'edge', 'chunk-fixture', 1.25, 1.1);
      assert.ok(cached);
    }
    const replay = speakSentence(longScript, settings, { pitch: 1.1 });
    await until(() => MockAudio.instances.at(-1)!.src.startsWith('blob:'));
    const replayAudio = MockAudio.instances.at(-1)!;
    const firstUrl = replayAudio.src;replayAudio.onended!();
    await until(() => replayAudio.src.startsWith('blob:') && replayAudio.src !== firstUrl);
    replayAudio.onended!();await replay;
    assert.equal(requests.length, 2);
  } finally { stopCurrentAudio();globalThis.fetch = old; }
});

test('stop during Edge lookahead aborts it and a late reply cannot play the next chunk', async () => {
  const old = globalThis.fetch;
  const requests: { signal: AbortSignal; resolve: (r: Response) => void }[] = [];
  globalThis.fetch = (_url, init) => new Promise(resolve => requests.push({ signal: init!.signal!, resolve }));
  try {
    const speech = speakSentence(longScript, { provider: 'edge', selectedVoice: 'chunk-cancel-fixture' });
    const rejected = assert.rejects(speech, { name: 'AbortError' });
    await until(() => requests.length === 1);requests[0].resolve(new Response('opening'));
    await until(() => requests.length === 2 && MockAudio.instances[0].src.startsWith('blob:'));
    const audio = MockAudio.instances[0];
    stopCurrentAudio();await rejected;
    assert.equal(requests[1].signal.aborted, true);
    requests[1].resolve(new Response('late remainder'));
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(audio.src, '');assert.equal(audio.onended, null);
  } finally { stopCurrentAudio();globalThis.fetch = old; }
});

test('a failed lookahead settles after the first clip with no fallback or unhandled rejection', async () => {
  const old = globalThis.fetch;let calls = 0;
  globalThis.fetch = async () => ++calls === 1 ? new Response('opening') : new Response('', { status: 503 });
  try {
    const speech = speakSentence(longScript, { provider: 'edge', selectedVoice: 'chunk-error-fixture' });
    const rejected = assert.rejects(speech, /Unknown error/);
    await until(() => calls === 2 && MockAudio.instances[0].src.startsWith('blob:'));
    await new Promise(resolve => setTimeout(resolve, 20));
    MockAudio.instances[0].onended!();await rejected;
    assert.equal(utterances, 0);
  } finally { stopCurrentAudio();globalThis.fetch = old; }
});

test('Edge playback remains usable when the optional cache write fails', async () => {
  const oldFetch = globalThis.fetch;
  const oldPut = IDBObjectStore.prototype.put;
  globalThis.fetch = async () => new Response('synthetic audio');
  IDBObjectStore.prototype.put = function (...args: Parameters<typeof oldPut>) {
    if (this.name === 'audioCache') throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
    return oldPut.apply(this, args);
  };
  try {
    const speech = speakSentence('Cache quota fixture', { provider: 'edge', selectedVoice: 'quota-fixture' });
    await until(() => MockAudio.instances[0]?.src.startsWith('blob:'));
    MockAudio.instances[0].onended!();await speech;
    assert.equal(utterances, 0);
  } finally { stopCurrentAudio();globalThis.fetch = oldFetch;IDBObjectStore.prototype.put = oldPut; }
});

test('shared playback distinguishes provider wait from actual sound and ignores late cancellation',async()=>{
 const first=playURL('https://example.test/status-one.mp3');const rejected=assert.rejects(first,{name:'AbortError'});
 assert.equal(getAudioPlayback().phase,'loading');
 (MockAudio.instances.at(-1) as unknown as {onplaying:()=>void}).onplaying();assert.equal(getAudioPlayback().phase,'playing');
 const second=playURL('https://example.test/status-two.mp3');await rejected;assert.equal(getAudioPlayback().phase,'loading');assert.equal(getAudioPlayback().resource,'https://example.test/status-two.mp3');
 MockAudio.instances.at(-1)!.onended!();await second;assert.equal(getAudioPlayback().phase,'idle');
});

test('reference route receives exact selected playback element/volume and is released on cancel',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>new Response('synthetic selected audio');let released=0,connected:HTMLMediaElement|undefined,volume:number|undefined;
 try{const speech=speakSentence('Reference routing fixture',{provider:'edge',selectedVoice:'reference-route-voice'},{volume:.23},undefined,false,{connect(el,v){connected=el;volume=v;return()=>{released++}}});const rejected=assert.rejects(speech,{name:'AbortError'});await until(()=>MockAudio.instances[0]?.src.startsWith('blob:'));assert.equal(connected,MockAudio.instances[0]);assert.equal(volume,.23);stopCurrentAudio();await rejected;assert.equal(released,1);}finally{stopCurrentAudio();globalThis.fetch=old}
});
test('device speech cannot silently bypass a required PCM reference route',async()=>{
 await assert.rejects(speakSentence('Device reference fixture',{provider:'browser'},undefined,undefined,false,{connect(){throw new Error('must never connect')}}),/Giọng thiết bị/);assert.equal(utterances,0);
});
