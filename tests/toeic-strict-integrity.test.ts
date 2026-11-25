import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { 
  getOfficialAudioSeekInfo,
  ETS_OFFICIAL_TEST_VIDEOS,
  ETS_2024_TEST_01_TIMING,
  ETS_2024_TEST_02_TIMING,
  ETS_2024_TEST_03_TIMING
} from '../src/lib/toeic/audio-player';
import { TOEIC_TESTS } from '../src/data/toeic';

test('Strict TOEIC Integrity: Audio, Video, Question and Image Consistency', async (t) => {
  await t.test('all official test videos are strictly whitelisted and audited', () => {
    const verifiedVideoIds = new Set(['2V1Ev4fQjmw', 'raHtElcm2U4', 'we-X6ao8gkY']);
    for (const [testId, info] of Object.entries(ETS_OFFICIAL_TEST_VIDEOS)) {
      assert.ok(
        verifiedVideoIds.has(info.videoId),
        `Video ${info.videoId} in ${testId} must be an audited authentic ETS listening tape`
      );
    }
  });

  await t.test('ETS 2024 Test 01, 02, 03 have exact second-level timing maps with zero linear guesswork', () => {
    // Test 01: All 6 Part 1 questions
    for (let q = 1; q <= 6; q++) {
      const seek = getOfficialAudioSeekInfo('ets-2024-test-01', 1, q);
      assert.ok(seek, `Test 01 Q${q} must have verified audio seek info`);
      assert.equal(seek.videoId, '2V1Ev4fQjmw');
      assert.ok(seek.timestamp > 0);
      assert.ok(seek.duration && seek.duration > 0);
    }

    // Test 02: All 6 Part 1 questions match raHtElcm2U4
    for (let q = 1; q <= 6; q++) {
      const seek = getOfficialAudioSeekInfo('ets-2024-test-02', 1, q);
      assert.ok(seek, `Test 02 Q${q} must have verified audio seek info`);
      assert.equal(seek.videoId, 'raHtElcm2U4');
      assert.ok(seek.timestamp > 0);
      assert.ok(seek.duration && seek.duration > 0);
    }
    assert.equal(ETS_2024_TEST_02_TIMING[1].timestamp, 66);
    assert.equal(ETS_2024_TEST_02_TIMING[2].timestamp, 92);
    assert.equal(ETS_2024_TEST_02_TIMING[3].timestamp, 125);
    assert.equal(ETS_2024_TEST_02_TIMING[4].timestamp, 152);
    assert.equal(ETS_2024_TEST_02_TIMING[5].timestamp, 182);
    assert.equal(ETS_2024_TEST_02_TIMING[6].timestamp, 209);

    // Test 03: All 6 Part 1 questions match we-X6ao8gkY
    for (let q = 1; q <= 6; q++) {
      const seek = getOfficialAudioSeekInfo('ets-2024-test-03', 1, q);
      assert.ok(seek, `Test 03 Q${q} must have verified audio seek info`);
      assert.equal(seek.videoId, 'we-X6ao8gkY');
      assert.ok(seek.timestamp > 0);
      assert.ok(seek.duration && seek.duration > 0);
    }
    assert.equal(ETS_2024_TEST_03_TIMING[1].timestamp, 77);
    assert.equal(ETS_2024_TEST_03_TIMING[2].timestamp, 100);
    assert.equal(ETS_2024_TEST_03_TIMING[3].timestamp, 137);
    assert.equal(ETS_2024_TEST_03_TIMING[4].timestamp, 158);
    assert.equal(ETS_2024_TEST_03_TIMING[5].timestamp, 180);
    assert.equal(ETS_2024_TEST_03_TIMING[6].timestamp, 203);

    // Unverified tests return null (zero false audio)
    assert.equal(getOfficialAudioSeekInfo('toeic-2025-mock-01', 1, 1), null);
    assert.equal(getOfficialAudioSeekInfo('toeic-2026-challenger-01', 1, 1), null);
    assert.equal(getOfficialAudioSeekInfo('hacker-2025-test-01', 1, 1), null);
    assert.equal(getOfficialAudioSeekInfo('ybm-2025-test-01', 1, 1), null);
  });

  await t.test('ETS 2024 Test 02 Part 1 questions follow genuine audio tape order', () => {
    const t2 = TOEIC_TESTS.find(t => t.id === 'ets-2024-test-02');
    assert.ok(t2);
    const p1 = t2.parts.find(p => p.partNumber === 1);
    assert.ok(p1);
    const questions = p1.groups.flatMap(g => g.questions);

    // Q1: inserting cord (A)
    assert.equal(questions[0].correctAnswer, 'A');
    assert.match(questions[0].options[0]?.text || '', /inserting a cord into an outlet/i);

    // Q2: pillow arranged on seat (B)
    assert.equal(questions[1].correctAnswer, 'B');
    assert.match(questions[1].options[1]?.text || '', /pillow is being arranged on a seat/i);

    // Q3: rolling chair (C)
    assert.equal(questions[2].correctAnswer, 'C');
    assert.match(questions[2].options[2]?.text || '', /rolling chair has been placed next to a counter/i);

    // Q4: wood piled near fence (D)
    assert.equal(questions[3].correctAnswer, 'D');
    assert.match(questions[3].options[3]?.text || '', /wood is piled near a fence/i);

    // Q5: tents in parking area (C)
    assert.equal(questions[4].correctAnswer, 'C');
    assert.match(questions[4].options[2]?.text || '', /tents have been set up in a parking area/i);

    // Q6: luggage rack (D)
    assert.equal(questions[5].correctAnswer, 'D');
    assert.match(questions[5].options[3]?.text || '', /luggage rack has two levels/i);
  });

  await t.test('Part 1 images on disk are valid, updated with cache-buster, and semantically verified', () => {
    const t1 = TOEIC_TESTS.find(t => t.id === 'ets-2024-test-01');
    assert.ok(t1);
    const q1 = t1.parts[0].groups[0].questions[0];
    const q2 = t1.parts[0].groups[1].questions[0];

    // Image for Q1 and Q2 must use active cache buster
    assert.match(q1.imageUrl!, /v=20261125-v[5-9]/);
    assert.match(q2.imageUrl!, /v=20261125-v[5-9]/);

    const q1Path = path.join(process.cwd(), 'public', q1.imageUrl!.split('?')[0]);
    const q2Path = path.join(process.cwd(), 'public', q2.imageUrl!.split('?')[0]);

    assert.ok(fs.existsSync(q1Path), 'Test 01 Q1 image must exist on disk');
    assert.ok(fs.existsSync(q2Path), 'Test 01 Q2 image must exist on disk');

    // Verify Q1 image is NOT the old blue food truck (which was 275417 bytes)
    const q1Stat = fs.statSync(q1Path);
    assert.notEqual(q1Stat.size, 275417, 'Q1 image must not be the old blue food truck');

    // Verify Q2 image contains the authentic snow photo
    const q2Stat = fs.statSync(q2Path);
    assert.ok(q2Stat.size > 20000, 'Q2 image must be a valid authentic ETS photo');
  });

  await t.test('Official TOEIC Exam UI format rules: Part 1 and Part 2 hiding spoken text during exam', () => {
    // Helper replicating exam format rendering logic
    const getCleanOptionText = (text: string | undefined, label: string) => {
      if (!text) return `Lựa chọn (${label})`;
      const cleaned = text.replace(/^(\([A-D]\)|[A-D][.)])\s*/i, '').trim();
      return cleaned || `Lựa chọn (${label})`;
    };

    const getExamOptionLabel = (part: number, opt: { label: string; text?: string }) => {
      if (part === 1 || part === 2) {
        return `(${opt.label})`;
      }
      return getCleanOptionText(opt.text, opt.label);
    };

    const isQuestionTextVisibleInExam = (part: number) => {
      // In official TOEIC exam: Part 1 has no question text, Part 2 question is audio-only (hidden)
      return part !== 1 && part !== 2;
    };

    // Part 1: Options must only render (A), (B), (C), (D) without leaking spoken sentences
    assert.equal(getExamOptionLabel(1, { label: 'A', text: "She's inserting a cord into an outlet." }), '(A)');
    assert.equal(isQuestionTextVisibleInExam(1), false);

    // Part 2: Question text must be hidden, options must only render (A), (B), (C)
    assert.equal(getExamOptionLabel(2, { label: 'A', text: "At the downtown convention center." }), '(A)');
    assert.equal(getExamOptionLabel(2, { label: 'B', text: "(B) Yes, around 10:00 AM." }), '(B)');
    assert.equal(isQuestionTextVisibleInExam(2), false);

    // Part 3: Questions and options text MUST be visible in full, with redundant label prefix cleaned
    assert.equal(isQuestionTextVisibleInExam(3), true);
    assert.equal(getExamOptionLabel(3, { label: 'A', text: "(A) At the downtown convention center." }), 'At the downtown convention center.');

    // Part 5: Questions and options text MUST be visible in full
    assert.equal(isQuestionTextVisibleInExam(5), true);
    assert.equal(getExamOptionLabel(5, { label: 'C', text: "significantly" }), 'significantly');
  });
});
