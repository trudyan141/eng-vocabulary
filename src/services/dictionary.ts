import { DictionaryEntry } from '@/types';

import { fetchJSON } from '@/lib/http';

export interface DictionaryResult {
  success: boolean;
  data?: DictionaryEntry;
  error?: string;
}

export async function lookupWord(word: string, signal?: AbortSignal): Promise<DictionaryResult> {
  try {
    const { response, data } = await fetchJSON<DictionaryEntry[] & { error?: string }>(`/api/dictionary?word=${encodeURIComponent(word.toLowerCase().trim())}`, { signal }, 9_000);
    
    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: data.error || `Word "${word}" not found in dictionary.`
        };
      }
      return {
        success: false,
        error: data.error || 'The dictionary is unavailable. Please try again.'
      };
    }

    
    if (!data || data.length === 0) {
      return {
        success: false,
        error: `No definitions found for "${word}".`
      };
    }

    // Process and merge entries if multiple exist (e.g. "english" vs "English")
    const mergedEntry: DictionaryEntry = data.reduce((acc, curr, index) => {
      if (index === 0) return { ...curr };

      // Helper to merge arrays uniquely
      const mergeUnique = <T>(arr1: T[] = [], arr2: T[] = []) => [...arr1, ...arr2];

      return {
        ...acc,
        // Prefer proper noun casing (Capitalized) if found
        word: (curr.word[0] === curr.word[0].toUpperCase() && acc.word[0] !== acc.word[0].toUpperCase()) 
              ? curr.word 
              : acc.word,
        phonetics: mergeUnique(acc.phonetics, curr.phonetics),
        meanings: mergeUnique(acc.meanings, curr.meanings),
        sourceUrls: mergeUnique(acc.sourceUrls, curr.sourceUrls)
      };
    }, {} as DictionaryEntry);

    return {
      success: true,
      data: mergedEntry
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error && error.name === 'TimeoutError' ? 'The dictionary did not respond in time. Please try again.' : 'Could not connect to the dictionary. Check your connection and try again.'
    };
  }
}

export function extractPhonetics(entry: DictionaryEntry): {
  ukIpa?: string;
  usIpa?: string;
  ukAudioUrl?: string;
  usAudioUrl?: string;
} {
  const result: {
    ukIpa?: string;
    usIpa?: string;
    ukAudioUrl?: string;
    usAudioUrl?: string;
  } = {};

  // Try to find UK and US phonetics
  for (const phonetic of entry.phonetics) {
    const audio = phonetic.audio || '';
    const ipa = phonetic.text;

    if (audio.includes('-uk') || audio.includes('_uk')) {
      result.ukIpa = ipa;
      result.ukAudioUrl = audio;
    } else if (audio.includes('-us') || audio.includes('_us')) {
      result.usIpa = ipa;
      result.usAudioUrl = audio;
    } else if (audio && !result.ukAudioUrl && !result.usAudioUrl) {
      // Generic audio - assign to both if not already set
      if (!result.ukAudioUrl) {
        result.ukAudioUrl = audio;
        result.ukIpa = ipa;
      }
      if (!result.usAudioUrl) {
        result.usAudioUrl = audio;
        result.usIpa = ipa;
      }
    }
  }

  // If no IPA found in phonetics with audio, try to get from entry.phonetic
  if (!result.ukIpa && !result.usIpa && entry.phonetic) {
    result.ukIpa = entry.phonetic;
    result.usIpa = entry.phonetic;
  }

  // Check for IPA-only phonetics
  for (const phonetic of entry.phonetics) {
    if (phonetic.text && !phonetic.audio) {
      if (!result.ukIpa) result.ukIpa = phonetic.text;
      if (!result.usIpa) result.usIpa = phonetic.text;
    }
  }

  return result;
}

export function extractExamplesFromEntry(entry: DictionaryEntry): string[] {
  const examples: string[] = [];
  
  for (const meaning of entry.meanings) {
    for (const definition of meaning.definitions) {
      if (definition.example) {
        examples.push(definition.example);
      }
    }
  }

  return examples;
}
