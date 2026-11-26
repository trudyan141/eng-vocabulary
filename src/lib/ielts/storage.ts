import type { IeltsAttempt, IeltsDraft, IeltsSkill } from '@/types/ielts';
import { learningStorage, flushLearningStorage, storageReady } from '@/lib/cloud/storage';
import { savePractice, loadPractice, type PracticeDraft } from '@/lib/cloud/practice';
import { syncNow } from '@/lib/cloud/sync';
import { currentScope } from '@/lib/cloud/scope';
import { getRawDB } from '@/services/storage';
import { calculateOverallBand } from './scoring';

const DRAFT_PREFIX = 'ielts_draft_';
const HISTORY_KEY = 'ielts_history';
const TARGET_BAND_KEY = 'ielts_target_band';
const LEGACY_GUEST_HISTORY_KEY = 'coach_ielts_guest_history';

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = learningStorage.getItem(key);
    if (val !== null) return val;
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
    } catch {
      // quota or private mode
    }
  }
}

function removeRaw(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    learningStorage.removeItem(key);
  } catch {}
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function getIeltsDraft(draftId: string): IeltsDraft | null {
  const raw = readRaw(DRAFT_PREFIX + draftId);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.draftId === draftId) {
      return parsed as IeltsDraft;
    }
  } catch {}
  return null;
}

export function saveIeltsDraft(draft: IeltsDraft): void {
  draft.lastSavedAt = Date.now();
  writeRaw(DRAFT_PREFIX + draft.draftId, JSON.stringify(draft));
}

export function clearIeltsDraft(draftId: string): void {
  removeRaw(DRAFT_PREFIX + draftId);
}

export function listIeltsDrafts(): IeltsDraft[] {
  if (typeof window === 'undefined') return [];
  const drafts = new Map<string, IeltsDraft>();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DRAFT_PREFIX)) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw) as IeltsDraft;
          if (parsed?.draftId) drafts.set(parsed.draftId, parsed);
        } catch {}
      }
    }
  } catch {}
  return Array.from(drafts.values()).sort((a, b) => (b.lastSavedAt || 0) - (a.lastSavedAt || 0));
}

export function getIeltsTargetBand(): number {
  const raw = readRaw(TARGET_BAND_KEY);
  const parsed = raw ? Number(raw) : NaN;
  if (Number.isFinite(parsed) && parsed >= 5.0 && parsed <= 9.0) return parsed;
  return 7.0;
}

export function setIeltsTargetBand(band: number): void {
  const clamped = Math.max(5.0, Math.min(9.0, Math.round(band * 2) / 2));
  writeRaw(TARGET_BAND_KEY, String(clamped));
}

export function getIeltsHistory(): IeltsAttempt[] {
  const raw = readRaw(HISTORY_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (Array.isArray(list)) return list as IeltsAttempt[];
  } catch {}
  return [];
}

export function getIeltsAttempt(attemptId: string): IeltsAttempt | null {
  const list = getIeltsHistory();
  return list.find((a) => a.id === attemptId) ?? null;
}

export async function saveIeltsAttempt(attempt: IeltsAttempt): Promise<void> {
  const existing = getIeltsHistory();
  const updated = [attempt, ...existing.filter((a) => a.id !== attempt.id)];
  writeRaw(HISTORY_KEY, JSON.stringify(updated));

  if (currentScope() === 'guest' && typeof window !== 'undefined') {
    try {
      localStorage.setItem(LEGACY_GUEST_HISTORY_KEY, JSON.stringify(updated));
    } catch {}
  }

  // Clear mock draft if this was a mock exam
  if (attempt.kind === 'mock') {
    clearIeltsDraft(`mock:${attempt.testId}`);
  }

  try {
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: `ielts:${attempt.id}`,
        updatedAt: attempt.completedAt || Date.now(),
        feature: 'ielts',
        href:
          attempt.kind === 'mock'
            ? `/ielts/mock/${attempt.testId}/result/${attempt.id}`
            : `/ielts/${attempt.scope === 'full' ? 'mock' : attempt.scope}`,
        title: attempt.testTitle || attempt.testId,
        data: attempt,
      });
      void syncNow().catch(() => {});
    }
  } catch (err) {
    console.warn('[ielts] savePractice cloud sync error:', err);
  }
}

export function getIeltsSkillSummary(history: IeltsAttempt[] = getIeltsHistory()): {
  overallBand: number | null;
  skills: Record<IeltsSkill, number | null>;
  totalAttempts: number;
} {
  const skills: Record<IeltsSkill, number | null> = {
    listening: null,
    reading: null,
    writing: null,
    speaking: null,
  };

  for (const item of history) {
    if (skills.listening === null && typeof item.scores?.listeningBand === 'number' && item.scores.listeningBand > 0) {
      skills.listening = item.scores.listeningBand;
    }
    if (skills.reading === null && typeof item.scores?.readingBand === 'number' && item.scores.readingBand > 0) {
      skills.reading = item.scores.readingBand;
    }
    if (skills.writing === null && typeof item.scores?.writingBand === 'number' && item.scores.writingBand > 0) {
      skills.writing = item.scores.writingBand;
    }
    if (skills.speaking === null && typeof item.scores?.speakingBand === 'number' && item.scores.speakingBand > 0) {
      skills.speaking = item.scores.speakingBand;
    }
    if (
      skills.listening !== null &&
      skills.reading !== null &&
      skills.writing !== null &&
      skills.speaking !== null
    ) {
      break;
    }
  }

  const available = Object.values(skills).filter((v): v is number => v !== null && v > 0);
  const overallBand = available.length > 0 ? calculateOverallBand(available) : null;

  return {
    overallBand,
    skills,
    totalAttempts: history.length,
  };
}

export async function ensureIeltsCloudSynced(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const scope = currentScope();
    if (!scope.startsWith('user:')) return;

    const localList = getIeltsHistory();
    for (const attempt of localList) {
      if (!attempt?.id) continue;
      const key = `ielts:${attempt.id}`;
      const existing = await loadPractice(key);
      if (!existing) {
        await savePractice({
          id: key,
          updatedAt: attempt.completedAt || Date.now(),
          feature: 'ielts',
          href:
            attempt.kind === 'mock'
              ? `/ielts/mock/${attempt.testId}/result/${attempt.id}`
              : `/ielts/${attempt.scope === 'full' ? 'mock' : attempt.scope}`,
          title: attempt.testTitle || attempt.testId,
          data: attempt,
        });
      }
    }

    await syncNow();

    if (storageReady()) {
      const db = await getRawDB();
      const practiceRows = await db.getAllFromIndex('cloudEntities', 'by-scope-kind', [scope, 'practice']);
      const remoteAttempts: IeltsAttempt[] = [];
      for (const row of practiceRows) {
        if (
          row.deleted ||
          !row.key.startsWith('ielts:') ||
          row.key === 'ielts:roadmap' ||
          row.key === 'ielts:mistakes' ||
          row.key.startsWith('ielts:ai_drill')
        ) {
          continue;
        }
        const draft = row.value as PracticeDraft | undefined;
        const attempt = draft?.data as IeltsAttempt | undefined;
        if (attempt && attempt.id && attempt.testId) {
          remoteAttempts.push(attempt);
        }
      }

      if (remoteAttempts.length > 0) {
        const currentLocal = getIeltsHistory();
        const byId = new Map<string, IeltsAttempt>();
        for (const a of currentLocal) {
          if (a?.id) byId.set(a.id, a);
        }
        for (const a of remoteAttempts) {
          byId.set(a.id, a);
        }
        const merged = [...byId.values()].sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
        writeRaw(HISTORY_KEY, JSON.stringify(merged));
      }
    }
  } catch (err) {
    console.warn('[ielts] ensureIeltsCloudSynced error:', err);
  }
}

export async function adoptGuestIeltsData(): Promise<void> {
  if (typeof window === 'undefined' || currentScope() === 'guest') return;
  try {
    const guestRaw = localStorage.getItem(LEGACY_GUEST_HISTORY_KEY);
    if (!guestRaw) return;
    const guestList = JSON.parse(guestRaw);
    if (!Array.isArray(guestList) || !guestList.length) return;

    const currentList = getIeltsHistory();
    const currentIds = new Set(currentList.map((a) => a.id));
    const merged = [...currentList];

    for (const item of guestList as IeltsAttempt[]) {
      if (!currentIds.has(item.id)) {
        merged.push(item);
      }
    }

    writeRaw(HISTORY_KEY, JSON.stringify(merged));
    await flushLearningStorage();
  } catch (e) {
    console.warn('[ielts] adoptGuestIeltsData error:', e);
  }
}
