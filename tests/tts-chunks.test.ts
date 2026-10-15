import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitSpeechText } from '../src/services/tts/chunks';

test('speech chunks preserve the exact script and bound the initial request', () => {
  const text = 'An opening sentence with a natural pause. ' + 'The next sentence describes a synthetic school story. '.repeat(30);
  const chunks = splitSpeechText(text);
  assert.equal(chunks.join(''), text);
  assert.ok(chunks[0].length <= 240);
  assert.ok(chunks.slice(1).every(chunk => chunk.length <= 800));
  assert.ok(chunks.every(chunk => chunk.trim().length));
  assert.deepEqual(splitSpeechText('Short sentence.'), ['Short sentence.']);
});

test('speech splitting preserves punctuation, unicode, and unbroken tokens', () => {
  for (const text of ['No punctuation here '.repeat(100), '“Hello!” She replied.\n'.repeat(70), 'x'.repeat(900)]) {
    const chunks = splitSpeechText(text);
    assert.equal(chunks.join(''), text);
    assert.ok(chunks.every(chunk => chunk.length > 0));
  }
});
