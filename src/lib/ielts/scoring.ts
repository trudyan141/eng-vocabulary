import type {
  IeltsAnswerValue,
  IeltsQuestion,
  IeltsQuestionType,
  IeltsQuestionTypeStat,
} from '@/types/ielts';

/**
 * Official IELTS Listening 40-question raw score -> Band 0.0–9.0 mapping.
 */
export function getListeningBandScore(rawCorrect: number): number {
  const c = Math.max(0, Math.min(40, Math.round(rawCorrect)));
  if (c >= 39) return 9.0;
  if (c >= 37) return 8.5;
  if (c >= 35) return 8.0;
  if (c >= 32) return 7.5;
  if (c >= 30) return 7.0;
  if (c >= 26) return 6.5;
  if (c >= 23) return 6.0;
  if (c >= 20) return 5.5;
  if (c >= 16) return 5.0;
  if (c >= 13) return 4.5;
  if (c >= 10) return 4.0;
  if (c >= 7) return 3.5;
  if (c >= 5) return 3.0;
  if (c >= 3) return 2.5;
  if (c >= 1) return 2.0;
  return 0.0;
}

/**
 * Official IELTS Academic Reading 40-question raw score -> Band 0.0–9.0 mapping.
 */
export function getAcademicReadingBandScore(rawCorrect: number): number {
  const c = Math.max(0, Math.min(40, Math.round(rawCorrect)));
  if (c >= 39) return 9.0;
  if (c >= 37) return 8.5;
  if (c >= 35) return 8.0;
  if (c >= 33) return 7.5;
  if (c >= 30) return 7.0;
  if (c >= 27) return 6.5;
  if (c >= 23) return 6.0;
  if (c >= 19) return 5.5;
  if (c >= 15) return 5.0;
  if (c >= 13) return 4.5;
  if (c >= 10) return 4.0;
  if (c >= 8) return 3.5;
  if (c >= 6) return 3.0;
  if (c >= 4) return 2.5;
  if (c >= 1) return 2.0;
  return 0.0;
}

/**
 * Official IELTS rounding rule:
 * - Fraction < 0.25 rounds down to .0
 * - 0.25 <= fraction < 0.75 rounds to .5
 * - Fraction >= 0.75 rounds up to next whole band
 */
export function roundToHalfBand(score: number): number {
  if (!Number.isFinite(score) || score <= 0) return 0;
  const clamped = Math.max(0, Math.min(9, score));
  const whole = Math.floor(clamped);
  const frac = clamped - whole;
  if (frac < 0.25) return whole;
  if (frac < 0.75) return whole + 0.5;
  return Math.min(9.0, whole + 1.0);
}

/**
 * Official IELTS Writing weighting: Task 2 counts twice as much as Task 1.
 */
export function calculateWritingBand(task1Band: number, task2Band: number): number {
  const avg = (task1Band + 2 * task2Band) / 3;
  return roundToHalfBand(avg);
}

/**
 * Overall Band Score: average of completed skill bands, rounded to nearest 0.5.
 */
export function calculateOverallBand(skillBands: number[]): number {
  const valid = skillBands.filter((b) => Number.isFinite(b) && b > 0);
  if (valid.length === 0) return 0;
  const sum = valid.reduce((acc, b) => acc + b, 0);
  return roundToHalfBand(sum / valid.length);
}

/**
 * Normalizes a text answer for IELTS Gap Fill / Short Answer / TFNG / MCQ comparison.
 */
export function normalizeIeltsTextAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/^[.,;:!?'"()[\]]+|[.,;:!?'"()[\]]+$/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Counts words in an English essay or gap-fill response.
 */
export function countWords(input: string): number {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Checks whether a gap-fill/short-answer input respects IELTS word & number limits.
 */
export function isWithinWordLimit(
  input: string,
  maxWords?: number,
  allowNumber = true
): { valid: boolean; wordCount: number; numberCount: number; reason?: string } {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  let wordCount = 0;
  let numberCount = 0;

  for (const token of tokens) {
    const cleaned = token.replace(/^[.,;:!?'"()[\]]+|[.,;:!?'"()[\]]+$/g, '');
    if (!cleaned) continue;
    if (/^\d+([.,:/-]\d+)*(st|nd|rd|th)?$/i.test(cleaned)) {
      numberCount += 1;
    } else {
      wordCount += 1;
    }
  }

  if (!allowNumber && numberCount > 0) {
    return {
      valid: false,
      wordCount,
      numberCount,
      reason: 'Không được phép dùng chữ số cho câu này.',
    };
  }

  if (typeof maxWords === 'number' && maxWords > 0 && wordCount > maxWords) {
    return {
      valid: false,
      wordCount,
      numberCount,
      reason: `Vượt giới hạn tối đa ${maxWords} từ (đang nhập ${wordCount} từ).`,
    };
  }

  return { valid: true, wordCount, numberCount };
}

/**
 * Grades a single objective IELTS question (Listening or Reading).
 */
export function gradeObjectiveQuestion(
  question: IeltsQuestion,
  userAnswer: IeltsAnswerValue | undefined
): boolean {
  if (userAnswer === undefined || userAnswer === null) return false;

  if (question.type === 'mcq_multi') {
    const userArr = Array.isArray(userAnswer)
      ? userAnswer.map(normalizeIeltsTextAnswer).filter(Boolean)
      : normalizeIeltsTextAnswer(userAnswer)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const uniqueUser = Array.from(new Set(userArr)).sort();
    const expected = Array.from(
      new Set(question.correctAnswers.map(normalizeIeltsTextAnswer).filter(Boolean))
    ).sort();
    if (uniqueUser.length === 0 || uniqueUser.length !== expected.length) return false;
    return uniqueUser.every((val, idx) => val === expected[idx]);
  }

  const rawUser = Array.isArray(userAnswer) ? userAnswer[0] ?? '' : userAnswer;
  const normalizedUser = normalizeIeltsTextAnswer(rawUser);
  if (!normalizedUser) return false;

  if (question.maxWords && !isWithinWordLimit(rawUser, question.maxWords, question.allowNumber ?? true).valid) {
    return false;
  }

  return question.correctAnswers.some(
    (ans) => normalizeIeltsTextAnswer(ans) === normalizedUser
  );
}

/**
 * Grades all questions in a Listening or Reading section and aggregates stats by question type.
 */
export function gradeObjectiveSection(
  questions: IeltsQuestion[],
  answers: Record<number, IeltsAnswerValue>
): {
  correct: number;
  total: number;
  percentage: number;
  byType: IeltsQuestionTypeStat[];
} {
  let correct = 0;
  const total = questions.length;
  const typeMap = new Map<IeltsQuestionType, { correct: number; total: number }>();

  for (const q of questions) {
    const entry = typeMap.get(q.type) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (gradeObjectiveQuestion(q, answers[q.questionNumber])) {
      correct += 1;
      entry.correct += 1;
    }
    typeMap.set(q.type, entry);
  }

  const byType: IeltsQuestionTypeStat[] = Array.from(typeMap.entries()).map(
    ([type, stat]) => ({
      type,
      correct: stat.correct,
      total: stat.total,
      percentage: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    })
  );

  return {
    correct,
    total,
    percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
    byType,
  };
}
