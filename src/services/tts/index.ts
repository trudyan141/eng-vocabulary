// Unified TTS Module
import { TTSProvider, VoiceConfig, Voice, TTSSettings } from '@/types';
import { getCachedAudio, cacheAudio } from '@/services/storage';
import * as browserTTS from './browser';
import * as elevenLabsTTS from './elevenlabs';
import * as murfTTS from './murf';
import * as speechmaTTS from './speechma';
import * as puterTTS from './puter';
import * as edgeTTS from './edge';
import type { SpeakerGender } from '@/types/reading';

// Conversation mode voice configuration (Edge TTS specific)
const CONVERSATION_VOICES = {
  female: ['en-US-AvaNeural', 'en-US-EmmaNeural'] as const,
  male: ['en-US-AndrewNeural', 'en-US-BrianNeural'] as const,
};

// Map speaker names to their assigned voices (persists during conversation)
type SpeakerVoiceMap = Map<string, string>;

let currentAudio: HTMLAudioElement | null = null;
let globalVolume: number = 1.0; // Track volume globally

// Web Audio API for Edge TTS (avoids conflict with SpeechRecognition)
let audioContext: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new AudioContext();
  }
  return audioContext;
}

// Suspend AudioContext to release audio resources for SpeechRecognition
// Call this when leaving Roleplay or before using mic in other components
export async function suspendAudioContext(): Promise<void> {
  if (currentSource) {
    try {
      currentSource.stop();
      currentSource.disconnect();
    } catch {}
    currentSource = null;
  }
  
  if (audioContext && audioContext.state === 'running') {
    try {
      await audioContext.suspend();
      console.log('[TTS] AudioContext suspended for mic access');
    } catch (e) {
      console.error('[TTS] Failed to suspend AudioContext:', e);
    }
  }
}

// Play audio blob using Web Audio API (for Edge TTS in Roleplay)
// This properly releases audio resources without breaking mobile unlock state
async function playBlobWithWebAudio(blob: Blob, volume: number = 1.0): Promise<void> {
  const ctx = getAudioContext();
  
  // Resume AudioContext if suspended (mobile requires user gesture)
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
  
  // Stop any currently playing audio
  if (currentSource) {
    try {
      currentSource.stop();
      currentSource.disconnect();
    } catch {}
    currentSource = null;
  }
  
  // Decode the audio blob
  const arrayBuffer = await blob.arrayBuffer();
  const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
  
  // Create gain node for volume control
  const gainNode = ctx.createGain();
  gainNode.gain.value = volume;
  gainNode.connect(ctx.destination);
  
  // Create source and connect through gain
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(gainNode);
  currentSource = source;
  
  return new Promise((resolve, reject) => {
    source.onended = () => {
      source.disconnect();
      gainNode.disconnect();
      if (currentSource === source) {
        currentSource = null;
      }
      resolve();
    };
    
    try {
      source.start(0);
    } catch (error) {
      reject(error);
    }
  });
}

// Tiny silent WAV file to 'unlock' audio on mobile
const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABGDZGF0YQQAAAAAAA==';

export function stopCurrentAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    // Do not set to null immediately if we want to reuse? 
    // Actually for stop, we should just pause and clear.
    currentAudio = null;
  }
  browserTTS.cancel();
  edgeTTS.cancel(); // Cancel any pending Edge TTS API requests
}

export function pauseCurrentAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
  }
}

export function resumeCurrentAudio(): void {
  if (currentAudio) {
    currentAudio.play().catch(err => console.error('[TTS] Resume failed:', err));
  }
}

// Real-time volume control for browser TTS and HTML5 audio
export function setTTSVolume(volume: number): void {
  globalVolume = Math.max(0, Math.min(1, volume)); // Clamp between 0 and 1
  
  // Update browser TTS volume
  browserTTS.setVolume(globalVolume);
  
  // Update currently playing audio if it exists
  if (currentAudio) {
    currentAudio.volume = globalVolume;
  }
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
    case 'edge':
      return edgeTTS.getVoices();
    case 'browser':
    default:
      return browserTTS.getVoices();
  }
}

// Play audio from blob, reusing currentAudio if available
async function playBlob(blob: Blob, existingAudio?: HTMLAudioElement): Promise<void> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    
    // If we have a pre-initialized audio element (unlocked), use it
    const audioToUse = existingAudio || new Audio();
    currentAudio = audioToUse;
    
    // Set volume
    audioToUse.volume = globalVolume;
    
    // Set src and play
    audioToUse.src = url;
    
    audioToUse.onended = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audioToUse) {
        currentAudio = null;
      }
      resolve();
    };

    audioToUse.onerror = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audioToUse) {
        currentAudio = null;
      }
      reject(new Error('Failed to play audio'));
    };

    // Promise based play for modern browsers
    const playPromise = audioToUse.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.error('[TTS] Playback failed:', error);
        reject(error);
      });
    }
  });
}

export async function speakSentence(
  text: string,
  settings: TTSSettings,
  voiceConfig?: VoiceConfig
): Promise<void> {
  const provider = settings.provider;
  
  // Merge selectedVoice and speed from settings into voiceConfig
  const effectiveVoiceConfig: VoiceConfig = {
    ...voiceConfig,
    voiceId: voiceConfig?.voiceId || settings.selectedVoice,
    speed: voiceConfig?.speed || settings.speed || 1.0,
  };

  // For browser TTS, speak directly (no caching needed)
  if (provider === 'browser') {
    // Ensure volume is set for browser TTS too
    browserTTS.setVolume(globalVolume);
    await browserTTS.speak(text, effectiveVoiceConfig);
    return;
  }

  // MOBILE UNLOCK: Create and play silent audio IMMEDIATELY
  stopCurrentAudio();
  const dedicatedAudio = new Audio(SILENT_WAV);
  currentAudio = dedicatedAudio;
  
  // Set volume immediately
  dedicatedAudio.volume = globalVolume;
  
  // CRITICAL FIX: Loop the silence so the audio element stays "active" (playing)
  // while we wait for the API. If it ends, some browsers revoke permission.
  dedicatedAudio.loop = true;
  
  // Start playing silence to unlock
  dedicatedAudio.play().catch(() => {});

  // Check cache first for other providers
  const cachedAudio = await getCachedAudio(text, provider, effectiveVoiceConfig.voiceId);
  if (cachedAudio) {
    console.log(`[TTS] Using cached audio for voice: ${effectiveVoiceConfig.voiceId}`);
    // disable loop before playing real audio
    dedicatedAudio.loop = false;
    // Reuse the unlocked dedicatedAudio
    await playBlob(cachedAudio, dedicatedAudio);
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
        const puterResult = await puterTTS.speak(text, effectiveVoiceConfig);
        if ('url' in puterResult) {
           // Puter return URL fallback (likely CORS prevented blob fetch)
           console.log('[TTS] Using fallback URL playback for Puter (CORS bypass)');
           // Disable loop on dedicated audio before switching source
           dedicatedAudio.loop = false;
           dedicatedAudio.src = puterResult.url;
           dedicatedAudio.volume = globalVolume; // Ensure volume set
           dedicatedAudio.play().catch(e => console.error('[TTS] Playback failed for fallback URL:', e));
           return; 
        }
        audioBlob = puterResult;
        break;
      case 'edge':
        audioBlob = await edgeTTS.speak(text, effectiveVoiceConfig);
        break;
      default:
        // Fallback to browser
        browserTTS.setVolume(globalVolume);
        await browserTTS.speak(text, effectiveVoiceConfig);
        return;
    }

    // Cache the audio WITH voiceId
    await cacheAudio(text, provider, audioBlob, effectiveVoiceConfig.voiceId);
    
    // Disable loop and play real audio
    dedicatedAudio.loop = false;
    await playBlob(audioBlob, dedicatedAudio);
  } catch (error) {
    console.error(`TTS error with ${provider}:`, error);
    // Silent audio cleanup if failed
    if (dedicatedAudio) {
      dedicatedAudio.pause();
      if (currentAudio === dedicatedAudio) currentAudio = null;
    }
    // Fallback to browser TTS
    console.log('Falling back to browser TTS');
    browserTTS.setVolume(globalVolume); 
    await browserTTS.speak(text, effectiveVoiceConfig);
  }
}

// Play audio from a URL (for dictionary API audio)
export async function playURL(url: string): Promise<void> {
  if (!url) return;

  stopCurrentAudio();

  return new Promise((resolve, reject) => {
    currentAudio = new Audio(url);
    currentAudio.volume = globalVolume; // Apply global volume
    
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

/**
 * Create a voice map for conversation speakers.
 * Assigns consistent Edge TTS voices based on speaker names and genders.
 */
export function createSpeakerVoiceMap(
  speakers: { name: string; gender: SpeakerGender }[]
): SpeakerVoiceMap {
  const voiceMap: SpeakerVoiceMap = new Map();
  const usedFemale: string[] = [];
  const usedMale: string[] = [];
  
  for (const speaker of speakers) {
    if (voiceMap.has(speaker.name)) continue;
    
    const voices = CONVERSATION_VOICES[speaker.gender];
    const usedVoices = speaker.gender === 'female' ? usedFemale : usedMale;
    
    // Pick a voice that hasn't been used yet, or cycle back
    const availableVoice = voices.find(v => !usedVoices.includes(v)) || voices[0];
    voiceMap.set(speaker.name, availableVoice);
    usedVoices.push(availableVoice);
  }
  
  return voiceMap;
}

/**
 * Speak a conversation line using Edge TTS with gender-appropriate voice.
 * Does NOT use settings provider - uses fixed Edge TTS voices for conversations.
 */
export async function speakConversationLine(
  text: string,
  voiceId: string,
  options?: { volume?: number; speed?: number }
): Promise<void> {
  const effectiveVolume = options?.volume ?? globalVolume;
  const speed = options?.speed ?? 1.0;
  
  // Use Edge TTS directly with the specified voice
  stopCurrentAudio();
  
  // Silent audio unlock for mobile
  const dedicatedAudio = new Audio(SILENT_WAV);
  currentAudio = dedicatedAudio;
  dedicatedAudio.volume = effectiveVolume;
  dedicatedAudio.loop = true;
  dedicatedAudio.play().catch(() => {});
  
  try {
    // Call Edge TTS with specific voice
    const audioBlob = await edgeTTS.speak(text, {
      voiceId,
      speed,
      volume: effectiveVolume,
    });
    
    // Disable loop and play real audio
    dedicatedAudio.loop = false;
    await playBlob(audioBlob, dedicatedAudio);
  } catch (error) {
    console.error('[Conversation TTS] Error:', error);
    dedicatedAudio.pause();
    if (currentAudio === dedicatedAudio) currentAudio = null;
    throw error;
  }
}

/**
 * Speak using Edge TTS with Web Audio API playback.
 * This is specifically for Roleplay mode to avoid conflicts with SpeechRecognition.
 * Uses AudioContext which properly releases resources without breaking mobile unlock.
 */
export async function speakWithEdgeTTS(
  text: string,
  voiceId: string = 'en-US-AvaNeural',
  options?: { volume?: number; speed?: number }
): Promise<void> {
  const volume = options?.volume ?? globalVolume;
  const speed = options?.speed ?? 1.0;
  
  // Cancel any pending requests
  edgeTTS.cancel();
  
  // Stop any currently playing Web Audio
  if (currentSource) {
    try {
      currentSource.stop();
      currentSource.disconnect();
    } catch {}
    currentSource = null;
  }
  
  try {
    // Get audio blob from Edge TTS API
    const audioBlob = await edgeTTS.speak(text, {
      voiceId,
      speed,
      volume,
    });
    
    // Play using Web Audio API (doesn't conflict with SpeechRecognition)
    await playBlobWithWebAudio(audioBlob, volume);
  } catch (error) {
    console.error('[speakWithEdgeTTS] Error:', error);
    // Fallback to browser TTS
    console.log('[speakWithEdgeTTS] Falling back to browser TTS');
    browserTTS.setVolume(volume);
    await browserTTS.speak(text, { voiceId, speed, volume });
  }
}
