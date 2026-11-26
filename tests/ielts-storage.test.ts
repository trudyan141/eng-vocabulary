import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localOnly } from '../src/lib/cloud/types';
import {
  getIeltsDraft,
  saveIeltsDraft,
  clearIeltsDraft,
  getIeltsHistory,
  saveIeltsAttempt,
  getIeltsAttempt,
  getIeltsTargetBand,
  setIeltsTargetBand,
  getIeltsSkillSummary,
} from '../src/lib/ielts/storage';
import type { IeltsAttempt, IeltsDraft } from '../src/types/ielts';

function setupMockWindow() {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, val: string) {
      store.set(key, val);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
  (globalThis as unknown as Record<string, unknown>).window = globalThis;
  (globalThis as unknown as Record<string, unknown>).localStorage = mockStorage;
}

test('Cloud localOnly treats ielts_history, ielts_draft_*, and ielts_target_band as local-only', () => {
  assert.equal(localOnly('local', 'ielts_history'), true);
  assert.equal(localOnly('local', 'ielts_target_band'), true);
  assert.equal(localOnly('local', 'ielts_draft_mock:cambridge-19-test-01'), true);
  assert.equal(localOnly('practice', 'ielts:attempt-1'), false);
});

test('IELTS draft, target band, attempt persistence, and skill summary calculation', async () => {
  setupMockWindow();

  setIeltsTargetBand(7.5);
  assert.equal(getIeltsTargetBand(), 7.5);

  const draft: IeltsDraft = {
    draftId: 'mock:cambridge-19-test-01',
    testId: 'cambridge-19-test-01',
    testTitle: 'Cambridge IELTS 19 - Test 1',
    kind: 'mock',
    scope: 'full',
    mode: 'strict',
    currentSection: 'reading',
    remainingSecondsBySection: {
      listening: 0,
      reading: 3100,
      writing: 3600,
      speaking: 840,
    },
    listeningAnswers: { 1: '15 May' },
    readingAnswers: { 1: 'TRUE' },
    writingResponses: { task1: '', task2: '' },
    speakingNotes: '',
    speakingTranscripts: {},
    flags: { 'reading:1': true },
    highlights: [],
    lastSavedAt: Date.now(),
  };

  saveIeltsDraft(draft);
  const loadedDraft = getIeltsDraft('mock:cambridge-19-test-01');
  assert.ok(loadedDraft);
  assert.equal(loadedDraft?.currentSection, 'reading');
  assert.equal(loadedDraft?.readingAnswers[1], 'TRUE');

  const attempt: IeltsAttempt = {
    id: 'ielts-att-1',
    testId: 'cambridge-19-test-01',
    testTitle: 'Cambridge IELTS 19 - Test 1',
    kind: 'mock',
    scope: 'full',
    mode: 'strict',
    startedAt: Date.now() - 100000,
    completedAt: Date.now(),
    durationSeconds: 100,
    scores: {
      listeningRaw: 33,
      listeningTotal: 40,
      listeningBand: 7.5,
      readingRaw: 31,
      readingTotal: 40,
      readingBand: 7.0,
      writingBand: 6.5,
      speakingBand: 7.0,
      overallBand: 7.0,
    },
  };

  await saveIeltsAttempt(attempt);

  // Submitting mock clears its draft automatically
  assert.equal(getIeltsDraft('mock:cambridge-19-test-01'), null);
  assert.equal(getIeltsHistory().length, 1);
  assert.equal(getIeltsAttempt('ielts-att-1')?.scores.overallBand, 7.0);

  const summary = getIeltsSkillSummary();
  assert.equal(summary.overallBand, 7.0);
  assert.equal(summary.skills.listening, 7.5);
  assert.equal(summary.skills.reading, 7.0);
  assert.equal(summary.skills.writing, 6.5);
  assert.equal(summary.skills.speaking, 7.0);

  clearIeltsDraft('nonexistent');
});
