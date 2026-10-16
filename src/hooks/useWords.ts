'use client';

import { useState, useEffect, useCallback } from 'react';
import { SavedWord } from '@/types';
import { 
  getAllWords, 
  saveWord as saveWordToDb, 
  deleteWord as deleteWordFromDb,
  getWordByText,
  saveFlashcard,
} from '@/services/storage';
import { createFlashcardState } from '@/lib/spaced-repetition';

export function useWords() {
  const [words, setWords] = useState<SavedWord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWords = useCallback(async () => {
    try {
      const allWords = await getAllWords();
      // Sort by most recent first
      setWords(allWords.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Failed to load words:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWords(); // Initial load handles read failures.
  }, [loadWords]);

  const addWord = async (word: SavedWord): Promise<boolean> => {
    try {
      // Check if word already exists
      const existing = await getWordByText(word.word);
      if (existing) {
        return false; // Already exists
      }

      await saveWordToDb(word);
      
      // Create flashcard state for new word
      const flashcard = createFlashcardState(word.id);
      await saveFlashcard(flashcard);
      
      await loadWords();
      return true;
    } catch (error) {
      console.error('Failed to add word:', error);
      return false;
    }
  };

  const updateWord = async (word: SavedWord): Promise<void> => {
    try {
      await saveWordToDb({ ...word, updatedAt: Date.now() });
      await loadWords();
    } catch (error) {
      console.error('Failed to update word:', error);
    }
  };

  const removeWord = async (id: string): Promise<void> => {
    try {
      await deleteWordFromDb(id);
      await loadWords();
    } catch (error) {
      console.error('Failed to remove word:', error);
      throw error;
    }
  };

  const isWordSaved = async (wordText: string): Promise<boolean> => {
    const existing = await getWordByText(wordText);
    return !!existing;
  };

  return {
    words,
    loading,
    addWord,
    updateWord,
    removeWord,
    isWordSaved,
    refresh: loadWords,
  };
}
