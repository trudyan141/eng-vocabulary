import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/translate/route';

const source = 'One evening, Leo decided to change his routine.';
const request = (body: unknown = { text: source }) => new NextRequest('http://local/api/translate', {
  method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' },
});

async function upstream(fetcher: typeof fetch, run: () => Promise<void>) {
  const previous = globalThis.fetch;
  globalThis.fetch = fetcher;
  try { await run(); } finally { globalThis.fetch = previous; }
}

test('translation failures never report the English source as a successful translation', async () => {
  for (const fetcher of [
    async () => { throw new Error('Synthetic offline'); },
    async () => new Response('', { status: 429 }),
    async () => Response.json({ unexpected: true }),
    async () => Response.json([[]]),
    async () => Response.json([[[source, source]]]),
    async () => Response.json([[[`  ${source.toUpperCase()}  `, source]]]),
    async () => Response.json([[[{ invalid: true }, source]]]),
  ] as typeof fetch[]) await upstream(fetcher, async () => {
    const response = await POST(request());
    assert.equal(response.status, 502);
    const data = await response.json();
    assert.equal(data.translated, undefined);
    assert.equal(data.original, undefined);
    assert.equal(typeof data.error, 'string');
  });
});

test('valid Vietnamese translation joins every segment and forwards cancellation/deadline', async () => {
  await upstream(async (url, init) => {
    assert.equal(new URL(String(url)).searchParams.get('tl'), 'vi');
    assert.equal(new URL(String(url)).searchParams.get('q'), source);
    assert.ok(init?.signal instanceof AbortSignal);
    return Response.json([[['Một buổi tối, ', 'One evening, '], ['Leo quyết định thay đổi thói quen.', 'Leo decided to change his routine.']]]);
  }, async () => {
    const response = await POST(request());
    assert.equal(response.status, 200);
    assert.equal((await response.json()).translated, 'Một buổi tối, Leo quyết định thay đổi thói quen.');
  });
});

test('invalid inputs are rejected before contacting the translation provider', async () => {
  await upstream(async () => { assert.fail('must not fetch'); }, async () => {
    for (const body of [null, {}, { text: ' ' }, { text: 'x'.repeat(5001) }, { text: source, to: null }, { text: source, from: ['en'] }]) {
      assert.equal((await POST(request(body))).status, 400);
    }
  });
});

import { createAsyncCache } from '../src/lib/async-cache';
import { validateTranslation } from '../src/lib/translation-response';

test('client validation rejects a source echo without caching it, and retry can succeed', async () => {
  const cache = createAsyncCache<string>();
  let calls = 0;
  const load = () => cache.get(source, async () => {
    calls++;
    return validateTranslation(calls === 1 ? source : 'Một buổi tối, Leo quyết định thay đổi thói quen.', source);
  });
  await assert.rejects(load(), /Untranslated source/);
  assert.equal(await load(), 'Một buổi tối, Leo quyết định thay đổi thói quen.');
  await load();
  assert.equal(calls, 2);
  assert.throws(() => validateTranslation('   ', source));
});

test('upstream cancellation/body failures return a recoverable error', async () => {
  for (const fetcher of [
    async () => { throw new DOMException('Synthetic deadline', 'TimeoutError'); },
    async () => new Response('invalid json'),
  ] as typeof fetch[]) await upstream(fetcher, async () => {
    assert.equal((await POST(request())).status, 502);
  });
  const controller = new AbortController();
  controller.abort();
  await upstream(async (_url, init) => {
    assert.equal(init?.signal?.aborted, true);
    init?.signal?.throwIfAborted();
    throw new Error('unreachable');
  }, async () => {
    assert.equal((await POST(new NextRequest('http://local/api/translate', {
      method: 'POST', body: JSON.stringify({ text: source }), signal: controller.signal,
    }))).status, 502);
  });
});
