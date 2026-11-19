import test from 'node:test';
import assert from 'node:assert/strict';
import { activeKaraokeWord, buildKaraokeTokens, mapKaraokeBoundaries } from '../src/lib/listening-karaoke';

test('karaoke tokens preserve spaces and punctuation with weighted word intervals', () => {
  const tokens = buildKaraokeTokens('Hi, Trung.\nWelcome!');
  assert.equal(tokens.map(token => token.text).join(''), 'Hi, Trung.\nWelcome!');
  const words = tokens.filter(token => token.wordIndex !== null);
  assert.equal(words.length, 3);
  assert.ok(words[1].start > words[0].start);
  assert.ok(words[2].end === 1);
});

test('active karaoke word follows playback position and handles missing duration', () => {
  const tokens = buildKaraokeTokens('One longer. Two!');
  const words = tokens.filter(token => token.wordIndex !== null);
  assert.equal(activeKaraokeWord(tokens, 0, 10), 0);
  assert.equal(activeKaraokeWord(tokens, words[1].start * 10, 10), 1);
  assert.equal(activeKaraokeWord(tokens, 10, 10), 2);
  assert.equal(activeKaraokeWord(tokens, 1, 0), -1);
});

test('provider word boundaries align highlights to spoken timing and tolerate unmatched words', () => {
  const script = 'Tell me about yourself.\nHi, my name is Trung.';
  const boundaries = mapKaraokeBoundaries(script, [
    { text: 'Tell', start: 0.2, end: 0.5 },
    { text: 'me', start: 0.52, end: 0.7 },
    { text: 'about', start: 0.72, end: 1.0 },
    { text: 'yourself.', start: 1.1, end: 1.8 },
    { text: 'Hi,', start: 2.3, end: 2.5 },
    { text: 'my', start: 2.55, end: 2.7 },
    { text: 'name', start: 2.72, end: 2.95 },
    { text: 'is', start: 2.97, end: 3.05 },
    { text: 'Trung.', start: 3.1, end: 3.5 },
  ]);
  const tokens = buildKaraokeTokens(script);
  assert.equal(boundaries.length, 9);
  assert.deepEqual(boundaries[0], { start: 0.2, end: 0.5 });
  assert.deepEqual(boundaries[3], { start: 1.1, end: 1.8 });
  assert.equal(activeKaraokeWord(tokens, 1.2, 4, boundaries), 3);
  assert.equal(activeKaraokeWord(tokens, 2.8, 4, boundaries), 6);
  assert.deepEqual(mapKaraokeBoundaries('One two three.', [{ text: 'One', start: 0.1, end: 0.3 }, { text: 'three.', start: 0.9, end: 1.2 }]), [
    { start: 0.1, end: 0.3 }, null, { start: 0.9, end: 1.2 },
  ]);
});
