import {getSettings} from './storage';
import {withModelFallback} from './model-fallback';
// Vietnamese pronunciation service using Google Generative AI


interface PronunciationResult {
  vietnamesePronunciation: string;
  stressNote?: string;
}

// Simple in-memory cache for current session
const sessionCache = new Map<string, PronunciationResult>();

export async function getVietnamesePronunciation(
  word: string,
  ipa?: string,
  apiKey?: string,
  signal?: AbortSignal
): Promise<PronunciationResult | null> {
  signal?.throwIfAborted();
  const {geminiSkillsModel}=await getSettings();

  const cacheKey = `${geminiSkillsModel}:${word.toLowerCase()}:${ipa||''}`;
  
  // Check session cache first
  if (sessionCache.has(cacheKey)) {
    return sessionCache.get(cacheKey)!;
  }

  // If no API key, return null
  if (!apiKey) {
    console.warn('No Gemini API key provided for pronunciation');
    return null;
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    signal?.throwIfAborted();
    const genAI = new GoogleGenerativeAI(apiKey);


    const prompt = ipa 
      ? `Hãy viết cách phát âm tiếng Việt cho từ tiếng Anh "${word}" (IPA: ${ipa}).
         
Trả về CHÍNH XÁC theo format JSON sau (không thêm gì khác):
{"vietnamesePronunciation": "cách-phát-âm", "stressNote": "nhấn mạnh vào âm nào"}

Ví dụ: 
- "university" /ˌjuːnɪˈvɜːsɪti/ → {"vietnamesePronunciation": "yu-ni-vơ-si-ti", "stressNote": "nhấn mạnh vào vơ"}
- "beautiful" /ˈbjuːtɪfl/ → {"vietnamesePronunciation": "biu-tờ-fồ", "stressNote": "nhấn mạnh vào biu"}
- "incredible" /ɪnˈkredɪbl/ → {"vietnamesePronunciation": "in-kre-đi-bồ", "stressNote": "nhấn mạnh vào kre"}`
      : `Hãy viết cách phát âm tiếng Việt cho từ tiếng Anh "${word}".
         
Trả về CHÍNH XÁC theo format JSON sau (không thêm gì khác):
{"vietnamesePronunciation": "cách-phát-âm", "stressNote": "nhấn mạnh vào âm nào"}`;

    const pronunciationResult = await withModelFallback({geminiApiKey:apiKey,geminiSkillsModel},async modelName=>{
      const model=genAI.getGenerativeModel({model:modelName});
      const result=await model.generateContent(prompt, {timeout:15000});
      const jsonMatch=result.response.text().match(/\{[^}]+\}/);
      if(!jsonMatch)throw new Error('Model trả thiếu phát âm.');
      const parsed=JSON.parse(jsonMatch[0]);
      if(typeof parsed.vietnamesePronunciation!=='string'||!parsed.vietnamesePronunciation.trim())throw new Error('Model trả thiếu phát âm.');
      return {vietnamesePronunciation:parsed.vietnamesePronunciation.trim(),stressNote:typeof parsed.stressNote==='string'?parsed.stressNote:undefined};
    },signal);

    // Cache the result
    sessionCache.set(cacheKey, pronunciationResult);
    
    return pronunciationResult;
  } catch (error: unknown) {
    signal?.throwIfAborted();
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Pronunciation provider failed');
    
    // Check for rate limit error (429)
    if (errorMessage.includes('429') || errorMessage.includes('Too Many Requests') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('RATE_LIMIT: API đang bị giới hạn. Vui lòng đợi 1-2 phút hoặc dùng API key khác trong Settings.');
    }
    
    // Check for authentication error
    if (errorMessage.includes('401') || errorMessage.includes('API_KEY_INVALID')) {
      throw new Error('API_KEY_INVALID: API key không hợp lệ. Vui lòng kiểm tra lại trong Settings.');
    }
    
    return null;
  }
}

// Get cached pronunciation (from localStorage for persistence)
export function getCachedPronunciation(word: string): PronunciationResult | null {
  try {
    const key = `pronunciation:${word.toLowerCase()}`;
    const cached = localStorage.getItem(key);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {
    console.error('Failed to get cached pronunciation:', e);
  }
  return null;
}

// Save pronunciation to cache
export function cachePronunciation(word: string, pronunciation: PronunciationResult): void {
  try {
    const key = `pronunciation:${word.toLowerCase()}`;
    localStorage.setItem(key, JSON.stringify(pronunciation));
    // Also update session cache
    sessionCache.set(word.toLowerCase(), pronunciation);
  } catch (e) {
    console.error('Failed to cache pronunciation:', e);
  }
}
