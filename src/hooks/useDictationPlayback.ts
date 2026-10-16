'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { YouTubePlayer } from 'react-youtube';
import type { DictationSession } from '@/types/dictation';
import type { TTSSettings } from '@/types';
import { speakSentence, stopCurrentAudio, isAudioCancellation } from '@/services/tts';
import { kawaiiSound } from '@/components/manga/KawaiiSound';

export function useDictationPlayback(session: DictationSession | null, settings: TTSSettings) {
  const player = useRef<YouTubePlayer | null>(null), epoch = useRef(0), timer = useRef<ReturnType<typeof setTimeout> | null>(null), wake = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [rates, setRates] = useState<number[]>([]);
  const stop = useCallback(() => {
    epoch.current++; if (timer.current) clearTimeout(timer.current); timer.current = null; wake.current?.(); wake.current = null;
    try { player.current?.pauseVideo(); } catch { /* Destroyed iframe. */ }
    stopCurrentAudio(); setPhase('idle'); setActiveIndex(null);
    document.documentElement.dataset.audioBusy = 'false';
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') stop(); };
    const hidden = () => { if (document.hidden) stop(); };
    const observer = new MutationObserver(stop); observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    window.addEventListener('learning-stop-audio', stop); window.addEventListener('keydown', key); document.addEventListener('visibilitychange', hidden);
    return () => { observer.disconnect(); window.removeEventListener('learning-stop-audio', stop); window.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', hidden); stop(); };
  }, [stop]);
  const wait = useCallback((ms: number) => new Promise<void>(resolve => { wake.current = resolve; timer.current = setTimeout(() => { timer.current = null; wake.current = null; resolve(); }, ms); }), []);
  const play = useCallback(async (index: number, speed: number, repeats: number, gap: number, full = false, loop = false) => {
    stop(); setError(''); if (!session || !session.segments[index]) return;
    const run = epoch.current; kawaiiSound.stop(); document.documentElement.dataset.audioBusy = 'true';
    try {
      do {
      for (let sentence = index; sentence < (full ? session.segments.length : index + 1); sentence++) for (let n = 0; n <= repeats; n++) {
        if (run !== epoch.current || document.hidden) return;
        setActiveIndex(sentence); setPhase('loading');
        if (session.source === 'generated') {
          await speakSentence(session.segments[sentence].text, { ...settings, speed }, undefined, () => { if (run === epoch.current) setPhase('playing'); }, false);
        } else {
          const p = player.current, segment = session.segments[sentence];
          if (!p) throw Error('Video chưa sẵn sàng. Đợi video tải rồi thử lại.');
          const available = p.getAvailablePlaybackRates();
          const actualSpeed = available.includes(speed) ? speed : p.getPlaybackRate() || 1;
          if (available.includes(speed)) p.setPlaybackRate(speed);
          p.seekTo(segment.start, true); p.playVideo(); setPhase('playing'); await wait(segment.duration * 1000 / actualSpeed);
          if (run !== epoch.current) return; p.pauseVideo();
        }
        if (run !== epoch.current) return;
        if (n < repeats) { setPhase('loading'); await wait(gap * 1000); }
      }
      if (loop && run === epoch.current && !document.hidden) await wait(gap * 1000);
      } while (loop && run === epoch.current && !document.hidden);
    } catch (e) { if (run === epoch.current && !isAudioCancellation(e)) setError(e instanceof Error && session.source !== 'generated' ? e.message : 'Chưa phát được giọng đọc. Kiểm tra giọng trong Cài đặt và thử lại.'); }
    finally { if (run === epoch.current) { setPhase('idle'); setActiveIndex(null); document.documentElement.dataset.audioBusy = 'false'; } }
  }, [session, settings, stop, wait]);
  return { player, phase, activeIndex, error, rates, setRates, stop, play };
}
