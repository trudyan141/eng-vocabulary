import {recordStudyEvent} from '@/lib/cloud/practice';
import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';
import { WordPronunciationScore } from '@/types';

const STORAGE_KEY = 'word-pronunciation-scores';

/**
 * Load all word pronunciation scores from learningStorage
 */
export function getWordScores(): Record<string, WordPronunciationScore> {
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = learningStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load word pronunciation scores:', error);
    return {};
  }
}

/**
 * Get pronunciation score for a specific word
 */
export function getWordScore(wordId: string): WordPronunciationScore | null {
  const scores = getWordScores();
  return scores[wordId] || null;
}

/**
 * Save/update pronunciation score for a word
 */
export async function saveWordScore(
  wordId: string,
  word: string,
  score: number
): Promise<void> {
  if (typeof window === 'undefined') return;

  const scores = getWordScores();
  const existing = scores[wordId];

  const newScore: WordPronunciationScore = {
    wordId,
    word,
    score,
    attempts: (existing?.attempts || 0) + 1,
    lastPracticed: Date.now(),
  };

  scores[wordId] = newScore;

  learningStorage.setItem(STORAGE_KEY,JSON.stringify(scores));await flushLearningStorage();
  await recordStudyEvent({id:crypto.randomUUID(),feature:'pronunciation',resourceId:wordId,wordId,type:'pronunciation',at:Date.now(),score,href:'/vocabulary/my-words'});

}

/**
 * Delete pronunciation score for a word
 */
export function deleteWordScore(wordId: string): void {
  if (typeof window === 'undefined') return;

  const scores = getWordScores();
  delete scores[wordId];

  try {
    learningStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error('Failed to delete word pronunciation score:', error);
  }
}
