import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translateWordToVietnamese } from '../src/services/translation';

async function using(fetcher: typeof fetch, run: () => Promise<void>) {
  const previous = globalThis.fetch; globalThis.fetch = fetcher;
  try { await run(); } finally { globalThis.fetch = previous; }
}

test('headword uses validated Vietnamese output from the existing API', async () => {
  await using(async (url, init) => {
    assert.equal(url, '/api/translate');
    assert.equal(JSON.parse(String(init?.body)).text, 'amazing');
    return Response.json({ translated: 'tuyệt vời' });
  }, async () => assert.equal(await translateWordToVietnamese('amazing'), 'tuyệt vời'));
});

test('a primary outage uses independent word translation and validates the fallback', async () => {
  for (const fallback of ['kinh ngạc', 'amazing', '']) await using(async url =>
    String(url).startsWith('/') ? Response.json({ error: 'Synthetic rate limit' }, { status: 502 })
      : Response.json({ responseStatus: 200, responseData: { translatedText: fallback } }), async () => {
    if (fallback === 'kinh ngạc') assert.equal(await translateWordToVietnamese('amazing'), fallback);
    else await assert.rejects(translateWordToVietnamese('amazing'));
  });
});

test('malformed or echo API successes cannot become word meanings', async () => {
  for (const translated of [null, 'amazing', '', {}]) await using(async () => Response.json({ translated }), async () => {
    await assert.rejects(translateWordToVietnamese('amazing'));
  });
});

test('cancelled word lookup never starts the fallback', async () => {
  const owner = new AbortController(); let calls = 0;
  await using(async () => { calls++; owner.abort(); throw owner.signal.reason; }, async () => {
    await assert.rejects(translateWordToVietnamese('amazing', owner.signal), { name: 'AbortError' });
    assert.equal(calls, 1);
  });
});
