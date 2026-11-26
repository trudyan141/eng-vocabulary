import { learningStorage } from '@/lib/cloud/storage';
import { currentScope } from '@/lib/cloud/scope';
import { savePractice } from '@/lib/cloud/practice';
import { syncNow } from '@/lib/cloud/sync';
import { gradeObjectiveQuestion } from './scoring';
import { getIeltsHistory, getIeltsTargetBand } from './storage';
import type {
  IeltsAnswerValue,
  IeltsMistakeEntry,
  IeltsMistakeReason,
  IeltsQuestion,
  IeltsQuestionType,
} from '@/types/ielts';

const MISTAKES_KEY = 'ielts_mistakes';

export const MISTAKE_REASON_LABELS: Record<IeltsMistakeReason, string> = {
  tfng_vs_ng: 'Nhầm FALSE vs NOT GIVEN',
  missed_paraphrase: 'Không nhận ra Paraphrase',
  wrong_paragraph: 'Định vị nhầm đoạn văn',
  word_limit_spelling: 'Sai chính tả / Vượt giới hạn từ',
  listening_distractor: 'Dính bẫy Distractor tự sửa',
  listening_speed: 'Nghe không kịp tốc độ',
  vocab_gap: 'Thiếu từ vựng chủ đề',
};

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = learningStorage.getItem(key);
    if (v !== null) return v;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    learningStorage.setItem(key, value);
    localStorage.setItem(key, value);
  } catch {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
}

export function getIeltsMistakes(): IeltsMistakeEntry[] {
  const raw = readRaw(MISTAKES_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (Array.isArray(list)) return list as IeltsMistakeEntry[];
  } catch {}
  return [];
}

async function persistMistakes(list: IeltsMistakeEntry[]): Promise<void> {
  writeRaw(MISTAKES_KEY, JSON.stringify(list));
  try {
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: 'ielts:mistakes',
        updatedAt: Date.now(),
        feature: 'ielts',
        href: '/ielts/mistakes',
        title: 'Sổ Tay Lỗi Sai IELTS',
        data: list,
      });
      void syncNow().catch(() => {});
    }
  } catch {}
}

function inferDefaultReason(skill: 'listening' | 'reading', qType: IeltsQuestionType): IeltsMistakeReason {
  if (qType === 'tfng' || qType === 'ynng') return 'tfng_vs_ng';
  if (qType === 'gap_fill' || qType === 'short_answer') {
    return skill === 'listening' ? 'listening_distractor' : 'word_limit_spelling';
  }
  if (qType === 'matching_headings' || qType === 'matching_info') return 'wrong_paragraph';
  return 'missed_paraphrase';
}

export async function recordMistakesFromSection(params: {
  skill: 'listening' | 'reading';
  sourceId: string;
  sourceTitle: string;
  questions: IeltsQuestion[];
  answers: Record<number, IeltsAnswerValue>;
}): Promise<IeltsMistakeEntry[]> {
  const existing = getIeltsMistakes();
  const byId = new Map<string, IeltsMistakeEntry>(existing.map((m) => [m.id, m]));
  const now = Date.now();

  for (const q of params.questions) {
    const rawAns = params.answers[q.questionNumber];
    const ok = gradeObjectiveQuestion(q, rawAns);
    const mistakeId = `${params.skill}:${params.sourceId}:q${q.questionNumber}`;
    if (ok) continue;

    const formattedUser = Array.isArray(rawAns)
      ? rawAns.join(', ')
      : rawAns?.trim() || '(Bỏ trống)';
    const prev = byId.get(mistakeId);
    byId.set(mistakeId, {
      id: mistakeId,
      skill: params.skill,
      sourceId: params.sourceId,
      sourceTitle: params.sourceTitle,
      questionNumber: q.questionNumber,
      questionType: q.type,
      prompt: q.prompt,
      userAnswer: formattedUser,
      correctAnswers: q.correctAnswers,
      explanationVi: q.explanationVi,
      translationVi: q.translationVi,
      evidenceQuote: q.evidenceQuote,
      evidenceParagraph: q.evidenceParagraph,
      reason: prev?.reason ?? inferDefaultReason(params.skill, q.type),
      resolved: false,
      failCount: (prev?.failCount ?? 0) + 1,
      lastFailedAt: now,
    });
  }

  const next = Array.from(byId.values()).sort((a, b) => b.lastFailedAt - a.lastFailedAt);
  await persistMistakes(next);
  return next;
}

export async function updateMistakeReason(
  mistakeId: string,
  reason: IeltsMistakeReason
): Promise<IeltsMistakeEntry[]> {
  const next = getIeltsMistakes().map((m) => (m.id === mistakeId ? { ...m, reason } : m));
  await persistMistakes(next);
  return next;
}

export async function setMistakeResolved(
  mistakeId: string,
  resolved: boolean
): Promise<IeltsMistakeEntry[]> {
  const now = Date.now();
  const next = getIeltsMistakes().map((m) =>
    m.id === mistakeId ? { ...m, resolved, resolvedAt: resolved ? now : undefined } : m
  );
  await persistMistakes(next);
  return next;
}

/**
 * Aggregates cumulative question-type accuracy across saved Listening & Reading attempts
 * to power the Mistake Radar on /ielts Hub.
 */
export function getCumulativeQuestionTypeRadar(history = getIeltsHistory()): {
  type: IeltsQuestionType;
  correct: number;
  total: number;
  percentage: number;
}[] {
  const map = new Map<IeltsQuestionType, { correct: number; total: number }>();
  for (const att of history) {
    const stats = [...(att.readingTypeStats ?? []), ...(att.listeningTypeStats ?? [])];
    for (const s of stats) {
      const cur = map.get(s.type) ?? { correct: 0, total: 0 };
      cur.correct += s.correct;
      cur.total += s.total;
      map.set(s.type, cur);
    }
  }
  return Array.from(map.entries())
    .map(([type, v]) => ({
      type,
      correct: v.correct,
      total: v.total,
      percentage: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0,
    }))
    .sort((a, b) => a.percentage - b.percentage);
}

/**
 * Builds an anonymized, credential-free JSON export of IELTS progress, mistakes, and history.
 */
export function exportIeltsBackupJson(): string {
  const payload = {
    version: 1,
    exportedAt: Date.now(),
    targetBand: getIeltsTargetBand(),
    history: getIeltsHistory(),
    mistakes: getIeltsMistakes(),
  };
  return JSON.stringify(payload, null, 2);
}
