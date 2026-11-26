import { learningStorage } from '@/lib/cloud/storage';
import { currentScope } from '@/lib/cloud/scope';
import { savePractice } from '@/lib/cloud/practice';
import { syncNow } from '@/lib/cloud/sync';
import type {
  IeltsGrammarQuizItem,
  IeltsPersonalStory,
  IeltsPlacementTestSet,
  IeltsRoadmapProgress,
  IeltsRoadmapStageId,
} from '@/types/ielts';

const ROADMAP_KEY = 'ielts_roadmap_progress';
const STORIES_KEY = 'ielts_story_vault';

const DEFAULT_PROGRESS: IeltsRoadmapProgress = {
  startingStage: null,
  dailyMinutes: 60,
  targetBand: 6.5,
  completedTaskIds: [],
  completedGrammarLessonIds: [],
  grammarQuizAnswers: {},
  updatedAt: 0,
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

export function getIeltsRoadmapProgress(): IeltsRoadmapProgress {
  const raw = readRaw(ROADMAP_KEY);
  if (!raw) return { ...DEFAULT_PROGRESS };
  try {
    const parsed = JSON.parse(raw) as Partial<IeltsRoadmapProgress>;
    return {
      startingStage: parsed.startingStage ?? null,
      dailyMinutes:
        parsed.dailyMinutes === 30 || parsed.dailyMinutes === 120 ? parsed.dailyMinutes : 60,
      targetBand: typeof parsed.targetBand === 'number' ? parsed.targetBand : 6.5,
      completedTaskIds: Array.isArray(parsed.completedTaskIds) ? parsed.completedTaskIds : [],
      completedGrammarLessonIds: Array.isArray(parsed.completedGrammarLessonIds)
        ? parsed.completedGrammarLessonIds
        : [],
      grammarQuizAnswers:
        parsed.grammarQuizAnswers && typeof parsed.grammarQuizAnswers === 'object'
          ? parsed.grammarQuizAnswers
          : {},
      lastPlacementSetId: parsed.lastPlacementSetId,
      lastPlacementScore: parsed.lastPlacementScore,
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveIeltsRoadmapProgress(progress: IeltsRoadmapProgress): Promise<void> {
  const next = { ...progress, updatedAt: Date.now() };
  writeRaw(ROADMAP_KEY, JSON.stringify(next));
  try {
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: 'ielts:roadmap',
        updatedAt: next.updatedAt,
        feature: 'ielts',
        href: '/ielts/roadmap',
        title: 'Lộ trình IELTS từ số 0',
        data: next,
      });
      void syncNow().catch(() => {});
    }
  } catch {}
}

export async function toggleRoadmapTask(taskId: string): Promise<IeltsRoadmapProgress> {
  const current = getIeltsRoadmapProgress();
  const exists = current.completedTaskIds.includes(taskId);
  const completedTaskIds = exists
    ? current.completedTaskIds.filter((id) => id !== taskId)
    : [...current.completedTaskIds, taskId];
  const next: IeltsRoadmapProgress = { ...current, completedTaskIds, updatedAt: Date.now() };
  await saveIeltsRoadmapProgress(next);
  return next;
}

export async function selectStartingStage(stage: IeltsRoadmapStageId): Promise<IeltsRoadmapProgress> {
  const current = getIeltsRoadmapProgress();
  const next: IeltsRoadmapProgress = { ...current, startingStage: stage, updatedAt: Date.now() };
  await saveIeltsRoadmapProgress(next);
  return next;
}

export async function recordGrammarQuizAnswer(params: {
  lessonId: string;
  quizIdx: number;
  answerKey: 'A' | 'B' | 'C';
  lessonQuizzes: IeltsGrammarQuizItem[];
  totalGrammarLessons: number;
}): Promise<IeltsRoadmapProgress> {
  const current = getIeltsRoadmapProgress();
  const prevAnswers = current.grammarQuizAnswers ?? {};
  const nextAnswers: Record<string, 'A' | 'B' | 'C'> = {
    ...prevAnswers,
    [`${params.lessonId}:${params.quizIdx}`]: params.answerKey,
  };

  const allCorrect =
    params.lessonQuizzes.length > 0 &&
    params.lessonQuizzes.every((qz, idx) => nextAnswers[`${params.lessonId}:${idx}`] === qz.correctKey);

  const prevDoneLessons = current.completedGrammarLessonIds ?? [];
  const completedGrammarLessonIds =
    allCorrect && !prevDoneLessons.includes(params.lessonId)
      ? [...prevDoneLessons, params.lessonId]
      : prevDoneLessons;

  let completedTaskIds = current.completedTaskIds;
  if (
    completedGrammarLessonIds.length >= params.totalGrammarLessons &&
    !completedTaskIds.includes('s0-grammar')
  ) {
    completedTaskIds = [...completedTaskIds, 's0-grammar'];
  }

  const next: IeltsRoadmapProgress = {
    ...current,
    grammarQuizAnswers: nextAnswers,
    completedGrammarLessonIds,
    completedTaskIds,
    updatedAt: Date.now(),
  };
  await saveIeltsRoadmapProgress(next);
  return next;
}

export async function resetGrammarLessonAnswers(lessonId: string): Promise<IeltsRoadmapProgress> {
  const current = getIeltsRoadmapProgress();
  const nextAnswers: Record<string, 'A' | 'B' | 'C'> = {};
  for (const [k, v] of Object.entries(current.grammarQuizAnswers ?? {})) {
    if (!k.startsWith(`${lessonId}:`)) nextAnswers[k] = v;
  }
  const next: IeltsRoadmapProgress = {
    ...current,
    grammarQuizAnswers: nextAnswers,
    updatedAt: Date.now(),
  };
  await saveIeltsRoadmapProgress(next);
  return next;
}

export function mapPlacementScoreToStage(correct: number, total: number): IeltsRoadmapStageId {
  const ratio = total > 0 ? correct / total : 0;
  if (ratio < 0.42) return 'stage0'; // 0-4 / 12
  if (ratio < 0.67) return 'stage1'; // 5-7 / 12
  if (ratio < 0.85) return 'stage2'; // 8-10 / 12
  return 'stage3'; // 11-12 / 12
}

/**
 * Picks a random 12-question test set from the 10-set (120-question) bank,
 * avoiding immediately repeating the previous test set.
 */
export function pickRandomPlacementSet(
  bank: IeltsPlacementTestSet[],
  previousSetId?: string,
  rng: () => number = Math.random
): IeltsPlacementTestSet {
  const candidates =
    bank.length > 1 && previousSetId ? bank.filter((s) => s.id !== previousSetId) : bank;
  const idx = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[idx];
}

export function getPersonalStories(): IeltsPersonalStory[] {
  const raw = readRaw(STORIES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IeltsPersonalStory[]) : [];
  } catch {
    return [];
  }
}

export function savePersonalStory(story: IeltsPersonalStory): IeltsPersonalStory[] {
  const list = getPersonalStories();
  const updated = [story, ...list.filter((s) => s.id !== story.id)];
  writeRaw(STORIES_KEY, JSON.stringify(updated));
  return updated;
}

export function deletePersonalStory(id: string): IeltsPersonalStory[] {
  const updated = getPersonalStories().filter((s) => s.id !== id);
  writeRaw(STORIES_KEY, JSON.stringify(updated));
  return updated;
}
