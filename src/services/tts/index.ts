// Unified TTS Module
import { TTSProvider, VoiceConfig, Voice, TTSSettings } from '@/types';
import { getCachedAudio, cacheAudio } from '@/services/storage';
import * as browserTTS from './browser';
import * as elevenLabsTTS from './elevenlabs';
import * as murfTTS from './murf';
import * as speechmaTTS from './speechma';
import * as puterTTS from './puter';

let currentAudio: HTMLAudioElement | null = null;

export function stopCurrentAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  browserTTS.cancel();
}

// Real-time volume control for browser TTS
export function setTTSVolume(volume: number): void {
  browserTTS.setVolume(volume);
}

export async function getVoices(
  provider: TTSProvider,
  settings: TTSSettings
): Promise<Voice[]> {
  switch (provider) {
    case 'elevenlabs':
      if (!settings.elevenLabsApiKey) return [];
      return elevenLabsTTS.getVoices(settings.elevenLabsApiKey);
    case 'murf':
      if (!settings.murfApiKey) return [];
      return murfTTS.getVoices(settings.murfApiKey);
    case 'speechma':
      return speechmaTTS.getVoices();
    case 'puter':
      return puterTTS.getVoices();
    case 'browser':
    default:
      return browserTTS.getVoices();
  }
}

export async function speakSentence(
  text: string,
  settings: TTSSettings,
  voiceConfig?: VoiceConfig
): Promise<void> {
  // Note: removed stopCurrentAudio() - caller should manage stopping if needed
  // This allows sequential sentences to be spoken without interruption

  const provider = settings.provider;
  
  // Merge selectedVoice and speed from settings into voiceConfig
  const effectiveVoiceConfig: VoiceConfig = {
    ...voiceConfig,
    voiceId: voiceConfig?.voiceId || settings.selectedVoice,
    speed: voiceConfig?.speed || settings.speed || 1.0,
  };

  // For browser TTS, speak directly (no caching needed)
  if (provider === 'browser') {
    await browserTTS.speak(text, effectiveVoiceConfig);
    return;
  }

  // Check cache first for other providers
  const cachedAudio = await getCachedAudio(text, provider, effectiveVoiceConfig.voiceId);
  if (cachedAudio) {
    console.log(`[TTS] Using cached audio for voice: ${effectiveVoiceConfig.voiceId}`);
    await playBlob(cachedAudio);
    return;
  }

  // Generate new audio
  let audioBlob: Blob;

  try {
    switch (provider) {
      case 'elevenlabs':
        if (!settings.elevenLabsApiKey) {
          throw new Error('ElevenLabs API key not configured');
        }
        audioBlob = await elevenLabsTTS.speak(text, settings.elevenLabsApiKey, effectiveVoiceConfig);
        break;
      case 'murf':
        if (!settings.murfApiKey) {
          throw new Error('Murf API key not configured');
        }
        audioBlob = await murfTTS.speak(text, settings.murfApiKey, effectiveVoiceConfig);
        break;
      case 'speechma':
        audioBlob = await speechmaTTS.speak(text, effectiveVoiceConfig);
        break;
      case 'puter':
        audioBlob = await puterTTS.speak(text, effectiveVoiceConfig);
        break;
      default:
        // Fallback to browser
        await browserTTS.speak(text, effectiveVoiceConfig);
        return;
    }

    // Cache the audio WITH voiceId
    await cacheAudio(text, provider, audioBlob, effectiveVoiceConfig.voiceId);
    
    // Play the audio
    await playBlob(audioBlob);
  } catch (error) {
    console.error(`TTS error with ${provider}:`, error);
    // Fallback to browser TTS
    console.log('Falling back to browser TTS');
    await browserTTS.speak(text, effectiveVoiceConfig);
  }
}

async function playBlob(blob: Blob): Promise<void> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    currentAudio = new Audio(url);
    
    currentAudio.onended = () => {
      URL.revokeObjectURL(url);
      currentAudio = null;
      resolve();
    };

    currentAudio.onerror = () => {
      URL.revokeObjectURL(url);
      currentAudio = null;
      reject(new Error('Failed to play audio'));
    };

    currentAudio.play().catch(reject);
  });
}

// Play audio from a URL (for dictionary API audio)
export async function playURL(url: string): Promise<void> {
  if (!url) return;

  stopCurrentAudio();

  return new Promise((resolve, reject) => {
    currentAudio = new Audio(url);
    
    currentAudio.onended = () => {
      currentAudio = null;
      resolve();
    };

    currentAudio.onerror = () => {
      currentAudio = null;
      reject(new Error('Failed to play audio from URL'));
    };

    currentAudio.play().catch(reject);
  });
}

// Alias for backward compatibility if needed, though we just renamed the main function
export const playAudioFromUrl = playURL;
