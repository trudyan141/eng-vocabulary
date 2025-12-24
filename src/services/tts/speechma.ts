// Speechma TTS Provider (Free online TTS)
import { Voice, VoiceConfig } from '@/types';

// Speechma is a free TTS service - using a similar approach to other free TTS APIs
// Note: This is a placeholder implementation as Speechma's API structure may vary

const SPEECHMA_API_BASE = 'https://api.speechma.com/v1';

export async function getVoices(): Promise<Voice[]> {
  // Speechma provides preset voices - return common English voices
  return [
    { id: 'en-us-female-1', name: 'Emma (US)', language: 'en-US', gender: 'female' },
    { id: 'en-us-male-1', name: 'James (US)', language: 'en-US', gender: 'male' },
    { id: 'en-gb-female-1', name: 'Lily (UK)', language: 'en-GB', gender: 'female' },
    { id: 'en-gb-male-1', name: 'Oliver (UK)', language: 'en-GB', gender: 'male' },
  ];
}

export async function synthesize(
  text: string,
  config?: VoiceConfig
): Promise<Blob> {
  const voiceId = config?.voiceId || 'en-us-female-1';
  
  try {
    // Try Speechma API
    const response = await fetch(`${SPEECHMA_API_BASE}/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voice: voiceId,
        speed: config?.speed || 1,
      }),
    });

    if (response.ok) {
      return response.blob();
    }
  } catch (error) {
    console.warn('Speechma API not available, falling back to alternative');
  }

  // Fallback: Use a free alternative TTS service
  // Using StreamElements TTS as a fallback (commonly used for free TTS)
  const voice = voiceId.includes('female') ? 'Amy' : 'Brian';
  const encodedText = encodeURIComponent(text);
  
  const fallbackUrl = `https://api.streamelements.com/kappa/v2/speech?voice=${voice}&text=${encodedText}`;
  
  const fallbackResponse = await fetch(fallbackUrl);
  
  if (!fallbackResponse.ok) {
    throw new Error(`TTS synthesis failed: ${fallbackResponse.status}`);
  }

  return fallbackResponse.blob();
}

export async function speak(
  text: string,
  config?: VoiceConfig
): Promise<Blob> {
  return synthesize(text, config);
}
