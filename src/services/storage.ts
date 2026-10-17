import type {TimelineRow} from '@/lib/cloud/activity-timeline';
import {normalizedTerm} from '@/lib/reading/blocks';
import { scopedDatabase } from '@/lib/cloud/database';
import { initializeCloudStorage, resetCloudStorageForTests } from '@/lib/cloud/storage';
import type { CloudEntity, CloudMutation, CloudConflict, CloudMeta } from '@/lib/cloud/types';
import type { ReadingStored, ReadingLease } from '@/lib/reading/types';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { STORES, type StoreMap, type SkillStore } from '@/lib/learning/types';
export type LearningSchema = { [K in SkillStore]: { key: string; value: StoreMap[K]; indexes: { 'by-created': number } } };
import { DEFAULT_SETTINGS } from '@/constants/settings';
import { SavedWord, FlashcardState, AppSettings, AudioCacheEntry, TTSProvider } from '@/types';

export interface VocabularyDB extends DBSchema, LearningSchema {
  events: {key:string;value:import('@/lib/cloud/practice').StudyEvent};
  practice: {key:string;value:import('@/lib/cloud/practice').PracticeDraft};
  news: {key:string;value:{id:string;url:string;title:string;content:string;contentHash:string;updatedAt:number;read:boolean;bookmark:number}};
  cloudEntities: {key:string;value:CloudEntity;indexes:{'by-scope':string;'by-scope-kind':[string,string];'by-scope-updated':[string,number]}};
  progressActivities: {key:string;value:TimelineRow;indexes:{'by-entity':string;'by-scope-at':[string,number,string];'by-scope-feature-at':[string,string,number,string]}};
  cloudOutbox: {key:string;value:CloudMutation;indexes:{'by-scope':string}};
  cloudConflicts: {key:string;value:CloudConflict;indexes:{'by-scope':string}};
  cloudMeta: {key:string;value:CloudMeta};
  readingLearning: {key:string; value:ReadingStored; indexes:{'by-updated':number}};
  readingGeneration: {key:string; value:ReadingLease; indexes:{'by-updated':number}};
  words: {
    key: string;
    value: SavedWord;
    indexes: { 'by-word': string; 'by-date': number };
  };
  flashcards: {
    key: string;
    value: FlashcardState;
    indexes: { 'by-due': number };
  };
  audioCache: {
    key: string;
    value: AudioCacheEntry;
    indexes: { 'by-date': number };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

const DB_NAME = 'vocabulary-app';
const DB_VERSION = 6;

let dbInstance: IDBPDatabase<VocabularyDB> | null = null;
let opening: Promise<IDBPDatabase<VocabularyDB>> | null = null;
export function closeDB() { dbInstance?.close(); dbInstance=null; opening=null; resetCloudStorageForTests(); }
export async function getRawDB(): Promise<IDBPDatabase<VocabularyDB>> {
 if (dbInstance) return dbInstance;
 if (opening) return opening;
 let abandoned=false;
 let timer: ReturnType<typeof setTimeout>;
 const request=openDB<VocabularyDB>(DB_NAME, DB_VERSION, {
  upgrade(db,_oldVersion,_newVersion,transaction) {
   for(const name of ['cloudEntities','cloudOutbox','cloudConflicts'] as const){if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});const store=transaction.objectStore(name);if(!store.indexNames.contains('by-scope'))store.createIndex('by-scope','scope')}
   const cloudStore=transaction.objectStore('cloudEntities');if(!cloudStore.indexNames.contains('by-scope-kind'))cloudStore.createIndex('by-scope-kind',['scope','kind']);
   if(!cloudStore.indexNames.contains('by-scope-updated'))cloudStore.createIndex('by-scope-updated',['scope','updatedAt']);
   if(!db.objectStoreNames.contains('progressActivities')){const store=db.createObjectStore('progressActivities',{keyPath:'id'});store.createIndex('by-entity','entityId');store.createIndex('by-scope-at',['scope','at','id']);store.createIndex('by-scope-feature-at',['scope','feature','at','id'])}
   for(const name of ['events','practice','news'] as const)if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});
   if(!db.objectStoreNames.contains('cloudMeta'))db.createObjectStore('cloudMeta',{keyPath:'id'});
   if(!db.objectStoreNames.contains('words')){const s=db.createObjectStore('words',{keyPath:'id'});s.createIndex('by-word','word');s.createIndex('by-date','createdAt')}
   if(!db.objectStoreNames.contains('flashcards')){const s=db.createObjectStore('flashcards',{keyPath:'wordId'});s.createIndex('by-due','dueDate')}
   if(!db.objectStoreNames.contains('audioCache')){const s=db.createObjectStore('audioCache',{keyPath:'id'});s.createIndex('by-date','createdAt')}
   if(!db.objectStoreNames.contains('settings'))db.createObjectStore('settings',{keyPath:'id'});
   for(const name of ['readingLearning','readingGeneration'] as const)if(!db.objectStoreNames.contains(name)){const s=db.createObjectStore(name,{keyPath:'id'});s.createIndex('by-updated','updatedAt')}
   for(const name of STORES)if(!db.objectStoreNames.contains(name)){const s=db.createObjectStore(name,{keyPath:'id'});s.createIndex('by-created','createdAt')}
   const words=transaction.objectStore('words');if(!words.indexNames.contains('by-word'))words.createIndex('by-word','word');if(!words.indexNames.contains('by-date'))words.createIndex('by-date','createdAt');
   const cards=transaction.objectStore('flashcards');if(!cards.indexNames.contains('by-due'))cards.createIndex('by-due','dueDate');
   const audio=transaction.objectStore('audioCache');if(!audio.indexNames.contains('by-date'))audio.createIndex('by-date','createdAt');
   for(const name of ['readingLearning','readingGeneration'] as const){const store=transaction.objectStore(name);if(!store.indexNames.contains('by-updated'))store.createIndex('by-updated','updatedAt')}
   for(const name of STORES){const store=transaction.objectStore(name);if(!store.indexNames.contains('by-created'))store.createIndex('by-created','createdAt')}

  },
  blocked(){if(typeof window!=='undefined'&&window.dispatchEvent)window.dispatchEvent(new Event('learning-storage-blocked'))},
  blocking(){closeDB()}, terminated(){dbInstance=null;opening=null;}
 }).then(db=>{if(abandoned){db.close();throw new Error('Database upgrade was delayed; close another tab and retry.')}return db});
 opening=Promise.race([request,new Promise<never>((_,reject)=>{timer=setTimeout(()=>{abandoned=true;reject(new Error('Storage is blocked. Close older tabs and retry; your data has not been deleted.'))},8000)})]).then(db=>{clearTimeout(timer);dbInstance=db;opening=null;return db},error=>{clearTimeout(timer);opening=null;throw error});
 return opening;
}

export async function getDB():Promise<IDBPDatabase<VocabularyDB>> { const raw=await getRawDB();await initializeCloudStorage(raw);return scopedDatabase(raw); }

// Word operations
export async function saveWord(word: SavedWord): Promise<void> {
  const db = await getDB();
  await db.put('words', word);
}

export async function getWord(id: string): Promise<SavedWord | undefined> {
  const db = await getDB();
  return db.get('words', id);
}

export async function getWordByText(word: string): Promise<SavedWord | undefined> {
  const db = await getDB();
  return (await db.getAll('words')).find(row=>normalizedTerm(row.word)===normalizedTerm(word));
}

export async function getAllWords(): Promise<SavedWord[]> {
  const db = await getDB();
  return db.getAllFromIndex('words', 'by-date');
}

export async function deleteWord(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['words', 'flashcards'], 'readwrite');
  await Promise.all([
    tx.objectStore('words').delete(id),
    tx.objectStore('flashcards').delete(id),
    tx.done,
  ]);
}

// Flashcard operations
export async function saveFlashcard(flashcard: FlashcardState): Promise<void> {
  const db = await getDB();
  await db.put('flashcards', flashcard);
}

export async function getFlashcard(wordId: string): Promise<FlashcardState | undefined> {
  const db = await getDB();
  return db.get('flashcards', wordId);
}

export async function getDueFlashcards(): Promise<FlashcardState[]> {
  const db = await getDB();
  const now = Date.now();
  const all = await db.getAllFromIndex('flashcards', 'by-due');
  return all.filter(fc => fc.dueDate <= now);
}

export async function getAllFlashcards(): Promise<FlashcardState[]> {
  const db = await getDB();
  return db.getAll('flashcards');
}

// Audio cache operations
export function generateAudioCacheKey(text: string, provider: TTSProvider, voiceId?: string, speed = 1, pitch = 1): string {
  return JSON.stringify([provider, voiceId || 'default', speed, pitch, text]);
}

export async function getCachedAudio(text: string, provider: TTSProvider, voiceId?: string, speed = 1, pitch = 1): Promise<Blob | undefined> {
  const db = await getDB();
  const key = generateAudioCacheKey(text, provider, voiceId, speed, pitch);
  const entry = await db.get('audioCache', key);
  return entry?.audioBlob;
}

export async function cacheAudio(text: string, provider: TTSProvider, audioBlob: Blob, voiceId?: string, speed = 1, pitch = 1): Promise<void> {
  const db = await getDB();
  const key = generateAudioCacheKey(text, provider, voiceId, speed, pitch);
  await db.put('audioCache', {
    id: key,
    text,
    provider,
    voiceId,
    audioBlob,
    createdAt: Date.now(),
  });
}

// Settings operations
export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  const settings = await db.get('settings', 'app-settings');
  const palettes: Record<string, 'sunshine'|'sakura'|'mint'> = {manga:'sunshine',orchid:'sakura',ocean:'mint',graphite:'sunshine',sunshine:'sunshine',sakura:'sakura',mint:'mint'};
  return settings ? { ...DEFAULT_SETTINGS, ...settings, palette:palettes[settings.palette||'sunshine']||'sunshine', tts: { ...DEFAULT_SETTINGS.tts, ...settings.tts }, roleplay: { ...DEFAULT_SETTINGS.roleplay, ...settings.roleplay } } : DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, id: 'app-settings' } as AppSettings & { id: string });
}

// Clear audio cache (for storage management)
export async function clearAudioCache(): Promise<void> {
  const db = await getDB();
  await db.clear('audioCache');
}

/** Enrich an existing record without replacing its examples or review schedule. */
export async function enrichWordMeaning(word: string, meaning: string): Promise<void> {
  if (!meaning.trim()) return;
  const db = await getDB();
  const tx = db.transaction('words', 'readwrite');
  const existing = await tx.store.index('by-word').get(word.toLowerCase());
  if (existing && !existing.vietnameseMeaning?.trim()) {
    await tx.store.put({ ...existing, vietnameseMeaning: meaning, updatedAt: Date.now() });
  }
  await tx.done;
}

/** Fill missing dictionary phonetics/Vietnamese notes; preserve edits and deleted words. */
export async function enrichWordVietnamese(id: string, details: Pick<Partial<SavedWord>, 'vietnameseMeaning' | 'vietnamesePronunciation' | 'stressNote' | 'ukIpa' | 'usIpa' | 'ukAudioUrl' | 'usAudioUrl'>): Promise<boolean> {
  const db = await getDB();
  const tx = db.transaction('words', 'readwrite');
  const existing = await tx.store.get(id);
  if (existing) {
    const next = { ...existing };
    for (const key of ['ukIpa', 'usIpa', 'ukAudioUrl', 'usAudioUrl'] as const) {
      if (!existing[key]?.trim() && details[key]?.trim()) next[key] = details[key].trim();
    }
    if (!existing.vietnameseMeaning?.trim() && details.vietnameseMeaning?.trim()) next.vietnameseMeaning = details.vietnameseMeaning.trim();
    if (!existing.vietnamesePronunciation?.trim() && details.vietnamesePronunciation?.trim()) {
      next.vietnamesePronunciation = details.vietnamesePronunciation.trim();
      if (details.stressNote?.trim()) next.stressNote = details.stressNote.trim();
    }
    await tx.store.put({ ...next, updatedAt: Date.now() });
  }
  await tx.done;
  return Boolean(existing);
}
