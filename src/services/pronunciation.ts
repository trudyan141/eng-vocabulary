import {getSettings} from './storage';
import {isTextGenerationModel} from '@/constants/skills-models';
// Vietnamese pronunciation service using Google Generative AI
import { GoogleGenerativeAI } from '@google/generative-ai';

interface PronunciationResult {
  vietnamesePronunciation: string;
  stressNote?: string;
}

// Simple in-memory cache for current session
const sessionCache = new Map<string, PronunciationResult>();

export async function getVietnamesePronunciation(
  word: string,
  ipa?: string,
  apiKey?: string
): Promise<PronunciationResult | null> {
  const {geminiSkillsModel}=await getSettings();
  if(!geminiSkillsModel||!isTextGenerationModel(geminiSkillsModel))throw new Error('Chọn model Gemini trong Cài đặt.');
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
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: geminiSkillsModel });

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

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    
    if (!textResponse) {
      return null;
    }

    // Parse JSON from response
    const jsonMatch = textResponse.match(/\{[^}]+\}/);
    if (!jsonMatch) {
      console.error('Failed to parse pronunciation JSON');
      return null;
    }

    const pronunciationResult: PronunciationResult = JSON.parse(jsonMatch[0]);
    
    // Cache the result
    sessionCache.set(cacheKey, pronunciationResult);
    
    return pronunciationResult;
  } catch (error: unknown) {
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
