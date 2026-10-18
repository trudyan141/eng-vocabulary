'use client';

import { useState, useEffect, useCallback } from 'react';
import { SavedWord } from '@/types';
import { 
  getAllWords, 
  deleteWord as deleteWordFromDb,
  getWordByText,
  getDB,
} from '@/services/storage';
import {normalizedTerm} from '@/lib/reading/blocks';
import { createFlashcardState } from '@/lib/spaced-repetition';

export function useWords(loadOnMount = true) {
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
    if (!loadOnMount) return; // Lookup panels avoid loading the collection on selection.
    void loadWords();
    const refresh = () => { void loadWords(); };
    window.addEventListener('vocabulary-word-saved', refresh);
    return () => window.removeEventListener('vocabulary-word-saved', refresh);
  }, [loadWords, loadOnMount]);

  const addWord = async (word: SavedWord): Promise<boolean> => {
    try {
      // Check if word already exists
      const existing = await getWordByText(word.word);
      if (existing) {
        return false; // Already exists
      }

      const db=await getDB(),tx=db.transaction(['words','flashcards'],'readwrite');
      if((await tx.objectStore('words').getAll()).some(w=>normalizedTerm(w.word)===normalizedTerm(word.word))){await tx.done;return false}
      await tx.objectStore('words').add(word);
      await tx.objectStore('flashcards').put(createFlashcardState(word.id));await tx.done;
      
      await loadWords();
      return true;
    } catch (error) {
      console.error('Failed to add word:', error);
      return false;
    }
  };

  const updateWord = async (word: SavedWord): Promise<void> => {
    try {
      const db=await getDB(),tx=db.transaction('words','readwrite');const existing=await tx.store.get(word.id);if(!existing){tx.abort();await tx.done.catch(()=>{});throw Error('Từ đã bị xóa ở tab khác.')}await tx.store.put({...word,updatedAt:Date.now()});await tx.done;
      await loadWords();
    } catch (error) {
      console.error('Failed to update word');throw error;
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
