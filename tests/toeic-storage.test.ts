import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getToeicDraft,
  saveToeicDraft,
  clearToeicDraft,
  getToeicHistory,
  saveToeicAttempt,
  getToeicAttempt,
  adoptGuestToeicData,
} from '../src/lib/toeic/storage';
import { setScopeForInitialization } from '../src/lib/cloud/scope';
import { clearPwaCacheAndReload } from '../src/lib/pwa/refresh';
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

test('Guest TOEIC 945 attempt is adopted into user scope and preserved across clearPwaCacheAndReload', async () => {
  storage.clear();
  setScopeForInitialization('guest');

  const guestAttempt: ToeicAttempt = {
    id: 'attempt-945-desktop',
    testId: 'ets-2024-test-01',
    testTitle: 'ETS TOEIC 2024 - Test 01',
    mode: 'full',
    startedAt: 1700010000000,
    completedAt: 1700017200000,
    timeSpentSeconds: 7200,
    answers: { 1: 'A' },
    flags: [],
    scores: undefined as never,
    score: {
      listeningRaw: 97,
      readingRaw: 94,
      listeningScaled: 495,
      readingScaled: 450,
      totalScaled: 945,
    },
  } as unknown as ToeicAttempt;

  await saveToeicAttempt(guestAttempt);
  assert.ok(storage.get('coach_toeic_guest_history'));

  // Simulate user signed in on mobile/desktop after taking test as guest
  setScopeForInitialization('user:11111111-1111-4111-8111-111111111111');
  storage.delete('toeic_history');

  await adoptGuestToeicData();
  const adoptedHistory = getToeicHistory();
  assert.equal(adoptedHistory.length, 1);
  assert.equal(adoptedHistory[0]?.testId, 'ets-2024-test-01');
  assert.equal(adoptedHistory[0]?.score.totalScaled, 945);

  // Mock CacheStorage + ServiceWorker registration
  const deletedCaches: string[] = [];
  const swMessages: unknown[] = [];
  let swUpdated = false;
  (globalThis as unknown as Record<string, unknown>).window = {
    caches: {
      keys: async () => ['coachmyenglish-pami-v5-20261126', 'coachmyenglish-pami-v6-20261126'],
      delete: async (k: string) => {
        deletedCaches.push(k);
        return true;
      },
    },
    location: { reload: () => {} },
  };
  const origNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const origWin = (globalThis as unknown as Record<string, unknown>).window;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      onLine: false,
      serviceWorker: {
        controller: { postMessage: (m: unknown) => swMessages.push(m) },
        getRegistrations: async () => [
          {
            active: { postMessage: (m: unknown) => swMessages.push(m) },
            waiting: null,
            update: async () => {
              swUpdated = true;
            },
          },
        ],
      },
    },
  });

  try {
    const res = await clearPwaCacheAndReload({ skipReload: true });
    assert.equal(res.clearedCaches, 2);
    assert.deepEqual(deletedCaches, [
      'coachmyenglish-pami-v5-20261126',
      'coachmyenglish-pami-v6-20261126',
    ]);
    assert.equal(swUpdated, true);
    assert.ok(swMessages.length >= 1);

    // Learner TOEIC 945 score must remain untouched after PWA cache clear!
    const persistedAfterClear = getToeicHistory();
    assert.equal(persistedAfterClear[0]?.score.totalScaled, 945);
  } finally {
    setScopeForInitialization('guest');
    (globalThis as unknown as Record<string, unknown>).window = origWin;
    if (origNavDesc) Object.defineProperty(globalThis, 'navigator', origNavDesc);
  }
});
