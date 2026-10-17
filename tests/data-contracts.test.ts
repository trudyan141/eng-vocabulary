import 'fake-indexeddb/auto';
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {learningStorage,flushLearningStorage} from '../src/lib/cloud/storage';
import { closeDB, getDB, enrichWordMeaning, enrichWordVietnamese, saveWord, getAllWords, saveSettings, getSettings, saveFlashcard, getAllFlashcards, generateAudioCacheKey } from '../src/services/storage';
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
  closeDB();storage.clear();await deleteDB('vocabulary-app');
  const db = await getDB();
  for (const store of ['words', 'settings', 'flashcards', 'audioCache'] as const) await db.clear(store);
});

test('export captures canonical Reading data and strips all provider credentials without mutating settings', async () => {
  await saveSettings({ theme: 'dark', tts: { provider: 'elevenlabs', elevenLabsApiKey: 'fake-eleven', murfApiKey: 'fake-murf' },
    roleplay: { autoSubmit: false, silenceDuration: 2000 }, geminiApiKey: 'fake-gemini', supadataApiKey: 'fake-supadata' });
  learningStorage.setItem('reading_stories', JSON.stringify([{ ...story, progress: 70 }]));
  learningStorage.setItem('story_reading-1', JSON.stringify(story));
  const json = await exportData();
  assert.equal(json.includes('fake-'), false);
  const data = JSON.parse(json);
  assert.equal(data.reading.stories[0].id, story.id);
  assert.equal(data.reading.history[0].progress, 70);
  assert.equal((await getSettings()).supadataApiKey, 'fake-supadata');
});

test('import uses the reader keys, preserves current secrets and better local progress', async () => {
  await saveSettings({ theme: 'dark', tts: { provider: 'browser' }, roleplay: { autoSubmit: false, silenceDuration: 2000 }, geminiApiKey: 'keep-local' });
  learningStorage.setItem('reading_stories', JSON.stringify([{ ...story, progress: 80, isRead: true }]));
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
  learningStorage.setItem('reading_history', JSON.stringify([{ ...story, progress: 40 }]));
  learningStorage.setItem('reading_story_reading-1', JSON.stringify(story));
  learningStorage.setItem('story_reading-1', JSON.stringify(story));
  assert.equal(JSON.parse(await exportData()).reading.stories.length, 1);
  await deleteReadingStory(story.id);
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

test('Speaking v2 export/import keeps duplicate questions, attempts, drafts and existing local progress', async () => {
  const {initLearning,addAttempt}=await import('../src/lib/speaking-learning');
  const {createEmptySession}=await import('../src/components/roleplay/utils');
  const {writeSpeaking,readSpeaking}=await import('../src/services/speakingStorage');
  let s=initLearning({...createEmptySession(),speakingType:'custom_qa',customQuestions:['Same?','Same?']},['Same?','Same?']);
  s=addAttempt(s,'A synthetic answer for backup.','typed');s.learning.currentQuestionId=s.learning.questions[1].id;s.learning.questions[1].draft='Unsent synthetic draft';s=writeSpeaking(learningStorage,s);
  const raw=await exportData();learningStorage.clear();await flushLearningStorage();assert.equal((await importData(raw)).success,true);const restored=readSpeaking(learningStorage,s.id)!;
  assert.deepEqual(restored.learning,s.learning);assert.notEqual(restored.learning.questions[0].id,restored.learning.questions[1].id);
  const newer=writeSpeaking(learningStorage,addAttempt(restored,'A newer local answer.','typed'));assert.equal((await importData(raw)).success,true);assert.deepEqual(readSpeaking(learningStorage,s.id)?.learning,newer.learning);
});

test('active-only legacy Speaking session is included in backup without rewriting source',async()=>{
 const {createEmptySession}=await import('../src/components/roleplay/utils');const session={...createEmptySession(),id:'synthetic-active-only',topic:'Legacy backup'};
 const raw=JSON.stringify(session);learningStorage.setItem('roleplay_session',raw);const exported=JSON.parse(await exportData());assert.deepEqual(exported.roleplay.sessions[session.id],session);assert.equal(learningStorage.getItem('roleplay_session'),raw);
});

test('importing an older backup does not resurrect a deleted Speaking session',async()=>{
 const {initLearning}=await import('../src/lib/speaking-learning');const {createEmptySession}=await import('../src/components/roleplay/utils');const {writeSpeaking,deleteSpeakingRecord,readSpeaking,speakingDeletionKey}=await import('../src/services/speakingStorage');
 const session=writeSpeaking(learningStorage,initLearning({...createEmptySession(),id:'synthetic-delete-restore'},['A question?']));const backup=await exportData();deleteSpeakingRecord(learningStorage,session.id);assert.equal(readSpeaking(learningStorage,session.id),null);assert(learningStorage.getItem(speakingDeletionKey(session.id)));assert.equal((await importData(backup)).success,true);assert.equal(readSpeaking(learningStorage,session.id),null);assert(learningStorage.getItem(speakingDeletionKey(session.id)));
});


test('dictionary gloss enrichment is transactional, preserves reviews and survives backup merge', async () => {
  const original = { ...word('gloss'), examples: [{id:'example',text:'Keep this example.',category:'dictionary' as const}] };
  await saveWord(original);
  const db = await getDB();
  const review = {wordId:'gloss',dueDate:12345,interval:8,repetitions:3,easeFactor:2.5};
  await db.put('flashcards', review);
  await Promise.all([enrichWordMeaning('CURIOSITY','sự tò mò'), enrichWordMeaning('curiosity','một nghĩa khác')]);
  const enriched = await db.get('words','gloss');
  assert.equal(enriched?.vietnameseMeaning,'sự tò mò');
  assert.deepEqual(enriched?.examples,original.examples);
  assert.equal(enriched?.createdAt,1);
  assert.deepEqual(await db.get('flashcards','gloss'),review);
  const backup = await exportData();
  await db.clear('words');
  await importData(backup);
  assert.equal((await db.get('words','gloss'))?.vietnameseMeaning,'sự tò mò');
  await db.delete('words','gloss');
  await enrichWordMeaning('curiosity','sự tò mò');
  assert.equal((await getAllWords()).length,0);
});


test('explicit Vietnamese update fills missing notes, preserves learner edits and never restores deleted words', async () => {
  const original = {...word('update'), vietnameseMeaning:'nghĩa của tôi', examples:[{id:'kept',text:'Keep me.',category:'dictionary' as const}]};
  await saveWord(original);
  assert.equal(await enrichWordVietnamese('update',{vietnameseMeaning:'không ghi đè',vietnamesePronunciation:'kiu-ri-ó-si-ti',stressNote:'âm thứ ba',ukIpa:'/test/',usIpa:'/test-us/'}),true);
  const db=await getDB(),updated=await db.get('words','update');
  assert.equal(updated?.vietnameseMeaning,'nghĩa của tôi');
  assert.equal(updated?.vietnamesePronunciation,'kiu-ri-ó-si-ti');
  assert.equal(updated?.ukIpa,original.ukIpa || '/test/');
  assert.equal(updated?.usIpa,original.usIpa || '/test-us/');
  assert.deepEqual(updated?.examples,original.examples);
  assert.equal(updated?.createdAt,1);
  await db.delete('words','update');
  assert.equal(await enrichWordVietnamese('update',{vietnameseMeaning:'không khôi phục'}),false);
  assert.equal((await getAllWords()).length,0);
});
