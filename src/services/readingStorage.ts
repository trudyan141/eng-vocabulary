import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';
import type { GeneratedStory, ReadingHistoryItem } from '@/types/reading';

export const READING_STORAGE_KEY = 'reading_stories';
const LEGACY_HISTORY_KEY = 'reading_history';
const STORY_PREFIX = 'story_';
const LEGACY_STORY_PREFIX = 'reading_story_';

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try { return JSON.parse(learningStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

export function loadReadingHistory(): ReadingHistoryItem[] {
  const byId = new Map<string, ReadingHistoryItem>();
  for (const key of [LEGACY_HISTORY_KEY, READING_STORAGE_KEY]) {
    const rows = readJSON<ReadingHistoryItem[]>(key, []);
    if (!Array.isArray(rows)) continue;
    for (const item of rows) {
      if (!item || typeof item.id !== 'string') continue;
      const old = byId.get(item.id);
      byId.set(item.id, { ...old, ...item, progress: Math.max(old?.progress || 0, item.progress || 0),
        isRead: Boolean(old?.isRead || item.isRead) });
    }
  }
  return [...byId.values()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function loadReadingStory(id: string): GeneratedStory | null {
  return readJSON<GeneratedStory | null>(`${STORY_PREFIX}${id}`, null)
    ?? readJSON<GeneratedStory | null>(`${LEGACY_STORY_PREFIX}${id}`, null);
}

export async function saveReadingStory(story: GeneratedStory): Promise<void> {
  const history = loadReadingHistory();
  const existing = history.find(item => item.id === story.id);
  const item: ReadingHistoryItem = { id: story.id, title: story.title, cefrLevel: story.cefrLevel,
    duration: story.duration, createdAt: story.createdAt, progress: existing?.progress || 0,
    isRead: existing?.isRead || false, mode: story.mode || 'story' };
  learningStorage.setItem(`${STORY_PREFIX}${story.id}`, JSON.stringify(story));
  learningStorage.setItem(READING_STORAGE_KEY, JSON.stringify([item, ...history.filter(row => row.id !== story.id)]));
  await flushLearningStorage();
}

export async function deleteReadingStory(id: string): Promise<ReadingHistoryItem[]> {
  const updated = loadReadingHistory().filter(item => item.id !== id);
  learningStorage.setItem(READING_STORAGE_KEY, JSON.stringify(updated));
  // Remove both copies so an archived legacy record cannot resurrect the story.
  learningStorage.setItem(LEGACY_HISTORY_KEY, JSON.stringify(updated));
  learningStorage.removeItem(`${STORY_PREFIX}${id}`);
  learningStorage.removeItem(`${LEGACY_STORY_PREFIX}${id}`);
  await flushLearningStorage();
  return updated;
}

export function getReadingBackup(): { history: ReadingHistoryItem[]; stories: GeneratedStory[] } {
  const ids = new Set(loadReadingHistory().map(item => item.id));
  for (let i = 0; i < learningStorage.length; i++) {
    const key = learningStorage.key(i);
    for (const prefix of [STORY_PREFIX, LEGACY_STORY_PREFIX]) {
      if (key?.startsWith(prefix)) ids.add(key.slice(prefix.length));
    }
  }
  return { history: loadReadingHistory(), stories: [...ids].flatMap(id => {
    const story = loadReadingStory(id);
    return story ? [story] : [];
  }) };
}
