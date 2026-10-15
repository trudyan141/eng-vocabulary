import 'fake-indexeddb/auto';
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { getDB, saveWord, getAllWords, saveSettings, getSettings, saveFlashcard, getAllFlashcards, generateAudioCacheKey } from '../src/services/storage';
import { exportData, importData } from '../src/services/dataTransfer';
import { loadReadingStory, loadReadingHistory, deleteReadingStory } from '../src/services/readingStorage';
import { withoutCredentials, assertBackup } from '../src/lib/backup';
import { createAsyncCache } from '../src/lib/async-cache';
import type { SavedWord } from '../src/types';

class MemoryStorage {
  items = new Map<string, string>();
  get length() { return this.items.size; }
  key(index: number) { return [...this.items.keys()][index] ?? null; }
  getItem(key: string) { return this.items.get(key) ?? null; }
  setItem(key: string, value: string) { this.items.set(key, String(value)); }
  removeItem(key: string) { this.items.delete(key); }
  clear() { this.items.clear(); }
}
const storage = new MemoryStorage();
Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
const word = (id: string, text = 'curiosity'): SavedWord => ({ id, word: text, meanings: [], examples: [], createdAt: 1, updatedAt: 1 });
const story = { id: 'reading-1', title: 'A small discovery', content: 'Hello world.', cefrLevel: 'B1', duration: 2, createdAt: '2026-10-15', vocabulary: [] };
const emptyBackup = () => ({ version: 1, timestamp: 1, vocabulary: { words: [], flashcards: [] }, roleplay: { history: [], sessions: {} } });

beforeEach(async () => {
  storage.clear();
  const db = await getDB();
  for (const store of ['words', 'settings', 'flashcards', 'audioCache'] as const) await db.clear(store);
});

test('export captures canonical Reading data and strips all provider credentials without mutating settings', async () => {
  await saveSettings({ theme: 'dark', tts: { provider: 'elevenlabs', elevenLabsApiKey: 'fake-eleven', murfApiKey: 'fake-murf' },
    roleplay: { autoSubmit: false, silenceDuration: 2000 }, geminiApiKey: 'fake-gemini', supadataApiKey: 'fake-supadata' });
  storage.setItem('reading_stories', JSON.stringify([{ ...story, progress: 70 }]));
  storage.setItem('story_reading-1', JSON.stringify(story));
  const json = await exportData();
  assert.equal(json.includes('fake-'), false);
  const data = JSON.parse(json);
  assert.equal(data.reading.stories[0].id, story.id);
  assert.equal(data.reading.history[0].progress, 70);
  assert.equal((await getSettings()).supadataApiKey, 'fake-supadata');
});

test('import uses the reader keys, preserves current secrets and better local progress', async () => {
  await saveSettings({ theme: 'dark', tts: { provider: 'browser' }, roleplay: { autoSubmit: false, silenceDuration: 2000 }, geminiApiKey: 'keep-local' });
  storage.setItem('reading_stories', JSON.stringify([{ ...story, progress: 80, isRead: true }]));
  const backup = { ...emptyBackup(), settings: { theme: 'light', geminiApiKey: 'do-not-import' },
    reading: { history: [{ ...story, progress: 20 }], stories: [story] } };
  assert.equal((await importData(JSON.stringify(backup))).success, true);
  assert.equal(loadReadingStory(story.id)?.title, story.title);
  assert.equal(loadReadingHistory()[0].progress, 80);
  assert.equal(loadReadingHistory()[0].isRead, true);
  assert.equal((await getSettings()).geminiApiKey, 'keep-local');
  assert.equal((await getSettings()).theme, 'light');
});

test('legacy reading data is included once and delete does not resurrect it', async () => {
  storage.setItem('reading_history', JSON.stringify([{ ...story, progress: 40 }]));
  storage.setItem('reading_story_reading-1', JSON.stringify(story));
  storage.setItem('story_reading-1', JSON.stringify(story));
  assert.equal(JSON.parse(await exportData()).reading.stories.length, 1);
  deleteReadingStory(story.id);
  assert.equal(loadReadingStory(story.id), null);
  assert.deepEqual(loadReadingHistory(), []);
});

test('word deduplication remaps cards and retains the local review state', async () => {
  await saveWord(word('local-id'));
  const localCard = { wordId: 'local-id', easeFactor: 3, interval: 50, repetitions: 6, dueDate: 99999 };
  await saveFlashcard(localCard);
  const backup = { ...emptyBackup(), vocabulary: { words: [word('remote-id', 'Curiosity'), word('new-id', 'resilient')], flashcards: [
    { ...localCard, wordId: 'remote-id', repetitions: 1 }, { ...localCard, wordId: 'new-id' }, { ...localCard, wordId: 'orphan' },
  ] } };
  assert.equal((await importData(JSON.stringify(backup))).success, true);
  assert.equal((await getAllWords()).length, 2);
  assert.deepEqual((await getAllFlashcards()).find(card => card.wordId === 'local-id'), localCard);
  assert.equal((await getAllFlashcards()).some(card => ['remote-id', 'orphan'].includes(card.wordId)), false);
});

test('an invalid later section fails before settings or vocabulary writes', async () => {
  const backup = { ...emptyBackup(), settings: { theme: 'dark' }, vocabulary: { words: [word('would-write')], flashcards: [] },
    reading: { history: 'not-an-array', stories: [] } };
  assert.equal((await importData(JSON.stringify(backup))).success, false);
  assert.deepEqual(await getAllWords(), []);
  assert.equal((await getSettings()).theme, 'system');
});

test('credential stripping includes future nested providers', () => {
  assert.deepEqual(withoutCredentials({ voice: 'Ava', nested: { accessToken: 'fake', api_key: 'fake', speed: 1 } }), { voice: 'Ava', nested: { speed: 1 } });
});

test('audio cache separates rate, pitch, case-sensitive text and voice IDs', () => {
  const key = generateAudioCacheKey('US', 'edge', 'Ava', 1, 1);
  assert.notEqual(key, generateAudioCacheKey('US', 'edge', 'Ava', 1.5, 1));
  assert.notEqual(key, generateAudioCacheKey('US', 'edge', 'Ava', 1, 1.5));
  assert.notEqual(key, generateAudioCacheKey('us', 'edge', 'ava', 1, 1));
});

test('concurrent translations deduplicate, reuse cached success, and retry failed loads', async () => {
  const cache = createAsyncCache<string>();
  let calls = 0;
  const load = async () => { calls++; return 'meaning'; };
  assert.deepEqual(await Promise.all([cache.get('word', load), cache.get('word', load)]), ['meaning', 'meaning']);
  await cache.get('word', load);
  assert.equal(calls, 1);
  await assert.rejects(cache.get('bad', async () => { throw new Error('offline'); }));
  assert.equal(await cache.get('bad', load), 'meaning');
});


test('malformed preferences are rejected before import writes', () => {
  for (const settings of [{ tts: { provider: 'missing-provider' } }, { tts: { speed: 'fast' } }, { roleplay: { autoSubmit: 'yes' } }]) {
    assert.throws(() => assertBackup({ ...emptyBackup(), settings }), /Invalid preferences/);
  }
});
