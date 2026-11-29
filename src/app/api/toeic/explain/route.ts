import { NextResponse } from 'next/server';
import { boundedBody, generateJSON, requestKey, requestModel } from '@/lib/learning/provider.server';
import { LearningError, failure } from '@/lib/learning/errors';

const EXPLAIN_SCHEMA: Record<string, unknown> = {
  type: 'object',
  required: ['explanationVi'],
  properties: {
    explanationVi: { type: 'string' },
    trapNoteVi: { type: 'string' }
  }
};

export async function POST(request: Request) {
  try {
    const body = await boundedBody(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new LearningError('invalid_content', 'Thiếu dữ liệu câu hỏi cần giải thích.', 400);
    }

    const b = body as Record<string, unknown>;
    const part = Number(b.part);
    const questionNumber = Number(b.questionNumber);
    const questionText = typeof b.questionText === 'string' ? b.questionText.slice(0, 1000) : '';
    const transcript = typeof b.transcript === 'string' ? b.transcript.slice(0, 4000) : '';
    const passageText = typeof b.passageText === 'string' ? b.passageText.slice(0, 8000) : '';
    const correctAnswer = typeof b.correctAnswer === 'string' ? b.correctAnswer : '';
    const userAnswer = typeof b.userAnswer === 'string' ? b.userAnswer : '';
    const options = Array.isArray(b.options) ? b.options.slice(0, 4) : [];

    if (!Number.isInteger(part) || part < 1 || part > 7 || !correctAnswer) {
      throw new LearningError('invalid_content', 'Thông tin câu hỏi TOEIC không hợp lệ.', 400);
    }

    const payload = {
      part,
      questionNumber,
      questionText,
      options,
      correctAnswer,
      userAnswer: userAnswer || undefined,
      transcript: transcript || undefined,
      passageText: passageText || undefined
    };

    const prompt = `Bạn là giáo viên luyện thi TOEIC chuyên nghiệp. Hãy giải thích thật rõ ràng, ngắn gọn và dễ hiểu bằng tiếng Việt vì sao chọn đáp án (${correctAnswer}) cho câu TOEIC Part ${part} dưới đây.

Yêu cầu:
- explanationVi: Nêu rõ bằng chứng từ transcript/đoạn văn (trích ngắn cụm tiếng Anh + dịch nghĩa) hoặc quy tắc ngữ pháp/từ vựng/từ loại (với Part 5, 6), giải thích logic suy ra đáp án (${correctAnswer}).
- trapNoteVi: Giải thích ngắn gọn vì sao các đáp án nhiễu (đặc biệt là lựa chọn của người học nếu chọn sai: ${userAnswer || 'không có'}) bị sai / bẫy đề thi là gì.
- Viết tiếng Việt tự nhiên, súc tích, không lan man.

Dữ liệu câu hỏi (JSON):
${JSON.stringify(payload)}`;

    const result = (await generateJSON(
      prompt,
      requestKey(request),
      request.signal,
      EXPLAIN_SCHEMA,
      30000,
      requestModel(request),
      'You are an accurate TOEIC instructor explaining why the correct answer is right in Vietnamese. Return valid JSON matching schema.',
      2048,
      true
    )) as { explanationVi?: string; trapNoteVi?: string };

    const explanationVi = typeof result?.explanationVi === 'string' ? result.explanationVi.trim() : '';
    const trapNoteVi = typeof result?.trapNoteVi === 'string' ? result.trapNoteVi.trim() : '';
    if (!explanationVi) {
      throw new LearningError('invalid_content', 'AI chưa trả về lời giải thích hợp lệ. Thử lại nhé.', 422);
    }

    const combined = trapNoteVi ? `${explanationVi}\n\nBẫy & loại trừ: ${trapNoteVi}` : explanationVi;
    return NextResponse.json(
      { success: true, explanation: combined },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const e = failure(error);
    return NextResponse.json(
      { success: false, error: e.message, code: e.code, ...(e.retryAfter ? { retryAfter: e.retryAfter } : {}) },
      { status: e.status }
    );
  }
}
