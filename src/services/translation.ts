import { fetchJSON } from '@/lib/http';
// Translation service - using free MyMemory API
const MYMEMORY_API = 'https://api.mymemory.translated.net/get';

export interface TranslationResult {
  text: string;
  translation: string;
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
