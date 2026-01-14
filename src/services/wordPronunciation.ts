import { WordPronunciationScore } from '@/types';

const STORAGE_KEY = 'word-pronunciation-scores';

/**
 * Load all word pronunciation scores from localStorage
 */
export function getWordScores(): Record<string, WordPronunciationScore> {
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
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
export function saveWordScore(
  wordId: string,
  word: string,
  score: number
): void {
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

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error('Failed to save word pronunciation score:', error);
  }
}

/**
 * Delete pronunciation score for a word
 */
export function deleteWordScore(wordId: string): void {
  if (typeof window === 'undefined') return;

  const scores = getWordScores();
  delete scores[wordId];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error('Failed to delete word pronunciation score:', error);
  }
}
