import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IELTS_MOCK_CATALOG } from '../src/data/ielts/catalog';
import { loadIeltsMockTest } from '../src/data/ielts/loader';
import { IELTS_LISTENING_DRILLS } from '../src/data/ielts/drills';

test('IELTS Listening Part 1 & Part 3 dialogues have at least 2 distinct speakers', async () => {
  for (const meta of IELTS_MOCK_CATALOG) {
    const testData = await loadIeltsMockTest(meta.id);
    assert.ok(testData);
    for (const part of testData!.listening) {
      assert.ok(part.transcript.length > 0, `${meta.id} Part ${part.partNumber} transcript must not be empty`);
      if (part.partNumber === 1 || part.partNumber === 3) {
        const speakers = new Set(part.transcript.map((line) => line.speaker));
        assert.ok(
          speakers.size >= 2,
          `${meta.id} Part ${part.partNumber} must have at least 2 speakers, got ${speakers.size}`
        );
      }
    }
  }
});

test('IELTS Listening skill drills have non-empty transcripts and answer cues', () => {
  for (const part of IELTS_LISTENING_DRILLS) {
    assert.ok(part.transcript.length >= 2);
    assert.ok(part.transcript.some((line) => line.isAnswerCue));
  }
});
