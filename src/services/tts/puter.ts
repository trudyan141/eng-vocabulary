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
      auth?: {
        signIn: () => Promise<any>;
        signOut: () => Promise<void>;
        isSignedIn: () => boolean;
        getUser: () => any;
      };
    };
  }
}

export async function signIn(): Promise<any> {
    if (!window.puter?.auth?.signIn) {
        throw new Error('Puter.js not loaded');
    }
    return await window.puter.auth.signIn();
}

// Puter voices - supports both Amazon Polly and OpenAI TTS
const PUTER_VOICES: Voice[] = [
  // OpenAI TTS voices (gpt-4o-mini-tts) - Higher quality, more natural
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

// OpenAI voices use different provider
const OPENAI_VOICES = ['nova', 'alloy', 'echo', 'fable', 'onyx', 'shimmer'];

export function getVoices(): Voice[] {
  return PUTER_VOICES;
}

export async function speak(
  text: string,
  voiceConfig?: VoiceConfig
): Promise<Blob | { url: string }> {
  console.log('[Puter TTS] Service v2.1 (OpenAI Support)'); // Version check
  
  if (!window.puter?.ai?.txt2speech) {
    const error = 'Puter.js is not loaded. Please refresh the page.';
    console.error('[Puter TTS] Error:', error);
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
      console.warn(`[Puter TTS] Voice ${requestedVoiceId} not found in current list (likely stale code). Falling back to Joanna.`);
    }

    // Find voice details to get correct language
    const voiceDetails = PUTER_VOICES.find(v => v.id === voiceId);
    const language = voiceDetails?.language || 'en-US';

    // Detect if this is an OpenAI voice
    const isOpenAI = OPENAI_VOICES.includes(voiceId);
    
    const options: any = isOpenAI 
      ? {
          // OpenAI TTS (higher quality)
          provider: "openai",
          voice: voiceId,
          model: "gpt-4o-mini-tts"
        }
      : {
          // Amazon Polly (neural)
          voice: voiceId,
          engine: 'neural' as const,
          language: language,
        };

    console.log('[Puter TTS] Calling Puter API with:', options);

    // Get audio element from Puter
    const audio = await window.puter.ai.txt2speech(text, options);
    
    console.log('[Puter TTS] Got audio element:', {
      src: audio.src,
      type: typeof audio,
      duration: audio.duration,
    });
    
    // MOBILE FIX: Check if audio src is valid
    if (!audio.src || audio.src === '') {
      throw new Error('Puter returned invalid audio source');
    }

    // Convert audio element to Blob
    // We need to fetch the audio src to get the blob
    console.log('[Puter TTS] Fetching audio from:', audio.src.substring(0, 100) + '...');
    
    try {
      const response = await fetch(audio.src, {
        method: 'GET',
        mode: 'cors', // Explicitly set CORS mode
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      console.log('[Puter TTS] Fetch response:', {
        ok: response.ok,
        status: response.status,
        contentType: response.headers.get('content-type'),
      });
      
      const blob = await response.blob();
      
      console.log('[Puter TTS] Blob created:', {
        size: blob.size,
        type: blob.type,
      });

      if (blob.size === 0) {
        throw new Error('Received empty audio blob');
      }

      return blob;
    } catch (fetchError) {
      console.warn('[Puter TTS] CORS/Fetch error, returning URL instead:', fetchError);
      // Fallback: If we can't fetch the blob (likely CORS on Vercel), 
      // return the URL object to let the player try playing it directly.
      return { url: audio.src };
    }

  } catch (error) {
    console.error('[Puter TTS] Exception:', error);
    
    // More detailed error for debugging
    if (error instanceof Error) {
      console.error('[Puter TTS] Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
    }
    
    throw new Error(`Puter TTS failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
