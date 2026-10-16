// Microsoft Edge Neural TTS Provider - Client-side module
// Calls server-side API route to generate audio (avoids CORS issues)
import type { Voice, VoiceConfig } from '@/types';
import { EDGE_VOICES } from '@/lib/edge-voices';
export { EDGE_VOICES } from '@/lib/edge-voices';

// AbortController for cancelling in-flight requests
let currentAbortController: AbortController | null = null;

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
