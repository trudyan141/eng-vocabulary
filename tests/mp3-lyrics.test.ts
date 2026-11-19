import test from 'node:test';
import assert from 'node:assert/strict';
import { createId3KaraokeTimingTag, createId3LyricsTag, embedId3Lyrics, extractId3KaraokeTimings, extractId3Lyrics, readMp3KaraokeTimings, readMp3Lyrics } from '../src/lib/mp3-lyrics';

const script = 'Tell me about yourself.\nHi, my name is Trung. Tôi là kỹ sư phần mềm.';

test('ID3v2.4 USLT embeds and extracts English and Vietnamese lyrics', () => {
  const tag = createId3LyricsTag(script);
  assert.equal(new TextDecoder().decode(tag.subarray(0, 3)), 'ID3');
  assert.equal(tag[3], 4);
  assert.equal(extractId3Lyrics(tag), script);
});

test('MP3 lyrics are embedded ahead of audio frames and can be read from a selected file', async () => {
  const audio = new Blob([new Uint8Array([0xff, 0xfb, 0x90, 0x64, 1, 2, 3])], { type: 'audio/mpeg' });
  const tagged = await embedId3Lyrics(audio, script);
  const bytes = new Uint8Array(await tagged.arrayBuffer());
  assert.equal(tagged.type, 'audio/mpeg');
  assert.equal(extractId3Lyrics(bytes), script);
  assert.deepEqual(Array.from(bytes.slice(-7)), [0xff, 0xfb, 0x90, 0x64, 1, 2, 3]);
  assert.equal(await readMp3Lyrics(tagged), script);
});

test('embedding replaces an existing leading ID3 tag and rejects invalid or oversized scripts', async () => {
  const prior = createId3LyricsTag('Old lyrics.');
  const original = new Blob([prior, new Uint8Array([0xff, 0xfb, 1])], { type: 'audio/mpeg' });
  const replaced = await embedId3Lyrics(original, script);
  assert.equal(await readMp3Lyrics(replaced), script);
  assert.throws(() => createId3LyricsTag(' '));
  assert.throws(() => createId3LyricsTag('x'.repeat(24001)));
  assert.equal(extractId3Lyrics(new Uint8Array([1, 2, 3])), null);
});

test('exact karaoke positions survive lyrics embedding and can be read back from the MP3', async () => {
  const timings = [{ start: 0.12, end: 0.48 }, { start: 0.5, end: 0.91 }, null];
  const alignment = createId3KaraokeTimingTag(timings);
  const original = new Blob([alignment, new Uint8Array([0xff, 0xfb, 1])], { type: 'audio/mpeg' });
  const tagged = await embedId3Lyrics(original, script);
  const bytes = new Uint8Array(await tagged.arrayBuffer());
  assert.equal(extractId3Lyrics(bytes), script);
  assert.deepEqual(extractId3KaraokeTimings(bytes), timings);
  assert.deepEqual(await readMp3KaraokeTimings(tagged), timings);
});
