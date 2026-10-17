import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';
import type { DictationHistoryItem, DictationSession } from '@/types/dictation';
import { assertDictationBackup, mergeDictationSession, parseDictationSession } from '@/lib/dictation/schema';
export const DICTATION_HISTORY_KEY = 'dictation_history';
export const dictationSessionKey = (id: string) => `dictation_sessions_${id}`;
export const dictationDeletionKey = (id: string) => `dictation_deleted_${id}`;
export async function withDictationLock<T>(name: string, work: () => T | Promise<T>, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted();
  if (typeof navigator !== 'undefined' && navigator.locks) return navigator.locks.request(name, { ...(signal ? { signal } : {}) }, async () => { signal?.throwIfAborted(); return work(); });
  return work();
}
export function loadDictationHistory(storage: Storage = learningStorage): DictationHistoryItem[] {
  const raw: unknown = JSON.parse(storage.getItem(DICTATION_HISTORY_KEY) || '[]');
  if (!Array.isArray(raw)) throw Error('Chưa đọc được lịch sử Dictation. Dữ liệu gốc vẫn được giữ.');
  return raw.filter(h => h && typeof h.id === 'string' && !storage.getItem(dictationDeletionKey(h.id)));
}
export function loadDictation(id: string, storage: Storage = learningStorage): DictationSession | null {
  if (storage.getItem(dictationDeletionKey(id))) return null;
  const raw = storage.getItem(dictationSessionKey(id));
  if (!raw) return null;
  const session = parseDictationSession(JSON.parse(raw));
  if (session.id !== id) throw Error('ID bài không khớp. Dữ liệu gốc vẫn được giữ.');
  // Legacy manual marks lived only in the index, independently of completed sentence IDs.
  if (session.manualComplete === undefined) {
    const row = loadDictationHistory(storage).find(h => h.id === id);
    if (row?.manualComplete !== undefined) session.manualComplete = row.manualComplete;
    else if (row && (row.progress === 100) !== (session.progress === 100)) session.manualComplete = row.progress === 100;
  }
  return session;
}
export function dictationHistoryItem(s: DictationSession): DictationHistoryItem {
  return { id: s.id, title: s.title, level: s.level, source: s.source || 'youtube',
    ...(s.source === 'generated' ? {} : { videoId: s.videoId, url: s.url }),
    duration: s.source === 'generated' ? Math.max(1, Math.ceil(s.segments.reduce((n, seg) => n + seg.text.split(/\s+/).length, 0) / 130)) : Math.max(1, Math.ceil((s.segments.at(-1)!.start + s.segments.at(-1)!.duration) / 60)),
    totalSegments: s.segments.length, completedSegments: s.completedSegments.length, progress: s.progress, ...(s.manualComplete !== undefined ? { manualComplete: s.manualComplete } : {}), createdAt: s.createdAt };
}
/** Revision fences protect drafts from an old tab; two learningStorage writes cannot be a transaction. */
export function writeDictation(session: DictationSession, expectedRevision: number | null, storage: Storage = learningStorage): DictationSession {
  if (storage.getItem(dictationDeletionKey(session.id))) throw Error('Bài này đã bị xóa ở cửa sổ khác. Bản nháp chưa lưu vẫn ở đây.');
  const key = dictationSessionKey(session.id), before = storage.getItem(key), beforeHistory = storage.getItem(DICTATION_HISTORY_KEY);
  const existing = before ? parseDictationSession(JSON.parse(before)) : null;
  if (expectedRevision === null ? !!existing : !existing || (existing.revision || 0) !== expectedRevision) throw Error('Bài đã thay đổi ở cửa sổ khác. Giữ bản nháp và mở lại bài từ Lịch sử.');
  if (existing) {
    if (JSON.stringify(existing.segments) !== JSON.stringify(session.segments)) throw Error('Không thể thay nội dung của bài đã lưu.');
    for (const [id, beforeAttempt] of Object.entries(existing.learning?.attempts || {})) {
      const after = session.learning?.attempts[id];
      if (beforeAttempt.first && JSON.stringify(beforeAttempt.first) !== JSON.stringify(after?.first) || beforeAttempt.hint > (after?.hint || 0) || beforeAttempt.checks > (after?.checks || 0)) throw Error('Không thể ghi đè kết quả lần đầu hoặc xóa hỗ trợ đã dùng.');
    }
    if (existing.completedSegments.some(id => !session.completedSegments.includes(id))) throw Error('Không thể làm mất tiến trình đã lưu.');
  }
  const next = parseDictationSession({ ...session, schemaVersion: 1, revision: (existing?.revision || 0) + 1 });
  const history = [dictationHistoryItem(next), ...loadDictationHistory(storage).filter(h => h.id !== next.id)].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  try { storage.setItem(key, JSON.stringify(next)); storage.setItem(DICTATION_HISTORY_KEY, JSON.stringify(history)); }
  catch {
    try { if (before === null) storage.removeItem(key); else storage.setItem(key, before); if (beforeHistory === null) storage.removeItem(DICTATION_HISTORY_KEY); else storage.setItem(DICTATION_HISTORY_KEY, beforeHistory); } catch { /* Report failure even if rollback is unavailable. */ }
    throw Error('Chưa lưu được bài hoặc tiến trình. Giữ nội dung tại đây, kiểm tra dung lượng rồi thử lưu lại.');
  }
  if (typeof window !== 'undefined') window.dispatchEvent?.(new Event('dictation-change'));
  return next;
}
export const saveDictation = (s: DictationSession, revision: number | null) => withDictationLock('dictation-storage', async () => {const next=writeDictation(s,revision);await flushLearningStorage();return next});
export async function deleteDictation(id: string) {
  return withDictationLock('dictation-storage', async () => {
    const history = loadDictationHistory().filter(h => h.id !== id);
    learningStorage.setItem(dictationDeletionKey(id), String(Date.now()));
    learningStorage.removeItem(dictationSessionKey(id));
    learningStorage.setItem(DICTATION_HISTORY_KEY, JSON.stringify(history));
    await flushLearningStorage();
    if (typeof window !== 'undefined') window.dispatchEvent?.(new Event('dictation-change'));
  });
}
export function preflightDictationImport(value: unknown, storage: Storage = learningStorage) {
  assertDictationBackup(value);
  for (const [id, incoming] of Object.entries(value.sessions)) {
    const existing = loadDictation(id, storage);
    if (existing) mergeDictationSession(existing, incoming);
  }
}
export async function importDictation(value: unknown): Promise<number> {
  return withDictationLock('dictation-storage', async () => {
    preflightDictationImport(value); assertDictationBackup(value); let added = 0;
    for (const [id, raw] of Object.entries(value.sessions)) {
      if (learningStorage.getItem(dictationDeletionKey(id))) continue;
      const incoming = parseDictationSession(raw), existing = loadDictation(id);
      const importedRow = value.history.find(row => (row as DictationHistoryItem).id === id) as DictationHistoryItem | undefined;
      if (incoming.manualComplete === undefined && importedRow) {
        if (importedRow.manualComplete !== undefined) incoming.manualComplete = importedRow.manualComplete;
        else if ((importedRow.progress === 100) !== (incoming.progress === 100)) incoming.manualComplete = importedRow.progress === 100;
      }
      writeDictation(existing ? mergeDictationSession(existing, incoming) : incoming, existing?.revision || (existing ? 0 : null));
      if (!existing) added++;
    }
    // Preserve historical index-only entries too; they are never presented as a resumable new session.
    const history = loadDictationHistory();
    for (const raw of value.history) {
      const row = raw as DictationHistoryItem;
      if (!history.some(h => h.id === row.id) && !learningStorage.getItem(dictationDeletionKey(row.id))) history.push(row);
    }
    learningStorage.setItem(DICTATION_HISTORY_KEY, JSON.stringify(history));
    await flushLearningStorage();
    if (typeof window !== 'undefined') window.dispatchEvent?.(new Event('dictation-change')); return added;
  });
}
