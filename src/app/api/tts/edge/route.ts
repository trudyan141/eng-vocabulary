import { NextResponse } from 'next/server';
import { EDGE_VOICES } from '@/lib/edge-voices';
import { EdgeSpeechError, synthesizeEdge, synthesizeEdgeSegments } from '@/lib/edge-tts.server';
import { mapKaraokeBoundaries } from '@/lib/listening-karaoke';
import { createId3KaraokeTimingTag } from '@/lib/mp3-lyrics';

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
    const { text, voiceId, speed, pitch, segments } = body as Record<string, unknown>;
    if (segments !== undefined) {
      if (text !== undefined || !Array.isArray(segments) || segments.length === 0 || segments.length > 40 || segments.some(segment =>
        !segment || typeof segment !== 'object' || Array.isArray(segment) ||
        typeof segment.text !== 'string' || typeof segment.voiceId !== 'string' ||
        (segment.pauseAfterMs !== undefined && (typeof segment.pauseAfterMs !== 'number' || !Number.isFinite(segment.pauseAfterMs) || segment.pauseAfterMs < 0 || segment.pauseAfterMs > 5000)) ||
        !EDGE_VOICES.some(voice => voice.id === segment.voiceId))) {
        return NextResponse.json({ error: 'Nội dung hoặc giọng Edge chưa hợp lệ.' }, { status: 400 });
      }
      const parts = segments as { text: string; voiceId: string; pauseAfterMs?: number }[];
      const { audio, timings, wordBoundaries } = await synthesizeEdgeSegments(parts, { signal: request.signal });
      const wordTimings = mapKaraokeBoundaries(parts.map(part => part.text).join('\n\n'), wordBoundaries);
      const timingTag = wordTimings.some(Boolean) ? createId3KaraokeTimingTag(wordTimings) : new Uint8Array();
      return mp3Response(Buffer.concat([timingTag, audio]), timings);
    }
    if (typeof text !== 'string' || (voiceId !== undefined && typeof voiceId !== 'string') ||
      (speed !== undefined && typeof speed !== 'number') || (pitch !== undefined && typeof pitch !== 'number') ||
      (voiceId !== undefined && !EDGE_VOICES.some(voice => voice.id === voiceId))) {
      return NextResponse.json({ error: 'Nội dung hoặc cài đặt giọng Edge chưa hợp lệ.' }, { status: 400 });
    }
    let result;
    try {
      result = await synthesizeEdge(text, { voiceId, speed, pitch }, { signal: request.signal });
    } catch (err) {
      if (err instanceof EdgeSpeechError && (err.code === 'unavailable' || err.code === 'timeout') && !request.signal.aborted) {
        await new Promise(resolve => setTimeout(resolve, 250));
        result = await synthesizeEdge(text, { voiceId, speed, pitch }, { signal: request.signal });
      } else {
        throw err;
      }
    }
    return mp3Response(result.audio, result.timings);
  } catch (error) {
    const aborted = request.signal.aborted || (error instanceof Error && error.name === 'AbortError');
    if (aborted) return NextResponse.json({ error: 'Đã hủy giọng đọc.' }, { status: 499 });
    const status = error instanceof EdgeSpeechError ? error.code === 'invalid_input' ? 400 : error.code === 'timeout' ? 504 : 502 : 500;
    return NextResponse.json({ error: error instanceof EdgeSpeechError ? error.message : 'Chưa tạo được giọng Edge. Thử lại sau.' }, { status });
  }
}

function mp3Response(audio: Buffer, timings: { connectMs: number; firstAudioMs: number; totalMs: number }) {
  return new NextResponse(new Uint8Array(audio), {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(audio.byteLength),
      'Cache-Control': 'no-store',
      // Relative to synthesis start; no text, identifiers or upstream URLs.
      'Server-Timing': `edge_connect;dur=${timings.connectMs}, edge_first_audio;dur=${timings.firstAudioMs}, edge_complete;dur=${timings.totalMs}`,
    },
  });
}

export async function GET() {
  return NextResponse.json(EDGE_VOICES);
}
