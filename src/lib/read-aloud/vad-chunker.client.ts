import type { VadTelemetry } from './types';

const TARGET_SAMPLE_RATE = 16000;
const LONG_PAUSE_MS = 400;
const CHUNK_TRIGGER_MS = 120_000;
const CHUNK_TRIGGER_BYTES = 1.8 * 1024 * 1024;
const TARGET_CHUNK_MS = 75_000;

export interface AudioChunk {
  index: number;
  startMs: number;
  endMs: number;
  blob: Blob;
  mimeType: string;
}

export async function decodeAudioTo16kMono(blob: Blob): Promise<Float32Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetLength = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
    const offline = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function encodeWavMono16k(samples: Float32Array): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, TARGET_SAMPLE_RATE, true);
  view.setUint32(28, TARGET_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

interface SpeechSegment {
  startMs: number;
  endMs: number;
}

async function detectSpeechSegments(samples: Float32Array): Promise<SpeechSegment[]> {
  try {
    const vad = await import('@ricky0123/vad-web');
    if (typeof vad.NonRealTimeVAD === 'function') {
      const instance = await vad.NonRealTimeVAD.new();
      const segments: SpeechSegment[] = [];
      for await (const seg of instance.run(samples, TARGET_SAMPLE_RATE)) {
        segments.push({ startMs: seg.start, endMs: seg.end });
      }
      if (segments.length > 0) return segments;
    }
  } catch {
    // Fallback to deterministic RMS energy VAD below if WASM assets are unavailable
  }
  return detectSpeechSegmentsEnergyFallback(samples);
}

export function detectSpeechSegmentsEnergyFallback(samples: Float32Array): SpeechSegment[] {
  const frameSamples = Math.round(TARGET_SAMPLE_RATE * 0.03); // 30ms frames
  const frameMs = 30;
  const threshold = 0.012;
  const segments: SpeechSegment[] = [];
  let inSpeech = false;
  let startMs = 0;
  let silenceFrames = 0;

  for (let i = 0; i < samples.length; i += frameSamples) {
    let sum = 0;
    const end = Math.min(samples.length, i + frameSamples);
    for (let j = i; j < end; j++) {
      sum += samples[j] * samples[j];
    }
    const rms = Math.sqrt(sum / Math.max(1, end - i));
    const currentMs = (i / TARGET_SAMPLE_RATE) * 1000;

    if (rms >= threshold) {
      if (!inSpeech) {
        inSpeech = true;
        startMs = currentMs;
      }
      silenceFrames = 0;
    } else if (inSpeech) {
      silenceFrames++;
      if (silenceFrames * frameMs >= 240) {
        segments.push({ startMs, endMs: currentMs });
        inSpeech = false;
        silenceFrames = 0;
      }
    }
  }
  if (inSpeech) {
    segments.push({ startMs, endMs: (samples.length / TARGET_SAMPLE_RATE) * 1000 });
  }
  return segments;
}

export async function analyzeAudioWithVad(
  blob: Blob,
  wordCount: number,
  durationMsHint?: number,
): Promise<{
  telemetry: VadTelemetry;
  samples16k: Float32Array | null;
  chunks: AudioChunk[];
}> {
  let samples16k: Float32Array | null = null;
  try {
    samples16k = await decodeAudioTo16kMono(blob);
  } catch {
    const totalMs = Math.max(1000, durationMsHint || 5000);
    return {
      telemetry: {
        speechDurationMs: totalMs,
        totalDurationMs: totalMs,
        pauseCount: 0,
        longPauseCount: 0,
        estimatedWpm: Math.round((wordCount / totalMs) * 60_000),
        pauseTimestampsMs: [],
      },
      samples16k: null,
      chunks: [{ index: 0, startMs: 0, endMs: totalMs, blob, mimeType: (blob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm' }],
    };
  }

  const totalDurationMs = Math.round((samples16k.length / TARGET_SAMPLE_RATE) * 1000);
  const segments = await detectSpeechSegments(samples16k);

  let speechDurationMs = 0;
  const pauseTimestampsMs: number[] = [];
  let pauseCount = 0;
  let longPauseCount = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    speechDurationMs += Math.max(0, seg.endMs - seg.startMs);
    if (i > 0) {
      const gap = seg.startMs - segments[i - 1].endMs;
      if (gap >= 200) {
        pauseCount++;
        if (gap >= LONG_PAUSE_MS) {
          longPauseCount++;
          pauseTimestampsMs.push(Math.round((segments[i - 1].endMs + seg.startMs) / 2));
        }
      }
    }
  }

  const effectiveSpeechMs = Math.max(1000, speechDurationMs || totalDurationMs);
  const estimatedWpm = Math.round((wordCount / effectiveSpeechMs) * 60_000);

  const telemetry: VadTelemetry = {
    speechDurationMs: Math.round(speechDurationMs || totalDurationMs),
    totalDurationMs,
    pauseCount,
    longPauseCount,
    estimatedWpm,
    pauseTimestampsMs,
  };

  // If <= 2 min and <= 1.8 MB, send single original blob
  if (totalDurationMs <= CHUNK_TRIGGER_MS && blob.size <= CHUNK_TRIGGER_BYTES) {
    return {
      telemetry,
      samples16k,
      chunks: [
        {
          index: 0,
          startMs: 0,
          endMs: totalDurationMs,
          blob,
          mimeType: (blob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm',
        },
      ],
    };
  }

  // Long reading (> 2 min): split silently at breath pauses (>400ms) into ~60-90s WAV chunks
  const cutPoints: number[] = [0];
  let lastCut = 0;
  for (const pauseMs of pauseTimestampsMs) {
    if (pauseMs - lastCut >= TARGET_CHUNK_MS) {
      cutPoints.push(pauseMs);
      lastCut = pauseMs;
    }
  }
  if (totalDurationMs - lastCut > 95_000) {
    for (let t = lastCut + TARGET_CHUNK_MS; t < totalDurationMs - 15_000; t += TARGET_CHUNK_MS) {
      cutPoints.push(t);
    }
  }
  cutPoints.push(totalDurationMs);

  const chunks: AudioChunk[] = [];
  for (let i = 0; i < cutPoints.length - 1; i++) {
    const startMs = cutPoints[i];
    const endMs = cutPoints[i + 1];
    const startSample = Math.floor((startMs / 1000) * TARGET_SAMPLE_RATE);
    const endSample = Math.min(samples16k.length, Math.ceil((endMs / 1000) * TARGET_SAMPLE_RATE));
    const slice = samples16k.subarray(startSample, endSample);
    const wavBlob = encodeWavMono16k(slice);
    chunks.push({
      index: i,
      startMs,
      endMs,
      blob: wavBlob,
      mimeType: 'audio/wav',
    });
  }

  return { telemetry, samples16k, chunks };
}
