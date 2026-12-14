import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import { analyzeReadAloudParagraphs, findPhraseSpanInParagraphs } from '../src/lib/read-aloud/phonetics.server';
import {
  buildWordContextSnippet,
  computeOverallScore,
  resolveCriterionDetails,
  scoreBandFeedback,
  scoreTier,
} from '../src/lib/read-aloud/scoring';
import { mergeBrokenLinesInText, splitParagraphs } from '../src/lib/read-aloud/samples';
import { localOnly } from '../src/lib/cloud/types';
import { validateSyncEntity } from '../src/lib/cloud/validation';
import {
  deleteReadAloudPassage,
  listReadAloudAttempts,
  listReadAloudPassages,
  loadReadAloudAudio,
  saveReadAloudAttempt,
  saveReadAloudPassage,
} from '../src/services/readAloudStorage';
import type { ReadAloudAttempt, ReadAloudPassage } from '../src/lib/read-aloud/types';

test('CMUdict analyzer detects catenation, intrusion, assimilation, and elision while respecting punctuation breaks', () => {
  const { analyzed, linkingSpots } = analyzeReadAloudParagraphs([
    'Pick it up, an apple. Did you go out next week?',
  ]);
  assert.equal(analyzed.length, 1);
  assert.ok(analyzed[0].tokens.some((t) => t.clean === 'apple' && t.ipa?.includes('æ')));

  const phrases = linkingSpots.map((s) => `${s.type}:${s.phrase}`);
  assert.ok(phrases.some((p) => p === 'catenation:pick it'));
  assert.ok(phrases.some((p) => p === 'catenation:it up'));
  assert.ok(phrases.some((p) => p === 'catenation:an apple'));
  assert.ok(phrases.some((p) => p === 'assimilation:did you'));
  assert.ok(phrases.some((p) => p === 'intrusion:go out'));
  assert.ok(phrases.some((p) => p === 'elision:next week'));

  // Should NOT link across comma between "up," and "an"
  assert.ok(!linkingSpots.some((s) => s.phrase === 'up an'));
});

test('findPhraseSpanInParagraphs locates exact word indices', () => {
  const span = findPhraseSpanInParagraphs(
    ['First paragraph here.', 'Please check it out right now.'],
    'check it out',
  );
  assert.ok(span);
  assert.equal(span.paragraphIndex, 1);
  assert.equal(span.wordStartIndex, 1);
  assert.equal(span.wordEndIndex, 3);
});

test('computeOverallScore applies exact weights for linking OFF vs ON', () => {
  const base = {
    wordAccuracy: 80,
    pronunciationEnding: 70,
    wordStress: 90,
    pacingFluency: 80,
    intonationStress: 80,
    connectedSpeech: 50,
  };
  // OFF: 80*0.2 + 70*0.3 + 90*0.2 + 80*0.15 + 80*0.15 = 16 + 21 + 18 + 12 + 12 = 79
  assert.equal(computeOverallScore(base, false), 79);
  // ON: 80*0.15 + 70*0.25 + 90*0.15 + 80*0.15 + 80*0.15 + 50*0.15 = 12 + 17.5 + 13.5 + 12 + 12 + 7.5 = 74.5 -> 75
  assert.equal(computeOverallScore(base, true), 75);
  assert.equal(scoreBandFeedback(45).label, 'Mới khởi động');
  assert.equal(scoreBandFeedback(88).label, 'Tự tin & Mượt mà');
});

test('paragraph splitting and broken-line merging preserve user paragraph structure', () => {
  const raw = 'Line one\nbroken line two.\n\nSecond paragraph\ncontinues here.';
  const merged = mergeBrokenLinesInText(raw);
  const paras = splitParagraphs(merged);
  assert.deepEqual(paras, [
    'Line one broken line two.',
    'Second paragraph continues here.',
  ]);
});

test('cloud sync validation accepts readAloudPassage/Attempt and keeps readAloudAudio strictly localOnly', () => {
  assert.equal(localOnly('readAloudAudio', 'any-key'), true);
  assert.equal(localOnly('readAloudPassage', 'p-1'), false);
  assert.equal(localOnly('readAloudAttempt', 'a-1'), false);

  const passage: ReadAloudPassage = {
    id: 'p-1',
    title: 'Test Passage',
    sourceType: 'paste',
    paragraphs: ['Hello world.'],
    autoLinkingSpots: [],
    customLinkingSpots: [],
    bestOverallScore: 85,
    bestByCriterion: { wordAccuracy: 90 },
    attemptCount: 1,
    lastPracticedAt: 1000,
    createdAt: 1000,
    updatedAt: 1000,
  };
  assert.doesNotThrow(() => validateSyncEntity('readAloudPassage', 'p-1', passage, false));
});

test('IndexedDB scoped storage saves passages, attempts, bestByCriterion, and local-only audio', async () => {
  const passage: ReadAloudPassage = {
    id: 'test-passage-idb',
    title: 'IDB Test',
    sourceType: 'paste',
    paragraphs: ['Pick it up right now.'],
    autoLinkingSpots: [],
    customLinkingSpots: [],
    bestOverallScore: null,
    bestByCriterion: {},
    attemptCount: 0,
    lastPracticedAt: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await saveReadAloudPassage(passage, 'guest');
  const list = await listReadAloudPassages('guest');
  assert.ok(list.some((p) => p.id === 'test-passage-idb'));

  const attempt: ReadAloudAttempt = {
    id: 'attempt-1',
    passageId: 'test-passage-idb',
    scopeMode: 'full',
    paragraphIndex: null,
    engineUsed: 'A',
    linkingEnabled: true,
    overallScore: 84,
    criteriaScores: {
      wordAccuracy: 90,
      pronunciationEnding: 80,
      wordStress: 85,
      pacingFluency: 82,
      intonationStress: 80,
      connectedSpeech: 88,
    },
    strength: 'Đọc rõ âm cuối.',
    priorities: ['Chú ý nối âm pick it up.'],
    wordIssues: [],
    linkingEvaluations: [],
    audioAvailableLocal: true,
    createdAt: Date.now(),
  };

  const fakeAudio = new Blob(['audio-bytes'], { type: 'audio/webm' });
  const saved = await saveReadAloudAttempt(passage, attempt, fakeAudio, 'guest');
  assert.equal(saved.passage.bestOverallScore, 84);
  assert.equal(saved.passage.bestByCriterion.connectedSpeech, 88);
  assert.equal(saved.passage.attemptCount, 1);

  const attempts = await listReadAloudAttempts('test-passage-idb', 'guest');
  assert.equal(attempts.length, 1);
  assert.ok(attempts[0].audioRefKey);

  const loadedAudio = await loadReadAloudAudio(attempts[0].audioRefKey!, 'guest');
  assert.ok(loadedAudio instanceof Blob);

  await deleteReadAloudPassage('test-passage-idb', 'guest');
  const afterDelete = await listReadAloudPassages('guest');
  assert.ok(!afterDelete.some((p) => p.id === 'test-passage-idb'));
});

test('resolveCriterionDetails uses explicit criteriaFeedback and synthesizes concrete fallback from issues and telemetry', () => {
  const attempt: Pick<
    ReadAloudAttempt,
    'criteriaScores' | 'criteriaFeedback' | 'wordIssues' | 'linkingEvaluations' | 'vadTelemetry'
  > = {
    criteriaScores: {
      wordAccuracy: 88,
      pronunciationEnding: 75,
      wordStress: 80,
      pacingFluency: 70,
      intonationStress: 75,
      connectedSpeech: 70,
    },
    criteriaFeedback: {
      wordAccuracy: {
        issueVi: "Đọc sót từ 'notes' ở đoạn 1.",
        howToFixVi: 'Đọc chậm lại từng cụm 3–4 từ.',
      },
    },
    wordIssues: [
      {
        paragraphIndex: 0,
        wordIndex: 2,
        expected: 'six',
        severity: 'major',
        category: 'ending_sound',
        tipVi: 'Bật rõ âm /ks/ cuối từ six.',
      },
    ],
    linkingEvaluations: [
      {
        spotId: 'spot-1',
        phrase: 'pick it',
        paragraphIndex: 0,
        status: 'separated',
        tipVi: 'Nối /k/ sang /ɪ/.',
      },
    ],
    vadTelemetry: {
      speechDurationMs: 5000,
      totalDurationMs: 5500,
      pauseCount: 1,
      longPauseCount: 0,
      estimatedWpm: 203,
      pauseTimestampsMs: [],
    },
  };

  const acc = resolveCriterionDetails(attempt, 'wordAccuracy');
  assert.equal(acc.feedback.issueVi, "Đọc sót từ 'notes' ở đoạn 1.");
  assert.equal(acc.feedback.howToFixVi, 'Đọc chậm lại từng cụm 3–4 từ.');

  const pron = resolveCriterionDetails(attempt, 'pronunciationEnding');
  assert.ok(pron.feedback.issueVi.includes("Đoạn 1 'six'"));
  assert.equal(pron.relatedIssues.length, 1);

  const pacing = resolveCriterionDetails(attempt, 'pacingFluency');
  assert.ok(pacing.feedback.issueVi.includes('203 WPM'));
  assert.ok(pacing.feedback.howToFixVi.includes('120–150 WPM'));

  const linking = resolveCriterionDetails(attempt, 'connectedSpeech');
  assert.ok(linking.feedback.issueVi.includes("Đoạn 1 'pick it'"));
  assert.equal(linking.relatedLinking.length, 1);

  assert.equal(scoreTier(88).tone, 'success');
  assert.equal(scoreTier(75).tone, 'warning');
  assert.equal(scoreTier(55).tone, 'danger');

  const snippet = buildWordContextSnippet(['He bought six cups of tea.'], 0, 2);
  assert.deepEqual(snippet, {
    before: 'He bought',
    target: 'six',
    after: 'cups of',
  });

  const sampleParagraphs = ['Every morning, I practice English pronunciation carefully.'];
  const stressDetails = resolveCriterionDetails(attempt, 'wordStress', sampleParagraphs);
  assert.ok(stressDetails.practiceSpots.length > 0);
  assert.ok(stressDetails.feedback.issueVi.includes('Đoạn 1'));

  const intonationDetails = resolveCriterionDetails(attempt, 'intonationStress', sampleParagraphs);
  assert.ok(intonationDetails.practiceSpots.length > 0);
  assert.ok(intonationDetails.feedback.issueVi.includes('Every morning'));
});
