// Browser Web Speech API TTS Provider
import { Voice, VoiceConfig } from '@/types';

let synth: SpeechSynthesis | null = null;

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null;
  if (!synth) {
    synth = window.speechSynthesis;
  }
  return synth;
}

export async function getVoices(): Promise<Voice[]> {
  const synthesis = getSynth();
  if (!synthesis) return [];

  return new Promise((resolve) => {
    const loadVoices = () => {
      const voices = synthesis.getVoices();
      const englishVoices = voices
        .filter(v => v.lang.startsWith('en'))
        .map(v => ({
          id: v.name,
          name: v.name,
          language: v.lang,
          gender: undefined,
        }));
      resolve(englishVoices);
    };

    if (synthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      synthesis.addEventListener('voiceschanged', loadVoices, { once: true });
      // Fallback timeout
      setTimeout(loadVoices, 1000);
    }
  });
}

export function speak(text: string, config?: VoiceConfig): Promise<void> {
  const synthesis = getSynth();
  if (!synthesis) {
    return Promise.reject(new Error('Speech synthesis not available'));
  }

  return new Promise((resolve, reject) => {
    // Note: Don't cancel here - let caller manage stopping if needed
    // This allows sequential speech to work properly

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Find voice by ID (name)
    if (config?.voiceId) {
      const voices = synthesis.getVoices();
      const voice = voices.find(v => v.name === config.voiceId);
      if (voice) {
        utterance.voice = voice;
      }
    } else {
      // Default to English voice
      const voices = synthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.startsWith('en-US')) || 
                          voices.find(v => v.lang.startsWith('en'));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
    }

    utterance.rate = config?.speed || 1;
    utterance.pitch = config?.pitch || 1;
    utterance.lang = 'en-US';

    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      // Don't treat cancellation or interruption as fatal errors
      // These happen when user skips to another paragraph
      if (event.error === 'canceled' || event.error === 'interrupted') {
        resolve(); 
      } else {
        reject(new Error(`Speech synthesis error: ${event.error}`));
      }
    };

    synthesis.speak(utterance);
  });
}

export function cancel(): void {
  const synthesis = getSynth();
  if (synthesis) {
    synthesis.cancel();
  }
}
