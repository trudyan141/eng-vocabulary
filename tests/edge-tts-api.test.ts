import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GET, POST } from '../src/app/api/tts/edge/route';

const request = (body: unknown, signal?: AbortSignal) => new Request('http://local/api/tts/edge', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
});

test('Edge API rejects malformed input without synthesizing or reflecting the supplied text', async () => {
  const sentinel = 'private-fixture-sentinel';
  for (const value of [null, [], {}, { text: [] }, { text: '' }, { text: sentinel, speed: '1' },
    { text: sentinel, speed: 0.1 }, { text: sentinel, pitch: 8 }, { text: sentinel, voiceId: 'en-US-EmmaNeural"/>' },
    { text: sentinel.repeat(1000) }]) {
    const response = await POST(request(value));
    assert.equal(response.status, 400);
    assert.ok(!(await response.text()).includes(sentinel));
  }
  const badJSON = new Request('http://local/api/tts/edge', { method: 'POST', body: '{' });
  assert.equal((await POST(badJSON)).status, 400);
});

test('an already cancelled Edge request is reported as cancelled', async () => {
  const controller = new AbortController(); controller.abort();
  const response = await POST(request({ text: 'Synthetic request.' }, controller.signal));
  assert.equal(response.status, 499);
});

test('existing Edge voice catalogue remains available', async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  const voices = await response.json();
  assert.ok(voices.some((voice: { id: string }) => voice.id === 'en-US-EmmaNeural'));
  assert.ok(voices.some((voice: { id: string }) => voice.id === 'en-US-AvaNeural'));
});
