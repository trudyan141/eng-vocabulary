// ElevenLabs TTS Provider
import { Voice, VoiceConfig } from '@/types';

const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

export async function getVoices(apiKey: string): Promise<Voice[]> {
  try {
    const response = await fetch(`${ELEVENLABS_API_BASE}/voices`, {
      headers: {
        'xi-api-key': apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    const data = await response.json();
    return data.voices.map((v: { voice_id: string; name: string; labels?: { gender?: string } }) => ({
      id: v.voice_id,
      name: v.name,
      language: 'en',
      gender: v.labels?.gender,
    }));
  } catch (error) {
    console.error('Failed to fetch ElevenLabs voices:', error);
    return [];
  }
}

export async function synthesize(
  text: string,
  apiKey: string,
  config?: VoiceConfig
): Promise<Blob> {
  if(!config?.model?.trim())throw new Error('Chọn model ElevenLabs trong Cài đặt.');
  const voiceId = config?.voiceId || 'EXAVITQu4vr4xnSDxMaL'; // Default: Sarah
  
  const response = await fetch(
    `${ELEVENLABS_API_BASE}/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: config.model,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs synthesis failed: ${response.status} - ${errorText}`);
  }

  return response.blob();
}

export async function speak(
  text: string,
  apiKey: string,
  config?: VoiceConfig
): Promise<Blob> {
  return synthesize(text, apiKey, config);
}
