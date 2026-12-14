import { generateJSON } from '@/lib/learning/provider.server';
import { LearningError } from '@/lib/learning/errors';
import { object } from '@/lib/learning/schema';
import { gradeDictation } from '@/lib/dictation/grading';
import { clampScore, computeOverallScore } from './scoring';
import type {
  GopPhonemeScore,
  LinkingEvaluation,
  LinkingSpot,
  ReadAloudAssessmentResult,
  ReadAloudCriteriaScores,
  ReadAloudEngineId,
  VadTelemetry,
  WordIssue,
  WordTiming,
} from './types';

export interface AssessChunkInput {
  paragraphs: string[];
  paragraphOffset?: number;
  audioBase64: string;
  mimeType: string;
  linkingEnabled: boolean;
  linkingSpots: LinkingSpot[];
  vadTelemetry?: VadTelemetry;
  engineUsed: ReadAloudEngineId;
  gopHints?: {
    lowScoreWords?: {
      paragraphIndex: number;
      wordIndex: number;
      word: string;
      gopPhonemes: GopPhonemeScore[];
    }[];
    wordTimings?: WordTiming[];
  };
  sidecarHints?: {
    wordTimings?: WordTiming[];
    allosaurusPhones?: string;
    gapWarnings?: { phrase: string; gapMs: number }[];
    gopSummary?: { accuracy?: number; fluency?: number; prosody?: number };
  };
}

export async function assessReadAloudAudio(
  input: AssessChunkInput,
  key: string,
  model: string,
  signal: AbortSignal,
): Promise<ReadAloudAssessmentResult> {
  const offset = input.paragraphOffset ?? 0;
  const fullText = input.paragraphs.join('\n\n');
  const audio = { mimeType: input.mimeType, data: input.audioBase64 };

  // Pass 1: Blind Audio Transcription (Anti-Hallucination — NO reference text sent)
  const blindRaw = await generateJSON(
    'BLIND_AUDIO_TRANSCRIPTION. Listen only to the attached audio. Transcribe exactly what is actually spoken in the ORIGINAL language without guessing, improving, or completing words from context. Return transcript, language (en, vi, other, mixed, unknown), speakers (single, multiple, unknown), quality (usable, insufficient). Mark insufficient only if silence, severe noise, or unintelligible speech prevents hearing the foreground speaker.',
    key,
    signal,
    {
      type: 'object',
      properties: {
        transcript: { type: 'string' },
        language: { type: 'string', enum: ['en', 'vi', 'other', 'mixed', 'unknown'] },
        speakers: { type: 'string', enum: ['single', 'multiple', 'unknown'] },
        quality: { type: 'string', enum: ['usable', 'insufficient'] },
      },
      required: ['transcript', 'language', 'speakers', 'quality'],
      additionalProperties: false,
    },
    25000,
    model,
    undefined,
    2048,
    true,
    audio,
  );

  if (
    !object(blindRaw) ||
    typeof blindRaw.transcript !== 'string' ||
    blindRaw.quality === 'insufficient' ||
    blindRaw.language === 'unknown' ||
    !blindRaw.transcript.trim()
  ) {
    throw new LearningError(
      'invalid_content',
      'Chưa nghe rõ giọng đọc trong bản thu. Hãy thu lại gần micro hơn và thử chấm lại.',
      422,
    );
  }

  // Deterministic Word Diff
  const alignment = gradeDictation(blindRaw.transcript, fullText).words;
  const totalWords = Math.max(1, alignment.length);
  const matchedWords = alignment.filter((w) => w.status === 'correct').length;
  const coveragePercent = Math.round((matchedWords / totalWords) * 100);
  const diffMismatches = alignment
    .filter((w) => w.status !== 'correct')
    .slice(0, 25)
    .map((w) => ({ expected: w.word, status: w.status }));

  // Build indexed paragraph map so Gemini returns exact in-bounds (paragraphIndex, wordIndex)
  const indexedParagraphs = input.paragraphs.map((pText, localIdx) => {
    const words = pText.trim().split(/\s+/).filter(Boolean);
    return {
      paragraphIndex: offset + localIdx,
      words: words.map((w, wordIndex) => `${wordIndex}:${w}`).join(' '),
    };
  });

  const relevantSpots = input.linkingSpots.filter(
    (s) => s.paragraphIndex >= offset && s.paragraphIndex < offset + input.paragraphs.length,
  );

  // Pass 2: Gemini Native Audio Examiner
  const prompt = `You are a supportive, accurate English Read-Aloud coach for a Vietnamese learner starting from beginner level.
Listen carefully to the attached learner audio and evaluate it against the indexed paragraphs below.
Use the blind transcription and diff only as supporting data, never as proof of pronunciation (listen to the actual audio for ending sounds, vowel clarity, word stress, pacing, intonation, and connected speech).

LINKING MODE: ${input.linkingEnabled ? 'ENABLED (evaluate connected speech & ending sounds; connectedSpeech weight 15%)' : 'DISABLED (learner is focusing on clear individual words; DO NOT penalize for not linking words; set connectedSpeech to null)'}.

INDEXED PARAGRAPHS (use these exact paragraphIndex and wordIndex integers for wordIssues):
${JSON.stringify(indexedParagraphs)}

${input.linkingEnabled && relevantSpots.length ? `TARGET LINKING SPOTS TO CHECK:\n${JSON.stringify(relevantSpots.map((s) => ({ spotId: s.id, paragraphIndex: s.paragraphIndex, phrase: s.phrase, type: s.type })))}` : ''}

BLIND TRANSCRIPT & WORD DIFF SUMMARY:
${JSON.stringify({ blindTranscript: blindRaw.transcript, coveragePercent, sampleDiffs: diffMismatches })}

${input.vadTelemetry ? `VAD TELEMETRY: ${JSON.stringify(input.vadTelemetry)}` : ''}
${input.gopHints?.lowScoreWords?.length ? `BROWSER ONNX GOP LOW-SCORE PHONEMES: ${JSON.stringify(input.gopHints.lowScoreWords.slice(0, 15))}` : ''}
${input.sidecarHints ? `PYTHON SIDECAR TELEMETRY (WhisperX/Allosaurus/GOP): ${JSON.stringify(input.sidecarHints)}` : ''}

Scoring rules (0-100 integers):
- wordAccuracy: did they read the right words without skipping or substituting?
- pronunciationEnding: clarity of vowels/consonants and especially ending sounds (-s/-z, -ed, -t/-d/-k/-p, /θ/, /ð/, /ʃ/).
- wordStress: primary stress on multi-syllable words (not flat syllable-timed Vietnamese rhythm).
- pacingFluency: steady rhythm (90-120 WPM is great for beginners), natural phrase pauses, minimal hesitation.
- intonationStress: sentence stress on key content words and natural rising/falling pitch.
- connectedSpeech: ${input.linkingEnabled ? '0-100 score on catenation, intrusion, elision, assimilation at the target spots.' : 'MUST be null because linking mode is disabled.'}

Feedback rules (in clear, encouraging Vietnamese):
- strength: 1 concise encouraging sentence noting what they actually did well.
- priorities: 1 to 3 short, actionable Vietnamese priorities to fix first (focus on highest-impact errors, do not overwhelm).
- wordIssues: up to 15 specific word errors observed in the audio. Each MUST use a valid paragraphIndex and wordIndex from INDEXED PARAGRAPHS, with a short actionable Vietnamese tipVi and IPA if helpful.
- linkingEvaluations: ${input.linkingEnabled ? 'evaluate up to 12 target linking spots from TARGET LINKING SPOTS using their exact spotId.' : 'empty array [].'}`;

  const schema = {
    type: 'object',
    properties: {
      criteriaScores: {
        type: 'object',
        properties: {
          wordAccuracy: { type: 'integer', minimum: 0, maximum: 100 },
          pronunciationEnding: { type: 'integer', minimum: 0, maximum: 100 },
          wordStress: { type: 'integer', minimum: 0, maximum: 100 },
          pacingFluency: { type: 'integer', minimum: 0, maximum: 100 },
          intonationStress: { type: 'integer', minimum: 0, maximum: 100 },
          connectedSpeech: { type: ['integer', 'null'], minimum: 0, maximum: 100 },
        },
        required: [
          'wordAccuracy',
          'pronunciationEnding',
          'wordStress',
          'pacingFluency',
          'intonationStress',
          'connectedSpeech',
        ],
        additionalProperties: false,
      },
      strength: { type: 'string' },
      priorities: {
        type: 'array',
        minItems: 1,
        maxItems: 3,
        items: { type: 'string' },
      },
      wordIssues: {
        type: 'array',
        maxItems: 15,
        items: {
          type: 'object',
          properties: {
            paragraphIndex: { type: 'integer' },
            wordIndex: { type: 'integer' },
            expected: { type: 'string' },
            heard: { type: 'string' },
            severity: { type: 'string', enum: ['minor', 'major', 'omitted', 'inserted'] },
            category: {
              type: 'string',
              enum: [
                'ending_sound',
                'vowel_consonant',
                'word_stress',
                'omission',
                'insertion',
                'misread',
              ],
            },
            ipa: { type: 'string' },
            tipVi: { type: 'string' },
          },
          required: ['paragraphIndex', 'wordIndex', 'expected', 'severity', 'category', 'tipVi'],
          additionalProperties: false,
        },
      },
      linkingEvaluations: {
        type: 'array',
        maxItems: 15,
        items: {
          type: 'object',
          properties: {
            spotId: { type: 'string' },
            phrase: { type: 'string' },
            paragraphIndex: { type: 'integer' },
            status: { type: 'string', enum: ['natural', 'separated', 'missed'] },
            tipVi: { type: 'string' },
          },
          required: ['spotId', 'phrase', 'paragraphIndex', 'status'],
          additionalProperties: false,
        },
      },
    },
    required: ['criteriaScores', 'strength', 'priorities', 'wordIssues', 'linkingEvaluations'],
    additionalProperties: false,
  };

  const out = await generateJSON(
    prompt,
    key,
    signal,
    schema,
    40000,
    model,
    undefined,
    6000,
    false,
    audio,
  );

  if (!object(out) || !object(out.criteriaScores)) {
    throw new LearningError('invalid_content', 'Kết quả chấm chưa hợp lệ. Thử chấm lại.', 422);
  }

  const rawScores = out.criteriaScores as Record<string, unknown>;
  const criteriaScores: ReadAloudCriteriaScores = {
    wordAccuracy: clampScore(Number(rawScores.wordAccuracy)),
    pronunciationEnding: clampScore(Number(rawScores.pronunciationEnding)),
    wordStress: clampScore(Number(rawScores.wordStress)),
    pacingFluency: clampScore(Number(rawScores.pacingFluency)),
    intonationStress: clampScore(Number(rawScores.intonationStress)),
    connectedSpeech: input.linkingEnabled
      ? clampScore(Number(rawScores.connectedSpeech ?? rawScores.pronunciationEnding))
      : null,
  };

  // Post-validation: filter wordIssues strictly to valid paragraphIndex & wordIndex
  const wordCountsByPara = new Map<number, number>();
  input.paragraphs.forEach((p, idx) => {
    wordCountsByPara.set(offset + idx, p.trim().split(/\s+/).filter(Boolean).length);
  });

  const gopMap = new Map<string, GopPhonemeScore[]>();
  for (const g of input.gopHints?.lowScoreWords || []) {
    gopMap.set(`${g.paragraphIndex}:${g.wordIndex}`, g.gopPhonemes);
  }

  const wordIssues: WordIssue[] = Array.isArray(out.wordIssues)
    ? (out.wordIssues as WordIssue[])
        .filter((issue) => {
          const count = wordCountsByPara.get(issue.paragraphIndex);
          return (
            typeof count === 'number' &&
            Number.isInteger(issue.wordIndex) &&
            issue.wordIndex >= 0 &&
            issue.wordIndex < count &&
            typeof issue.tipVi === 'string' &&
            issue.tipVi.trim().length > 0
          );
        })
        .map((issue) => {
          const gopPhonemes = gopMap.get(`${issue.paragraphIndex}:${issue.wordIndex}`);
          return gopPhonemes ? { ...issue, gopPhonemes } : issue;
        })
    : [];

  const validSpotIds = new Set(relevantSpots.map((s) => s.id));
  const linkingEvaluations: LinkingEvaluation[] =
    input.linkingEnabled && Array.isArray(out.linkingEvaluations)
      ? (out.linkingEvaluations as LinkingEvaluation[]).filter((ev) =>
          validSpotIds.has(ev.spotId),
        )
      : [];

  const overallScore = computeOverallScore(criteriaScores, input.linkingEnabled);
  const strength =
    typeof out.strength === 'string' && out.strength.trim()
      ? out.strength.trim()
      : 'Bạn đã hoàn thành lượt đọc rõ ràng.';
  const priorities = Array.isArray(out.priorities)
    ? (out.priorities as unknown[])
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .slice(0, 3)
    : [];

  return {
    engineUsed: input.engineUsed,
    linkingEnabled: input.linkingEnabled,
    overallScore,
    criteriaScores,
    strength,
    priorities,
    wordIssues,
    linkingEvaluations,
    wordTimings: input.gopHints?.wordTimings || input.sidecarHints?.wordTimings,
    vadTelemetry: input.vadTelemetry,
    blindTranscript: blindRaw.transcript,
    createdAt: Date.now(),
  };
}
