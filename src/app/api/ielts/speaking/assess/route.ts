import { NextResponse } from 'next/server';
import { generateJSON, requestKey } from '@/lib/learning/provider.server';
import { LearningError } from '@/lib/learning/errors';
import { isTextGenerationModel } from '@/constants/skills-models';
import { roundToHalfBand } from '@/lib/ielts/scoring';
import type { IeltsSpeakingAssessment } from '@/types/ielts';

const SPEAKING_ASSESS_SCHEMA = {
  type: 'object',
  properties: {
    criteria: {
      type: 'object',
      properties: {
        fluencyCoherence: {
          type: 'object',
          properties: { band: { type: 'number' }, commentVi: { type: 'string' } },
          required: ['band', 'commentVi'],
        },
        lexicalResource: {
          type: 'object',
          properties: { band: { type: 'number' }, commentVi: { type: 'string' } },
          required: ['band', 'commentVi'],
        },
        grammaticalRange: {
          type: 'object',
          properties: { band: { type: 'number' }, commentVi: { type: 'string' } },
          required: ['band', 'commentVi'],
        },
        pronunciation: {
          type: 'object',
          properties: { band: { type: 'number' }, commentVi: { type: 'string' } },
          required: ['band', 'commentVi'],
        },
      },
      required: ['fluencyCoherence', 'lexicalResource', 'grammaticalRange', 'pronunciation'],
    },
    transcript: { type: 'string' },
    summaryVi: { type: 'string' },
    strengthsVi: { type: 'array', items: { type: 'string' } },
    improvementsVi: { type: 'array', items: { type: 'string' } },
    upgradedResponse: { type: 'string' },
    sampleBand8: { type: 'string' },
  },
  required: [
    'criteria',
    'transcript',
    'summaryVi',
    'strengthsVi',
    'improvementsVi',
    'upgradedResponse',
    'sampleBand8',
  ],
};

function buildFallbackSpeaking(sampleBand8: string, transcript: string, reasonVi: string): IeltsSpeakingAssessment {
  return {
    overallBand: 0,
    criteria: {
      fluencyCoherence: { name: 'Fluency & Coherence', band: 0, commentVi: 'Nghe lại bản thu xem có ngập ngừng kéo dài không.' },
      lexicalResource: { name: 'Lexical Resource', band: 0, commentVi: 'Đối chiếu từ vựng chủ đề trong bài mẫu Band 8.0+.' },
      grammaticalRange: { name: 'Grammatical Range & Accuracy', band: 0, commentVi: 'Kiểm tra chia thì quá khứ/hiện tại và câu phức.' },
      pronunciation: { name: 'Pronunciation', band: 0, commentVi: 'Kiểm tra âm cuối (-s/-ed), trọng âm và ngữ điệu.' },
    },
    transcript,
    summaryVi: reasonVi,
    strengthsVi: [],
    improvementsVi: [],
    upgradedResponse: '',
    sampleBand8,
    isFallback: true,
    assessedAt: Date.now(),
  };
}

export async function POST(request: Request) {
  let body: {
    part?: 1 | 2 | 3 | 'full';
    prompt?: string;
    transcript?: string;
    sampleBand8?: string;
    audio?: { mimeType: string; data: string };
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const prompt = (body.prompt || '').trim();
  const transcript = (body.transcript || '').trim();
  const sampleBand8 = (body.sampleBand8 || '').trim();

  if (!prompt || (!transcript && !body.audio?.data)) {
    return NextResponse.json({ error: 'Cần có bản thu âm hoặc nội dung câu trả lời.' }, { status: 400 });
  }

  if (body.audio?.data && Buffer.from(body.audio.data, 'base64').length > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'File ghi âm vượt quá giới hạn 5 MB.' }, { status: 413 });
  }

  const key = requestKey(request);
  const headerModel = request.headers.get('x-gemini-model') || 'gemini-2.5-flash-lite';
  const model = isTextGenerationModel(headerModel) ? headerModel : 'gemini-2.5-flash-lite';

  if (!key.trim()) {
    return NextResponse.json(
      buildFallbackSpeaking(
        sampleBand8,
        transcript,
        'Chưa cấu hình Gemini API Key trong Cài đặt. Bạn có thể nghe lại bản thu của mình và tham khảo Bài mẫu Band 8.0+ bên dưới.'
      )
    );
  }

  const systemInstruction = `You are a certified IELTS Speaking Examiner using Official Public Band Descriptors.
Evaluate 4 criteria equally (0.0 to 9.0 in 0.5 steps): Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, and Pronunciation.
${body.audio?.data ? 'Listen directly to the audio attachment to transcribe faithfully (including hesitations/repetitions) and judge pronunciation/intonation.' : 'Assess the written transcript faithfully without inventing acoustic claims.'}
Write all feedback (commentVi, summaryVi, strengthsVi, improvementsVi) in clear Vietnamese. Preserve the candidate's real ideas in upgradedResponse at Band 7.5–8.5 level.`;

  const userPrompt = `SPEAKING PART ${body.part ?? 2} PROMPT:
${prompt}
${transcript ? `\nCANDIDATE NOTES / TRANSCRIPT:\n${transcript}\n` : ''}
Return JSON strictly matching the schema.`;

  try {
    const raw = (await generateJSON(
      userPrompt,
      key,
      request.signal,
      SPEAKING_ASSESS_SCHEMA,
      45000,
      model,
      systemInstruction,
      6000,
      true,
      body.audio?.data ? { mimeType: body.audio.mimeType || 'audio/webm', data: body.audio.data } : undefined
    )) as {
      criteria: {
        fluencyCoherence: { band: number; commentVi: string };
        lexicalResource: { band: number; commentVi: string };
        grammaticalRange: { band: number; commentVi: string };
        pronunciation: { band: number; commentVi: string };
      };
      transcript: string;
      summaryVi: string;
      strengthsVi: string[];
      improvementsVi: string[];
      upgradedResponse: string;
      sampleBand8: string;
    };

    const fc = roundToHalfBand(raw.criteria.fluencyCoherence.band);
    const lr = roundToHalfBand(raw.criteria.lexicalResource.band);
    const gra = roundToHalfBand(raw.criteria.grammaticalRange.band);
    const p = roundToHalfBand(raw.criteria.pronunciation.band);
    const overallBand = roundToHalfBand((fc + lr + gra + p) / 4);

    const assessment: IeltsSpeakingAssessment = {
      overallBand,
      criteria: {
        fluencyCoherence: { name: 'Fluency & Coherence', band: fc, commentVi: raw.criteria.fluencyCoherence.commentVi },
        lexicalResource: { name: 'Lexical Resource', band: lr, commentVi: raw.criteria.lexicalResource.commentVi },
        grammaticalRange: { name: 'Grammatical Range & Accuracy', band: gra, commentVi: raw.criteria.grammaticalRange.commentVi },
        pronunciation: { name: 'Pronunciation', band: p, commentVi: raw.criteria.pronunciation.commentVi },
      },
      transcript: raw.transcript || transcript,
      summaryVi: raw.summaryVi,
      strengthsVi: raw.strengthsVi || [],
      improvementsVi: raw.improvementsVi || [],
      upgradedResponse: raw.upgradedResponse || '',
      sampleBand8: raw.sampleBand8 || sampleBand8,
      isFallback: false,
      assessedAt: Date.now(),
    };

    return NextResponse.json(assessment);
  } catch (err) {
    const msg =
      err instanceof LearningError
        ? err.message
        : 'Không thể kết nối AI chấm Speaking lúc này. Đã mở sẵn Bài mẫu Band 8.0+ để bạn tự đối chiếu.';
    return NextResponse.json(buildFallbackSpeaking(sampleBand8, transcript, msg));
  }
}
