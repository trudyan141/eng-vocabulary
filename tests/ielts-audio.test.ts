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
      assert.equal(part.youtubeVideoId, undefined, `${meta.id} Part ${part.partNumber} must not attach mismatched YouTube video`);
      assert.ok(part.transcript.length > 0, `${meta.id} Part ${part.partNumber} transcript must not be empty`);
      if (part.partNumber === 1 || part.partNumber === 3) {
        const speakers = new Set(part.transcript.map((line) => line.speaker));
        assert.ok(
          speakers.size >= 2,
          `${meta.id} Part ${part.partNumber} must have at least 2 speakers, got ${speakers.size}`
        );
      }

      const fullText = part.transcript.map((l) => l.text).join(' ').toLowerCase();
      for (const group of part.groups) {
        if (group.questionType === 'map_diagram') {
          assert.ok(group.visualSvg && group.visualSvg.includes('<svg'), `${meta.id} ${group.id} map_diagram must include SVG diagram`);
        }
        for (const q of group.questions) {
          assert.equal(typeof q.audioSeekSeconds, 'number', `${meta.id} L Q${q.questionNumber} missing audioSeekSeconds`);
          const matchedLine = part.transcript.find((line, idx) => {
            const s = line.startSeconds ?? 0;
            const e = line.endSeconds ?? Number.MAX_SAFE_INTEGER;
            if (q.audioSeekSeconds! >= s && q.audioSeekSeconds! < e) return true;
            return idx === part.transcript.length - 1 && q.audioSeekSeconds! >= s;
          });
          assert.ok(matchedLine && matchedLine.isAnswerCue, `${meta.id} L Q${q.questionNumber} seek=${q.audioSeekSeconds} must point to an answer cue line`);
          if (q.type === 'gap_fill') {
            const spokenHit = q.correctAnswers.some((ans) => fullText.includes(ans.toLowerCase()));
            assert.ok(spokenHit, `${meta.id} L Q${q.questionNumber} answer [${q.correctAnswers.join('/')}] missing from transcript`);
          }
        }
      }
    }
  }
});

test('IELTS Listening skill drills have clean AI audio alignment, SVG maps where needed, and no mismatched YouTube IDs', () => {
  for (const part of IELTS_LISTENING_DRILLS) {
    assert.equal(part.youtubeVideoId, undefined, `${part.title} must not use mismatched YouTube video`);
    assert.ok(part.transcript.length >= 2);
    assert.ok(part.transcript.some((line) => line.isAnswerCue));

    const fullText = part.transcript.map((l) => l.text).join(' ').toLowerCase();
    for (const group of part.groups) {
      if (group.questionType === 'map_diagram') {
        assert.ok(group.visualSvg, `${part.title} map group must include visualSvg`);
      }
      for (const q of group.questions) {
        assert.equal(typeof q.audioSeekSeconds, 'number', `${part.title} Q${q.questionNumber} missing audioSeekSeconds`);
        const matchedLine = part.transcript.find((line, idx) => {
          const s = line.startSeconds ?? 0;
          const e = line.endSeconds ?? Number.MAX_SAFE_INTEGER;
          if (q.audioSeekSeconds! >= s && q.audioSeekSeconds! < e) return true;
          return idx === part.transcript.length - 1 && q.audioSeekSeconds! >= s;
        });
        assert.ok(matchedLine && matchedLine.isAnswerCue, `${part.title} Q${q.questionNumber} seek=${q.audioSeekSeconds} must point to an answer cue line`);
        if (q.type === 'gap_fill') {
          const spokenHit = q.correctAnswers.some((ans) => fullText.includes(ans.toLowerCase()));
          assert.ok(spokenHit, `${part.title} Q${q.questionNumber} missing answer in transcript`);
        }
      }
    }
  }
});
