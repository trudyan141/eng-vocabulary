import 'fake-indexeddb/auto';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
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
