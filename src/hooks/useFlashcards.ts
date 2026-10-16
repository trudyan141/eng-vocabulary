'use client';

import { useState, useEffect, useCallback } from 'react';
import { SavedWord, ReviewRating } from '@/types';
import { getAllWords } from '@/services/storage';
import { useWords } from './useWords';

// Difficulty weights for each rating
// Again (0) = +30, Hard (1) = +15, Good (2) = -10, Easy (3) = -20
const RATING_WEIGHTS = {
  0: 30,   // Again - increase weight significantly
  1: 15,   // Hard - increase weight
  2: -10,  // Good - decrease weight slightly
  3: -20,  // Easy - decrease weight more
};

interface CardWeight {
  wordId: string;
  weight: number; // 0-100, higher = more likely to appear
}

// Select next card based on weights
function selectWeightedCard(weights: CardWeight[]): string | null {
  if (weights.length === 0) return null;
  
  // Normalize weights to ensure all are positive
  const minWeight = Math.min(...weights.map(w => w.weight));
  const normalizedWeights = weights.map(w => ({
    ...w,
    normalizedWeight: Math.max(1, w.weight - minWeight + 10), // Ensure minimum weight of 10
  }));
  
  const totalWeight = normalizedWeights.reduce((sum, w) => sum + w.normalizedWeight, 0);
  let random = Math.random() * totalWeight;
  
  for (const item of normalizedWeights) {
    random -= item.normalizedWeight;
    if (random <= 0) {
      return item.wordId;
    }
  }
  
  return weights[0].wordId;
}

export function useFlashcards() {
  const { words } = useWords();
  const [cardWeights, setCardWeights] = useState<CardWeight[]>([]);
  const [currentWordId, setCurrentWordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewCount, setReviewCount] = useState(0);

  // Initialize weights for all words
  const initializeWeights = useCallback(async () => {
    try {
      const savedWords = await getAllWords();
      
      // Initialize all cards with base weight of 50
      const initialWeights: CardWeight[] = savedWords.map(word => ({
        wordId: word.id,
        weight: 50,
      }));
      
      setCardWeights(initialWeights);
      
      // Select first card randomly (with equal weights at start)
      if (initialWeights.length > 0) {
        const randomIndex = Math.floor(Math.random() * initialWeights.length);
        setCurrentWordId(initialWeights[randomIndex].wordId);
      }
    } catch (error) {
      console.error('Failed to load flashcards:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void initializeWeights(); // Initialization owns loading/error state.
  }, [initializeWeights]);

  // Update when words change
  useEffect(() => {
    if (words.length > 0 && cardWeights.length === 0) {
      void initializeWeights(); // Initialization owns loading/error state.
    }
  }, [words.length, cardWeights.length, initializeWeights]);

  const getCurrentWord = (): SavedWord | undefined => {
    if (!currentWordId) return undefined;
    return words.find(w => w.id === currentWordId);
  };

  const getCurrentDifficulty = (): number => {
    if (!currentWordId) return 50;
    const cardWeight = cardWeights.find(w => w.wordId === currentWordId);
    return cardWeight?.weight ?? 50;
  };

  const reviewCard = async (rating: ReviewRating): Promise<void> => {
    if (!currentWordId || cardWeights.length === 0) return;

    // Update weight based on rating
    const adjustment = RATING_WEIGHTS[rating];
    
    setCardWeights(prevWeights => {
      const newWeights = prevWeights.map(w => {
        if (w.wordId === currentWordId) {
          // Clamp weight between 0 and 100
          return {
            ...w,
            weight: Math.max(0, Math.min(100, w.weight + adjustment)),
          };
        }
        return w;
      });
      
      // Select next card (excluding current to avoid immediate repeat)
      const availableCards = newWeights.filter(w => w.wordId !== currentWordId);
      
      if (availableCards.length > 0) {
        const nextWordId = selectWeightedCard(availableCards);
        if (nextWordId) {
          setCurrentWordId(nextWordId);
        }
      } else if (newWeights.length > 0) {
        // Only one card, keep showing it
        setCurrentWordId(newWeights[0].wordId);
      }
      
      return newWeights;
    });
    
    setReviewCount(prev => prev + 1);
  };

  const refresh = () => {
    setLoading(true);
    setReviewCount(0);
    void initializeWeights(); // Initialization owns loading/error state.
  };

  return {
    loading,
    getCurrentWord,
    getCurrentDifficulty,
    reviewCard,
    reviewCount,
    totalCards: cardWeights.length,
    refresh,
  };
}
