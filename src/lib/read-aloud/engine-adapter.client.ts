import { analyzeAudioWithVad, type AudioChunk } from './vad-chunker.client';
import { computeOverallScore } from './scoring';
import type {
  AnalyzedParagraph,
  GopPhonemeScore,
  LinkingEvaluation,
  LinkingSpot,
  ReadAloudAssessmentResult,
  ReadAloudCriteriaScores,
  ReadAloudEngineId,
  SidecarConnectionState,
  VadTelemetry,
  WordIssue,
  WordTiming,
} from './types';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không đọc được dữ liệu âm thanh.'));
    reader.readAsDataURL(blob);
  });
}

async function pingHealth(url: string, token: string): Promise<number | null> {
  const clean = url.trim().replace(/\/+$/, '');
  if (!clean) return null;
  const started = performance.now();
  try {
    const res = await fetch(`${clean}/health`, {
      method: 'GET',
      headers: token.trim() ? { 'X-Sidecar-Token': token.trim() } : {},
      signal: AbortSignal.timeout(1500),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return Math.round(performance.now() - started);
  } catch {
    return null;
  }
}

export async function checkSidecarHealth(
  configuredUrl: string,
  token: string,
): Promise<SidecarConnectionState> {
  const isLocalHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);

  if (isLocalHost) {
    const localUrl = 'http://127.0.0.1:8765';
    const localLatency = await pingHealth(localUrl, token);
    if (localLatency !== null) {
      return { status: 'local', url: localUrl, latencyMs: localLatency };
    }
  }

  const remoteUrl = configuredUrl.trim().replace(/\/+$/, '');
  if (remoteUrl) {
    const remoteLatency = await pingHealth(remoteUrl, token);
    if (remoteLatency !== null) {
      return { status: 'remote', url: remoteUrl, latencyMs: remoteLatency };
    }
    return {
      status: 'offline',
      url: remoteUrl,
      reason: 'Máy Mac hoặc server Engine C đang tắt / chưa kết nối.',
    };
  }

  return {
    status: 'offline',
    url: '',
    reason: 'Chưa bật sidecar local (:8765) hoặc chưa cấu hình URL HTTPS Tunnel.',
  };
}

async function runOnnxGopWorker(
  samples16k: Float32Array,
  analyzed: AnalyzedParagraph[],
  totalDurationMs: number,
  onProgress?: (msg: string) => void,
): Promise<{
  lowScoreWords: {
    paragraphIndex: number;
    wordIndex: number;
    word: string;
    gopPhonemes: GopPhonemeScore[];
  }[];
  wordTimings: WordTiming[];
} | null> {
  if (typeof Worker === 'undefined') return null;
  const wordsWithPhones = analyzed.flatMap((p) =>
    p.tokens.map((t) => ({
      paragraphIndex: p.index,
      wordIndex: t.index,
      text: t.text,
      clean: t.clean,
      arpabet: t.arpabet,
    })),
  );

  return new Promise((resolve) => {
    const worker = new Worker('/workers/gop-worker.js');
    const id = crypto.randomUUID();
    const timeout = setTimeout(() => {
      worker.terminate();
      resolve(null);
    }, 45_000);

    worker.onmessage = (e) => {
      const data = e.data || {};
      if (data.id !== id) return;
      if (data.type === 'progress' && data.message) {
        onProgress?.(data.message);
      } else if (data.type === 'result') {
        clearTimeout(timeout);
        worker.terminate();
        resolve({
          lowScoreWords: data.lowScoreWords || [],
          wordTimings: data.wordTimings || [],
        });
      } else if (data.type === 'error') {
        clearTimeout(timeout);
        worker.terminate();
        resolve(null);
      }
    };
    worker.onerror = () => {
      clearTimeout(timeout);
      worker.terminate();
      resolve(null);
    };
    worker.postMessage({
      id,
      type: 'analyze',
      samples: samples16k,
      wordsWithPhones,
      totalDurationMs,
    });
  });
}

async function callSidecarAnalyze(
  sidecarUrl: string,
  token: string,
  audioBlob: Blob,
  paragraphs: string[],
  linkingSpots: LinkingSpot[],
): Promise<{
  wordTimings?: WordTiming[];
  allosaurusPhones?: string;
  gapWarnings?: { phrase: string; gapMs: number }[];
  gopSummary?: { accuracy?: number; fluency?: number; prosody?: number };
} | null> {
  const form = new FormData();
  form.append('audio', audioBlob, 'recording.webm');
  form.append('paragraphs_json', JSON.stringify(paragraphs));
  form.append('linking_spots_json', JSON.stringify(linkingSpots));

  const res = await fetch(`${sidecarUrl.replace(/\/+$/, '')}/analyze`, {
    method: 'POST',
    headers: token.trim() ? { 'X-Sidecar-Token': token.trim() } : {},
    body: form,
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) return null;
  return res.json();
}

function splitParagraphsAcrossChunks(
  paragraphs: string[],
  chunks: AudioChunk[],
): { paragraphs: string[]; paragraphOffset: number }[] {
  if (chunks.length <= 1 || paragraphs.length <= 1) {
    return chunks.map(() => ({ paragraphs, paragraphOffset: 0 }));
  }
  const perChunk = Math.max(1, Math.ceil(paragraphs.length / chunks.length));
  return chunks.map((_, idx) => {
    const start = Math.min(paragraphs.length - 1, idx * perChunk);
    const end = idx === chunks.length - 1 ? paragraphs.length : Math.min(paragraphs.length, start + perChunk);
    return {
      paragraphs: paragraphs.slice(start, end),
      paragraphOffset: start,
    };
  });
}

function mergeChunkResults(
  results: ReadAloudAssessmentResult[],
  engineUsed: ReadAloudEngineId,
  linkingEnabled: boolean,
  vadTelemetry: VadTelemetry,
): ReadAloudAssessmentResult {
  if (results.length === 1) {
    return { ...results[0], vadTelemetry };
  }
  const avg = (getter: (r: ReadAloudCriteriaScores) => number) =>
    Math.round(results.reduce((s, r) => s + getter(r.criteriaScores), 0) / results.length);

  const criteriaScores: ReadAloudCriteriaScores = {
    wordAccuracy: avg((c) => c.wordAccuracy),
    pronunciationEnding: avg((c) => c.pronunciationEnding),
    wordStress: avg((c) => c.wordStress),
    pacingFluency: avg((c) => c.pacingFluency),
    intonationStress: avg((c) => c.intonationStress),
    connectedSpeech: linkingEnabled ? avg((c) => c.connectedSpeech ?? c.pronunciationEnding) : null,
  };

  const wordIssues: WordIssue[] = results.flatMap((r) => r.wordIssues).slice(0, 25);
  const linkingEvaluations: LinkingEvaluation[] = results.flatMap((r) => r.linkingEvaluations);
  const wordTimings: WordTiming[] = results.flatMap((r) => r.wordTimings || []);
  const priorities = Array.from(new Set(results.flatMap((r) => r.priorities))).slice(0, 3);

  return {
    engineUsed,
    linkingEnabled,
    overallScore: computeOverallScore(criteriaScores, linkingEnabled),
    criteriaScores,
    strength: results[0].strength,
    priorities,
    wordIssues,
    linkingEvaluations,
    wordTimings: wordTimings.length ? wordTimings : undefined,
    vadTelemetry,
    createdAt: Date.now(),
  };
}

export interface AssessReadAloudClientParams {
  engine: ReadAloudEngineId;
  audioBlob: Blob;
  durationMsHint?: number;
  paragraphs: string[];
  paragraphOffset: number;
  analyzedParagraphs: AnalyzedParagraph[];
  linkingSpots: LinkingSpot[];
  linkingEnabled: boolean;
  geminiHeaders: Record<string, string>;
  sidecarState: SidecarConnectionState;
  sidecarToken: string;
  onStatus?: (msg: string) => void;
}

export async function runReadAloudAssessment(
  params: AssessReadAloudClientParams,
): Promise<ReadAloudAssessmentResult> {
  const {
    engine,
    audioBlob,
    durationMsHint,
    paragraphs,
    paragraphOffset,
    analyzedParagraphs,
    linkingSpots,
    linkingEnabled,
    geminiHeaders,
    sidecarState,
    sidecarToken,
    onStatus,
  } = params;

  const wordCount = paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
  onStatus?.('Đang phân tích nhịp đọc & khoảng lặng (Silero VAD)…');
  const { telemetry, samples16k, chunks } = await analyzeAudioWithVad(
    audioBlob,
    wordCount,
    durationMsHint,
  );

  let effectiveEngine: ReadAloudEngineId = engine;
  let gopHints:
    | {
        lowScoreWords?: {
          paragraphIndex: number;
          wordIndex: number;
          word: string;
          gopPhonemes: GopPhonemeScore[];
        }[];
        wordTimings?: WordTiming[];
      }
    | undefined;
  let sidecarHints:
    | {
        wordTimings?: WordTiming[];
        allosaurusPhones?: string;
        gapWarnings?: { phrase: string; gapMs: number }[];
        gopSummary?: { accuracy?: number; fluency?: number; prosody?: number };
      }
    | undefined;

  if (engine === 'B' && samples16k) {
    const gopRes = await runOnnxGopWorker(
      samples16k,
      analyzedParagraphs,
      telemetry.totalDurationMs,
      onStatus,
    );
    if (gopRes) {
      gopHints = gopRes;
    } else {
      effectiveEngine = 'A';
      onStatus?.('Model ONNX chưa sẵn sàng, chuyển sang Engine A…');
    }
  } else if (engine === 'C') {
    if (sidecarState.status !== 'offline') {
      onStatus?.('Đang phân tích WhisperX + Allosaurus trên máy Mac…');
      const sidecarRes = await callSidecarAnalyze(
        sidecarState.url,
        sidecarToken,
        audioBlob,
        paragraphs,
        linkingSpots,
      ).catch(() => null);
      if (sidecarRes) {
        sidecarHints = sidecarRes;
      } else {
        effectiveEngine = 'A';
        onStatus?.('Sidecar phản hồi lỗi, tự động chuyển sang Engine A…');
      }
    } else {
      effectiveEngine = 'A';
      onStatus?.('Engine C chưa kết nối, tự động chuyển sang Engine A…');
    }
  }

  onStatus?.(
    chunks.length > 1
      ? `Đang chấm song song ${chunks.length} đoạn âm thanh…`
      : 'Đang chấm phát âm & nối âm…',
  );

  const chunkParagraphSlices = splitParagraphsAcrossChunks(paragraphs, chunks);

  // Assess up to 3 chunks concurrently
  const assessOneChunk = async (chunk: AudioChunk, idx: number): Promise<ReadAloudAssessmentResult> => {
    const audioBase64 = await blobToBase64(chunk.blob);
    const slice = chunkParagraphSlices[idx];
    const res = await fetch('/api/speaking/read-aloud', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...geminiHeaders,
      },
      body: JSON.stringify({
        action: 'assess',
        paragraphs: slice.paragraphs,
        paragraphOffset: paragraphOffset + slice.paragraphOffset,
        audioBase64,
        mimeType: chunk.mimeType,
        linkingEnabled,
        linkingSpots,
        vadTelemetry: telemetry,
        engineUsed: effectiveEngine,
        gopHints: idx === 0 ? gopHints : undefined,
        sidecarHints: idx === 0 ? sidecarHints : undefined,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Chưa chấm được, thử lại.');
    }
    return data as ReadAloudAssessmentResult;
  };

  const results: ReadAloudAssessmentResult[] = [];
  for (let i = 0; i < chunks.length; i += 3) {
    const batch = chunks.slice(i, i + 3);
    const settled = await Promise.all(batch.map((c, bIdx) => assessOneChunk(c, i + bIdx)));
    results.push(...settled);
  }

  return mergeChunkResults(results, effectiveEngine, linkingEnabled, telemetry);
}
