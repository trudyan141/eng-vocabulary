import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeDictation, nearestDictationFeedback } from '../src/lib/dictation/grading';
import { parseDictationSpec, parseDictationMaterial, parseDictationSession, mergeDictationSession, dictationSummary, emptyLearning, emptyAttempt } from '../src/lib/dictation/schema';
import { sampleDictation, DICTATION_SAMPLES } from '../src/lib/dictation/samples';
test('alignment identifies one missing/extra word without shifting the rest', () => {
  const missing = gradeDictation('We to the market today.', 'We walk to the market today.');
  assert.equal(missing.correct, false); assert.deepEqual(missing.words.filter(w => w.status !== 'correct').map(w => [w.word, w.status]), [['walk', 'missing']]);
  const extra = gradeDictation('We walk to the market today again.', 'We walk to the market today.');
  assert.equal(extra.correct, false); assert.equal(extra.words.at(-1)?.status, 'extra');
  assert.equal(gradeDictation('We really walk to the market.', 'We walk to the market.').words.filter(w => w.status !== 'correct').length, 1);
});
test('case/punctuation/apostrophes and explicit contractions normalize, ambiguous forms/numbers/synonyms do not', () => {
  assert.equal(gradeDictation('I’M HERE, and I can’t go!', 'I am here and I cannot go.').correct, true);
  assert.equal(gradeDictation('He’s here.', 'He is here.').correct, false);
  assert.equal(gradeDictation('I have 2 cats.', 'I have two cats.').correct, false);
  assert.equal(gradeDictation('I am glad.', 'I am happy.').correct, false);
  assert.equal(gradeDictation('', 'A quiet morning.').correct, false);
});
test('generation validates count, bounded CEFR/spec and whole sentences without splitting abbreviations', () => {
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) for (const sentenceCount of [10, 30]) assert.equal(parseDictationSpec({ topic: 'A trip', level, sentenceCount, extraInstructions: '' }).sentenceCount, sentenceCount);
  for (const sentenceCount of [9, 31, 10.5]) assert.throws(() => parseDictationSpec({ topic: 'A trip', level: 'A1', sentenceCount, extraInstructions: '' }));
  const spec = { topic: 'A trip', level: 'A1' as const, sentenceCount: 10, extraInstructions: '' };
  const sentences = ['Mr. Lee has a small shop.', ...DICTATION_SAMPLES[0].sentences.slice(1)];
  assert.equal(parseDictationMaterial({ title: 'A trip', sentences }, spec).sentences[0], sentences[0]);
  assert.throws(() => parseDictationMaterial({ title: 'A trip', sentences: sentences.slice(1) }, spec));
  assert.throws(() => parseDictationMaterial({ title: 'A trip', sentences: Array(10).fill('The same sentence.') }, spec));
});
test('samples have validated material, no fake video timestamps and no fabricated scores', () => {
  for (const sample of DICTATION_SAMPLES) {
    const s = parseDictationSession(sampleDictation(sample.id)); assert.equal(s.source, 'generated'); assert.equal('start' in s.segments[0], false);
    assert.equal(dictationSummary(s).firstPass, 0); assert.equal(dictationSummary(s).unanswered, s.segments.length);
  }
});
test('merge preserves local drafts/bookmark and monotonic help/completion, refuses immutable conflicts', () => {
  const local = sampleDictation('morning'); local.learning = emptyLearning(); local.learning.currentIndex = 2; local.learning.drafts[0] = 'local draft';
  const incoming = structuredClone(local); incoming.learning!.drafts[0] = 'remote draft'; incoming.learning!.attempts[0] = { ...emptyAttempt(), hint: 3, checks: 1, correct: true, first: { correct: true, assisted: true, at: 12 } }; incoming.completedSegments = [0];
  const merged = mergeDictationSession(local, incoming); assert.equal(merged.learning?.drafts[0], 'local draft'); assert.equal(merged.learning?.currentIndex, 2); assert.equal(merged.learning?.attempts[0].hint, 3); assert.deepEqual(merged.completedSegments, [0]); assert.equal(dictationSummary(merged).firstPass, 0);
  local.learning.attempts[0] = { ...incoming.learning!.attempts[0], first: { correct: false, assisted: false, at: 11 } };
  assert.throws(() => mergeDictationSession(local, incoming), /xung đột/);
  incoming.segments[0].text = 'A different sentence.'; assert.throws(() => mergeDictationSession(local, incoming), /khác nội dung/);
});
test('legacy YouTube adapter preserves IDs, progress and timestamps', () => {
  const raw = { id: 'old', videoId: 'test123', url: 'https://youtube.com/watch?v=test123', title: 'Old lesson', level: 'Beginner', createdAt: '2026-01-01T00:00:00Z', segments: [{ id: 1, text: 'Hello world.', start: 0, duration: 2 }], completedSegments: [1], progress: 100 };
  assert.deepEqual(parseDictationSession(raw), raw);
  assert.throws(() => parseDictationSession({ ...raw, source: 'unknown' }));
});

test('sequential feedback reveals only the correct prefix and nearest unresolved word', () => {
 const expected='The sun was shining brightly through her bedroom window.';
 const first=nearestDictationFeedback(gradeDictation('The sun was shining brightly to her bathroom window.',expected));
 assert.deepEqual(first.map(w=>w.text),['the','sun','was','shining','brightly','through','***','*******','******']);
 assert.equal(first.filter(w=>w.status==='hint').length,1);
 const next=nearestDictationFeedback(gradeDictation('The sun was shining brightly through her bathroom window.',expected));
 assert.deepEqual(next.map(w=>w.text),['the','sun','was','shining','brightly','through','her','bedroom','******']);
 assert.deepEqual(nearestDictationFeedback(gradeDictation('',expected)).map(w=>w.status),['hint','hidden','hidden','hidden','hidden','hidden','hidden','hidden','hidden']);
 assert.ok(nearestDictationFeedback(gradeDictation(expected,expected)).every(w=>w.status==='correct'));
 const extra=gradeDictation('I really wake up early today.','I wake up early today.');
 assert.equal(extra.correct,false);assert.equal(nearestDictationFeedback(extra).filter(w=>w.status==='hint').length,1);
});
