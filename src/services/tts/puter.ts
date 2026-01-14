// Puter.js TTS Service - Free, unlimited text-to-speech
// https://developer.puter.com/tutorials/free-unlimited-text-to-speech-api/

import { Voice, VoiceConfig } from '@/types';

// Declare Puter global interface
declare global {
  interface Window {
    puter?: {
      ai?: {
        txt2speech: (
          text: string,
          options?: {
            voice?: string;
            engine?: 'standard' | 'neural' | 'generative';
            language?: string;
          }
        ) => Promise<HTMLAudioElement>;
      };
    };
  }
}

// Puter voices (using Amazon Polly voices)
const PUTER_VOICES: Voice[] = [
  { id: 'Joanna', name: 'Joanna (Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Matthew', name: 'Matthew (Male, US)', language: 'en-US', gender: 'male' },
  { id: 'Amy', name: 'Amy (Female, UK)', language: 'en-GB', gender: 'female' },
  { id: 'Brian', name: 'Brian (Male, UK)', language: 'en-GB', gender: 'male' },
  { id: 'Emma', name: 'Emma (Female, UK)', language: 'en-GB', gender: 'female' },
  { id: 'Salli', name: 'Salli (Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Kendra', name: 'Kendra (Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Kimberly', name: 'Kimberly (Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Ivy', name: 'Ivy (Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Joey', name: 'Joey (Male, US)', language: 'en-US', gender: 'male' },
  { id: 'Justin', name: 'Justin (Male, US)', language: 'en-US', gender: 'male' },
];

export function getVoices(): Voice[] {
  return PUTER_VOICES;
}

export async function speak(
  text: string,
  voiceConfig?: VoiceConfig
): Promise<Blob> {
  if (!window.puter?.ai?.txt2speech) {
    throw new Error('Puter.js is not loaded. Please refresh the page.');
  }

  if (!text || text.trim().length === 0) {
    throw new Error('Text is required for speech synthesis');
  }

  // Limit text length (Puter has a 3000 character limit)
  if (text.length > 3000) {
    throw new Error('Text must be less than 3000 characters');
  }

  try {
    const voiceId = voiceConfig?.voiceId || 'Joanna';
    
    // Find voice details to get correct language
    const voiceDetails = PUTER_VOICES.find(v => v.id === voiceId);
    const language = voiceDetails?.language || 'en-US';

    const options = {
      voice: voiceId,
      engine: 'neural' as const, // Use neural for better quality
      language: language,
    };

    console.log('[Puter TTS] Speaking with voice:', voiceId, 'language:', language);

    // Get audio element from Puter
    const audio = await window.puter.ai.txt2speech(text, options);
    
    // Convert audio element to Blob
    // We need to fetch the audio src to get the blob
    const response = await fetch(audio.src);
    const blob = await response.blob();

    return blob;
  } catch (error) {
    console.error('Puter TTS error:', error);
    throw new Error(`Puter TTS failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
