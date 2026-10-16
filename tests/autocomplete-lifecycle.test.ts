import assert from 'node:assert/strict';
import test from 'node:test';
import { getWordSuggestionsDebounced } from '../src/services/autocomplete';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test('debounced suggestions suppress late callbacks after cancellation', async (t) => {
  let finish!: (response: Response) => void;
  let started!: () => void;
  const pending = new Promise<void>((resolve) => { started = resolve; });
  t.mock.method(globalThis, 'fetch', () => new Promise<Response>((resolve) => { finish = resolve; started(); }));
  const results: unknown[] = [];
  const cancel = getWordSuggestionsDebounced('synthetic', (value) => results.push(value), 0);
  await pending;
  cancel();
  finish(Response.json([{ word: 'synthetic', score: 1 }]));
  await wait(10);
  assert.deepEqual(results, []);
});

test('debounced callback failures are handled without logging private callback data', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json([{ word: 'synthetic', score: 1 }]));
  const logged: unknown[][] = [];
  let delivered!: () => void;
  const reported = new Promise<void>((resolve) => { delivered = resolve; });
  t.mock.method(console, 'error', (...args: unknown[]) => { logged.push(args); delivered(); });
  getWordSuggestionsDebounced('synthetic', () => { throw new Error('synthetic-private-callback-body'); }, 0);
  await reported;
  assert.equal(logged.length, 1);
  assert.ok(!JSON.stringify(logged).includes('synthetic-private-callback-body'));
});
