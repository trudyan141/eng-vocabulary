// Browser Web Speech API TTS Provider - Enhanced for Quality
import { Voice, VoiceConfig } from '@/types';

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

// Detect if we're on mobile
function isMobile(): boolean {
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

// Novelty/bad voices to exclude on mobile (iOS/Safari in particular has many)
const MOBILE_EXCLUDED_VOICES = [
  'flo', 'bahh', 'albert', 'fred', 'bells', 'boing', 'bubbles', 'cellos', 
  'jester', 'organ', 'zarvox', 'rocko', 'shelley', 'superstar', 'grandma',
  'eddy', 'reed', 'sandy', 'junior', 'kathy', 'ralph', 'princess', 'trinoids',
  'whisper', 'good news', 'bad news', 'deranged'
];

// Good quality default voices on mobile (prioritize Google, then iOS defaults)
const MOBILE_PREFERRED_VOICES = [
  'google us english', 'google uk english', 'google us english female', 'google uk english male',
  'english (united states)', 'samantha', 'karen', 'daniel', 'moira', 'tessa', 'alex', 'nicky', 'victoria'
];

// Detect high-quality neural voices (for desktop)
function isNeuralVoice(voice: SpeechSynthesisVoice): boolean {
  const name = voice.name.toLowerCase();
  const neural = name.includes('neural') || 
                 name.includes('premium') || 
                 name.includes('enhanced') ||
                 name.includes('natural') ||
                 name.includes('online'); // Edge neural voices contain 'Online'
  
  // High-quality voice providers
  const isHighQuality = 
    name.includes('google') || 
    name.includes('microsoft') || 
    name.includes('apple') ||
    name.includes('wavenet');
  
  return neural || isHighQuality;
}

// Get voice quality score (higher = better)
function getVoiceQuality(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  let score = 0;
  
  // Edge Neural voices are TOP TIER (Online + Natural = best free option)
  if (name.includes('nova')) score += 200; // User specific preference
  if (name.includes('online') && name.includes('natural')) score += 150;
  else if (name.includes('online')) score += 120;
  
  // Neural voices are highest quality
  if (name.includes('neural')) score += 100;
  if (name.includes('wavenet')) score += 90;
  if (name.includes('premium') || name.includes('enhanced') || name.includes('natural')) score += 80;
  
  // Prefer certain providers
  if (name.includes('google')) score += 50;
  if (name.includes('microsoft')) score += 45; // Boost Microsoft for Edge
  if (name.includes('apple')) score += 30;
  
  // Prefer US English
  if (voice.lang === 'en-US') score += 20;
  else if (voice.lang.startsWith('en-')) score += 10;
  
  return score;
}

export async function getVoices(): Promise<Voice[]> {
  const synthesis = getSynth();
  if (!synthesis) return [];

  return new Promise((resolve) => {
    const loadVoices = () => {
      const allVoices = synthesis.getVoices();
      const englishVoices = allVoices.filter(v => v.lang.startsWith('en'));
      
      let qualityVoices: SpeechSynthesisVoice[];
      
      if (isMobile()) {
        // Mobile: exclude novelty voices, prefer standard good ones
        qualityVoices = englishVoices.filter(v => {
          const name = v.name.toLowerCase();
          // Exclude novelty voices
          if (MOBILE_EXCLUDED_VOICES.some(bad => name.includes(bad))) {
            return false;
          }
          // Keep preferred voices
          if (MOBILE_PREFERRED_VOICES.some(good => name.includes(good))) {
            return true;
          }
          // Keep any voice that seems standard (not compact, not novelty)
          return !name.includes('compact') && 
                 (name.includes('english') || name.includes('us') || 
                  name.includes('gb') || name.includes('au'));
        });
        
        // Sort preferred voices first
        qualityVoices.sort((a, b) => {
          const aPreferred = MOBILE_PREFERRED_VOICES.some(p => a.name.toLowerCase().includes(p));
          const bPreferred = MOBILE_PREFERRED_VOICES.some(p => b.name.toLowerCase().includes(p));
          if (aPreferred && !bPreferred) return -1;
          if (!aPreferred && bPreferred) return 1;
          return 0;
        });
      } else {
        // Desktop: filter for high-quality neural voices only
        qualityVoices = englishVoices.filter(isNeuralVoice);
      }
      
      // If no quality voices found, use all English voices
      if (qualityVoices.length === 0) {
        console.warn('[BrowserTTS] No quality voices found, using all English voices');
        qualityVoices = englishVoices;
      }
      
      // Sort by quality (desktop) or preference (mobile)
      if (!isMobile()) {
        qualityVoices.sort((a, b) => getVoiceQuality(b) - getVoiceQuality(a));
      }
      
      // Log top recommendations
      if (qualityVoices.length > 0) {
        console.log('[BrowserTTS] Recommended voices:', 
          qualityVoices.slice(0, 3).map(v => `${v.name} (${v.lang})`));
      }
      
      // Deduplicate by name to prevent duplicate entries
      const uniqueVoices = new Map<string, SpeechSynthesisVoice>();
      qualityVoices.forEach(v => {
        if (!uniqueVoices.has(v.name)) {
          uniqueVoices.set(v.name, v);
        }
      });
      
      const voices = Array.from(uniqueVoices.values()).map(v => ({
        id: v.name,
        name: v.name,
        language: v.lang,
        gender: undefined,
      }));
      
      resolve(voices);
    };

    if (synthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      synthesis.addEventListener('voiceschanged', loadVoices, { once: true });
      setTimeout(loadVoices, 1000);
    }
  });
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
    const cancel = () => reject(new DOMException('Speech cancelled', 'AbortError'));
    cancelPending = cancel;
    
    const voiceId = config?.voiceId;
    if (voiceId) {
      const voices = synthesis.getVoices();
      let voice = voices.find(v => v.name === voiceId);
      
      if (!voice) {
        voice = voices.find(v => v.name.toLowerCase() === voiceId.toLowerCase());
      }

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        if(strictVoice){currentUtterance=null;cancelPending=null;reject(new Error('Selected voice is unavailable'));return;}
        // Fallback logic
        if (voiceId.toLowerCase() === 'karen') {
           // If Karen (en-AU) is requested but missing, try to find any en-AU voice
           const auVoice = voices.find(v => v.lang === 'en-AU' || v.lang.includes('AU'));
           if (auVoice) {
             utterance.voice = auVoice;
             utterance.lang = auVoice.lang;
           } else {
             utterance.lang = 'en-AU'; // Try asking for en-AU explicitly
           }
        } else {
           utterance.lang = 'en-US';
        }
      }
    } else {
      // Auto-select best voice with mobile optimizations
      const voices = synthesis.getVoices();
      const englishVoices = voices.filter(v => v.lang.startsWith('en'));
      
      let targetVoice: SpeechSynthesisVoice | undefined;

      if (isMobile()) {
         // Mobile: exclude novelty voices, prefer standard good ones
         const qualityVoices = englishVoices.filter(v => {
          const name = v.name.toLowerCase();
          // Exclude novelty voices
          if (MOBILE_EXCLUDED_VOICES.some(bad => name.includes(bad))) {
            return false;
          }
          // Keep preferred voices
          if (MOBILE_PREFERRED_VOICES.some(good => name.includes(good))) {
            return true;
          }
          // Keep any voice that seems standard (not compact, not novelty)
          return !name.includes('compact') && 
                 (name.includes('english') || name.includes('us') || 
                  name.includes('gb') || name.includes('au'));
        });
        
        // Sort preferred voices first
        qualityVoices.sort((a, b) => {
          const aPreferred = MOBILE_PREFERRED_VOICES.some(p => a.name.toLowerCase().includes(p));
          const bPreferred = MOBILE_PREFERRED_VOICES.some(p => b.name.toLowerCase().includes(p));
          if (aPreferred && !bPreferred) return -1;
          if (!aPreferred && bPreferred) return 1;
          return 0;
        });

        if (qualityVoices.length > 0) {
           targetVoice = qualityVoices[0];
           console.log('[BrowserTTS] Auto-selected Mobile Voice:', targetVoice.name);
        }
      } else {
        // Desktop logic
        const neuralVoices = englishVoices.filter(isNeuralVoice);
        if (neuralVoices.length > 0) {
           neuralVoices.sort((a, b) => getVoiceQuality(b) - getVoiceQuality(a));
           targetVoice = neuralVoices[0];
           console.log('[BrowserTTS] Auto-selected Desktop Neural:', targetVoice.name);
        }
      }

      // Fallback if no specific target found above
      if (!targetVoice) {
         targetVoice = englishVoices.find(v => v.lang.startsWith('en-US')) || 
                       englishVoices.find(v => v.lang.startsWith('en'));
      }

      if (targetVoice) {
        utterance.voice = targetVoice;
        utterance.lang = targetVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }
    }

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
      if (event.error === 'canceled' || event.error === 'interrupted') {
        reject(new DOMException('Speech cancelled', 'AbortError'));
      } else {
        reject(new Error(`Speech synthesis error: ${event.error}`));
      }
    };

    synthesis.speak(utterance);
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
