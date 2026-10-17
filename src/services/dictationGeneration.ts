import {currentScope} from '@/lib/cloud/scope';
import { fetchJSON } from '@/lib/http';
import { parseDictationSession, parseDictationSpec } from '@/lib/dictation/schema';
import { generatedDictation } from '@/lib/dictation/samples';
import type { DictationSession, DictationSpec } from '@/types/dictation';
import type { TranslationSettings } from './translation';
import { loadDictation, writeDictation, withDictationLock } from './dictationStorage';
export const DICTATION_STAGE_KEY = 'dictation_staged_generation';
export function stageDictation(session: DictationSession) { try { sessionStorage.setItem(`${DICTATION_STAGE_KEY}:${currentScope()}`, JSON.stringify(session)); } catch { /* In-memory material is still recoverable. */ } }
export function stagedDictation(): DictationSession | null { try { const raw = sessionStorage.getItem(`${DICTATION_STAGE_KEY}:${currentScope()}`)||(currentScope()==='guest'?sessionStorage.getItem(DICTATION_STAGE_KEY):null); return raw ? parseDictationSession(JSON.parse(raw)) : null; } catch { return null; } }
export async function saveGeneratedDictation(session: DictationSession, signal?: AbortSignal) {
  signal?.throwIfAborted(); stageDictation(session);
  const saved = await withDictationLock('dictation-storage', () => {
    signal?.throwIfAborted(); const existing = loadDictation(session.id);
    if (existing && JSON.stringify(existing.segments) !== JSON.stringify(session.segments)) throw Error('Bài cùng ID có nội dung khác.');
    // A previous partial write may have saved the material but missed its history index.
    return existing ? writeDictation(existing, existing.revision || 0) : writeDictation(session, null);
  }, signal);
  sessionStorage.removeItem(`${DICTATION_STAGE_KEY}:${currentScope()}`); if(currentScope()==='guest')sessionStorage.removeItem(DICTATION_STAGE_KEY); signal?.throwIfAborted(); return saved;
}
export async function generateDictation(input: DictationSpec, settings: TranslationSettings, signal: AbortSignal, onStage: (session: DictationSession) => void): Promise<DictationSession> {
  // Capture before hashing yields: another tab may finish while this caller computes its digest.
  const startedAt = Date.now(), spec = parseDictationSpec(input);
  const bytes = new TextEncoder().encode(JSON.stringify({ spec, model: settings.geminiSkillsModel }));
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  const key = `dictation_job_${currentScope()}_${hash}`;
  return withDictationLock(key, async () => {
    signal.throwIfAborted();
    try {
      const recent = JSON.parse(localStorage.getItem(key) || 'null');
      if (recent && recent.at >= startedAt && Date.now() - recent.at < 60000) { const saved = loadDictation(recent.id); if (saved) return saved; }
    } catch { /* Invalid transient job never changes learning data. */ }
    const { response, data } = await fetchJSON<{ success: boolean; spec?: DictationSpec; material?: unknown; error?: string; retryAfter?: number }>('/api/dictation/generate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-gemini-key': settings.geminiApiKey || '', 'x-gemini-model': settings.geminiSkillsModel || '' }, body: JSON.stringify({ schemaVersion: 1, ...spec }), signal }, 55000);
    signal.throwIfAborted();
    if (!response.ok || !data.success) throw Error(data.error || 'Chưa tạo được bài. Giữ lựa chọn và thử lại.');
    if (!data.spec || JSON.stringify(parseDictationSpec(data.spec)) !== JSON.stringify(spec)) throw Error('Bài trả về không khớp lựa chọn. Thử lại.');
    const session = generatedDictation(data.material, spec); signal.throwIfAborted(); stageDictation(session); onStage(session);
    const saved = await saveGeneratedDictation(session, signal);
    try { localStorage.setItem(key, JSON.stringify({ id: saved.id, at: Date.now() })); } catch { /* Dedup cache is optional. */ }
    return saved;
  }, signal);
}
