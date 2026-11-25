import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { TOEIC_TESTS, TOEIC_TEST_SUMMARIES } from '../src/data/toeic';

test('Part 1 Data and Photo Integrity across all tests', async (t) => {
  await t.test('every test has exactly 6 Part 1 questions with valid images', () => {
    for (const toeicTest of TOEIC_TESTS) {
      const part1 = toeicTest.parts.find(p => p.partNumber === 1);
      assert.ok(part1, `Test ${toeicTest.id} must define Part 1`);
      
      const questions = part1.groups.flatMap(g => g.questions);
      assert.equal(questions.length, 6, `Test ${toeicTest.id} must have exactly 6 questions in Part 1`);

      for (const q of questions) {
        assert.ok(q.imageUrl, `Question ${q.questionNumber} in ${toeicTest.id} must have an imageUrl`);
        
        // Strip query parameters (?v=...) to verify file on disk
        const cleanPath = q.imageUrl.split('?')[0];
        const diskPath = path.join(process.cwd(), 'public', cleanPath);
        assert.ok(fs.existsSync(diskPath), `Image file for ${toeicTest.id} Q${q.questionNumber} must exist on disk: ${diskPath}`);

        const stat = fs.statSync(diskPath);
        assert.ok(stat.size > 1000, `Image file for ${toeicTest.id} Q${q.questionNumber} must be non-empty (size: ${stat.size})`);

        // Check options
        assert.equal(q.options.length, 4, `Question ${q.questionNumber} must have 4 options`);
        assert.ok(['A', 'B', 'C', 'D'].includes(q.correctAnswer), `correctAnswer must be A, B, C, or D`);
        const correctOpt = q.options.find(o => o.label === q.correctAnswer);
        assert.ok(correctOpt?.text, `Correct option ${q.correctAnswer} must have non-empty text in ${toeicTest.id} Q${q.questionNumber}`);
      }
    }
  });

  await t.test('no two questions across different tests share the exact same image content (no duplicate stock photo cloning)', () => {
    const seenHashes = new Map<string, string>();

    for (const toeicTest of TOEIC_TESTS) {
      const part1 = toeicTest.parts.find(p => p.partNumber === 1);
      if (!part1) continue;

      for (const q of part1.groups.flatMap(g => g.questions)) {
        if (!q.imageUrl) continue;
        const cleanPath = q.imageUrl.split('?')[0];
        const diskPath = path.join(process.cwd(), 'public', cleanPath);
        if (!fs.existsSync(diskPath)) continue;

        const content = fs.readFileSync(diskPath);
        const hash = crypto.createHash('md5').update(content).digest('hex');

        // Verify no unintended duplicate
        if (seenHashes.has(hash)) {
          const prev = seenHashes.get(hash);
          assert.fail(`Duplicate photo detected between ${prev} and ${toeicTest.id} Q${q.questionNumber} (${cleanPath})`);
        }
        seenHashes.set(hash, `${toeicTest.id} Q${q.questionNumber}`);
      }
    }
  });

  await t.test('all tests have explicit type and informative badgeLabel in test summaries', () => {
    for (const summary of TOEIC_TEST_SUMMARIES) {
      assert.ok(summary.type === 'official' || summary.type === 'mock', `Summary ${summary.id} must have valid type`);
      assert.ok(summary.badgeLabel && summary.badgeLabel.length > 0, `Summary ${summary.id} must have badgeLabel`);
      if (summary.type === 'official') {
        assert.ok(summary.badgeLabel.includes('ETS') || summary.badgeLabel.includes('gốc'), `Official test ${summary.id} must be clearly badged as ETS/gốc`);
      }
    }
  });
});
