// Puter.js TTS Service - Free, unlimited text-to-speech
// https://developer.puter.com/tutorials/free-unlimited-text-to-speech-api/

import { Voice, VoiceConfig } from '@/types';

interface PuterSpeechOptions {
  provider?: 'openai'; model?: string; voice?: string;
  engine?: 'standard' | 'neural' | 'generative'; language?: string;
}

// Declare Puter global interface
declare global {
  interface Window {
    puter?: {
      ai?: {
        txt2speech: (
          text: string,
          options?: PuterSpeechOptions
        ) => Promise<HTMLAudioElement>;
      };
      auth?: {
        signIn: () => Promise<unknown>;
        signOut: () => Promise<void>;
        isSignedIn: () => boolean;
        getUser: () => unknown;
      };
    };
  }
}

export async function signIn(): Promise<unknown> {
    if (!window.puter?.auth?.signIn) {
        throw new Error('Puter.js not loaded');
    }
    return await window.puter.auth.signIn();
}

// Puter voices - supports both Amazon Polly and OpenAI TTS
const PUTER_VOICES: Voice[] = [
  // OpenAI TTS voices; model is selected separately in Settings.
  { id: 'nova', name: 'Nova (OpenAI, Female)', language: 'en-US', gender: 'female' },
  { id: 'alloy', name: 'Alloy (OpenAI, Neutral)', language: 'en-US', gender: 'female' },
  { id: 'echo', name: 'Echo (OpenAI, Male)', language: 'en-US', gender: 'male' },
  { id: 'fable', name: 'Fable (OpenAI, Neutral)', language: 'en-GB', gender: 'female' },
  { id: 'onyx', name: 'Onyx (OpenAI, Male)', language: 'en-US', gender: 'male' },
  { id: 'shimmer', name: 'Shimmer (OpenAI, Female)', language: 'en-US', gender: 'female' },
  
  // Amazon Polly voices (neural)
  { id: 'Joanna', name: 'Joanna (Polly, Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Matthew', name: 'Matthew (Polly, Male, US)', language: 'en-US', gender: 'male' },
  { id: 'Amy', name: 'Amy (Polly, Female, UK)', language: 'en-GB', gender: 'female' },
  { id: 'Brian', name: 'Brian (Polly, Male, UK)', language: 'en-GB', gender: 'male' },
  { id: 'Emma', name: 'Emma (Polly, Female, UK)', language: 'en-GB', gender: 'female' },
  { id: 'Salli', name: 'Salli (Polly, Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Kendra', name: 'Kendra (Polly, Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Kimberly', name: 'Kimberly (Polly, Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Ivy', name: 'Ivy (Polly, Female, US)', language: 'en-US', gender: 'female' },
  { id: 'Joey', name: 'Joey (Polly, Male, US)', language: 'en-US', gender: 'male' },
  { id: 'Justin', name: 'Justin (Polly, Male, US)', language: 'en-US', gender: 'male' },
];

export function requiresModel(voiceId?:string){return !!voiceId&&OPENAI_VOICES.includes(voiceId)}
// OpenAI voices use different provider
const OPENAI_VOICES = ['nova', 'alloy', 'echo', 'fable', 'onyx', 'shimmer'];

export function getVoices(): Voice[] {
  return PUTER_VOICES;
}

export async function speak(
  text: string,
  voiceConfig?: VoiceConfig
): Promise<Blob | { url: string }> { // Version check
  
  if (!window.puter?.ai?.txt2speech) {
    const error = 'Puter.js is not loaded. Please refresh the page.';
    throw new Error(error);
  }

  if (!text || text.trim().length === 0) {
    throw new Error('Text is required for speech synthesis');
  }

  // Limit text length (Puter has a 3000 character limit)
  if (text.length > 3000) {
    throw new Error('Text must be less than 3000 characters');
  }

  try {
    const requestedVoiceId = voiceConfig?.voiceId || 'Joanna';
    
    // SAFEGUARD: Check if voice exists in current PUTER_VOICES list
    // This prevents crashes if settings has 'nova' but code is old/cached
    const voiceExists = PUTER_VOICES.find(v => v.id === requestedVoiceId);
    
    const voiceId = voiceExists ? requestedVoiceId : 'Joanna';
    if (!voiceExists) {
    }

    // Find voice details to get correct language
    const voiceDetails = PUTER_VOICES.find(v => v.id === voiceId);
    const language = voiceDetails?.language || 'en-US';

    // Detect if this is an OpenAI voice
    const isOpenAI = OPENAI_VOICES.includes(voiceId);
    
    if(isOpenAI&&!voiceConfig?.model?.trim())throw new Error('Chọn model Puter OpenAI trong Cài đặt.');
    if(!isOpenAI&&!voiceConfig?.engine)throw new Error('Chọn engine Puter Polly trong Cài đặt.');
    const options: PuterSpeechOptions = isOpenAI
      ? {
          // OpenAI TTS (higher quality)
          provider: "openai",
          voice: voiceId,
          model: voiceConfig!.model
        }
      : {
          // Amazon Polly (neural)
          voice: voiceId,
          engine: voiceConfig!.engine,
          language: language,
        };

    // Get audio element from Puter
    const audio = await window.puter.ai.txt2speech(text, options);
    
    // MOBILE FIX: Check if audio src is valid
    if (!audio.src || audio.src === '') {
      throw new Error('Puter returned invalid audio source');
    }

    // Convert audio element to Blob
    // We need to fetch the audio src to get the blob
    
    try {
      const response = await fetch(audio.src, {
        method: 'GET',
        mode: 'cors', // Explicitly set CORS mode
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error('Received empty audio blob');
      }

      return blob;
    } catch {
      // Fallback: If we can't fetch the blob (likely CORS on Vercel), 
      // return the URL object to let the player try playing it directly.
      return { url: audio.src };
    }

  } catch (error) {
    
    // More detailed error for debugging
    if (error instanceof Error) {
    }
    
    throw new Error(`Puter TTS failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
