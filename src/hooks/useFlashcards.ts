'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SavedWord, ReviewRating } from '@/types';
import { useStudyActivity } from './useStudyActivity';
import { getDB } from '@/services/storage';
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
  const pending=useRef(false);
  useStudyActivity('vocabulary',currentWordId,!loading);

  // Initialize weights for all words
  const initializeWeights = useCallback(async () => {
    try {
      const savedWords = await getAllWords();
      
      // Initialize all cards with base weight of 50
      const db=await getDB();const ratings=(await db.getAll('events')).filter(e=>e.type==='review').sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
      const initialWeights: CardWeight[] = savedWords.map(word => ({wordId:word.id,weight:ratings.filter(e=>e.wordId===word.id).reduce((weight,e)=>Math.max(0,Math.min(100,weight+RATING_WEIGHTS[e.rating as ReviewRating])),50)}));
      setReviewCount(ratings.length);
      
      setCardWeights(initialWeights);
      
      // Select first card randomly (with equal weights at start)
      if (initialWeights.length > 0) {
        const randomIndex = Math.floor(Math.random() * initialWeights.length);
        const saved=await db.get('practice','flashcards:current');const id=(saved?.data as {currentWordId?:string})?.currentWordId;setCurrentWordId(id&&initialWeights.some(w=>w.wordId===id)?id:initialWeights[randomIndex].wordId);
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
    if (!currentWordId || cardWeights.length === 0 || pending.current) return;
    pending.current=true;
    try {
      const newWeights=cardWeights.map(w=>w.wordId===currentWordId?{...w,weight:Math.max(0,Math.min(100,w.weight+RATING_WEIGHTS[rating]))}:w);
      const available=newWeights.filter(w=>w.wordId!==currentWordId);const next=selectWeightedCard(available)||currentWordId;
      const db=await getDB(),tx=db.transaction(['events','practice'],'readwrite');
      await tx.objectStore('events').add({id:crypto.randomUUID(),feature:'vocabulary',resourceId:currentWordId,wordId:currentWordId,type:'review',rating,at:Date.now(),href:'/vocabulary/flashcards'});
      await tx.objectStore('practice').put({id:'flashcards:current',feature:'vocabulary',title:'Ôn flashcard',href:'/vocabulary/flashcards',updatedAt:Date.now(),data:{currentWordId:next}});await tx.done;
      setCardWeights(newWeights);setCurrentWordId(next);setReviewCount(n=>n+1);
    } finally {pending.current=false}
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
