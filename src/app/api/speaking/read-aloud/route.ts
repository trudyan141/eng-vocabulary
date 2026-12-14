import { NextResponse } from 'next/server';
import { generateJSON, requestKey, requestModel } from '@/lib/learning/provider.server';
import { LearningError } from '@/lib/learning/errors';
import { object } from '@/lib/learning/schema';
import { synthesizeEdge, EdgeSpeechError } from '@/lib/edge-tts.server';
import { DEFAULT_EDGE_VOICE, EDGE_VOICES } from '@/lib/edge-voices';
import {
  analyzeReadAloudParagraphs,
  findPhraseSpanInParagraphs,
  validateLinkingType,
} from '@/lib/read-aloud/phonetics.server';
import { assessReadAloudAudio } from '@/lib/read-aloud/assess.server';
import type { LinkingSpot, ReadAloudEngineId, VadTelemetry } from '@/lib/read-aloud/types';

export const runtime = 'nodejs';
const MAX_BODY_BYTES = 7 * 1024 * 1024; // Safe headroom for 5 MB base64 image/audio

export async function POST(request: Request) {
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      throw new LearningError('invalid_content', 'Dữ liệu gửi lên quá lớn (tối đa 5 MB).', 413);
    }
    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      throw new LearningError('invalid_content', 'Yêu cầu JSON không hợp lệ.', 400);
    }
    if (!object(body)) {
      throw new LearningError('invalid_content', 'Yêu cầu không hợp lệ.', 400);
    }

    const action = String(body.action || '');

    // 1. Analyze text using server-side CMUdict (no Gemini key required)
    if (action === 'analyze-text') {
      const paragraphs = Array.isArray(body.paragraphs)
        ? body.paragraphs.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        : [];
      if (!paragraphs.length || paragraphs.length > 100) {
        throw new LearningError('invalid_content', 'Cần ít nhất 1 đoạn văn bản để phân tích.', 400);
      }
      const { analyzed, linkingSpots } = analyzeReadAloudParagraphs(paragraphs);
      return NextResponse.json({ analyzed, linkingSpots }, { headers: { 'Cache-Control': 'no-store' } });
    }

    // 2. Edge Neural TTS with wordBoundaries for karaoke highlight (no Gemini key required)
    if (action === 'tts') {
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      if (!text || text.length > 6000) {
        throw new LearningError('invalid_content', 'Đoạn văn nghe mẫu trống hoặc quá dài.', 400);
      }
      const voiceId =
        typeof body.voiceId === 'string' && EDGE_VOICES.some((v) => v.id === body.voiceId)
          ? body.voiceId
          : DEFAULT_EDGE_VOICE;
      const speed =
        typeof body.speed === 'number' && Number.isFinite(body.speed)
          ? Math.max(0.5, Math.min(1.5, body.speed))
          : 1.0;
      try {
        const result = await synthesizeEdge(text, { voiceId, speed }, { signal: request.signal });
        return NextResponse.json(
          {
            audioBase64: result.audio.toString('base64'),
            mimeType: 'audio/mpeg',
            wordBoundaries: result.wordBoundaries,
          },
          { headers: { 'Cache-Control': 'no-store' } },
        );
      } catch (err) {
        if (err instanceof EdgeSpeechError) {
          throw new LearningError('provider', err.message, 502);
        }
        throw err;
      }
    }

    // Actions below require Gemini key + model
    const key = requestKey(request);
    const model = requestModel(request);

    // 3. OCR image via Gemini Vision
    if (action === 'ocr-image') {
      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
      if (
        !imageBase64 ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)
      ) {
        throw new LearningError(
          'invalid_content',
          'Ảnh chưa hợp lệ. Chỉ hỗ trợ .jpg, .png hoặc .webp (≤ 5 MB).',
          400,
        );
      }
      const out = await generateJSON(
        'Extract ONLY the English reading text from this image verbatim. Preserve original paragraph breaks using blank lines (\\n\\n). Remove page numbers, headers, footers, watermarks, or UI chrome. Do NOT translate, summarize, or invent missing words. Also suggest a short 2-6 word English title.',
        key,
        request.signal,
        {
          type: 'object',
          properties: {
            title: { type: 'string' },
            paragraphs: {
              type: 'array',
              minItems: 1,
              maxItems: 50,
              items: { type: 'string' },
            },
          },
          required: ['title', 'paragraphs'],
          additionalProperties: false,
        },
        35000,
        model,
        undefined,
        6000,
        true,
        { mimeType, data: imageBase64 },
      );

      if (
        !object(out) ||
        !Array.isArray(out.paragraphs) ||
        !out.paragraphs.some((p) => typeof p === 'string' && p.trim().length > 0)
      ) {
        throw new LearningError(
          'invalid_content',
          'Không đọc được chữ tiếng Anh rõ ràng từ ảnh này. Thử ảnh sắc nét hơn.',
          422,
        );
      }

      const paragraphs = (out.paragraphs as unknown[])
        .filter((p): p is string => typeof p === 'string')
        .map((p) => p.trim())
        .filter(Boolean);
      const title =
        typeof out.title === 'string' && out.title.trim()
          ? out.title.trim().slice(0, 120)
          : 'Bài đọc từ ảnh chụp';

      return NextResponse.json(
        { title, paragraphs, text: paragraphs.join('\n\n') },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    // 4. User-proposed linking spot check
    if (action === 'check-linking') {
      const paragraphs = Array.isArray(body.paragraphs)
        ? body.paragraphs.filter((p): p is string => typeof p === 'string')
        : [];
      const phrase = typeof body.phrase === 'string' ? body.phrase.trim() : '';
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      const preferredParagraphIndex =
        typeof body.paragraphIndex === 'number' ? body.paragraphIndex : undefined;

      if (!paragraphs.length || !phrase) {
        throw new LearningError('invalid_content', 'Nhập cụm từ bạn muốn kiểm tra nối âm.', 400);
      }

      const span = findPhraseSpanInParagraphs(paragraphs, phrase, preferredParagraphIndex);
      if (!span) {
        return NextResponse.json(
          {
            isValid: false,
            explanationVi: `Không tìm thấy cụm "${phrase}" trong bài đọc hiện tại. Hãy kiểm tra lại chính tả cụm từ.`,
          },
          { headers: { 'Cache-Control': 'no-store' } },
        );
      }

      const { analyzed } = analyzeReadAloudParagraphs([span.sentence]);
      const snippetTokens = analyzed[0]?.tokens.slice(
        span.wordStartIndex,
        span.wordEndIndex + 1,
      );

      const out = await generateJSON(
        `Evaluate whether the English phrase "${phrase}" inside this sentence has natural connected speech (catenation, intrusion, gemination, elision, assimilation, weak_form, or key ending_sound).
Sentence: "${span.sentence}"
CMUdict tokens: ${JSON.stringify(snippetTokens)}
Learner question: ${question || 'Có nối âm được ở cụm này không?'}

If there is a comma/punctuation pause between the words or linking is unnatural here, set isValid=false and explain clearly in Vietnamese why not to link.
If linking/elision/assimilation is natural here, set isValid=true, choose type, provide pronunciationGuide (e.g. "check‿it‿out"), ipaHint, and concise Vietnamese explanationVi.`,
        key,
        request.signal,
        {
          type: 'object',
          properties: {
            isValid: { type: 'boolean' },
            type: {
              type: 'string',
              enum: [
                'catenation',
                'intrusion',
                'gemination',
                'elision',
                'assimilation',
                'weak_form',
                'ending_sound',
              ],
            },
            ipaHint: { type: 'string' },
            pronunciationGuide: { type: 'string' },
            explanationVi: { type: 'string' },
          },
          required: ['isValid', 'type', 'pronunciationGuide', 'explanationVi'],
          additionalProperties: false,
        },
        25000,
        model,
        undefined,
        1500,
        true,
      );

      if (!object(out) || typeof out.isValid !== 'boolean' || typeof out.explanationVi !== 'string') {
        throw new LearningError('invalid_content', 'Không kiểm tra được điểm nối âm này.', 422);
      }

      if (!out.isValid) {
        return NextResponse.json(
          { isValid: false, explanationVi: out.explanationVi },
          { headers: { 'Cache-Control': 'no-store' } },
        );
      }

      const spot: LinkingSpot = {
        id: `user-${span.paragraphIndex}-${span.wordStartIndex}-${span.wordEndIndex}`,
        paragraphIndex: span.paragraphIndex,
        wordStartIndex: span.wordStartIndex,
        wordEndIndex: span.wordEndIndex,
        phrase,
        type: validateLinkingType(out.type),
        ipaHint: typeof out.ipaHint === 'string' ? out.ipaHint : undefined,
        pronunciationGuide:
          typeof out.pronunciationGuide === 'string' && out.pronunciationGuide.trim()
            ? out.pronunciationGuide.trim()
            : phrase,
        explanationVi: out.explanationVi,
        source: 'user',
      };

      return NextResponse.json(
        { isValid: true, spot, explanationVi: out.explanationVi },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    // 5. Assess audio (2-pass anti-hallucination + optional Engine B/C telemetry)
    if (action === 'assess') {
      const paragraphs = Array.isArray(body.paragraphs)
        ? body.paragraphs.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        : [];
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
      if (!paragraphs.length || !audioBase64 || !mimeType.startsWith('audio/')) {
        throw new LearningError('invalid_content', 'Thiếu đoạn văn hoặc bản thu âm hợp lệ.', 400);
      }

      const engineUsed: ReadAloudEngineId = ['A', 'B', 'C'].includes(String(body.engineUsed))
        ? (body.engineUsed as ReadAloudEngineId)
        : 'A';

      const result = await assessReadAloudAudio(
        {
          paragraphs,
          paragraphOffset: typeof body.paragraphOffset === 'number' ? body.paragraphOffset : 0,
          audioBase64,
          mimeType,
          linkingEnabled: Boolean(body.linkingEnabled),
          linkingSpots: Array.isArray(body.linkingSpots)
            ? (body.linkingSpots as LinkingSpot[])
            : [],
          vadTelemetry: object(body.vadTelemetry)
            ? (body.vadTelemetry as unknown as VadTelemetry)
            : undefined,
          engineUsed,
          gopHints: object(body.gopHints)
            ? (body.gopHints as Parameters<typeof assessReadAloudAudio>[0]['gopHints'])
            : undefined,
          sidecarHints: object(body.sidecarHints)
            ? (body.sidecarHints as Parameters<typeof assessReadAloudAudio>[0]['sidecarHints'])
            : undefined,
        },
        key,
        model,
        request.signal,
      );

      return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    }

    throw new LearningError('invalid_content', 'Hành động không hợp lệ.', 400);
  } catch (error) {
    const err =
      error instanceof LearningError
        ? error
        : new LearningError('provider', 'Chưa xử lý được yêu cầu Read Aloud. Thử lại.', 502);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
