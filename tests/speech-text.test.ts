import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeSpeechText } from '../src/services/tts/speech-text';

test('decorative speech balloons, emoji sequences and flags never reach synthesis', () => {
  assert.equal(sanitizeSpeechText('💬 Opinion: Benefits of learning languages'), 'Opinion: Benefits of learning languages');
  assert.equal(sanitizeSpeechText('👩🏽‍💻 Hello 🇬🇧! 🎭\n\n🗣️ How are you?'), 'Hello!\n\nHow are you?');
  assert.equal(sanitizeSpeechText('learn💬English'), 'learn English');
  assert.equal(sanitizeSpeechText('💬 🗣️ 🇺🇸'), '');
});

test('speech cleaning keeps meaningful punctuation, numbers, accents and paragraph rhythm', () => {
  const text = "I'm learning C#, 50% faster — £5.00!\n\nTiếng Việt: /lɜːn/?";
  assert.equal(sanitizeSpeechText(text), text);
  assert.equal(sanitizeSpeechText('  Hello.\n\nNext sentence. '), '  Hello.\n\nNext sentence. ');
  assert.equal(sanitizeSpeechText('1️⃣ question, 2️⃣ answers #️⃣'), '1 question, 2 answers');
});
