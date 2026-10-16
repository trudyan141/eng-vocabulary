import type { DictationAttempt, DictationCEFR, DictationLearning, DictationSession, DictationSpec } from '@/types/dictation';
export const DICTATION_LEVELS: DictationCEFR[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const DEFAULT_SENTENCES = { A1: 10, A2: 12, B1: 15, B2: 20, C1: 25, C2: 30 };
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const string = (v: unknown, max: number) => typeof v === 'string' && !!v.trim() && v.length <= max;
const integer = (v: unknown, min: number, max: number) => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
export function parseDictationSpec(value: unknown): DictationSpec {
  if (!object(value) || !string(value.topic, 120) || !DICTATION_LEVELS.includes(value.level as DictationCEFR) || !integer(value.sentenceCount, 10, 30) || typeof value.extraInstructions !== 'string' || value.extraInstructions.length > 1000) throw Error('Kiểm tra chủ đề, trình độ và số câu từ 10 đến 30.');
  return { topic: (value.topic as string).trim(), level: value.level as DictationCEFR, sentenceCount: value.sentenceCount as number, extraInstructions: value.extraInstructions.trim() };
}
export function parseDictationMaterial(value: unknown, spec: DictationSpec) {
  if (!object(value) || !string(value.title, 200) || !Array.isArray(value.sentences) || value.sentences.length !== spec.sentenceCount) throw Error('Bài trả về chưa đúng số câu đã chọn. Hãy thử lại.');
  const seen = new Set<string>();
  const sentences = value.sentences.map((text: unknown) => {
    if (!string(text, 600) || /<\/?[a-z][^>]*>|https?:\/\/|```/i.test(text as string)) throw Error('Bài có câu không hợp lệ. Hãy tạo lại.');
    const clean = (text as string).normalize('NFC').trim(), words = clean.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || [];
    if (words.length < 2 || words.length > 80 || seen.has(clean.toLowerCase()) || !/[.!?][”"']?$/.test(clean)) throw Error('Bài có câu rỗng, trùng hoặc chưa hoàn chỉnh. Hãy tạo lại.');
    seen.add(clean.toLowerCase()); return clean;
  });
  return { title: (value.title as string).trim(), sentences };
}
export const emptyLearning = (): DictationLearning => ({ currentIndex: 0, drafts: {}, attempts: {} });
export const emptyAttempt = (): DictationAttempt => ({ checks: 0, correct: false, hint: 0, skipped: false, updatedAt: Date.now() });
export function parseDictationSession(value: unknown): DictationSession {
  if (!object(value) || !string(value.id, 200) || !string(value.title, 500) || !string(value.createdAt, 100) || !Number.isFinite(Date.parse(value.createdAt as string)) || ![...DICTATION_LEVELS, 'Beginner', 'Intermediate', 'Advanced'].includes(String(value.level)) || !Array.isArray(value.segments) || !value.segments.length || value.segments.length > 5000 || !Array.isArray(value.completedSegments) || !integer(value.progress, 0, 100)) throw Error('Bài Dictation đã lưu không hợp lệ. Dữ liệu gốc vẫn được giữ.');
  if (value.schemaVersion !== undefined && value.schemaVersion !== 1 || value.revision !== undefined && !integer(value.revision, 0, Number.MAX_SAFE_INTEGER) || value.manualComplete !== undefined && typeof value.manualComplete !== 'boolean') throw Error('Phiên Dictation không hợp lệ.');
  const ids = new Set<number>();
  for (const segment of value.segments) {
    if (!object(segment) || !integer(segment.id, 0, Number.MAX_SAFE_INTEGER) || ids.has(segment.id as number) || !string(segment.text, 10000)) throw Error('Câu Dictation không hợp lệ.');
    ids.add(segment.id as number);
    if (value.source !== 'generated' && (!Number.isFinite(segment.start) || Number(segment.start) < 0 || !Number.isFinite(segment.duration) || Number(segment.duration) <= 0)) throw Error('Thời gian video không hợp lệ.');
  }
  if (!value.completedSegments.every(id => typeof id === 'number' && ids.has(id)) || new Set(value.completedSegments).size !== value.completedSegments.length) throw Error('Tiến trình Dictation không hợp lệ.');
  if (value.source === 'generated') {
    const spec = parseDictationSpec(value.spec);
    if (!['ai', 'sample'].includes(String(value.materialSource)) || value.level !== spec.level) throw Error('Nguồn bài không hợp lệ.');
    parseDictationMaterial({ title: value.title, sentences: value.segments.map(s => (s as Record<string, unknown>).text) }, spec);
  } else if (value.source !== undefined && value.source !== 'youtube' || !string(value.videoId, 100) || !string(value.url, 3000)) throw Error('Nguồn YouTube không hợp lệ.');
  if (value.learning !== undefined) {
    const l = value.learning, count = value.segments.length;
    if (!object(l) || !integer(l.currentIndex, 0, value.segments.length - 1) || !object(l.drafts) || !object(l.attempts)) throw Error('Nháp Dictation không hợp lệ.');
    if (l.view !== undefined && !['dictation', 'transcript', 'summary'].includes(String(l.view)) || l.reviewIndices !== undefined && (!Array.isArray(l.reviewIndices) || !l.reviewIndices.length || !l.reviewIndices.every(i => integer(i, 0, count - 1)) || new Set(l.reviewIndices).size !== l.reviewIndices.length)) throw Error('Vị trí luyện lại không hợp lệ.');
    for (const [id, draft] of Object.entries(l.drafts)) if (!ids.has(Number(id)) || typeof draft !== 'string' || draft.length > 10000) throw Error('Nháp câu không hợp lệ.');
    for (const [id, a] of Object.entries(l.attempts)) {
      if (!ids.has(Number(id)) || !object(a) || !integer(a.checks, 0, 1000000) || typeof a.correct !== 'boolean' || typeof a.skipped !== 'boolean' || !integer(a.hint, 0, 3) || !integer(a.updatedAt, 0, Number.MAX_SAFE_INTEGER)) throw Error('Kết quả câu không hợp lệ.');
      if (a.first !== undefined && (!object(a.first) || typeof a.first.correct !== 'boolean' || typeof a.first.assisted !== 'boolean' || !integer(a.first.at, 0, Number.MAX_SAFE_INTEGER) || a.checks === 0)) throw Error('Lần chấm đầu không hợp lệ.');
      if (Number(a.checks) > 0 && !a.first) throw Error('Thiếu lần chấm đầu.');
    }
  }
  return structuredClone(value) as unknown as DictationSession;
}
export function dictationSummary(session: DictationSession) {
  let firstPass = 0, corrected = 0, helped = 0, skipped = 0, unanswered = 0;
  for (const s of session.segments) {
    const a = session.learning?.attempts[s.id];
    if (a?.first?.correct && !a.first.assisted) firstPass++;
    else if (a?.correct) corrected++;
    if (a?.hint) helped++;
    if (a?.skipped && !a.correct) skipped++;
    else if (!a?.correct) unanswered++;
  }
  return { firstPass, corrected, helped, skipped, unanswered, total: session.segments.length };
}
export function mergeDictationSession(local: DictationSession, incoming: DictationSession): DictationSession {
  if (local.id !== incoming.id || (local.source || 'youtube') !== (incoming.source || 'youtube') || JSON.stringify(local.segments) !== JSON.stringify(incoming.segments)) throw Error('Bản sao Dictation cùng ID nhưng khác nội dung.');
  const merged = structuredClone(local), learning = merged.learning ||= emptyLearning();
  merged.manualComplete = local.manualComplete ?? incoming.manualComplete;
  for (const [id, other] of Object.entries(incoming.learning?.attempts || {})) {
    const own = learning.attempts[id];
    if (own?.first && other.first && JSON.stringify(own.first) !== JSON.stringify(other.first)) throw Error('Bản sao có lần chấm đầu xung đột. Dữ liệu hiện tại được giữ.');
    learning.attempts[id] = own ? { ...own, first: own.first || other.first, checks: Math.max(own.checks, other.checks), hint: Math.max(own.hint, other.hint), correct: own.correct || other.correct, skipped: own.skipped || other.skipped, updatedAt: Math.max(own.updatedAt, other.updatedAt) } : other;
  }
  if (!local.learning && incoming.learning) { learning.currentIndex = incoming.learning.currentIndex; learning.view = incoming.learning.view; learning.reviewIndices = incoming.learning.reviewIndices; }
  learning.drafts = { ...incoming.learning?.drafts, ...learning.drafts };
  merged.completedSegments = [...new Set([...local.completedSegments, ...incoming.completedSegments])];
  merged.progress = Math.round(merged.completedSegments.length / merged.segments.length * 100);
  return parseDictationSession(merged);
}
export function assertDictationBackup(value: unknown): asserts value is { history: unknown[]; sessions: Record<string, DictationSession> } {
  if (!object(value) || !Array.isArray(value.history) || !value.history.every(h => object(h) && string(h.id, 200)) || !object(value.sessions)) throw Error('Backup Dictation không hợp lệ.');
  for (const row of value.history) {
    if (row.source !== undefined && !['youtube', 'generated'].includes(String(row.source)) || row.manualComplete !== undefined && typeof row.manualComplete !== 'boolean') throw Error('Metadata lịch sử Dictation không hợp lệ.');
    if (row.source === 'generated' && (!string(row.title, 500) || !DICTATION_LEVELS.includes(row.level as DictationCEFR) || !integer(row.totalSegments, 10, 30) || !integer(row.completedSegments, 0, Number(row.totalSegments)) || !integer(row.progress, 0, 100))) throw Error('Lịch sử bài tạo chưa hợp lệ.');
  }
  for (const [id, raw] of Object.entries(value.sessions)) if (parseDictationSession(raw).id !== id) throw Error('Dictation ID không khớp.');
}
