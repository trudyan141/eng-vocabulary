import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { SavedWord, FlashcardState, AppSettings, AudioCacheEntry, TTSProvider } from '@/types';

interface VocabularyDB extends DBSchema {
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
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<VocabularyDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<VocabularyDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<VocabularyDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Words store
      if (!db.objectStoreNames.contains('words')) {
        const wordStore = db.createObjectStore('words', { keyPath: 'id' });
        wordStore.createIndex('by-word', 'word');
        wordStore.createIndex('by-date', 'createdAt');
      }

      // Flashcards store
      if (!db.objectStoreNames.contains('flashcards')) {
        const flashcardStore = db.createObjectStore('flashcards', { keyPath: 'wordId' });
        flashcardStore.createIndex('by-due', 'dueDate');
      }

      // Audio cache store
      if (!db.objectStoreNames.contains('audioCache')) {
        const audioCacheStore = db.createObjectStore('audioCache', { keyPath: 'id' });
        audioCacheStore.createIndex('by-date', 'createdAt');
      }

      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
    },
  });

  return dbInstance;
}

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
  return db.getFromIndex('words', 'by-word', word.toLowerCase());
}

export async function getAllWords(): Promise<SavedWord[]> {
  const db = await getDB();
  return db.getAllFromIndex('words', 'by-date');
}

export async function deleteWord(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('words', id);
  // Also delete associated flashcard
  await db.delete('flashcards', id);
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
export function generateAudioCacheKey(text: string, provider: TTSProvider, voiceId?: string): string {
  return `${provider}:${voiceId || 'default'}:${text}`.toLowerCase();
}

export async function getCachedAudio(text: string, provider: TTSProvider, voiceId?: string): Promise<Blob | undefined> {
  const db = await getDB();
  const key = generateAudioCacheKey(text, provider, voiceId);
  const entry = await db.get('audioCache', key);
  return entry?.audioBlob;
}

export async function cacheAudio(text: string, provider: TTSProvider, audioBlob: Blob, voiceId?: string): Promise<void> {
  const db = await getDB();
  const key = generateAudioCacheKey(text, provider, voiceId);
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
const DEFAULT_SETTINGS: AppSettings = {
  tts: {
    provider: 'browser',
  },
  roleplay: {
    autoSubmit: false,
    silenceDuration: 2000,
  },
  theme: 'system',
};

export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  const settings = await db.get('settings', 'app-settings');
  return settings || DEFAULT_SETTINGS;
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
