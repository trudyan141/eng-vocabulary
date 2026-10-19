import { publishAudioPlayback, getAudioPlayback } from './playback-state';
// Unified TTS Module
import { TTSProvider, VoiceConfig, Voice, TTSSettings } from '@/types';
import { getCachedAudio, cacheAudio } from '@/services/storage';
import * as browserTTS from './browser';
import * as elevenLabsTTS from './elevenlabs';
import * as murfTTS from './murf';
import * as speechmaTTS from './speechma';
import * as puterTTS from './puter';
import * as edgeTTS from './edge';
import { splitSpeechText } from './chunks';
import { sanitizeSpeechText } from './speech-text';
import { DEFAULT_EDGE_VOICE } from '@/lib/edge-voices';
import type {ModelAudioRoute} from '@/lib/shadowing/reference-capture';
import type { SpeakerGender } from '@/types/reading';

// Conversation mode voice configuration (Edge TTS specific)
const CONVERSATION_VOICES = {
  female: ['en-US-AvaNeural', 'en-US-EmmaNeural'] as const,
  male: ['en-US-AndrewNeural', 'en-US-BrianNeural'] as const,
};

// Map speaker names to their assigned voices (persists during conversation)
type SpeakerVoiceMap = Map<string, string>;

let currentAudio: HTMLAudioElement | null = null;
let playbackEpoch = 0;
let cancelPlayback: (() => void) | null = null;
const cancelled = () => new DOMException('Audio playback cancelled', 'AbortError');
export const isAudioCancellation = (error: unknown) => !!error && typeof error === 'object' && 'name' in error && error.name === 'AbortError';
function ensureCurrent(epoch: number): void { if (epoch !== playbackEpoch) throw cancelled(); }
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
async function playBlobWithWebAudio(blob: Blob, volume: number = 1.0, epoch = playbackEpoch): Promise<void> {
  const ctx = getAudioContext();
  
  // Resume AudioContext if suspended (mobile requires user gesture)
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
  
  ensureCurrent(epoch);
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
  ensureCurrent(epoch);
  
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
    const cancel = () => { source.onended = null; source.disconnect(); gainNode.disconnect(); reject(cancelled()); };
    cancelPlayback = cancel;
    source.onended = () => {
      if (cancelPlayback === cancel) cancelPlayback = null;
      source.disconnect();
      gainNode.disconnect();
      if (currentSource === source) {
        currentSource = null;
      }
      resolve();
    };
    
    try {
      publishAudioPlayback('playing', getAudioPlayback().resource);
      source.start(0);
    } catch (error) {
      reject(error);
    }
  });
}

// Tiny silent WAV file to 'unlock' audio on mobile
const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABGDZGF0YQQAAAAAAA==';

export function stopCurrentAudio(): void {
  publishAudioPlayback('idle');
  playbackEpoch++;
  cancelPlayback?.();
  cancelPlayback = null;
  if (currentSource) {
    try { currentSource.stop(); currentSource.disconnect(); } catch { /* Already stopped. */ }
    currentSource = null;
  }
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
  publishAudioPlayback('idle');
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
export function getTTSVolume(): number { return globalVolume; }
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
function playSource(url: string, existingAudio?: HTMLAudioElement, revoke = false, onStart?: () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = existingAudio || new Audio();
    currentAudio = audio;
    if (!existingAudio) audio.volume = globalVolume;
    let done = false;
    const finish = (error?: unknown) => {
      if (done) return;
      done = true;
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      if (revoke) URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      if (cancelPlayback === cancel) cancelPlayback = null;
      if (error) reject(error); else resolve();
    };
    const cancel = () => finish(cancelled());
    cancelPlayback = cancel;
    audio.loop = false;
    audio.src = url;
    audio.onplaying = () => onStart?.();
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error('Could not play audio. Try another voice.'));
    audio.play()?.catch(finish);
  });
}

async function playBlob(blob: Blob, existingAudio?: HTMLAudioElement, onStart?: () => void): Promise<void> {
  return playSource(URL.createObjectURL(blob), existingAudio, true, onStart);
}

async function playEdgeChunks(text: string, config: VoiceConfig, audio: HTMLAudioElement, epoch: number, onStart?: () => void): Promise<void> {
  const chunks = splitSpeechText(text);
  const prepare = async (chunk: string) => {
    const cached = await getCachedAudio(chunk, 'edge', config.voiceId, config.speed, config.pitch).catch(() => undefined);
    ensureCurrent(epoch);
    if (cached) return cached;
    const blob = await edgeTTS.speak(chunk, config);
    ensureCurrent(epoch);
    // Cache is optional: slow or full storage must not delay/block listening.
    void cacheAudio(chunk, 'edge', blob, config.voiceId, config.speed, config.pitch).catch(() => {});
    return blob;
  };
  // Handle lookahead rejection immediately, even if the current clip is still playing.
  const upcoming = (chunk: string) => prepare(chunk).then(
    blob => ({ blob, error: undefined }),
    (error: unknown) => ({ blob: undefined, error }),
  );
  let pending = upcoming(chunks[0]);
  try {
    for (let i = 0; i < chunks.length; i++) {
      const result = await pending;
      ensureCurrent(epoch);
      if (!result.blob) throw result.error;
      // One request ahead only; never synthesize the entire lesson speculatively.
      if (i + 1 < chunks.length) pending = upcoming(chunks[i + 1]);
      await playBlob(result.blob, audio, onStart);
      ensureCurrent(epoch);
    }
  } catch (error) {
    // Do not cancel a newer playback's request when an old clip settles late.
    if (epoch === playbackEpoch) edgeTTS.cancel();
    throw error;
  }
}

export async function speakSentence(text: string, settings: TTSSettings, voiceConfig?: VoiceConfig, onStart?: () => void, allowFallback = false, modelRoute?:ModelAudioRoute): Promise<void> {
  stopCurrentAudio();
  text = sanitizeSpeechText(text);
  if (!text) return;
  const epoch = playbackEpoch;
  publishAudioPlayback('loading', text);
  try { await speakSentenceImpl(text, settings, voiceConfig, () => { if(epoch === playbackEpoch) { publishAudioPlayback('playing', text); onStart?.(); } }, allowFallback, modelRoute); }
  finally { if(epoch === playbackEpoch) publishAudioPlayback('idle'); }
}

async function speakSentenceImpl(
  text: string,
  settings: TTSSettings,
  voiceConfig?: VoiceConfig,
  onStart?: () => void,
  allowFallback = false,
  modelRoute?:ModelAudioRoute
): Promise<void> {
  const epoch = playbackEpoch;
  const provider = settings.provider;
  
  // Merge selectedVoice and speed from settings into voiceConfig
  const effectiveVoiceConfig: VoiceConfig = {
    ...voiceConfig,
    model: provider==='elevenlabs'?settings.elevenLabsModel:provider==='puter'?settings.puterModel:undefined,
    engine: provider==='puter'?settings.puterEngine:undefined,
    voiceId: voiceConfig?.voiceId || settings.selectedVoice || (provider === 'edge' ? DEFAULT_EDGE_VOICE : undefined),
    speed: voiceConfig?.speed ?? settings.speed ?? 1.0,
    volume: voiceConfig?.volume ?? globalVolume,
  };

  if(provider==='elevenlabs'&&!effectiveVoiceConfig.model?.trim())throw new Error('Chọn model ElevenLabs trong Cài đặt.');
  if(provider==='puter'&&(puterTTS.requiresModel(effectiveVoiceConfig.voiceId)?!effectiveVoiceConfig.model?.trim():!effectiveVoiceConfig.engine))throw new Error('Chọn model / engine Puter trong Cài đặt.');
  const cacheVoice=effectiveVoiceConfig.model||effectiveVoiceConfig.engine?`${effectiveVoiceConfig.voiceId||''}:model:${effectiveVoiceConfig.model||''}:engine:${effectiveVoiceConfig.engine||''}`:effectiveVoiceConfig.voiceId;
  // For browser TTS, speak directly (no caching needed)
  if (provider === 'browser') {
    if(modelRoute)throw new Error('Giọng thiết bị chưa hỗ trợ tách tiếng mẫu khi dùng loa ngoài. Chọn giọng Edge trong Cài đặt hoặc dùng tai nghe.');
    // Ensure volume is set for browser TTS too
    browserTTS.setVolume(globalVolume);
    await browserTTS.speak(text, effectiveVoiceConfig, () => { ensureCurrent(epoch); onStart?.(); }, !allowFallback);
    return;
  }

  // Unlock synchronously while the user gesture is still active.
  const dedicatedAudio = new Audio(SILENT_WAV);
  currentAudio = dedicatedAudio;
  
  // Set volume immediately
  dedicatedAudio.volume = voiceConfig?.volume ?? globalVolume;
  const releaseRoute=modelRoute?.connect(dedicatedAudio,dedicatedAudio.volume);
  try {
  
  // CRITICAL FIX: Loop the silence so the audio element stays "active" (playing)
  // while we wait for the API. If it ends, some browsers revoke permission.
  dedicatedAudio.loop = true;
  
  // Start playing silence to unlock
  dedicatedAudio.play().catch(() => {});

  // Check cache first for other providers
  const cachedAudio = await getCachedAudio(text, provider, cacheVoice, effectiveVoiceConfig.speed, effectiveVoiceConfig.pitch).catch(() => undefined);
  ensureCurrent(epoch);
  if (cachedAudio) {
    console.log(`[TTS] Using cached audio for voice: ${effectiveVoiceConfig.voiceId}`);
    // disable loop before playing real audio
    dedicatedAudio.loop = false;
    // Reuse the unlocked dedicatedAudio
    await playBlob(cachedAudio, dedicatedAudio, onStart);
    return;
  }

  // Generate new audio
  let audioBlob: Blob;

  try {
    if (provider === 'edge') {
      await playEdgeChunks(text, effectiveVoiceConfig, dedicatedAudio, epoch, onStart);
      return;
    }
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
          ensureCurrent(epoch);
          await playSource(puterResult.url, dedicatedAudio, false, onStart);
          return;
        }
        audioBlob = puterResult;
        break;
      default:
        throw new Error('Chọn dịch vụ giọng đọc hợp lệ trong Cài đặt.');
    }

    ensureCurrent(epoch);
    await cacheAudio(text, provider, audioBlob, cacheVoice, effectiveVoiceConfig.speed, effectiveVoiceConfig.pitch);
    ensureCurrent(epoch);
    
    // Disable loop and play real audio
    dedicatedAudio.loop = false;
    await playBlob(audioBlob, dedicatedAudio, onStart);
  } catch (error) {
    if (isAudioCancellation(error) || epoch !== playbackEpoch) {
      dedicatedAudio.pause();
      throw cancelled();
    }
    dedicatedAudio.pause();
    if(currentAudio===dedicatedAudio)currentAudio=null;
    throw error;
  }
  } finally {releaseRoute?.();}
}

// Play audio from a URL (for dictionary API audio)
export async function playURL(url: string, onStart?: () => void): Promise<void> {
  if (!url) return;
  stopCurrentAudio();
  const epoch = playbackEpoch;
  publishAudioPlayback('loading', url);
  try { await playSource(url, undefined, false, () => { if(epoch === playbackEpoch){publishAudioPlayback('playing', url);onStart?.();} }); }
  finally {if(epoch === playbackEpoch)publishAudioPlayback('idle');}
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
  await speakSentence(text, { provider: 'edge', selectedVoice: voiceId, speed: options?.speed ?? 1 },
    { volume: options?.volume ?? globalVolume });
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
  
  stopCurrentAudio();
  const epoch = playbackEpoch;
  publishAudioPlayback('loading', text);
  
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
    
    ensureCurrent(epoch);
    await playBlobWithWebAudio(audioBlob, volume, epoch);
  } catch (error) {
    if (isAudioCancellation(error) || epoch !== playbackEpoch) throw cancelled();
    console.error('[speakWithEdgeTTS] Error:', error);
    // Fallback to browser TTS
    console.log('[speakWithEdgeTTS] Falling back to browser TTS');
    browserTTS.setVolume(volume);
    await browserTTS.speak(text, { voiceId, speed, volume }, () => {if(epoch === playbackEpoch)publishAudioPlayback('playing',text)});
  }
 finally {if(epoch === playbackEpoch)publishAudioPlayback('idle');}
}
