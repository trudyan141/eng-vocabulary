// Autocomplete service using Datamuse API
const DATAMUSE_API = 'https://api.datamuse.com/sug';

export interface WordSuggestion {
  word: string;
  score: number;
}



export async function getWordSuggestions(prefix: string, signal?: AbortSignal): Promise<WordSuggestion[]> {
  // Minimum 2 characters
  if (prefix.length < 2) {
    return [];
  }

  try {
    const response = await fetch(`${DATAMUSE_API}?s=${encodeURIComponent(prefix)}&max=8`, { signal });
    
    if (!response.ok) {
      console.error('Datamuse API error:', response.status);
      return [];
    }
    
    const data: WordSuggestion[] = await response.json();
    return data;
  } catch (error) {
    if (!signal?.aborted) console.error('Failed to get word suggestions:', error);
    return [];
  }
}

// Debounced version for input handling
export function getWordSuggestionsDebounced(
  prefix: string, callback: (suggestions: WordSuggestion[]) => void, delay = 200
): () => void {
  const controller = new AbortController();
  if (prefix.length < 2) { callback([]); return () => controller.abort(); }
  const timer = setTimeout(() => {
    void getWordSuggestions(prefix, controller.signal).then((suggestions) => {
      if (!controller.signal.aborted) callback(suggestions);
    }).catch(() => {
      // Timers cannot observe a returned Promise; never leak callback/request data.
      if (!controller.signal.aborted) console.error('Could not deliver word suggestions');
    });
  }, delay);
  return () => { clearTimeout(timer); controller.abort(); };
}
