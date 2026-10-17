'use client';
import { useSyncExternalStore, useEffect } from 'react';
import { Loader2, Volume2, Square } from 'lucide-react';
import { getAudioPlayback, getIdleAudioPlayback, subscribeAudioPlayback } from '@/services/tts/playback-state';
import { usePathname } from 'next/navigation';
import { stopCurrentAudio } from '@/services/tts';
import { sanitizeSpeechText } from '@/services/tts/speech-text';
export function useAudioPlayback() { return useSyncExternalStore(subscribeAudioPlayback, getAudioPlayback, getIdleAudioPlayback); }
export function PlaybackIcon({ text, size = 16 }: { text: string; size?: number }) {
  const state = useAudioPlayback(), active = state.resource === sanitizeSpeechText(text.replace(/[*#`]/g, ''));
  return active && state.phase === 'loading' ? <Loader2 size={size} className="audio-loading" aria-hidden="true"/> : <Volume2 size={size} className={active && state.phase === 'playing' ? 'audio-speaking' : undefined} aria-hidden="true"/>;
}
export default function AudioPlaybackStatus() {
  const state = useAudioPlayback();
  const pathname = usePathname();
  useEffect(() => { stopCurrentAudio(); return stopCurrentAudio; }, [pathname]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {if(e.key === 'Escape')stopCurrentAudio()};
    const hidden = () => {if(document.hidden)stopCurrentAudio()};
    const observer = new MutationObserver(() => stopCurrentAudio());
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-palette']});
    window.addEventListener('learning-stop-audio',stopCurrentAudio);
    window.addEventListener('keydown',key);document.addEventListener('visibilitychange',hidden);
    return () => {observer.disconnect();window.removeEventListener('learning-stop-audio',stopCurrentAudio);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hidden)};
  },[]);
  // The practice reader already owns visible play/pause/stop controls. Avoid a duplicate floating surface over its navigation.
  if (state.phase === 'idle' || pathname === '/reading/practice-reading' || pathname === '/listening/daily-dictation' || pathname === '/skills/training') return null;
  return <div className="audio-playback-status" data-phase={state.phase}><span role="status">{state.phase === 'loading' ? <Loader2 size={18} className="audio-loading"/> : <Volume2 size={18} className="audio-speaking"/>}{state.phase === 'loading' ? 'Đang chuẩn bị giọng đọc…' : 'Đang đọc…'}</span><button type="button" data-intent="ghost" aria-label="Dừng giọng đọc" title="Dừng giọng đọc" onClick={stopCurrentAudio}><Square size={16}/></button></div>;
}
