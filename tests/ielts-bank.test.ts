import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IELTS_MOCK_CATALOG } from '../src/data/ielts/catalog';
import { loadIeltsMockTest } from '../src/data/ielts/loader';
import { IELTS_READING_DRILLS, IELTS_WRITING_DRILLS, IELTS_SPEAKING_PART2_DRILLS } from '../src/data/ielts/drills';

test('Every catalogued IELTS mock test loads 40 Listening, 40 Reading, 2 Writing, and 3 Speaking parts', async () => {
  assert.ok(IELTS_MOCK_CATALOG.length >= 5);

  for (const meta of IELTS_MOCK_CATALOG) {
    const testData = await loadIeltsMockTest(meta.id);
    assert.ok(testData, `Mock test ${meta.id} must load`);

    const lQuestions = testData!.listening.flatMap((p) => p.groups.flatMap((g) => g.questions));
    assert.equal(lQuestions.length, 40, `${meta.id} must have 40 Listening questions`);

    const rQuestions = testData!.reading.flatMap((p) => p.groups.flatMap((g) => g.questions));
    assert.equal(rQuestions.length, 40, `${meta.id} must have 40 Reading questions`);

    // Verify every Reading question has an evidenceQuote that exists verbatim in its passage
    for (const passage of testData!.reading) {
      const paraMap = new Map(passage.paragraphs.map((p) => [p.label, p.text]));
      for (const group of passage.groups) {
        for (const q of group.questions) {
          assert.ok(q.evidenceParagraph, `${meta.id} R Q${q.questionNumber} missing evidenceParagraph`);
          assert.ok(q.evidenceQuote, `${meta.id} R Q${q.questionNumber} missing evidenceQuote`);
          const paraText = paraMap.get(q.evidenceParagraph!);
          assert.ok(paraText, `${meta.id} R Q${q.questionNumber} invalid paragraph ${q.evidenceParagraph}`);
          assert.ok(
            paraText!.includes(q.evidenceQuote!),
            `${meta.id} R Q${q.questionNumber} evidenceQuote not found verbatim in paragraph ${q.evidenceParagraph}`
          );
        }
      }
    }

    assert.equal(testData!.writing.task1.minWords, 150);
    assert.equal(testData!.writing.task2.minWords, 250);
    assert.ok(testData!.speaking.part1.length >= 1);
    assert.ok(testData!.speaking.part2.bullets.length >= 3);
    assert.ok(testData!.speaking.part3.questions.length >= 1);
    assert.equal(
      testData!.speaking.part3.linkedCueCardId,
      testData!.speaking.part2.id,
      `${meta.id} Speaking Part 3 must stay linked to Part 2 cue card`
    );
  }
});

test('IELTS Speaking Part 1 sample questions match their topic prompts accurately', async () => {
  const { IELTS_SPEAKING_PART1_DRILLS } = await import('../src/data/ielts/drills');
  for (const topic of IELTS_SPEAKING_PART1_DRILLS) {
    for (const sample of topic.sampleAnswers ?? []) {
      assert.ok(
        topic.questions.includes(sample.question),
        `${topic.id} sample question "${sample.question}" missing from topic.questions`
      );
    }
  }
});

test('IELTS Reading, Writing, and Speaking skill drills have expanded rich banks & valid verbatim evidenceQuotes', () => {
  assert.ok(IELTS_READING_DRILLS.length >= 6);
  assert.ok(IELTS_WRITING_DRILLS.length >= 8);
  assert.ok(IELTS_SPEAKING_PART2_DRILLS.length >= 6);

  for (const passage of IELTS_READING_DRILLS) {
    const paraMap = new Map(passage.paragraphs.map((p) => [p.label, p.text]));
    for (const group of passage.groups) {
      for (const q of group.questions) {
        assert.ok(q.evidenceParagraph && q.evidenceQuote, `${passage.title} Q${q.questionNumber} missing evidence`);
        const paraText = paraMap.get(q.evidenceParagraph);
        assert.ok(
          paraText && paraText.includes(q.evidenceQuote),
          `${passage.title} Q${q.questionNumber} quote not found in paragraph ${q.evidenceParagraph}`
        );
      }
    }
  }
});
