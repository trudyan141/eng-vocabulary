'use client';
import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import { useCancellableTimer } from './useCancellableTimer';

/** Advancing opts into one delayed listen; loading a saved question stays silent. */
export function useQuestionAutoplay(question: string | null, play: () => void, ready = true, onMount = false, enabled = false) {
  const previous = useRef<string | null>(null);
  const initial = useRef(onMount);
  const { schedule, cancel: clearTimer } = useCancellableTimer();
  const cancel = useCallback(() => { initial.current = false; clearTimer(); }, [clearTimer]);
  const playCurrent = useEffectEvent(() => { if (!document.hidden) play(); });
  useEffect(() => {
    if (!question || !ready) return;
    if (!enabled) { previous.current = question; cancel(); return; }
    const shouldPlay = initial.current || previous.current !== null && previous.current !== question;
    previous.current = question;
    if (shouldPlay && !document.hidden) schedule(() => { initial.current = false; playCurrent(); }, 1000);
    // Effect cleanup must preserve the initial request during Strict Mode's setup replay.
    return clearTimer;
  }, [question, ready, enabled, schedule, clearTimer, cancel]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) cancel(); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') cancel(); };
    const observer = new MutationObserver(cancel);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('keydown', escape);
    window.addEventListener('learning-stop-audio', cancel);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('keydown', escape);
      window.removeEventListener('learning-stop-audio', cancel);
    };
  }, [cancel]);
  return cancel;
}
