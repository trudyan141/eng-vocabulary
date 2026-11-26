import type { ToeicDraft, ToeicAttempt } from '@/types/toeic';
import { learningStorage, flushLearningStorage, storageReady } from '@/lib/cloud/storage';
import { savePractice, loadPractice, type PracticeDraft } from '@/lib/cloud/practice';
import { syncNow } from '@/lib/cloud/sync';
import { currentScope } from '@/lib/cloud/scope';
import { entityId } from '@/lib/cloud/types';
import { getRawDB } from '@/services/storage';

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
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: `toeic:${attempt.id}`,
        updatedAt: attempt.completedAt || Date.now(),
        feature: 'toeic',
        href: `/toeic/${attempt.testId}/result/${attempt.id}`,
        title: attempt.testTitle || attempt.testId,
        data: attempt,
      });
      void syncNow().catch(() => {});
    }
  } catch (err) {
    console.warn('[toeic] savePractice cloud sync error:', err);
  }
}

/**
 * Purges any stuck invalid legacy 'toeic_history'/'toeic_draft_*' outbox rows,
 * promotes local TOEIC attempts into valid `kind: 'practice'` cloud entities,
 * syncs with Supabase, and projects remote attempts back into local history.
 */
export async function ensureToeicCloudSynced(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const scope = currentScope();
    if (!scope.startsWith('user:')) return;

    // 1. Clean up any stuck 'local' toeic_history / toeic_draft_* outbox jobs
    // that would otherwise trigger `invalid_learning_key` in Supabase RPC.
    try {
      const db = await getRawDB();
      const outboxJobs = await db.getAllFromIndex('cloudOutbox', 'by-scope', scope);
      const badJobs = outboxJobs.filter(
        j => j.kind === 'local' && (j.key === HISTORY_KEY || j.key.startsWith(DRAFT_PREFIX))
      );
      if (badJobs.length > 0) {
        const tx = db.transaction('cloudOutbox', 'readwrite');
        for (const job of badJobs) {
          await tx.store.delete(job.id);
        }
        await tx.done;
      }
    } catch {
      // ignore IDB cleanup issues
    }

    // 2. Promote any local attempts not yet stored as `practice` cloud entities
    const localList = getToeicHistory();
    for (const attempt of localList) {
      if (!attempt?.id) continue;
      const key = `toeic:${attempt.id}`;
      const existing = await loadPractice(key);
      if (!existing) {
        await savePractice({
          id: key,
          updatedAt: attempt.completedAt || Date.now(),
          feature: 'toeic',
          href: `/toeic/${attempt.testId}/result/${attempt.id}`,
          title: attempt.testTitle || attempt.testId,
          data: attempt,
        });
      }
    }

    // 3. Pull & push via Supabase sync
    await syncNow();

    // 4. Merge all remote `practice` toeic:* entities back into local history
    if (storageReady()) {
      const db = await getRawDB();
      const practiceRows = await db.getAllFromIndex('cloudEntities', 'by-scope-kind', [scope, 'practice']);
      const remoteAttempts: ToeicAttempt[] = [];
      for (const row of practiceRows) {
        if (row.deleted || !row.key.startsWith('toeic:')) continue;
        const draft = row.value as PracticeDraft | undefined;
        const attempt = draft?.data as ToeicAttempt | undefined;
        if (attempt && attempt.id && attempt.testId) {
          remoteAttempts.push(attempt);
        }
      }

      if (remoteAttempts.length > 0) {
        const currentLocal = getToeicHistory();
        const byId = new Map<string, ToeicAttempt>();
        for (const a of currentLocal) {
          if (a?.id) byId.set(a.id, a);
        }
        for (const a of remoteAttempts) {
          byId.set(a.id, a);
        }
        const merged = [...byId.values()].sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
        writeRaw(HISTORY_KEY, JSON.stringify(merged));
        await flushLearningStorage();
      }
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
    const guestAttempts: ToeicAttempt[] = [];
    const guestRaw = localStorage.getItem(LEGACY_GUEST_HISTORY_KEY);
    if (guestRaw) {
      try {
        const parsed = JSON.parse(guestRaw);
        if (Array.isArray(parsed)) guestAttempts.push(...(parsed as ToeicAttempt[]));
      } catch {}
    }

    // Also inspect guest scope's local IndexedDB entry in case legacy key wasn't populated
    if (storageReady()) {
      try {
        const db = await getRawDB();
        const guestRow = await db.get('cloudEntities', entityId('guest', 'local', HISTORY_KEY));
        if (guestRow && !guestRow.deleted && Array.isArray(guestRow.value)) {
          guestAttempts.push(...(guestRow.value as ToeicAttempt[]));
        }
      } catch {}
    }

    if (!guestAttempts.length) return;

    const currentList = getToeicHistory();
    const byId = new Map<string, ToeicAttempt>();
    for (const item of currentList) {
      if (item?.id) byId.set(item.id, item);
    }
    let added = 0;
    for (const item of guestAttempts) {
      if (item?.id && !byId.has(item.id)) {
        byId.set(item.id, item);
        added++;
      }
    }
    if (added === 0 && currentList.length > 0) return;

    const merged = [...byId.values()].sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
    writeRaw(HISTORY_KEY, JSON.stringify(merged));
    await flushLearningStorage();
  } catch (e) {
    console.warn('[toeic] adoptGuestToeicData error:', e);
  }
}
