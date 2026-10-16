import assert from 'node:assert/strict';
import test from 'node:test';
import { YoutubeTranscript } from 'youtube-transcript-plus';
import { GET } from '../src/app/api/youtube/transcript/route';

const syntheticKey = 'synthetic-secret-never-log';
const syntheticTranscript = 'Synthetic private transcript never log';

test('transcript success and provider failures never log credentials or transcript bodies', async (t) => {
  const logs: unknown[][] = [];
  for (const method of ['log', 'warn', 'error'] as const) {
    t.mock.method(console, method, (...args: unknown[]) => { logs.push(args); });
  }
  t.mock.method(YoutubeTranscript, 'fetchTranscript', async () => { throw new Error('synthetic fallback unavailable'); });
  let status = 200;
  let rejectProvider = false;
  t.mock.method(globalThis, 'fetch', async (url: string | URL | Request) => {
    if (String(url).includes('api.supadata.ai')) {
      if (rejectProvider) throw new Error(`${syntheticKey} ${syntheticTranscript}`);
      return status === 200
        ? Response.json({ content: [{ text: syntheticTranscript, offset: 1000, duration: 2000 }] })
        : new Response(`${syntheticKey} ${syntheticTranscript}`, { status });
    }
    return Response.json({ title: 'Synthetic video' });
  });
  const request = () => new Request('https://app.example/api/youtube/transcript?url=abcdefghijk', {
    headers: { host: 'app.example', 'x-supadata-api-key': syntheticKey },
  });
  const success = await GET(request());
  assert.equal(success.status, 200);
  assert.equal((await success.json()).segments[0].text, syntheticTranscript);
  status = 403;
  assert.equal((await GET(request())).status, 404);
  rejectProvider = true;
  assert.equal((await GET(request())).status, 404);
  const output = logs.flat().map((value) => value instanceof Error ? value.message : String(value)).join('\n');
  assert.ok(!output.includes(syntheticKey), 'credential leaked to logs');
  assert.ok(!output.includes(syntheticTranscript), 'transcript leaked to logs');
});
