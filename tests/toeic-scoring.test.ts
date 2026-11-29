import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getListeningScaledScore, getReadingScaledScore, calculateToeicScore } from '../src/lib/toeic/scoring';
import { ETS_2024_TEST_01 } from '../src/data/toeic/ets-2024-test-01';

test('ETS listening scaled score bounds and accuracy', () => {
  assert.equal(getListeningScaledScore(0), 5);
  assert.equal(getListeningScaledScore(1), 5);
  assert.equal(getListeningScaledScore(100), 495);
  assert.equal(getListeningScaledScore(95), 495);
  // monotonic check
  let prev = 0;
  for (let r = 0; r <= 100; r++) {
    const s = getListeningScaledScore(r);
    assert.ok(s >= prev, `Listening score at ${r} (${s}) must be >= previous (${prev})`);
    prev = s;
  }
});

test('ETS reading scaled score bounds and accuracy', () => {
  assert.equal(getReadingScaledScore(0), 5);
  assert.equal(getReadingScaledScore(100), 495);
  let prev = 0;
  for (let r = 0; r <= 100; r++) {
    const s = getReadingScaledScore(r);
    assert.ok(s >= prev, `Reading score at ${r} (${s}) must be >= previous (${prev})`);
    prev = s;
  }
});

test('calculateToeicScore computes correct raw and scaled score', () => {
  // Test with perfect answers
  const perfectAnswers: Record<number, 'A' | 'B' | 'C' | 'D'> = {};
  for (const part of ETS_2024_TEST_01.parts) {
    for (const group of part.groups) {
      for (const q of group.questions) {
        perfectAnswers[q.questionNumber] = q.correctAnswer;
      }
    }
  }

  const result = calculateToeicScore(ETS_2024_TEST_01, perfectAnswers);
  assert.ok(result.score.listeningRaw > 0);
  assert.ok(result.score.readingRaw > 0);
  assert.equal(result.score.listeningScaled, 495);
  assert.equal(result.score.readingScaled, 495);
  assert.equal(result.score.totalScaled, 990);

  // Check part stats
  assert.equal(result.partStats[1].percentage, 100);
  assert.equal(result.partStats[2].percentage, 100);
  assert.equal(result.partStats[5].percentage, 100);
});

test('a 92 Listening / 87 Reading attempt still totals 945 and keeps part counts aligned', () => {
  const answers: Record<number, 'A' | 'B' | 'C' | 'D'> = {};
  let listeningWrong = 0;
  let readingWrong = 0;

  for (const part of ETS_2024_TEST_01.parts) {
    for (const group of part.groups) {
      for (const question of group.questions) {
        const isListening = part.partNumber <= 4;
        const wrongLimit = isListening ? 8 : 13;
        const wrongCount = isListening ? listeningWrong : readingWrong;
        const answer = wrongCount < wrongLimit
          ? (question.correctAnswer === 'A' ? 'B' : 'A')
          : question.correctAnswer;
        answers[question.questionNumber] = answer;
        if (answer !== question.correctAnswer) {
          if (isListening) listeningWrong++;
          else readingWrong++;
        }
      }
    }
  }

  const result = calculateToeicScore(ETS_2024_TEST_01, answers);
  assert.equal(result.score.listeningRaw, 92);
  assert.equal(result.score.readingRaw, 87);
  assert.equal(result.score.totalScaled, 945);
  assert.equal(
    Object.values(result.partStats).reduce((sum, part) => sum + part.correct, 0),
    179
  );
});

test('calculateToeicScore handles empty / wrong answers gracefully', () => {
  const emptyResult = calculateToeicScore(ETS_2024_TEST_01, {});
  assert.equal(emptyResult.score.listeningRaw, 0);
  assert.equal(emptyResult.score.readingRaw, 0);
  assert.equal(emptyResult.score.listeningScaled, 5);
  assert.equal(emptyResult.score.readingScaled, 5);
  assert.equal(emptyResult.score.totalScaled, 10);
});
