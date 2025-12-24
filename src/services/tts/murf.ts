// Murf AI TTS Provider
import { Voice, VoiceConfig } from '@/types';

const MURF_API_BASE = 'https://api.murf.ai/v1';

export async function getVoices(apiKey: string): Promise<Voice[]> {
  try {
    const response = await fetch(`${MURF_API_BASE}/speech/voices`, {
      headers: {
        'api-key': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Murf API error: ${response.status}`);
    }

    const data = await response.json();
    return data.voices
      ?.filter((v: { language: string }) => v.language?.startsWith('en'))
      .map((v: { voiceId: string; displayName: string; language: string; gender?: string }) => ({
        id: v.voiceId,
        name: v.displayName,
        language: v.language,
        gender: v.gender,
      })) || [];
  } catch (error) {
    console.error('Failed to fetch Murf voices:', error);
    return [];
  }
}

export async function synthesize(
  text: string,
  apiKey: string,
  config?: VoiceConfig
): Promise<Blob> {
  const voiceId = config?.voiceId || 'en-US-natalie'; // Default voice
  
  const response = await fetch(`${MURF_API_BASE}/speech/generate`, {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      voiceId,
      text,
      format: 'MP3',
      speed: config?.speed || 1,
      pitch: config?.pitch || 0,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Murf synthesis failed: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  // Murf returns a URL to the audio file
  if (data.audioFile) {
    const audioResponse = await fetch(data.audioFile);
    return audioResponse.blob();
  }

  throw new Error('No audio file in Murf response');
}

export async function speak(
  text: string,
  apiKey: string,
  config?: VoiceConfig
): Promise<Blob> {
  return synthesize(text, apiKey, config);
}
