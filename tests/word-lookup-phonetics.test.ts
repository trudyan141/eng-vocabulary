import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWordPhonetics } from '../src/services/word-phonetics';

const settings = { geminiApiKey: 'synthetic-key', geminiSkillsModel: 'gemini-3.5-flash-lite' };
test('a known dictionary entry skips repeated dictionary work and fills only missing IPA with Gemini', async () => {
  const previous = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (url) => {
    calls++;
    assert.match(String(url), /generativelanguage.googleapis.com/);
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ ukIpa: '/ˈɡɑːdən/', usIpa: '/ˈɡɑrdən/' }) }] } }] });
  };
  try {
    const result = await loadWordPhonetics('garden', settings, undefined, { ukIpa: '/ˈɡɑːdən/', ukAudioUrl: 'https://example.test/uk.mp3' }, true);
    assert.deepEqual(result, { ukIpa: '/ˈɡɑːdən/', usIpa: '/ˈɡɑrdən/', ukAudioUrl: 'https://example.test/uk.mp3' });
    assert.equal(calls, 1);
  } finally { globalThis.fetch = previous; }
});
test('complete IPA from a known dictionary entry needs no network', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async () => { throw Error('Unexpected network'); };
  try { assert.deepEqual(await loadWordPhonetics('garden', settings, undefined, { ukIpa: '/uk/', usIpa: '/us/' }, true), { ukIpa: '/uk/', usIpa: '/us/' }); }
  finally { globalThis.fetch = previous; }
});
