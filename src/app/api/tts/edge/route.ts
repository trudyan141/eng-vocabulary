// Edge TTS API Route - Server-side generation using @hocgin/edge-tts
import { NextRequest, NextResponse } from 'next/server';
import { withEdgeSpeak } from '@hocgin/edge-tts';

export const runtime = 'nodejs'; // Force Node.js runtime

export async function POST(request: NextRequest) {
  console.log('[Edge TTS API] Received request');
  
  try {
    const body = await request.json();
    const { text, voiceId = 'en-US-AriaNeural', speed = 1.0, pitch = 1.0 } = body;

    console.log('[Edge TTS API] Params:', { text: text?.substring(0, 50), voiceId, speed, pitch });

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    // Convert speed (0.5-2.0) to rate for @hocgin/edge-tts (expects number, not string)
    // Rate: -100 to +100 (percentage adjustment)
    const ratePercent = Math.round((speed - 1.0) * 100);
    
    // Pitch: -100 to +100 (percentage adjustment)
    const pitchPercent = Math.round((pitch - 1.0) * 50);

    console.log('[Edge TTS API] Using @hocgin/edge-tts with voice:', voiceId);
    console.log('[Edge TTS API] Rate:', ratePercent, 'Pitch:', pitchPercent);
    console.log('[Edge TTS API] Text length:', text.length, 'chars');
    
    const startTime = Date.now();
    
    // Use @hocgin/edge-tts speak function with timeout
    const TIMEOUT_MS = 15000; // 15 seconds timeout
    
    const speakPromise = withEdgeSpeak({
      text,
      voice: voiceId,
      rate: ratePercent,
      pitch: pitchPercent,
      volume: 0,
    });
    
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Edge TTS timeout after 15 seconds')), TIMEOUT_MS);
    });
    
    console.log('[Edge TTS API] Calling withEdgeSpeak...');
    
    const audioArrayBuffer = await Promise.race([speakPromise, timeoutPromise]);
    
    console.log('[Edge TTS API] Received audio in', Date.now() - startTime, 'ms');
    
    if (!audioArrayBuffer || (audioArrayBuffer as ArrayBuffer).byteLength === 0) {
      console.error('[Edge TTS API] No audio data received');
      return NextResponse.json({ error: 'No audio data generated' }, { status: 500 });
    }

    const audioBuffer = Buffer.from(audioArrayBuffer as ArrayBuffer);
    console.log('[Edge TTS API] Total audio size:', audioBuffer.length, 'bytes');

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error('[Edge TTS API] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate speech' },
      { status: 500 }
    );
  }
}

// GET endpoint for voice list - *** FULL Microsoft Neural voices ***
export async function GET() {
  // These are the voices available in Edge Browser as shown by user
  const voices = [
    // US English - Natural voices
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
  
  return NextResponse.json(voices);
}
