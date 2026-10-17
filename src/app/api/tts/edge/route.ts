import { NextResponse } from 'next/server';
import { EDGE_VOICES } from '@/lib/edge-voices';
import { EdgeSpeechError, synthesizeEdge } from '@/lib/edge-tts.server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    if (request.signal.aborted) throw new DOMException('Speech cancelled.', 'AbortError');
    let body: unknown;
    try { body = await request.json(); }
    catch { return NextResponse.json({ error: 'Nội dung yêu cầu chưa hợp lệ.' }, { status: 400 }); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Nội dung yêu cầu chưa hợp lệ.' }, { status: 400 });
    }
    const { text, voiceId, speed, pitch } = body as Record<string, unknown>;
    if (typeof text !== 'string' || (voiceId !== undefined && typeof voiceId !== 'string') ||
      (speed !== undefined && typeof speed !== 'number') || (pitch !== undefined && typeof pitch !== 'number')) {
      return NextResponse.json({ error: 'Nội dung hoặc cài đặt giọng Edge chưa hợp lệ.' }, { status: 400 });
    }
    const { audio, timings } = await synthesizeEdge(text, { voiceId, speed, pitch }, { signal: request.signal });
    return new NextResponse(new Uint8Array(audio), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audio.byteLength),
        'Cache-Control': 'no-store',
        // Relative to synthesis start; no text, identifiers or upstream URLs.
        'Server-Timing': `edge_connect;dur=${timings.connectMs}, edge_first_audio;dur=${timings.firstAudioMs}, edge_complete;dur=${timings.totalMs}`,
      },
    });
  } catch (error) {
    const aborted = request.signal.aborted || (error instanceof Error && error.name === 'AbortError');
    if (aborted) return NextResponse.json({ error: 'Đã hủy giọng đọc.' }, { status: 499 });
    const status = error instanceof EdgeSpeechError ? error.code === 'invalid_input' ? 400 : error.code === 'timeout' ? 504 : 502 : 500;
    return NextResponse.json({ error: error instanceof EdgeSpeechError ? error.message : 'Chưa tạo được giọng Edge. Thử lại sau.' }, { status });
  }
}

export async function GET() {
  return NextResponse.json(EDGE_VOICES);
}
