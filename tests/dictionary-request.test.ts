import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestDictionary } from '../src/services/dictionary-request';
import { lookupWord } from '../src/services/dictionary';
const entry = [{ word: 'handsome', phonetics: [], meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: 'Attractive.', synonyms: [], antonyms: [] }], synonyms: [], antonyms: [] }] }];
const direct = (url: unknown) => String(url).startsWith('https://');
const stalled = (signal: AbortSignal) => new Promise<Response>((_resolve, reject) => {
  if (signal.aborted) reject(signal.reason);
  else signal.addEventListener('abort', () => reject(signal.reason), { once: true });
});

test('fast direct lookup avoids the proxy and normalizes/encodes the word', async () => {
  const old = globalThis.fetch;const urls: string[] = [];
  globalThis.fetch = async url => { urls.push(String(url));return Response.json(entry); };
  try {
    const result = await lookupWord(' HANDSOME ');
    assert.equal(result.data?.word, 'handsome');assert.equal(result.success, true);
    await new Promise(resolve => setTimeout(resolve, 850));
    assert.deepEqual(urls, ['https://api.dictionaryapi.dev/api/v2/entries/en/handsome']);
  } finally { globalThis.fetch = old; }
});

test('direct network/CORS failure starts proxy immediately and keeps useful results', async () => {
  const old = globalThis.fetch;let calls = 0;
  globalThis.fetch = async url => { calls++;if (direct(url)) throw new TypeError('Synthetic CORS/network failure');return Response.json(entry); };
  try { const result = await lookupWord('handsome');assert.equal(result.success, true);assert.equal(calls, 2); }
  finally { globalThis.fetch = old; }
});

test('a slow direct request cannot block a healthy proxy; loser is aborted', async () => {
  const old = globalThis.fetch;let primarySignal: AbortSignal | undefined;
  globalThis.fetch = async (url, init) => {
    if (direct(url)) { primarySignal = init!.signal!;return stalled(primarySignal); }
    return Response.json(entry);
  };
  try { assert.equal((await lookupWord('handsome')).success, true);assert.equal(primarySignal?.aborted, true); }
  finally { globalThis.fetch = old; }
});

test('a proxy failure does not erase a slower successful direct result', async () => {
  const old = globalThis.fetch;let finish!: (r: Response) => void;let proxyCalled!: () => void;
  const seenProxy = new Promise<void>(resolve => { proxyCalled = resolve; });
  globalThis.fetch = async url => {
    if (direct(url)) return new Promise<Response>(resolve => { finish = resolve; });
    proxyCalled();return new Response('', { status: 504 });
  };
  try { const pending = lookupWord('handsome');await seenProxy;finish(Response.json(entry));assert.equal((await pending).success, true); }
  finally { globalThis.fetch = old; }
});

test('404 is authoritative and never shown as a timeout', async () => {
  const old = globalThis.fetch;let calls = 0;
  globalThis.fetch = async () => { calls++;return Response.json({ title: 'No Definitions Found' }, { status: 404 }); };
  try { const result = await lookupWord('syntheticmissing');assert.equal(result.success, false);assert.match(result.error!, /not found/);assert.equal(calls, 1); }
  finally { globalThis.fetch = old; }
});

test('invalid upstream data can recover through proxy; both failures remain actionable', async () => {
  const old = globalThis.fetch;let brokenProxy = false;
  globalThis.fetch = async url => direct(url) ? Response.json({ invalid: true }) : brokenProxy ? new Response('', { status: 502 }) : Response.json(entry);
  try {
    assert.equal((await lookupWord('handsome')).success, true);brokenProxy = true;
    const failed = await lookupWord('handsome');assert.equal(failed.success, false);assert.match(failed.error!, /invalid result|unavailable/);
  } finally { globalThis.fetch = old; }
});

test('cancellation aborts both in-flight paths and cannot start more requests', async () => {
  const old = globalThis.fetch;const signals: AbortSignal[] = [];const owner = new AbortController();
  let reachedProxy!: () => void;const ready = new Promise<void>(resolve => { reachedProxy = resolve; });
  globalThis.fetch = async (_url, init) => { signals.push(init!.signal!);if (signals.length === 2) reachedProxy();return stalled(init!.signal!); };
  try {
    const pending = requestDictionary('handsome', owner.signal);const rejected = assert.rejects(pending, { name: 'AbortError' });
    await ready;owner.abort();await rejected;assert.equal(signals.length, 2);assert.ok(signals.every(signal => signal.aborted));
  } finally { globalThis.fetch = old; }
});

test('an already-cancelled search never issues a network request', async () => {
  const old = globalThis.fetch;let called = false;const owner = new AbortController();owner.abort();
  globalThis.fetch = async () => { called = true;return Response.json(entry); };
  try { await assert.rejects(requestDictionary('handsome', owner.signal), { name: 'AbortError' });assert.equal(called, false); }
  finally { globalThis.fetch = old; }
});
