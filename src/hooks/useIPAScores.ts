'use client';

import { useState, useEffect } from 'react';

export interface IPAScore {
  soundId: string;
  score: number; // 0-100
  lastPracticed: number; // Timestamp
}

const STORAGE_KEY = 'ipa-pronunciation-scores';

export function useIPAScores() {
  const [scores, setScores] = useState<Record<string, IPAScore>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load scores on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setScores(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load IPA scores', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save score for a sound
  const saveScore = (soundId: string, score: number) => {
    setScores((prev) => {
      const newScores = {
        ...prev,
        [soundId]: {
          soundId,
          score,
          lastPracticed: Date.now(),
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newScores));
      } catch (e) {
        console.error('Failed to save IPA score', e);
      }
      return newScores;
    });
  };

  // Get score for a sound
  const getScore = (soundId: string): IPAScore | null => {
    return scores[soundId] || null;
  };

  return {
    scores,
    saveScore,
    getScore,
    isLoaded,
  };
}
