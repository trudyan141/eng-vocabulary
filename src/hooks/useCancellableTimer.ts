'use client';
import { useCallback, useEffect, useRef } from 'react';

/** One scheduled action owns the slot; replay/navigation replaces it. */
export function useCancellableTimer() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancel = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const schedule = useCallback((action: () => void, delay: number) => {
    cancel();
    timer.current = setTimeout(() => { timer.current = null; action(); }, delay);
  }, [cancel]);
  useEffect(() => cancel, [cancel]);
  return { schedule, cancel };
}
