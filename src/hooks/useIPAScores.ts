'use client';
import {recordStudyEvent} from '@/lib/cloud/practice';
import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';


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
      const saved = learningStorage.getItem(STORAGE_KEY);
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
  const saveScore = async (soundId: string, score: number, attemptId=crypto.randomUUID()) => {
    const current=JSON.parse(learningStorage.getItem(STORAGE_KEY)||'{}') as Record<string,IPAScore>;
    const newScores={...current,[soundId]:{soundId,score,lastPracticed:Date.now()}};
    learningStorage.setItem(STORAGE_KEY,JSON.stringify(newScores));await flushLearningStorage();
    await recordStudyEvent({id:attemptId,feature:'pronunciation',resourceId:soundId,type:'pronunciation',at:Date.now(),score,href:'/speaking/ipa-pronounciation'});
    setScores(newScores);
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
