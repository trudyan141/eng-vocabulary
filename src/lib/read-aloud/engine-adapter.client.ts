import { analyzeAudioWithVad, type AudioChunk } from './vad-chunker.client';
import { computeOverallScore } from './scoring';
import type {
  AnalyzedParagraph,
  CriterionFeedback,
  GopPhonemeScore,
  LinkingEvaluation,
  LinkingSpot,
  ReadAloudAssessmentResult,
  ReadAloudCriteriaKey,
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

type PingResult =
  | { ok: true; latencyMs: number }
  | { ok: false; reason: 'auth' | 'timeout' | 'network' | 'http'; status?: number };

async function pingHealth(url: string, token: string, timeoutMs: number): Promise<PingResult> {
  const clean = url.trim().replace(/\/+$/, '');
  if (!clean) return { ok: false, reason: 'network' };
  const started = performance.now();
  try {
    const res = await fetch(`${clean}/health`, {
      method: 'GET',
      headers: token.trim() ? { 'X-Sidecar-Token': token.trim() } : {},
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    if (res.status === 401 || res.status === 403) {
      return { ok: false, reason: 'auth', status: res.status };
    }
    if (!res.ok) {
      return { ok: false, reason: 'http', status: res.status };
    }
    return { ok: true, latencyMs: Math.round(performance.now() - started) };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      return { ok: false, reason: 'timeout' };
    }
    return { ok: false, reason: 'network' };
  }
}

export async function checkSidecarHealth(
  configuredUrl: string,
  token: string,
): Promise<SidecarConnectionState> {
  const isLocalHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);

  let localAuthFailed = false;
  if (isLocalHost) {
    const localUrl = 'http://127.0.0.1:8765';
    const localPing = await pingHealth(localUrl, token, 4000);
    if (localPing.ok) {
      return { status: 'local', url: localUrl, latencyMs: localPing.latencyMs };
    }
    if (localPing.reason === 'auth') {
      localAuthFailed = true;
    }
  }

  const remoteUrl = configuredUrl.trim().replace(/\/+$/, '');
  if (remoteUrl) {
    const remotePing = await pingHealth(remoteUrl, token, 5000);
    if (remotePing.ok) {
      return { status: 'remote', url: remoteUrl, latencyMs: remotePing.latencyMs };
    }
    if (remotePing.reason === 'auth' || localAuthFailed) {
      return {
        status: 'offline',
        url: remoteUrl,
        reason: 'Sai Token bảo mật (X-Sidecar-Token). Kiểm tra lại SIDECAR_AUTH_TOKEN trong tools/speech-sidecar/.env.',
      };
    }
    if (remotePing.reason === 'timeout') {
      return {
        status: 'offline',
        url: remoteUrl,
        reason: 'Hết thời gian chờ kết nối tới URL Engine C (5s). Kiểm tra lại Tailscale/Tunnel.',
      };
    }
    return {
      status: 'offline',
      url: remoteUrl,
      reason: 'Không kết nối được tới URL Engine C (kiểm tra Tunnel đang chạy và ALLOWED_ORIGINS trong .env).',
    };
  }

  if (localAuthFailed) {
    return {
      status: 'offline',
      url: 'http://127.0.0.1:8765',
      reason: 'Sidecar local (:8765) đang bật nhưng sai X-Sidecar-Token.',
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

  const criteriaFeedback: Partial<Record<ReadAloudCriteriaKey, CriterionFeedback>> = {};
  const fbKeys: ReadAloudCriteriaKey[] = [
    'wordAccuracy',
    'pronunciationEnding',
    'wordStress',
    'pacingFluency',
    'intonationStress',
    ...(linkingEnabled ? (['connectedSpeech'] as const) : []),
  ];
  for (const k of fbKeys) {
    let bestPick: { score: number; fb: CriterionFeedback } | null = null;
    for (const r of results) {
      const fb = r.criteriaFeedback?.[k];
      if (!fb) continue;
      const sc = r.criteriaScores[k] ?? 100;
      if (!bestPick || sc < bestPick.score) {
        bestPick = { score: sc, fb };
      }
    }
    if (bestPick) {
      criteriaFeedback[k] = bestPick.fb;
    }
  }

  return {
    engineUsed,
    linkingEnabled,
    overallScore: computeOverallScore(criteriaScores, linkingEnabled),
    criteriaScores,
    criteriaFeedback: Object.keys(criteriaFeedback).length ? criteriaFeedback : undefined,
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
    let res: Response;
    try {
      res = await fetch('/api/speaking/read-aloud', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...geminiHeaders,
        },
        signal: AbortSignal.timeout(75_000),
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
    } catch (err) {
      if (err instanceof DOMException && err.name === 'TimeoutError') {
        throw new Error('Quá thời gian chờ chấm điểm (75s). Hãy thử chấm lại.');
      }
      throw err;
    }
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
