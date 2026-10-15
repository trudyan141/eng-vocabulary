// Microsoft Edge Neural TTS Provider - Client-side module
// Calls server-side API route to generate audio (avoids CORS issues)
import { Voice, VoiceConfig } from '@/types';

// AbortController for cancelling in-flight requests
let currentAbortController: AbortController | null = null;

// High-quality English neural voices from Microsoft Edge
// These match the voices available in Edge Browser's Web Speech API
export const EDGE_VOICES: Voice[] = [
  // US English - Natural voices (best quality)
  { id: 'en-US-AvaNeural', name: 'Ava (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-AndrewNeural', name: 'Andrew (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-EmmaNeural', name: 'Emma (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-BrianNeural', name: 'Brian (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-AnaNeural', name: 'Ana (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-AriaNeural', name: 'Aria (US Neural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-EricNeural', name: 'Eric (US Natural)', language: 'en-US', gender: 'male' },
  // Multilingual voices
  { id: 'en-US-AvaMultilingualNeural', name: 'Ava Multilingual', language: 'en-US', gender: 'female' },
  { id: 'en-US-AndrewMultilingualNeural', name: 'Andrew Multilingual', language: 'en-US', gender: 'male' },
  { id: 'en-US-EmmaMultilingualNeural', name: 'Emma Multilingual', language: 'en-US', gender: 'female' },
  { id: 'en-US-BrianMultilingualNeural', name: 'Brian Multilingual', language: 'en-US', gender: 'male' },
  // Standard US voices
  { id: 'en-US-JennyNeural', name: 'Jenny (US)', language: 'en-US', gender: 'female' },
  { id: 'en-US-GuyNeural', name: 'Guy (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-DavisNeural', name: 'Davis (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-TonyNeural', name: 'Tony (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-SaraNeural', name: 'Sara (US)', language: 'en-US', gender: 'female' },
  // UK English
  { id: 'en-GB-SoniaNeural', name: 'Sonia (UK)', language: 'en-GB', gender: 'female' },
  { id: 'en-GB-RyanNeural', name: 'Ryan (UK)', language: 'en-GB', gender: 'male' },
  { id: 'en-GB-LibbyNeural', name: 'Libby (UK)', language: 'en-GB', gender: 'female' },
  // Australian English
  { id: 'en-AU-NatashaNeural', name: 'Natasha (AU)', language: 'en-AU', gender: 'female' },
  { id: 'en-AU-WilliamNeural', name: 'William (AU)', language: 'en-AU', gender: 'male' },
];

export async function getVoices(): Promise<Voice[]> {
  return EDGE_VOICES;
}

// Cancel any pending Edge TTS request
export function cancel(): void {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
    console.log('[EdgeTTS] Cancelled previous request');
  }
}

export async function speak(text: string, config?: VoiceConfig): Promise<Blob> {
  // Cancel any previous in-flight request
  cancel();
  
  // Create new AbortController for this request
  const controller = new AbortController();
  currentAbortController = controller;
  const signal = controller.signal;
  
  const voiceId = config?.voiceId || 'en-US-AvaNeural'; // Default to Ava - best natural voice
  const speed = config?.speed || 1.0;
  const pitch = config?.pitch || 1.0;

  console.log('[EdgeTTS] Requesting audio from API:', { voiceId, speed });

  try {
    const response = await fetch('/api/tts/edge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voiceId,
        speed,
        pitch,
      }),
      signal, // Pass abort signal to fetch
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `Failed to generate speech: ${response.status}`);
    }

    const audioBlob = await response.blob();
    console.log('[EdgeTTS] Received audio blob:', audioBlob.size, 'bytes');
    
    // Clear the controller since request completed successfully
    if (currentAbortController === controller) currentAbortController = null;
    
    return audioBlob;
  } catch (error) {
    // Don't log abort errors as they're intentional
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('[EdgeTTS] Request was cancelled');
      throw error; // Re-throw so the caller knows it was cancelled
    }
    throw error;
  }
}
