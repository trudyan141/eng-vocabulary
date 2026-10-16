// Browser Web Speech API TTS Provider - Enhanced for Quality
import { Voice, VoiceConfig } from '@/types';
import { rankBrowserVoices, findBrowserVoice, hasEnhancedVoiceLabel } from '@/lib/browser-voices';

let synth: SpeechSynthesis | null = null;

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null;
  if (!synth) {
    synth = window.speechSynthesis;
  }
  return synth;
}

let currentUtterance: SpeechSynthesisUtterance | null = null;
let cancelPending: (() => void) | null = null;

/** Voice enumeration can arrive after the first user gesture. */
export function loadDeviceVoices(synthesis: SpeechSynthesis, signal?: AbortSignal): Promise<SpeechSynthesisVoice[]> {
  const voices = synthesis.getVoices();
  if (voices.length || typeof synthesis.addEventListener !== 'function') return Promise.resolve(voices);
  return new Promise((resolve, reject) => {
    const cleanup = () => { clearTimeout(timer); synthesis.removeEventListener('voiceschanged', changed); signal?.removeEventListener('abort', abort); };
    const finish = () => { cleanup(); resolve(synthesis.getVoices()); };
    const changed = () => { if (synthesis.getVoices().length) finish(); };
    const abort = () => { cleanup(); reject(new DOMException('Speech cancelled', 'AbortError')); };
    const timer = setTimeout(finish, 1200);
    synthesis.addEventListener('voiceschanged', changed);
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) abort();
    else changed();
  });
}

export async function getVoices(): Promise<Voice[]> {
  const synthesis = getSynth();
  if (!synthesis) return [];
  const voices = rankBrowserVoices(await loadDeviceVoices(synthesis));
  const unique = new Map<string, Voice>();
  for (const v of voices) {
    const id = v.voiceURI || v.name;
    if (!unique.has(id)) unique.set(id, { id, name: v.name, language: v.lang, localService: v.localService, enhancedLabel: hasEnhancedVoiceLabel(v) });
  }
  return [...unique.values()];
}

export function speak(text: string, config?: VoiceConfig, onStart?: () => void, strictVoice = false): Promise<void> {
  const synthesis = getSynth();
  if (!synthesis) {
    return Promise.reject(new Error('Speech synthesis not available'));
  }

  // TEXT PREPROCESSING: Add natural pauses for more human-like rhythm
  let processedText = text;
  
  // Replace ellipses with a period-space to ensure a full stop pause, 
  // but avoid 'dot dot dot' reading which happens if we insert literally '...'
  processedText = processedText.replace(/\.{3,}/g, '. ');
  
  // Ensure commas have space after them for natural pause
  processedText = processedText.replace(/,\s*/g, ', ');
  
  // Ensure periods and colons have space
  processedText = processedText.replace(/:\s*/g, ': ');
  processedText = processedText.replace(/\.\s*/g, '. ');

  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(processedText);
    currentUtterance = utterance;
    const controller = new AbortController();
    const cancel = () => { controller.abort(); reject(new DOMException('Speech cancelled', 'AbortError')); };
    cancelPending = cancel;
    const start = (voices: SpeechSynthesisVoice[]) => {
      if (controller.signal.aborted || currentUtterance !== utterance) return;
      const requested = config?.voiceId;
      const voice = requested ? findBrowserVoice(voices, requested) : rankBrowserVoices(voices)[0];
      if (requested && !voice && strictVoice) {
        currentUtterance = null;
        if (cancelPending === cancel) cancelPending = null;
        reject(new Error('Giọng đã chọn không có trên thiết bị. Chọn lại trong Settings.'));
        return;
      }
      const chosen = voice || rankBrowserVoices(voices)[0];
      if (chosen) utterance.voice = chosen;
      utterance.lang = chosen?.lang || 'en-US';
      synthesis.speak(utterance);
    };

    // Optimized settings for natural speech
    // Slower rate for newspaper reading, closer to natural human pace
    utterance.rate = config?.speed ?? 1;  // Slower for clarity and natural rhythm
    utterance.pitch = config?.pitch || 1.0;  // Keep neutral pitch
    utterance.volume = config?.volume !== undefined ? config.volume : 1; // Support volume control

    utterance.onstart = () => { if (currentUtterance === utterance) onStart?.(); };
    utterance.onend = () => {
      if (currentUtterance === utterance) currentUtterance = null;
      if (cancelPending === cancel) cancelPending = null;
      resolve();
    };
    utterance.onerror = (event) => {
      if (currentUtterance === utterance) currentUtterance = null;
      if (cancelPending === cancel) cancelPending = null;
      if (event.error === 'canceled' || event.error === 'interrupted') {
        reject(new DOMException('Speech cancelled', 'AbortError'));
      } else {
        reject(new Error(`Speech synthesis error: ${event.error}`));
      }
    };

    const available = synthesis.getVoices();
    if (available.length || typeof synthesis.addEventListener !== 'function') start(available);
    else void loadDeviceVoices(synthesis, controller.signal).then(start).catch(error => {
      if (currentUtterance === utterance) currentUtterance = null;
      if (cancelPending === cancel) cancelPending = null;
      reject(error);
    });
  });
}

export function cancel(): void {
  cancelPending?.();
  cancelPending = null;
  const synthesis = getSynth();
  if (synthesis) {
    synthesis.cancel();
  }
  currentUtterance = null;
}

// Do not restart an utterance to change volume: that breaks the caller's playback promise.
// Engines that apply volume only at start pick up the value on the next utterance.
export function setVolume(volume: number): void {
  if (currentUtterance) currentUtterance.volume = Math.max(0, Math.min(1, volume));
}
