import type { SavedWord } from '@/types';

export const WORD_LOOKUP_EVENT = 'coach:word-lookup';
export interface WordLookupRequest {
  word: string;
  position: { x: number; y: number; placement: 'top' | 'bottom' };
  onSave?: (word: SavedWord) => Promise<boolean>;
}

/** Explicit word buttons can reuse the same lazy popup and supply contextual saving. */
export function openWordLookup(word: string, rect: DOMRect, onSave?: WordLookupRequest['onSave']) {
  const text = word.trim();
  if (!text || text.length > 80) return;
  window.dispatchEvent(new CustomEvent<WordLookupRequest>(WORD_LOOKUP_EVENT, { detail: {
    word: text,
    position: { x: rect.left + rect.width / 2, y: rect.top < 320 ? rect.bottom + 10 : rect.top - 10, placement: rect.top < 320 ? 'bottom' : 'top' },
    onSave,
  } }));
}
