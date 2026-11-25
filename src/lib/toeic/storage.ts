import type { ToeicDraft, ToeicAttempt } from '@/types/toeic';
import { learningStorage, flushLearningStorage, storageReady } from '@/lib/cloud/storage';
import { syncNow } from '@/lib/cloud/sync';
import { currentScope } from '@/lib/cloud/scope';

const DRAFT_PREFIX = 'toeic_draft_';
const HISTORY_KEY = 'toeic_history';
const LEGACY_GUEST_HISTORY_KEY = 'coach_toeic_guest_history';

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
    // Also save directly to localStorage as immediate offline safeguard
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

export function getToeicDraft(testId: string): ToeicDraft | null {
  const raw = readRaw(DRAFT_PREFIX + testId);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.testId === testId && parsed.answers) {
      return parsed as ToeicDraft;
    }
  } catch {}
  return null;
}

export function saveToeicDraft(draft: ToeicDraft): void {
  draft.lastSavedAt = Date.now();
  writeRaw(DRAFT_PREFIX + draft.testId, JSON.stringify(draft));
}

export function clearToeicDraft(testId: string): void {
  removeRaw(DRAFT_PREFIX + testId);
}

export function getToeicHistory(): ToeicAttempt[] {
  const raw = readRaw(HISTORY_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (Array.isArray(list)) return list as ToeicAttempt[];
  } catch {}
  return [];
}

export async function saveToeicAttempt(attempt: ToeicAttempt): Promise<void> {
  const existing = getToeicHistory();
  // Filter out any existing attempt with same ID, prepend new attempt
  const updated = [attempt, ...existing.filter(a => a.id !== attempt.id)];
  writeRaw(HISTORY_KEY, JSON.stringify(updated));

  // If user is guest, also preserve in guest backup key for seamless future adoption
  if (currentScope() === 'guest' && typeof window !== 'undefined') {
    try {
      localStorage.setItem(LEGACY_GUEST_HISTORY_KEY, JSON.stringify(updated));
    } catch {}
  }

  // Clear draft once attempt is submitted
  clearToeicDraft(attempt.testId);

  try {
    await flushLearningStorage();
    if (currentScope().startsWith('user:')) {
      void syncNow().catch(() => {});
    }
  } catch (err) {
    console.warn('[toeic] flushLearningStorage error:', err);
  }
}

/**
 * Ensures any locally saved TOEIC attempts (including legacy/pre-sync attempts)
 * are promoted into Cloud Storage and immediately synced with Supabase.
 */
export async function ensureToeicCloudSynced(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    if (storageReady() && currentScope().startsWith('user:')) {
      const localRaw = localStorage.getItem(HISTORY_KEY);
      const cloudRaw = learningStorage.getItem(HISTORY_KEY);
      const localList: ToeicAttempt[] = localRaw ? JSON.parse(localRaw) : [];
      const cloudList: ToeicAttempt[] = cloudRaw ? JSON.parse(cloudRaw) : [];

      if (Array.isArray(localList) && localList.length > 0) {
        const cloudIds = new Set(Array.isArray(cloudList) ? cloudList.map(a => a.id) : []);
        const missingFromCloud = localList.filter(a => a && a.id && !cloudIds.has(a.id));
        if (missingFromCloud.length > 0) {
          const merged = [...(Array.isArray(cloudList) ? cloudList : []), ...missingFromCloud]
            .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
          learningStorage.setItem(HISTORY_KEY, JSON.stringify(merged));
          await flushLearningStorage();
        }
      }
      await syncNow();
    }
  } catch (err) {
    console.warn('[toeic] ensureToeicCloudSynced error:', err);
  }
}

export function getToeicAttempt(attemptId: string): ToeicAttempt | null {
  const list = getToeicHistory();
  return list.find(a => a.id === attemptId) || null;
}

/**
 * When guest logs in with Google, adopt guest attempts into user scope
 */
export async function adoptGuestToeicData(): Promise<void> {
  if (typeof window === 'undefined' || currentScope() === 'guest') return;
  try {
    const guestRaw = localStorage.getItem(LEGACY_GUEST_HISTORY_KEY);
    if (!guestRaw) return;
    const guestList = JSON.parse(guestRaw);
    if (!Array.isArray(guestList) || !guestList.length) return;

    const currentList = getToeicHistory();
    const currentIds = new Set(currentList.map(a => a.id));
    const merged = [...currentList];

    for (const item of guestList as ToeicAttempt[]) {
      if (!currentIds.has(item.id)) {
        merged.push(item);
      }
    }

    writeRaw(HISTORY_KEY, JSON.stringify(merged));
    await flushLearningStorage();
  } catch (e) {
    console.warn('[toeic] adoptGuestToeicData error:', e);
  }
}
