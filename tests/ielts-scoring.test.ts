import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getListeningBandScore,
  getAcademicReadingBandScore,
  roundToHalfBand,
  calculateWritingBand,
  calculateOverallBand,
  normalizeIeltsTextAnswer,
  countWords,
  isWithinWordLimit,
  gradeObjectiveQuestion,
  gradeObjectiveSection,
} from '../src/lib/ielts/scoring';
import type { IeltsQuestion } from '../src/types/ielts';

test('IELTS Listening & Academic Reading 40-question band conversion', () => {
  assert.equal(getListeningBandScore(40), 9.0);
  assert.equal(getListeningBandScore(39), 9.0);
  assert.equal(getListeningBandScore(35), 8.0);
  assert.equal(getListeningBandScore(30), 7.0);
  assert.equal(getListeningBandScore(23), 6.0);
  assert.equal(getListeningBandScore(0), 0.0);

  assert.equal(getAcademicReadingBandScore(40), 9.0);
  assert.equal(getAcademicReadingBandScore(33), 7.5);
  assert.equal(getAcademicReadingBandScore(30), 7.0);
  assert.equal(getAcademicReadingBandScore(23), 6.0);
  assert.equal(getAcademicReadingBandScore(19), 5.5);
  assert.equal(getAcademicReadingBandScore(0), 0.0);
});

test('Official IELTS half-band rounding rules (.25 -> .5, .75 -> +1.0)', () => {
  assert.equal(roundToHalfBand(6.125), 6.0);
  assert.equal(roundToHalfBand(6.25), 6.5);
  assert.equal(roundToHalfBand(6.625), 6.5);
  assert.equal(roundToHalfBand(6.75), 7.0);
  assert.equal(roundToHalfBand(8.875), 9.0);

  // Writing: (6.0 + 2 * 7.0) / 3 = 6.666 -> 6.5
  assert.equal(calculateWritingBand(6.0, 7.0), 6.5);
  // Writing: (6.5 + 2 * 7.5) / 3 = 7.166 -> 7.0
  assert.equal(calculateWritingBand(6.5, 7.5), 7.0);

  // Overall: (6.5 + 6.5 + 6.5 + 7.0) / 4 = 6.625 -> 6.5
  assert.equal(calculateOverallBand([6.5, 6.5, 6.5, 7.0]), 6.5);
  // Overall: (7.0 + 7.0 + 6.5 + 6.5) / 4 = 6.75 -> 7.0
  assert.equal(calculateOverallBand([7.0, 7.0, 6.5, 6.5]), 7.0);
});

test('Text normalization, word counting, and word-limit validation', () => {
  assert.equal(normalizeIeltsTextAnswer('  15th  May. '), '15th may');
  assert.equal(normalizeIeltsTextAnswer('“TRUE”'), 'true');
  assert.equal(countWords('The chart illustrates urban growth.'), 5);
  assert.equal(countWords('   '), 0);

  const ok = isWithinWordLimit('15 May', 1, true);
  assert.equal(ok.valid, true);
  assert.equal(ok.wordCount, 1);
  assert.equal(ok.numberCount, 1);

  const tooManyWords = isWithinWordLimit('the main railway station', 2, true);
  assert.equal(tooManyWords.valid, false);

  const numberForbidden = isWithinWordLimit('2025', 2, false);
  assert.equal(numberForbidden.valid, false);
});

test('Objective question grading supports gap_fill variants, TFNG, and mcq_multi', () => {
  const gapQ: IeltsQuestion = {
    id: 'q1',
    questionNumber: 1,
    type: 'gap_fill',
    prompt: 'Date of arrival',
    correctAnswers: ['15 May', '15th May'],
    maxWords: 1,
    allowNumber: true,
    explanationVi: 'Nghe thấy 15 May.',
  };
  assert.equal(gradeObjectiveQuestion(gapQ, '15th may '), true);
  assert.equal(gradeObjectiveQuestion(gapQ, 'on 15th May'), false); // exceeds maxWords=1

  const multiQ: IeltsQuestion = {
    id: 'q2',
    questionNumber: 2,
    type: 'mcq_multi',
    prompt: 'Choose TWO letters A-E',
    correctAnswers: ['B', 'D'],
    selectCount: 2,
    explanationVi: 'B và D đúng.',
  };
  assert.equal(gradeObjectiveQuestion(multiQ, ['d', 'b']), true);
  assert.equal(gradeObjectiveQuestion(multiQ, ['B']), false);

  const tfngQ: IeltsQuestion = {
    id: 'q3',
    questionNumber: 3,
    type: 'tfng',
    prompt: 'The author visited Mars.',
    correctAnswers: ['NOT GIVEN'],
    explanationVi: 'Không đề cập.',
  };
  assert.equal(gradeObjectiveQuestion(tfngQ, 'not given'), true);

  const summary = gradeObjectiveSection([gapQ, multiQ, tfngQ], {
    1: '15 May',
    2: ['B', 'D'],
    3: 'FALSE',
  });
  assert.equal(summary.correct, 2);
  assert.equal(summary.total, 3);
  assert.equal(summary.percentage, 67);
});
