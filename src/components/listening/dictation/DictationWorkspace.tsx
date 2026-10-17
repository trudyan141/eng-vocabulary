'use client';
import {useStudyActivity} from '@/hooks/useStudyActivity';
import { learningStorage } from '@/lib/cloud/storage';

import {useRouter} from 'next/navigation';
import PracticeHistoryPage from '@/components/practice/PracticeHistoryPage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import PracticeWorkspace from '@/components/practice/PracticeWorkspace';
import HistorySidebar from './HistorySidebar';
import dynamic from 'next/dynamic';
const DictationSetup = dynamic(() => import('./DictationSetup'), { ssr: false });
import DictationLesson from './DictationLesson';
import { deleteDictation, loadDictation, loadDictationHistory, saveDictation } from '@/services/dictationStorage';
import { generateDictation, saveGeneratedDictation, stagedDictation, DICTATION_STAGE_KEY } from '@/services/dictationGeneration';
import { sampleDictation } from '@/lib/dictation/samples';
import { emptyLearning, parseDictationSession, parseDictationSpec } from '@/lib/dictation/schema';
import { calculateTotalDuration, estimateLevel, type DictationHistoryItem, type DictationSession, type DictationSpec, type TranscriptSegment } from '@/types/dictation';

export default function DictationWorkspace({historyOnly=false}:{historyOnly?:boolean}) {
  const router=useRouter();
  const { settings } = useSettings();
  const [session, setSession] = useState<DictationSession | null>(null), current = useRef<DictationSession | null>(null);
  const [history, setHistory] = useState<DictationHistoryItem[]>([]), [historyOpen, setHistoryOpen] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [saveError, setSaveError] = useState(''), [saving, setSaving] = useState(false);
  const [staged, setStaged] = useState<DictationSession | null>(null);
  const request = useRef<AbortController | null>(null), pending = useRef<Promise<boolean>>(Promise.resolve(true)), queued = useRef(0), loading = useRef(false);
  const refresh = useCallback(() => { try { setHistory(loadDictationHistory()); } catch (e) { setError((e as Error).message); } }, []);
  useEffect(() => { refresh(); setStaged(stagedDictation()); window.addEventListener('storage', refresh); window.addEventListener('dictation-change', refresh); return () => { request.current?.abort(); window.removeEventListener('storage', refresh); window.removeEventListener('dictation-change', refresh); }; }, [refresh]);
  useStudyActivity('listening',session?.id||null,!busy);
  const select = useCallback((s: DictationSession | null) => {
    current.current = s; setSession(s); setHistoryOpen(false); setSaveError(''); setError('');
    try { const url=new URL(location.href);url.searchParams.delete('new');if(s)url.searchParams.set('session',s.id);else url.searchParams.delete('session');window.history.replaceState(window.history.state,'',url);if (s) learningStorage.setItem('dictation_active_session', s.id); else learningStorage.removeItem('dictation_active_session'); } catch { /* A bookmark never determines whether the session itself saved. */ }
  }, []);
  useEffect(() => { const restore = () => { try { if(historyOnly)return;const params=new URLSearchParams(location.search);if(params.get('new')==='1'){select(null);return;}const id = params.get('session') || learningStorage.getItem('dictation_active_session'); if (id) { const saved = loadDictation(id); if (saved) select(saved);else if(params.has('session'))setError('Không tìm thấy bài đã lưu. Dữ liệu lịch sử vẫn được giữ.'); } } catch { /* Invalid material remains available for recovery through history. */ } }; restore(); }, [select,historyOnly]);
  const edit = useCallback((change: (s: DictationSession) => void): Promise<boolean> => {
    const id = current.current?.id; queued.current++; setSaving(true);
    const task = pending.current.then(async () => {
      if (!id || current.current?.id !== id) return false;
      const existing = current.current, next = structuredClone(existing); change(next);
      try {
        const saved = await saveDictation(next, existing.revision || 0);
        if (current.current?.id === id) { current.current = saved; setSession(saved); setSaveError(''); }
        return true;
      } catch (e) { if (current.current?.id === id) setSaveError(e instanceof Error ? e.message : 'Chưa lưu được tiến trình. Thử lại.'); return false; }
    }).finally(() => { queued.current--; if (!queued.current) setSaving(false); });
    pending.current = task; return task;
  }, []);
  const cancel = () => { request.current?.abort(); request.current = null; loading.current = false; setBusy(false); };
  const newSession = async () => { cancel(); if (!await pending.current) { setSaveError('Bản nháp chưa lưu. Hãy thử lưu lại trước khi chọn bài khác.'); return; } select(null); };
  const open = async (item: DictationHistoryItem) => {
    cancel(); await pending.current;
    try { const saved = loadDictation(item.id); if (!saved) throw Error('Không tìm thấy nội dung bài. Lịch sử gốc vẫn được giữ.'); select(saved); }
    catch (e) { setError((e as Error).message); setSaveError((e as Error).message); }
  };
  const start = async (work: (controller: AbortController) => Promise<DictationSession>) => {
    if (loading.current) return; loading.current = true; const controller = new AbortController(); request.current = controller;
    setBusy(true); setError('');
    try { const saved = await work(controller); if (!controller.signal.aborted && request.current === controller) { select(saved); setStaged(null); refresh(); } }
    catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Chưa tạo được bài. Giữ lựa chọn và thử lại.'); }
    finally { if (request.current === controller) { loading.current = false; setBusy(false); request.current = null; } }
  };
  const generate = (input: DictationSpec) => {
    try { const spec = parseDictationSpec(input); void start(controller => generateDictation(spec, settings, controller.signal, setStaged)); }
    catch (e) { setError((e as Error).message); }
  };
  const video = (url: string) => { void start(async controller => {
    const response = await fetch(`/api/youtube/transcript?url=${encodeURIComponent(url)}`, { headers: settings.supadataApiKey ? { 'x-supadata-api-key': settings.supadataApiKey } : {}, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]) });
    const data = await response.json(); controller.signal.throwIfAborted(); if (!response.ok) throw Error(data.error || 'Chưa lấy được phụ đề. Thử lại.');
    const segments = data.segments as TranscriptSegment[];
    const s = parseDictationSession({ source: 'youtube', id: `dict_${crypto.randomUUID()}`, videoId: data.videoId, title: data.title, url, segments, level: estimateLevel(segments), totalDuration: calculateTotalDuration(segments), createdAt: new Date().toISOString(), completedSegments: [], progress: 0, learning: emptyLearning() });
    return saveGeneratedDictation(s, controller.signal);
  }); };
  const remove = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); if (!window.confirm('Xóa bài Dictation này?')) return;
    try { await pending.current; await deleteDictation(id); if (current.current?.id === id) select(null); refresh(); }
    catch { setError('Chưa xóa được bài. Hãy thử lại.'); setSaveError('Chưa xóa được bài. Hãy thử lại.'); }
  };
  const toggle = async (e: React.MouseEvent, item: DictationHistoryItem) => {
    e.stopPropagation(); try { await pending.current; const saved = loadDictation(item.id); if (!saved) throw Error('Không tìm thấy nội dung bài.'); saved.manualComplete = !(saved.manualComplete ?? item.progress === 100); const next = await saveDictation(saved, saved.revision || 0); if (current.current?.id === item.id) { current.current = next; setSession(next); } refresh(); }
    catch (e) { setError((e as Error).message); setSaveError((e as Error).message); }
  };
  const historyPanel=<HistorySidebar archive={historyOnly} onArchive={async()=>{cancel();if(!await pending.current){setSaveError('Bản nháp chưa lưu. Hãy thử lưu lại trước khi mở lịch sử.');return;}router.push('/listening/history')}} history={history} currentSessionId={session?.id || null} onLoadSession={item => { if(historyOnly)router.push(`/listening/daily-dictation?session=${encodeURIComponent(item.id)}`);else void open(item); }} onDeleteSession={(e, id) => { void remove(e, id); }} onToggleComplete={(e, item) => { void toggle(e, item); }}/>;
  if(historyOnly)return <PracticeHistoryPage name="Listening" backHref="/listening" newHref="/listening/daily-dictation?new=1" error={error}>{historyPanel}</PracticeHistoryPage>;
  return <PracticeWorkspace name="Dictation" backHref="/listening" active={!!session} historyOpen={historyOpen} onHistoryOpen={() => setHistoryOpen(true)} onHistoryClose={() => setHistoryOpen(false)} onNew={() => { void newSession(); }} history={historyPanel}>
    {session ? <DictationLesson key={session.id} session={session} onEdit={edit} saving={saving} saveError={saveError} historyOpen={historyOpen}/> : <DictationSetup busy={busy} error={error} hasKey={!!settings.geminiApiKey} hasTranscriptKey={!!settings.supadataApiKey} canRecover={!!staged} onGenerate={generate} onVideo={video} onSample={id => { void start(controller => { const s = sampleDictation(id); setStaged(s); return saveGeneratedDictation(s, controller.signal); }); }} onCancel={cancel} onRecover={() => { if (staged) void start(controller => saveGeneratedDictation(staged, controller.signal)); }}/>} 
    {!session && staged && <button type="button" data-intent="ghost" className="dictation-stage-dismiss" onClick={() => { setStaged(null); try { sessionStorage.removeItem(DICTATION_STAGE_KEY); } catch { /* Optional transient recovery. */ } }}>Bỏ bản chờ lưu</button>}
  </PracticeWorkspace>;
}
