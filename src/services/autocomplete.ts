// Autocomplete service using Datamuse API
const DATAMUSE_API = 'https://api.datamuse.com/sug';

export interface WordSuggestion {
  word: string;
  score: number;
}

let debounceTimer: NodeJS.Timeout | null = null;

export async function getWordSuggestions(prefix: string): Promise<WordSuggestion[]> {
  // Minimum 2 characters
  if (prefix.length < 2) {
    return [];
  }

  try {
    const response = await fetch(`${DATAMUSE_API}?s=${encodeURIComponent(prefix)}&max=8`);
    
    if (!response.ok) {
      console.error('Datamuse API error:', response.status);
      return [];
    }
    
    const data: WordSuggestion[] = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to get word suggestions:', error);
    return [];
  }
}

// Debounced version for input handling
export function getWordSuggestionsDebounced(
  prefix: string, 
  callback: (suggestions: WordSuggestion[]) => void,
  delay: number = 200
): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  
  if (prefix.length < 2) {
    callback([]);
    return;
  }
  
  debounceTimer = setTimeout(async () => {
    const suggestions = await getWordSuggestions(prefix);
    callback(suggestions);
  }, delay);
}
