import { fetchJSON } from '@/lib/http';
import { validateTranslation } from '@/lib/translation-response';
// Translation service - using free MyMemory API
const MYMEMORY_API = 'https://api.mymemory.translated.net/get';

export interface TranslationResult {
  text: string;
  translation: string;
}

/** Word glosses are separate from translations of dictionary definitions. */
export async function translateWordToVietnamese(text: string, signal?: AbortSignal): Promise<string> {
  let translated: unknown;
  try {
    const { response, data } = await fetchJSON<{ translated?: unknown }>('/api/translate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, from: 'en', to: 'vi' }), signal,
    }, 12_000);
    if (!response.ok) throw new Error('Word translation unavailable');
    translated = data?.translated;
  } catch {
    signal?.throwIfAborted();
    translated = await translateToVietnamese(text, signal);
  }
  return validateTranslation(translated, text);
}

export async function translateToVietnamese(text: string, signal?: AbortSignal): Promise<string> {
  try {
    const { response, data } = await fetchJSON<{ responseStatus: number; responseData?: { translatedText?: string } }>(
      `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=en|vi`, { signal }, 5_000
    );
    
    if (!response.ok) {
      console.error('Translation API error:', response.status);
      return '';
    }

    
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return data.responseData.translatedText;
    }
    
    return '';
  } catch (error) {
    console.error('Translation failed:', error);
    return '';
  }
}

export async function translateBatch(texts: string[]): Promise<Map<string, string>> {
  const results = new Map<string, string>();
  
  // MyMemory has rate limits, so we translate one by one with small delay
  for (const text of texts) {
    const translation = await translateToVietnamese(text);
    results.set(text, translation);
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return results;
}
