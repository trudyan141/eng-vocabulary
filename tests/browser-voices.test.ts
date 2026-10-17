import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { rankBrowserVoices, findBrowserVoice } from '../src/lib/browser-voices';
import * as browser from '../src/services/tts/browser';

const standard = { name: 'Samantha', voiceURI: 'device:samantha', lang: 'en-US', default: true, localService: true };
const enhanced = { name: 'English Premium', voiceURI: 'device:premium', lang: 'en-US', default: false, localService: true };
let voices: SpeechSynthesisVoice[] = [];
const events = new EventTarget();
let calls = 0;
let last: SpeechSynthesisUtterance;
class Utterance { constructor(public text: string) {} }
const synthesis = {
  getVoices: () => voices,
  addEventListener: events.addEventListener.bind(events),
  removeEventListener: events.removeEventListener.bind(events),
  speak: (u: SpeechSynthesisUtterance) => { calls++; last = u; },
  cancel() {},
};
Object.defineProperty(globalThis, 'window', { value: { speechSynthesis: synthesis }, configurable: true });
Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true });
beforeEach(() => { voices = []; calls = 0; });
afterEach(() => browser.cancel());

test('browser ranking excludes novelty, respects enhanced labels and ignores provider branding', () => {
  const result = rankBrowserVoices([standard, enhanced, { ...standard, name: 'Google Nova', default: false }, { ...standard, name: 'Bad News' }]);
  assert.equal(result[0], enhanced);
  assert.equal(result[1], standard);
  assert.equal(result.length, 3);
  assert.equal(findBrowserVoice(result, 'device:samantha'), standard);
  assert.equal(findBrowserVoice(result, 'samantha'), standard);
});

test('voice enumeration and automatic speech use the same delayed device catalogue', async () => {
  const catalogue = browser.getVoices();
  const speech = browser.speak('Synthetic English sample');
  assert.equal(calls, 0);
  voices = [standard, enhanced] as SpeechSynthesisVoice[];
  events.dispatchEvent(new Event('voiceschanged'));
  const choices = await catalogue;
  await Promise.resolve();
  assert.equal(choices[0].id, enhanced.voiceURI);
  assert.equal(choices[0].localService, true);
  assert.equal(choices[0].enhancedLabel, true);
  assert.equal(last.voice, enhanced);
  last.onend?.(new Event('end') as SpeechSynthesisEvent);
  await speech;
});

test('cancel while waiting for voices prevents a late catalogue from speaking', async () => {
  const speech = browser.speak('Cancelled sample');
  const rejected = assert.rejects(speech, { name: 'AbortError' });
  browser.cancel();
  voices = [enhanced] as SpeechSynthesisVoice[];
  events.dispatchEvent(new Event('voiceschanged'));
  await rejected;
  await Promise.resolve();
  assert.equal(calls, 0);
});

test('explicit legacy selection remains honored and missing selection does not silently switch', async () => {
  voices = [enhanced, standard] as SpeechSynthesisVoice[];
  const speech = browser.speak('Saved selection sample', { voiceId: 'Samantha' }, undefined, true);
  assert.equal(last.voice, standard);
  last.onend?.(new Event('end') as SpeechSynthesisEvent);
  await speech;
  await assert.rejects(browser.speak('Missing selection sample', { voiceId: 'Missing voice' }, undefined, true), /Settings/);
  assert.equal(calls, 1);
});

test('a silent speech engine rejects startup instead of staying pending forever', {timeout: 1000}, async t => {
  voices = [standard] as SpeechSynthesisVoice[];
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const speech = browser.speak('Silent engine fixture');
  const rejected = assert.rejects(speech, /khởi động|bắt đầu/i);
  t.mock.timers.tick(8000);
  await rejected;
  assert.equal(last.onstart, null);
});

test('a paused speech engine resumes; starting clears the startup deadline', async t => {
  voices = [standard] as SpeechSynthesisVoice[];
  let resumed = 0;
  Object.assign(synthesis, { paused: true, resume: () => { resumed++; } });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let started = 0;
  const speech = browser.speak('Paused engine fixture', undefined, () => started++);
  assert.equal(resumed, 1);
  last.onstart?.(new Event('start') as SpeechSynthesisEvent);
  t.mock.timers.tick(9000);
  assert.equal(started, 1);
  last.onend?.(new Event('end') as SpeechSynthesisEvent);
  await speech;
  Object.assign(synthesis, { paused: false });
});

test('cancelled startup timer and late events cannot stop the next utterance',async t=>{
 voices=[standard] as SpeechSynthesisVoice[];
 t.mock.timers.enable({apis:['setTimeout']});
 let starts=0;
 const old=browser.speak('Old fixture',undefined,()=>starts++);
 const aborted=assert.rejects(old,{name:'AbortError'});
 const lateStart=last.onstart;
 t.mock.timers.tick(7999);browser.cancel();await aborted;
 const next=browser.speak('New fixture',undefined,()=>starts++);
 lateStart?.call(last,new Event('start') as SpeechSynthesisEvent);assert.equal(starts,0);
 t.mock.timers.tick(1);last.onstart?.(new Event('start') as SpeechSynthesisEvent);assert.equal(starts,1);
 last.onend?.(new Event('end') as SpeechSynthesisEvent);await next;
});

test('idle cleanup never cancels the native engine; one owned request is cancelled only once',async t=>{
 voices=[standard] as SpeechSynthesisVoice[];let cancels=0;t.mock.method(synthesis,'cancel',()=>{cancels++});
 browser.cancel();browser.cancel();assert.equal(cancels,0);
 const speech=browser.speak('Native cancellation fixture');const aborted=assert.rejects(speech,{name:'AbortError'});
 browser.cancel();browser.cancel();await aborted;assert.equal(cancels,1);
});
