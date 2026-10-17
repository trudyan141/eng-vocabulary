import {test} from 'node:test';
import assert from 'node:assert/strict';
import {curatedContent} from '../src/lib/learning/curated';
import {base, type Exercise, type CEFRLevel} from '../src/lib/learning/types';
import {normalizeAnswer} from '../src/lib/learning/grade';
import {shuffleSentenceChunks} from '../src/lib/learning/sentence-chunks';

test('sentence builder cannot be solved by reading every word bank backwards', () => {
  for (const difficulty of ['A1','A2','B1','B2','C1','C2'] as CEFRLevel[]) {
    const exercise: Exercise = {...base('shuffle-fixture'), profileRevisionId:'profile',
      roadmapId:null, revisionId:null, dayId:null, type:'sentence_builder', difficulty,
      minutes:15, title:'Practice', topic:'school', target:'context', specVersion:1,
      wordIds:[], words:[]};
    for (const item of curatedContent(exercise).items) {
      assert.equal(item.kind, 'text');
      if (item.kind !== 'text') continue;
      assert(item.chunks);
      assert.notEqual(normalizeAnswer(item.chunks.join(' ')), normalizeAnswer(item.answer));
      assert.notEqual(normalizeAnswer([...item.chunks].reverse().join(' ')), normalizeAnswer(item.answer));
    }
  }
});

test('cached backwards banks shuffle per attempt, remain stable on resume, and preserve duplicate words', () => {
  const answer = 'We read a short story and talk about the people in it';
  const cached = answer.split(' ').reverse();
  const original = [...cached];
  const orders = new Set<string>();
  for (let attempt = 0; attempt < 100; attempt++) {
    const seed = `attempt-${attempt}:build-1`;
    const bank = shuffleSentenceChunks(cached, answer, seed);
    assert.deepEqual(bank, shuffleSentenceChunks(cached, answer, seed));
    assert.deepEqual([...bank].sort(), [...cached].sort());
    assert.notEqual(normalizeAnswer(bank.join(' ')), normalizeAnswer(answer));
    assert.notEqual(normalizeAnswer([...bank].reverse().join(' ')), normalizeAnswer(answer));
    orders.add(bank.join(' '));
  }
  assert(orders.size > 90);
  assert.deepEqual(cached, original);
  const repeated = ['a', 'cat', 'and', 'a', 'dog'];
  assert.deepEqual(shuffleSentenceChunks(repeated, repeated.join(' '), 'duplicates').sort(), [...repeated].sort());
});

test('phrase chunks stay intact; short or identical banks terminate without losing tokens', () => {
  const chunks = ['We read', 'a short story', 'and talk', 'about it'];
  const bank = shuffleSentenceChunks(chunks, chunks.join(' '), 'phrases');
  assert.deepEqual([...bank].sort(), [...chunks].sort());
  assert.notEqual(bank.join(' '), chunks.join(' '));
  assert.notEqual([...bank].reverse().join(' '), chunks.join(' '));
  for (const short of [[], ['hello'], ['hello', 'there'], ['a', 'a', 'a']]) {
    assert.deepEqual(shuffleSentenceChunks(short, short.join(' '), 'short').sort(), [...short].sort());
  }
});
