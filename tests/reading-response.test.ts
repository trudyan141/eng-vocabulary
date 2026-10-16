import {SettingsContext} from '../src/components/SettingsProvider';
import {DEFAULT_SETTINGS} from '../src/constants/settings';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import ArticleReader from '../src/components/reading/ArticleReader';
import { POST } from '../src/app/api/reading/generate/route';

const request = (mode = 'story') => new NextRequest('http://local/api/reading/generate', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'x-gemini-key': 'synthetic-key', 'x-gemini-model': 'gemini-fixture-reading' },
  body: JSON.stringify({ prompt: 'Synthetic reading B1', cefrLevel: 'B1', duration: 3, mode }),
});

async function withProvider(value: unknown, run: () => Promise<void>) {
  const previous = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });
  try { await run(); } finally { globalThis.fetch = previous; }
}

test('missing article content renders a recoverable error instead of calling split', () => {
  const html = renderToStaticMarkup(React.createElement(SettingsContext.Provider,{value:{settings:DEFAULT_SETTINGS,loading:false,updateSettings:async()=>{}}},React.createElement(ArticleReader, { title: 'Synthetic title', content: undefined as unknown as string })));
  assert.match(html, /Failed to load article content/);
});

test('API rejects provider story without content before reporting success', async () => {
  await withProvider({ title: 'Synthetic title', vocabularyWords: [] }, async () => {
    const response = await POST(request());
    assert.equal(response.status, 422);
    assert.equal((await response.json()).success, false);
  });
});

import { parseGeneratedReadingStory, parseReadingMaterial } from '../src/lib/reading-response';

test('API rejects malformed story/conversation shapes even when upstream ignores schema', async () => {
  for (const [mode, values] of [
    ['story', [null, [], {}, { title: 'Fixture', content: null }, { title: 'Fixture', content: '' }, { title: 'Fixture', content: {} }, { title: 'Fixture', content: 'Valid text', vocabularyWords: [{ word: {} }] }]],
    ['conversation', [{ title: 'Fixture' }, { title: 'Fixture', conversationLines: [] }, { title: 'Fixture', conversationLines: [{ speaker: 'Alex', gender: 'male' }] }]],
  ] as const) {
    for (const value of values) await withProvider(value, async () => {
      const response = await POST(request(mode));
      assert.equal(response.status, 422);
      assert.match((await response.json()).error, /thiếu nội dung|sai định dạng/);
    });
  }
});

test('valid story and conversation retain readable content, vocabulary and selected mode', async () => {
  const lines = [{ speaker: 'Alex', text: 'Hello there. '.repeat(80).trim(), gender: 'male' }, { speaker: 'Sam', text: 'Nice to meet you. '.repeat(45).trim(), gender: 'female' }];
  const fixtureContent='A useful story. '.repeat(120).trim()+'\n\nAnother paragraph.';
  for (const mode of ['story', 'conversation'] as const) await withProvider({
    title: 'Synthetic reading', content: fixtureContent, conversationLines: lines,
    vocabularyWords: [{ word: 'useful', meaning: 'helpful', partOfSpeech: 'adjective' }],
  }, async () => {
    const response = await POST(request(mode));
    assert.equal(response.status, 200);
    const { story } = await response.json();
    assert.equal(story.mode, mode);
    assert.equal(story.content, mode === 'story' ? fixtureContent : `Alex: ${lines[0].text}\n\nSam: ${lines[1].text}`);
    assert.equal(story.vocabularyWords[0].word, 'useful');
    assert.deepEqual(JSON.parse(JSON.stringify(parseGeneratedReadingStory(story))), story);
  });
});

test('history/client parser rejects missing or mismatched content without mutating its input', () => {
  const broken = { id: 'broken', title: 'Old story', cefrLevel: 'B1', duration: 3, createdAt: '2026-10-16T00:00:00Z' };
  const snapshot = JSON.stringify(broken);
  assert.throws(() => parseGeneratedReadingStory(broken), /thiếu nội dung/);
  assert.equal(JSON.stringify(broken), snapshot);
  const story = { ...broken, content: 'An intact story.' };
  assert.deepEqual(parseGeneratedReadingStory(story).vocabularyWords, []);
  assert.throws(() => parseGeneratedReadingStory(story, 'conversation'), /sai định dạng/);
  assert.equal(parseReadingMaterial({ title: 'Dialogue', conversationLines: [{ speaker: 'Alex', text: 'Hello.', gender: 'male' }] }, 'conversation').content, 'Alex: Hello.');
});
