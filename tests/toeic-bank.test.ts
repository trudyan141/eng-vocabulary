import test from 'node:test';
import assert from 'node:assert/strict';
import { TOEIC_TESTS, TOEIC_TEST_SUMMARIES, getToeicTestById } from '../src/data/toeic';
import type { ToeicQuestion } from '../src/types/toeic';

test('TOEIC test bank contains both official and mock tests with 200 questions each', () => {
  assert.equal(TOEIC_TESTS.length, 15, 'All 15 tests (ETS 2024 Test 01-10 + ETS 2023 + Hacker/YBM/Mock/Challenger) must be unlocked and available');

  for (const t of TOEIC_TESTS) {
    assert.ok(t.id, 'Test must have id');
    assert.ok(t.title, 'Test must have title');
    assert.ok(t.year >= 2023, 'Test year must be recent (2023 - 2026)');
    assert.equal(t.totalQuestions, 200, `${t.id} must have 200 total questions`);
    assert.equal(t.parts.length, 7, `${t.id} must have 7 parts`);

    let questionCount = 0;
    for (const p of t.parts) {
      for (const g of p.groups) {
        questionCount += g.questions.length;
      }
    }
    assert.equal(questionCount, 200, `${t.id} must sum up to 200 questions`);
  }
});

test('TOEIC test summaries clearly categorize official vs mock tests and all are available', () => {
  const official = TOEIC_TEST_SUMMARIES.filter(s => s.type === 'official');
  const mock = TOEIC_TEST_SUMMARIES.filter(s => s.type === 'mock');

  assert.ok(official.length >= 11, 'Must have official ETS 2024 Test 01-10 & ETS 2023 tests');
  assert.ok(mock.length >= 3, 'Must have mock and predicted tests for 2025-2026');

  // Verify that all 15 tests are available with no 'coming_soon'
  for (const s of TOEIC_TEST_SUMMARIES) {
    assert.equal(s.status, 'available', `${s.id} must be unlocked with status 'available'`);
  }

  // Verify getToeicTestById retrieves tests correctly
  const test1 = getToeicTestById('ets-2024-test-01');
  assert.ok(test1, 'ets-2024-test-01 must exist');
  assert.equal(test1.type, 'official');

  const testMock25 = getToeicTestById('toeic-2025-mock-01');
  assert.ok(testMock25, 'toeic-2025-mock-01 must exist');
  assert.equal(testMock25.type, 'mock');
  assert.equal(testMock25.year, 2025);

  const testChallenger = getToeicTestById('toeic-2026-challenger-01');
  assert.ok(testChallenger, 'toeic-2026-challenger-01 must exist');
  assert.equal(testChallenger.totalQuestions, 200);
});

test('every test has unique Part 1 images pointing to its dedicated directory', () => {
  const seenImageUrls = new Set<string>();

  for (const t of TOEIC_TESTS) {
    const part1 = t.parts.find(p => p.partNumber === 1);
    assert.ok(part1, `${t.id} must have Part 1`);
    assert.equal(part1.groups.length, 6, `${t.id} Part 1 must have 6 questions`);

    for (let i = 0; i < 6; i++) {
      const q: ToeicQuestion = part1.groups[i].questions[0];
      assert.ok(q, `Question ${i + 1} must exist`);
      assert.ok(q.imageUrl, `Question ${i + 1} in ${t.id} must have an image URL`);

      // Verify URL points to this specific test's image folder for question i+1
      const cleanUrl = q.imageUrl.split('?')[0];
      assert.ok(
        cleanUrl.startsWith(`/images/toeic/${t.id}/part1/q${i + 1}`),
        `Image URL ${q.imageUrl} in ${t.id} must be dedicated to question ${i + 1}`
      );

      // Verify no duplicates across the entire bank
      assert.ok(!seenImageUrls.has(cleanUrl), `Image URL ${cleanUrl} is duplicated across tests!`);
      seenImageUrls.add(cleanUrl);
    }
  }

  assert.equal(seenImageUrls.size, 90, 'Must have 90 unique Part 1 images across all 15 tests');
});

test('ETS 2024 Test 02 Rainsy article is restored as a continuous Part 7 reading passage', () => {
  const test02 = getToeicTestById('ets-2024-test-02');
  assert.ok(test02);
  const group = test02.parts.find(part => part.partNumber === 7)?.groups.find(item => item.id === 'ets24-t2-p7-g3');
  assert.ok(group?.passageText);

  assert.ok(group.passageText.startsWith('Rainsy To Move Headquarters\n\nDADE (July 11)'));
  assert.ok(group.passageText.includes('Rainsy helps these businesses manage and understand their customer data.'));
  assert.ok(group.passageText.includes('The company\'s new Dade offices are located at 12 Glacier Parkway.'));
  assert.ok(!group.passageText.includes('|'), 'Column extraction delimiters must not turn the article into a table.');
  assert.deepEqual(group.questions.map(question => question.questionNumber), [151, 152]);
});
