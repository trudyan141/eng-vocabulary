'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { TTSSettings } from '@/types';
import {kawaiiSound} from '@/components/manga/KawaiiSound';
import { speakSentence, playAudioFromUrl, stopCurrentAudio, isAudioCancellation } from '@/services/tts';

export function useTTS() {
  const epoch = useRef(0);
  const activeId = useRef<string | null>(null);
  useEffect(() => () => { epoch.current++; stopCurrentAudio(); }, []);
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const speak = useCallback(async (
    text: string,
    settings: TTSSettings,
    id?: string
  ): Promise<void> => {
    kawaiiSound.stop();document.documentElement.dataset.audioBusy='true';
    const request = ++epoch.current;
    const trackingId = id || text;
    
    // If already playing this audio, stop it
    if (activeId.current === trackingId) {
      stopCurrentAudio();
      activeId.current = null;
      setPlaying(null);
      setLoading(null);document.documentElement.dataset.audioBusy='false';
      return;
    }

    // Stop any current audio
    stopCurrentAudio();
    setPlaying(null);

    activeId.current = trackingId;
    setError(null);
    setLoading(trackingId);
    
    try {
      await speakSentence(text, settings, undefined, () => {
        if (request === epoch.current) { setLoading(null); setPlaying(trackingId); }
      }, false);
    } catch (error) {
      if (!isAudioCancellation(error) && request === epoch.current) setError(settings.provider==='browser'&&error instanceof Error?error.message:'Chưa phát được giọng đọc. Kiểm tra giọng đã chọn trong Cài đặt rồi thử lại.');
    } finally {
      if (request === epoch.current) { activeId.current=null; setPlaying(null); setLoading(null); document.documentElement.dataset.audioBusy='false'; }
    }
  }, []);

  const playUrl = useCallback(async (
    url: string,
    id?: string
  ): Promise<void> => {
    kawaiiSound.stop();document.documentElement.dataset.audioBusy='true';
    const request = ++epoch.current;
    const trackingId = id || url;

    // If already playing this audio, stop it
    if (activeId.current === trackingId) {
      stopCurrentAudio();
      activeId.current = null;
      setPlaying(null);
      setLoading(null);document.documentElement.dataset.audioBusy='false';
      return;
    }

    // Stop any current audio
    stopCurrentAudio();
    setPlaying(null);

    activeId.current = trackingId;
    setError(null);
    setLoading(trackingId);
    
    try {
      await playAudioFromUrl(url, () => {
        if (request === epoch.current) { setLoading(null); setPlaying(trackingId); }
      });
    } catch (error) {
      if (!isAudioCancellation(error) && request === epoch.current) setError('Chưa phát được âm thanh. Hãy thử lại.');
    } finally {
      if (request === epoch.current) { activeId.current=null; setPlaying(null); setLoading(null); document.documentElement.dataset.audioBusy='false'; }
    }
  }, []);

  const stop = useCallback(() => {
    epoch.current++;
    activeId.current=null;
    stopCurrentAudio();document.documentElement.dataset.audioBusy='false';
    setPlaying(null);
    setLoading(null);
  }, []);

  useEffect(()=>{window.addEventListener('learning-stop-audio',stop);return()=>{window.removeEventListener('learning-stop-audio',stop);document.documentElement.dataset.audioBusy='false'}},[stop]);
  return {
    playing,
    loading,
    error,
    speak,
    playUrl,
    stop,
    isPlaying: (id: string) => playing === id,
    isLoading: (id: string) => loading === id,
  };
}
