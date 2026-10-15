import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { GET } from '../src/app/api/dictionary/route';
import { parseWiktionary } from '../src/lib/dictionary-fallback.server';
const fixture = { en: [{ partOfSpeech: 'Noun', definitions: [{ definition: '<a href="/wiki/exciting">Exciting</a> &amp; unusual experience.', examples: ['An <b>adventure</b>.'] }] }] };
const request = () => new NextRequest('http://local/api/dictionary?word=adventure');
async function using(fetcher: typeof fetch, run: () => Promise<void>) {
  const previous = globalThis.fetch; globalThis.fetch = fetcher;
  try { await run(); } finally { globalThis.fetch = previous; }
}

test('Wiktionary definitions become plain English text with attribution and no invented IPA', () => {
  const entries = parseWiktionary(fixture, 'adventure')!;
  assert.equal(entries[0].meanings[0].definitions[0].definition, 'Exciting & unusual experience.');
  assert.equal(entries[0].meanings[0].definitions[0].example, 'An adventure.');
  assert.deepEqual(entries[0].phonetics, []);
  assert.match(entries[0].sourceUrls![0], /wiktionary.org\/wiki\/adventure/);
  assert.equal(parseWiktionary({ fr: [] }, 'adventure'), null);
  assert.equal(parseWiktionary({ en: [null, { partOfSpeech: 'Noun', definitions: [null, {}] }] }, 'adventure'), null);
});

test('real-world HTML404 primary failure recovers from independent source immediately', async () => {
  const urls: string[] = [];
  await using(async url => {
    urls.push(String(url));
    return String(url).includes('dictionaryapi.dev') ? new Response('<html>404 page</html>', { status: 404 }) : Response.json(fixture);
  }, async () => {
    const response = await GET(request());
    assert.equal(response.status, 200);
    assert.equal((await response.json())[0].word, 'adventure');
    assert.equal(urls.length, 2);
    assert.match(urls[1], /en.wiktionary.org/);
  });
});

test('stalled primary cannot block fallback and losing requests are cancelled', async () => {
  let signal: AbortSignal | undefined;
  await using(async (url, init) => {
    if (!String(url).includes('dictionaryapi.dev')) return Response.json(fixture);
    signal = init!.signal!;
    return new Promise<Response>((_, reject) => signal!.addEventListener('abort', () => reject(signal!.reason), { once: true }));
  }, async () => {
    assert.equal((await GET(request())).status, 200);
    assert.equal(signal?.aborted, true);
  });
});

test('both sources missing vs network failures remain distinct recoverable errors', async () => {
  for (const status of [404, 503]) await using(async () => Response.json({ error: 'Synthetic unavailable' }, { status }), async () => {
    const response = await GET(request());
    assert.equal(response.status, status === 404 ? 404 : 502);
    assert.equal(Array.isArray(await response.json()), false);
  });
});

test('fast primary avoids fallback', async () => {
  let calls = 0;
  const entry = [{ word: 'adventure', phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'An experience.' }] }] }];
  await using(async () => { calls++; return Response.json(entry); }, async () => {
    assert.equal((await GET(request())).status, 200);
    assert.equal(calls, 1);
  });
});

test('caller cancellation aborts provider work before starting fallback', async () => {
  const controller = new AbortController();
  let calls = 0;
  await using(async (_url, init) => {
    calls++;
    controller.abort();
    init!.signal!.throwIfAborted();
    throw new Error('unreachable');
  }, async () => {
    const response = await GET(new NextRequest('http://local/api/dictionary?word=adventure', { signal: controller.signal }));
    assert.equal(response.status, 502);
    assert.equal(calls, 1);
  });
});
