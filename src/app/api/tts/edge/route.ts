// Edge TTS API Route - Server-side generation using @hocgin/edge-tts
import { NextRequest, NextResponse } from 'next/server';
import { withEdgeSpeak } from '@hocgin/edge-tts';
import { EDGE_VOICES } from '@/lib/edge-voices';
import { withDeadline } from '@/lib/http';

export const runtime = 'nodejs'; // Force Node.js runtime

export async function POST(request: NextRequest) {
  console.log('[Edge TTS API] Received request');
  
  try {
    const body = await request.json();
    const { text, voiceId = 'en-US-AriaNeural', speed = 1.0, pitch = 1.0 } = body;

    console.log('[Edge TTS API] Params:', { textLength: typeof text === 'string' ? text.length : 0, voiceId, speed, pitch });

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
    
    const audioArrayBuffer = await withDeadline(speakPromise, TIMEOUT_MS, request.signal);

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
    console.error('[Edge TTS API] Request failed');
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate speech' },
      { status: 500 }
    );
  }
}

// GET endpoint for voice list - *** FULL Microsoft Neural voices ***
export async function GET() {
  return NextResponse.json(EDGE_VOICES);
}
