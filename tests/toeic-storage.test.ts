import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getToeicDraft, saveToeicDraft, clearToeicDraft, getToeicHistory, saveToeicAttempt, getToeicAttempt } from '../src/lib/toeic/storage';
import type { ToeicDraft, ToeicAttempt } from '../src/types/toeic';

// Setup mock window/localStorage in node environment
const storage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, String(value)),
  removeItem: (key: string) => storage.delete(key),
  clear: () => storage.clear(),
  get length() { return storage.size; },
  key: (i: number) => Array.from(storage.keys())[i] ?? null
};
(globalThis as unknown as { window: unknown; localStorage: unknown }).window = {};
(globalThis as unknown as { localStorage: unknown }).localStorage = mockLocalStorage;

test('ToeicDraft lifecycle: save, get, clear', () => {
  const testDraft: ToeicDraft = {
    testId: 'ets-2024-test-01',
    mode: 'full',
    startedAt: 1700000000000,
    lastSavedAt: 1700000000000,
    remainingSeconds: 6800,
    answers: { 1: 'A', 2: 'B', 101: 'C' },
    flags: [101],
    currentQuestionNumber: 102
  };

  saveToeicDraft(testDraft);
  const loaded = getToeicDraft('ets-2024-test-01');
  assert.ok(loaded);
  assert.equal(loaded.testId, 'ets-2024-test-01');
  assert.equal(loaded.answers[1], 'A');
  assert.equal(loaded.answers[101], 'C');
  assert.deepEqual(loaded.flags, [101]);

  clearToeicDraft('ets-2024-test-01');
  assert.equal(getToeicDraft('ets-2024-test-01'), null);
});

test('ToeicAttempt lifecycle: save and retrieve history', async () => {
  const attempt: ToeicAttempt = {
    id: 'attempt-test-123',
    testId: 'ets-2024-test-01',
    testTitle: 'ETS TOEIC 2024 - Test 01',
    mode: 'full',
    startedAt: 1700000000000,
    completedAt: 1700007200000,
    timeSpentSeconds: 7200,
    answers: { 1: 'A', 2: 'B' },
    flags: [],
    score: {
      listeningRaw: 80,
      readingRaw: 75,
      listeningScaled: 440,
      readingScaled: 395,
      totalScaled: 835
    },
    partStats: {
      1: { correct: 6, total: 6, percentage: 100 },
      2: { correct: 20, total: 25, percentage: 80 },
      3: { correct: 30, total: 39, percentage: 77 },
      4: { correct: 24, total: 30, percentage: 80 },
      5: { correct: 25, total: 30, percentage: 83 },
      6: { correct: 12, total: 16, percentage: 75 },
      7: { correct: 38, total: 54, percentage: 70 }
    }
  };

  await saveToeicAttempt(attempt);

  const history = getToeicHistory();
  assert.ok(history.length > 0);
  assert.equal(history[0].id, 'attempt-test-123');
  assert.equal(history[0].score.totalScaled, 835);

  const found = getToeicAttempt('attempt-test-123');
  assert.ok(found);
  assert.equal(found?.score.listeningScaled, 440);
});
