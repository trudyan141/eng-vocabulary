// Vietnamese pronunciation service using Gemini API
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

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
  const cacheKey = word.toLowerCase();
  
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

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 200,
        }
      }),
    });

    if (!response.ok) {
      console.error('Gemini API error:', response.status);
      return null;
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textResponse) {
      return null;
    }

    // Parse JSON from response
    const jsonMatch = textResponse.match(/\{[^}]+\}/);
    if (!jsonMatch) {
      return null;
    }

    const result: PronunciationResult = JSON.parse(jsonMatch[0]);
    
    // Cache the result
    sessionCache.set(cacheKey, result);
    
    return result;
  } catch (error) {
    console.error('Failed to get Vietnamese pronunciation:', error);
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
