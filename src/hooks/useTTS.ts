'use client';

import { useState, useCallback } from 'react';
import { TTSSettings } from '@/types';
import { speakSentence, playAudioFromUrl, stopCurrentAudio } from '@/services/tts';

export function useTTS() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const speak = useCallback(async (
    text: string,
    settings: TTSSettings,
    id?: string
  ): Promise<void> => {
    const trackingId = id || text;
    
    // If already playing this audio, stop it
    if (playing === trackingId) {
      stopCurrentAudio();
      setPlaying(null);
      return;
    }

    // Stop any current audio
    stopCurrentAudio();
    setPlaying(null);

    setLoading(trackingId);
    
    try {
      setPlaying(trackingId);
      await speakSentence(text, settings);
    } catch (error) {
      console.error('TTS error:', error);
    } finally {
      setPlaying(null);
      setLoading(null);
    }
  }, [playing]);

  const playUrl = useCallback(async (
    url: string,
    id?: string
  ): Promise<void> => {
    const trackingId = id || url;

    // If already playing this audio, stop it
    if (playing === trackingId) {
      stopCurrentAudio();
      setPlaying(null);
      return;
    }

    // Stop any current audio
    stopCurrentAudio();
    setPlaying(null);

    setLoading(trackingId);
    
    try {
      setPlaying(trackingId);
      await playAudioFromUrl(url);
    } catch (error) {
      console.error('Audio playback error:', error);
    } finally {
      setPlaying(null);
      setLoading(null);
    }
  }, [playing]);

  const stop = useCallback(() => {
    stopCurrentAudio();
    setPlaying(null);
    setLoading(null);
  }, []);

  return {
    playing,
    loading,
    speak,
    playUrl,
    stop,
    isPlaying: (id: string) => playing === id,
    isLoading: (id: string) => loading === id,
  };
}
