import { NextResponse } from 'next/server';
import { generateJSON, requestKey } from '@/lib/learning/provider.server';
import { LearningError } from '@/lib/learning/errors';
import { isTextGenerationModel } from '@/constants/skills-models';
import { countWords, roundToHalfBand } from '@/lib/ielts/scoring';
import type { IeltsWritingAssessment } from '@/types/ielts';

const WRITING_ASSESS_SCHEMA = {
  type: 'object',
  properties: {
    criteria: {
      type: 'object',
      properties: {
        taskResponse: {
          type: 'object',
          properties: {
            band: { type: 'number' },
            commentVi: { type: 'string' },
            evidence: { type: 'array', items: { type: 'string' } },
          },
          required: ['band', 'commentVi'],
        },
        coherenceCohesion: {
          type: 'object',
          properties: {
            band: { type: 'number' },
            commentVi: { type: 'string' },
            evidence: { type: 'array', items: { type: 'string' } },
          },
          required: ['band', 'commentVi'],
        },
        lexicalResource: {
          type: 'object',
          properties: {
            band: { type: 'number' },
            commentVi: { type: 'string' },
            evidence: { type: 'array', items: { type: 'string' } },
          },
          required: ['band', 'commentVi'],
        },
        grammaticalRange: {
          type: 'object',
          properties: {
            band: { type: 'number' },
            commentVi: { type: 'string' },
            evidence: { type: 'array', items: { type: 'string' } },
          },
          required: ['band', 'commentVi'],
        },
      },
      required: ['taskResponse', 'coherenceCohesion', 'lexicalResource', 'grammaticalRange'],
    },
    wordCountPenalty: { type: 'string' },
    templateAlert: { type: 'string' },
    summaryVi: { type: 'string' },
    corrections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          original: { type: 'string' },
          improved: { type: 'string' },
          reasonVi: { type: 'string' },
        },
        required: ['original', 'improved', 'reasonVi'],
      },
    },
    lexicalUpgrades: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          basic: { type: 'string' },
          upgraded: { type: 'string' },
          meaningVi: { type: 'string' },
        },
        required: ['basic', 'upgraded', 'meaningVi'],
      },
    },
    modelEssayBand8: { type: 'string' },
  },
  required: [
    'criteria',
    'summaryVi',
    'corrections',
    'lexicalUpgrades',
    'modelEssayBand8',
  ],
};

function buildFallbackAssessment(modelEssayBand8: string, reasonVi: string): IeltsWritingAssessment {
  return {
    overallBand: 0,
    criteria: {
      taskResponse: { name: 'Task Achievement / Response', band: 0, commentVi: 'Chưa chấm AI — đối chiếu bài mẫu bên dưới.' },
      coherenceCohesion: { name: 'Coherence & Cohesion', band: 0, commentVi: 'Kiểm tra bố cục 4 đoạn & từ nối tự nhiên.' },
      lexicalResource: { name: 'Lexical Resource', band: 0, commentVi: 'Đối chiếu collocations Band 8.0+ trong bài mẫu.' },
      grammaticalRange: { name: 'Grammatical Range & Accuracy', band: 0, commentVi: 'Tự soát lỗi chia thì, mạo từ và câu phức.' },
    },
    summaryVi: reasonVi,
    corrections: [],
    lexicalUpgrades: [],
    modelEssayBand8,
    isFallback: true,
    assessedAt: Date.now(),
  };
}

export async function POST(request: Request) {
  let body: {
    taskNumber?: 1 | 2;
    prompt?: string;
    visualSummary?: string;
    essayText?: string;
    modelEssayBand8?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const taskNumber = body.taskNumber === 1 ? 1 : 2;
  const prompt = (body.prompt || '').trim();
  const essayText = (body.essayText || '').trim();
  const fallbackModel = (body.modelEssayBand8 || '').trim();

  if (!prompt || !essayText) {
    return NextResponse.json({ error: 'Thiếu đề bài hoặc nội dung bài viết.' }, { status: 400 });
  }

  const words = countWords(essayText);
  const minWords = taskNumber === 1 ? 150 : 250;
  const key = requestKey(request);
  const headerModel = request.headers.get('x-gemini-model') || 'gemini-2.5-flash-lite';
  const model = isTextGenerationModel(headerModel) ? headerModel : 'gemini-2.5-flash-lite';

  if (!key.trim()) {
    return NextResponse.json(
      buildFallbackAssessment(
        fallbackModel,
        'Chưa cấu hình Gemini API Key trong Cài đặt. Bài viết đã được lưu cục bộ và mở sẵn Bài mẫu Band 8.0+ để bạn tự đối chiếu.'
      )
    );
  }

  const systemInstruction = `You are a certified IELTS Academic Writing Examiner following Official Public Band Descriptors.
Rules:
1. Extract actual evidence from the candidate's essay BEFORE scoring. Never invent quotes not present in the essay.
2. Anti-length & anti-template bias: memorized filler phrases without task relevance MUST NOT score above 6.0 on Task Response/Cohesion.
3. Word count rule: Task ${taskNumber} requires at least ${minWords} words (candidate wrote ${words} words). If under-length, apply Task ceiling <= 5.5 and explain in wordCountPenalty.
4. Task 1 must have a clear Overview and objective data comparisons (no personal opinion). Task 2 must address all parts of the prompt.
5. Score each criterion from 0.0 to 9.0 in 0.5 increments. Write all explanations (commentVi, summaryVi, reasonVi, meaningVi) in clear, constructive Vietnamese.`;

  const userPrompt = `TASK ${taskNumber} PROMPT:
${prompt}
${body.visualSummary ? `\nCHART/DATA SUMMARY:\n${body.visualSummary}\n` : ''}
CANDIDATE ESSAY (${words} words):
${essayText}

Evaluate strictly and return JSON matching the schema.`;

  try {
    const raw = (await generateJSON(
      userPrompt,
      key,
      request.signal,
      WRITING_ASSESS_SCHEMA,
      45000,
      model,
      systemInstruction,
      8000,
      true
    )) as {
      criteria: {
        taskResponse: { band: number; commentVi: string; evidence?: string[] };
        coherenceCohesion: { band: number; commentVi: string; evidence?: string[] };
        lexicalResource: { band: number; commentVi: string; evidence?: string[] };
        grammaticalRange: { band: number; commentVi: string; evidence?: string[] };
      };
      wordCountPenalty?: string;
      templateAlert?: string;
      summaryVi: string;
      corrections: { original: string; improved: string; reasonVi: string }[];
      lexicalUpgrades: { basic: string; upgraded: string; meaningVi: string }[];
      modelEssayBand8: string;
    };

    const tr = roundToHalfBand(raw.criteria.taskResponse.band);
    const cc = roundToHalfBand(raw.criteria.coherenceCohesion.band);
    const lr = roundToHalfBand(raw.criteria.lexicalResource.band);
    const gra = roundToHalfBand(raw.criteria.grammaticalRange.band);
    const overallBand = roundToHalfBand((tr + cc + lr + gra) / 4);

    const assessment: IeltsWritingAssessment = {
      overallBand,
      criteria: {
        taskResponse: {
          name: taskNumber === 1 ? 'Task Achievement' : 'Task Response',
          band: tr,
          commentVi: raw.criteria.taskResponse.commentVi,
          evidence: raw.criteria.taskResponse.evidence,
        },
        coherenceCohesion: {
          name: 'Coherence & Cohesion',
          band: cc,
          commentVi: raw.criteria.coherenceCohesion.commentVi,
          evidence: raw.criteria.coherenceCohesion.evidence,
        },
        lexicalResource: {
          name: 'Lexical Resource',
          band: lr,
          commentVi: raw.criteria.lexicalResource.commentVi,
          evidence: raw.criteria.lexicalResource.evidence,
        },
        grammaticalRange: {
          name: 'Grammatical Range & Accuracy',
          band: gra,
          commentVi: raw.criteria.grammaticalRange.commentVi,
          evidence: raw.criteria.grammaticalRange.evidence,
        },
      },
      wordCountPenalty:
        raw.wordCountPenalty || (words < minWords ? `Bài viết mới đạt ${words}/${minWords} từ tối thiểu.` : undefined),
      templateAlert: raw.templateAlert || undefined,
      summaryVi: raw.summaryVi,
      corrections: (raw.corrections || []).slice(0, 8),
      lexicalUpgrades: (raw.lexicalUpgrades || []).slice(0, 8),
      modelEssayBand8: raw.modelEssayBand8 || fallbackModel,
      isFallback: false,
      assessedAt: Date.now(),
    };

    return NextResponse.json(assessment);
  } catch (err) {
    const msg =
      err instanceof LearningError
        ? err.message
        : 'Không thể kết nối AI chấm bài lúc này. Đã mở sẵn Bài mẫu Band 8.0+ để bạn tham khảo.';
    return NextResponse.json(buildFallbackAssessment(fallbackModel, msg));
  }
}
