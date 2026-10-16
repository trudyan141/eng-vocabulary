'use client';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { ChevronRight, List, Settings2, Lightbulb, Check, Languages } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { useDictationPlayback } from '@/hooks/useDictationPlayback';
import Popup from '@/components/ui/Popup';
import LessonAudioPlayer from '@/components/ui/LessonAudioPlayer';
import Switch from '@/components/ui/Switch';
import DictationPlayer from './DictationPlayer';
import DictationTranscript from './DictationTranscript';
import { dictationSummary, emptyAttempt, emptyLearning } from '@/lib/dictation/schema';
import { gradeDictation, nearestDictationFeedback, type DictationGrade } from '@/lib/dictation/grading';
import { translateToVietnamese } from '@/services/translation';
import type { DictationSession } from '@/types/dictation';
import './dictation-learning.css';
type Edit = (change: (session: DictationSession) => void) => Promise<boolean>;
export default function DictationLesson({ session, onEdit, saveError, saving, historyOpen }: { session: DictationSession; onEdit: Edit; saveError: string; saving: boolean; historyOpen: boolean }) {
  const { settings } = useSettings(), audio = useDictationPlayback(session, settings.tts);
  const stopAudio = audio.stop;
  const index = session.learning?.currentIndex || 0, segment = session.segments[index];
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const input = drafts[segment.id] ?? session.learning?.drafts[segment.id] ?? '';
  const [checked, setChecked] = useState<{ id: number; grade: DictationGrade } | null>(null);
  const result = checked?.id === segment.id ? checked.grade : null;
  const setResult = (grade: DictationGrade | null) => setChecked(grade ? { id: segment.id, grade } : null);
  const [transitioning, setTransitioning] = useState(false), navigating = useRef(false);
  const [view, setView] = useState<'dictation' | 'transcript' | 'summary'>(session.learning?.view || 'dictation');
  const [popup, setPopup] = useState<'options' | 'picker' | 'tips' | null>(null), [speed, setSpeed] = useState(settings.tts.speed || 1);
  const [repeats, setRepeats] = useState(0), [gap, setGap] = useState(1), [autoNext, setAutoNext] = useState(true), [review, setReview] = useState<number[] | null>(session.learning?.reviewIndices || null);
  const [translation, setTranslation] = useState(''), [translationError, setTranslationError] = useState(''), [translating, setTranslating] = useState(false);
  const translateRequest = useRef<AbortController | null>(null), advance = useRef<ReturnType<typeof setTimeout> | null>(null), answerRef = useRef<HTMLTextAreaElement>(null);
  const checking = useRef(false), inputVersion = useRef(0);
  const [transcriptIndex, setTranscriptIndex] = useState(index);
  const [transcriptRepeat, setTranscriptRepeat] = useState(false);
  const attempt = session.learning?.attempts[segment.id];
  const summary = dictationSummary(session), isGenerated = session.source === 'generated';
  const speedSupported = !isGenerated || ['browser', 'edge', 'murf'].includes(settings.tts.provider);
  const rates = isGenerated ? [.75, 1, 1.25] : audio.rates;
  const cancelAdvance = useCallback(() => { if (advance.current) clearTimeout(advance.current); advance.current = null; }, []);
  useEffect(() => () => { translateRequest.current?.abort(); cancelAdvance(); }, [cancelAdvance]);
  useEffect(() => { if (historyOpen) { stopAudio(); cancelAdvance(); translateRequest.current?.abort(); } }, [historyOpen, stopAudio, cancelAdvance]);
  useEffect(() => {
    const cancel = () => { cancelAdvance(); translateRequest.current?.abort(); };
    const hidden = () => { if (document.hidden) cancel(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') cancel(); };
    document.addEventListener('visibilitychange', hidden); window.addEventListener('keydown', key); window.addEventListener('learning-stop-audio', cancel);
    const observer = new MutationObserver(cancel); observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', hidden); window.removeEventListener('keydown', key); window.removeEventListener('learning-stop-audio', cancel); };
  }, [cancelAdvance]);
  const currentIndexRef = useRef(index);
  useEffect(() => {
    if (index !== currentIndexRef.current) {
      currentIndexRef.current = index; setTranslation(''); setTranslationError(''); setTranslating(false); translateRequest.current?.abort(); cancelAdvance();
    }
  }, [index, segment.id, session.learning, audio.stop, cancelAdvance]);
  const persistDraft = () => onEdit(s => { const l = s.learning ||= emptyLearning(); l.drafts[segment.id] = input; });
  const go = async (next: number) => {
    if (next < 0 || next >= session.segments.length || navigating.current) return false;
    navigating.current = true; setTransitioning(true);
    audio.stop(); cancelAdvance(); translateRequest.current?.abort();
    try {
      const ok = await onEdit(s => { const l = s.learning ||= emptyLearning(); l.drafts[segment.id] = input; l.currentIndex = next; if (review && !review.includes(next)) delete l.reviewIndices; });
      if (ok) { if (review && !review.includes(next)) setReview(null); setPopup(null); if (view === 'dictation') requestAnimationFrame(() => answerRef.current?.focus()); }
      return ok;
    } finally { navigating.current = false; setTransitioning(false); }
  };
  const nextIndex = review ? review[review.indexOf(index) + 1] : index + 1;
  const check = async () => {
    if (!input.trim() || checking.current) return; checking.current = true; audio.stop(); cancelAdvance();
    const graded = gradeDictation(input, segment.text), version = inputVersion.current;
    const ok = await onEdit(s => {
      const l = s.learning ||= emptyLearning(), a = l.attempts[segment.id] ||= emptyAttempt(); l.drafts[segment.id] = input;
      a.first ||= { correct: graded.correct, assisted: a.hint > 0, at: Date.now() };
      if (!graded.correct) a.hint = Math.max(1, a.hint);
      a.checks++; a.correct = graded.correct; a.skipped = false; a.updatedAt = Date.now();
      if (graded.correct) s.completedSegments = [...new Set([...s.completedSegments, segment.id])];
      s.progress = Math.round(s.completedSegments.length / s.segments.length * 100);
    });
    checking.current = false;
    if (ok && version === inputVersion.current) { setResult(graded); if (graded.correct && autoNext) advance.current = setTimeout(() => { if (nextIndex !== undefined && nextIndex < session.segments.length) void go(nextIndex); else void changeView('summary'); }, 1500); }
  };
  const help = async () => {
    audio.stop(); cancelAdvance(); const graded = gradeDictation(input, segment.text), version = inputVersion.current;
    if (graded.correct) { await check(); return; }
    if (await onEdit(s => { const l = s.learning ||= emptyLearning(), a = l.attempts[segment.id] ||= emptyAttempt(); l.drafts[segment.id] = input; a.hint = Math.max(1, a.hint); a.updatedAt = Date.now(); })) {
      if (version === inputVersion.current) setResult(graded);
    }
  };
  const changeView = async (next: typeof view) => {
    audio.stop(); cancelAdvance(); translateRequest.current?.abort();
    const ok = await onEdit(s => { const l = s.learning ||= emptyLearning(); l.drafts[segment.id] = input; l.view = next; if (next === 'transcript') for (const seg of s.segments) { const a = l.attempts[seg.id] ||= emptyAttempt(); a.hint = 3; a.updatedAt = Date.now(); } });
    if (ok) { setView(next); setPopup(null); setResult(null); if (next === 'transcript') setTranscriptIndex(index); }
  };
  const translate = async () => {
    if (!await onEdit(s => { const l = s.learning ||= emptyLearning(), a = l.attempts[segment.id] ||= emptyAttempt(); a.hint = Math.max(1, a.hint); a.updatedAt = Date.now(); })) return;
    translateRequest.current?.abort(); const request = new AbortController(); translateRequest.current = request; setTranslating(true); setTranslationError('');
    try { const text = await translateToVietnamese(segment.text, request.signal, settings); if (!request.signal.aborted) setTranslation(text); }
    catch { if (!request.signal.aborted) setTranslationError('Chưa dịch được câu. Kiểm tra dịch vụ và thử lại.'); }
    finally { if (translateRequest.current === request) setTranslating(false); }
  };
  const replay = () => { cancelAdvance(); void audio.play(index, speedSupported ? speed : settings.tts.speed || 1, repeats, gap); };
  const keyboard = useEffectEvent((e: KeyboardEvent) => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || popup || historyOpen || view === 'summary' || transitioning || e.target instanceof HTMLElement && e.target.closest('input,textarea,select,button,a,summary,[contenteditable]')) return;
    if (e.code === 'Space') { e.preventDefault(); if (audio.phase === 'idle') { if (view === 'transcript') void audio.play(transcriptIndex, speedSupported ? speed : settings.tts.speed || 1, 0, gap, false, transcriptRepeat); else replay(); } else stopAudio(); }

  });
  useEffect(() => { window.addEventListener('keydown', keyboard); return () => window.removeEventListener('keydown', keyboard); }, []);
  const correct = attempt?.correct && gradeDictation(input, segment.text).correct;
  const needsReview = session.segments.flatMap((s, i) => { const a = session.learning?.attempts[s.id]; return a?.first?.correct && !a.first.assisted && !a.hint && a.correct ? [] : [i]; });
  const status = (id: number) => { const a = session.learning?.attempts[id]; return a?.hint ? 'Có hỗ trợ' : a?.correct ? 'Đã đúng' : a?.skipped ? 'Đã bỏ qua' : a?.checks ? 'Cần sửa' : session.completedSegments.includes(id) ? 'Đã hoàn thành trước đây' : 'Chưa làm'; };
  const audioControl = <LessonAudioPlayer phase={audio.phase} voice={isGenerated?settings.tts.selectedVoice:'Âm thanh gốc trong video'} provider={isGenerated?settings.tts.provider:'YouTube'} rate={speed} rates={speedSupported?[...new Set([...rates,speed])].sort((a,b)=>a-b):[]} playLabel="Nghe đoạn" stopLabel="Dừng đoạn"
            onToggle={()=>{if(audio.phase==='idle'){if(view==='transcript')void audio.play(transcriptIndex,speedSupported?speed:settings.tts.speed||1,0,gap,false,transcriptRepeat);else replay()}else audio.stop()}} onRate={rate=>{audio.stop();cancelAdvance();setSpeed(rate)}}
            status={audio.error || (audio.phase==='loading'?'Đang chuẩn bị giọng đọc…':audio.phase==='playing'?'Đang phát câu luyện…':'Bấm nghe để phát câu luyện. Ctrl/Cmd + Enter để nghe lại.')}/>;
  const video = !isGenerated && <DictationPlayer videoId={session.videoId} onPlayerReady={e => { audio.player.current = e.target; const available = e.target.getAvailablePlaybackRates(); audio.setRates(available); if (available.includes(speed)) e.target.setPlaybackRate(speed); else setSpeed(e.target.getPlaybackRate() || 1); }} playerRef={audio.player}/>;
  return <div className="dictation-session" data-view={view} data-source={session.source || 'youtube'}>
    <header className="dictation-heading"><h1>{session.title}</h1><div className="dictation-meta"><span>{session.level}</span><span>{isGenerated ? session.materialSource === 'sample' ? 'Bài mẫu · giọng đọc TTS' : 'Bài AI · giọng đọc TTS' : 'YouTube'}</span><span>{session.progress}% · {session.completedSegments.length}/{session.segments.length} câu</span></div></header>
    <div className="practice-mode-tabs dictation-mode-tabs" role="group" aria-label="Dictation view">
      <button type="button" data-intent="ghost" aria-pressed={view === 'dictation'} onClick={() => { void changeView('dictation'); }}>Dictation</button>
      <button type="button" data-intent="ghost" aria-pressed={view === 'transcript'} onClick={() => { void changeView('transcript'); }}>Full Transcript</button>
      <button type="button" data-intent="ghost" aria-pressed={view === 'summary'} onClick={() => { void changeView('summary'); }}>Tổng kết</button>
    </div>
    {saveError && <div className="practice-notice" role="alert">{saveError}<button type="button" data-intent="ghost" onClick={() => { void persistDraft(); }}>Thử lưu lại bản nháp</button></div>}
    {view === 'summary' ? <section className="dictation-summary" aria-label="Kết quả dictation"><h2>{summary.unanswered || summary.skipped ? 'Bạn có thể tiếp tục bài này.' : 'Bạn đã luyện hết bài.'}</h2><p className="dictation-muted">Kết quả được ghi từ những câu bạn đã kiểm tra. Xem đáp án và gợi ý được ghi riêng.</p><dl><div><dt>Đúng lần đầu, không hỗ trợ</dt><dd>{summary.firstPass}/{summary.total}</dd></div><div><dt>Đã sửa đúng sau đó / có hỗ trợ</dt><dd>{summary.corrected}</dd></div><div><dt>Đã dùng hỗ trợ</dt><dd>{summary.helped}</dd></div><div><dt>Bỏ qua / chưa trả lời đúng</dt><dd>{summary.skipped} / {summary.unanswered}</dd></div></dl><div className="dictation-summary-actions"><button type="button" className="club-button" data-intent="primary" disabled={!needsReview.length} onClick={async () => { audio.stop(); cancelAdvance(); if (await onEdit(s => { const l = s.learning ||= emptyLearning(); l.drafts[segment.id] = input; l.reviewIndices = needsReview; l.currentIndex = needsReview[0]; l.view = 'dictation'; })) { setReview(needsReview); setView('dictation'); } }}>Luyện lại câu cần ôn ({needsReview.length})</button><button type="button" className="club-button secondary" data-intent="secondary" onClick={async () => { if (await onEdit(s => { const l = s.learning ||= emptyLearning(); delete l.reviewIndices; l.view = 'dictation'; })) { setReview(null); setView('dictation'); } }}>Quay lại bài</button></div><p className="dictation-muted">Luyện lại giữ kết quả lần đầu và bản nháp của bạn.</p></section> : <>
      {view === 'dictation' && <div className="dictation-lesson-toolbar"><div className="dictation-sentence-nav"><button type="button" data-intent="ghost" aria-haspopup="dialog" onClick={() => { audio.stop(); cancelAdvance(); setPopup('picker'); }}><List size={18} aria-hidden="true"/>Câu {index + 1}/{session.segments.length}</button></div><button type="button" data-intent="ghost" aria-haspopup="dialog" onClick={() => { audio.stop(); cancelAdvance(); setPopup('options'); }}><Settings2 size={18} aria-hidden="true"/>Tùy chọn nghe</button></div>}
      {review && <p className="dictation-review-note">Đang luyện lại {review.length} câu cần ôn. <button type="button" data-intent="ghost" onClick={async () => { if (await onEdit(s => { delete (s.learning ||= emptyLearning()).reviewIndices; })) setReview(null); }}>Trở về toàn bài</button></p>}
      {view === 'transcript' ? <DictationTranscript session={session} selectedIndex={audio.phase === 'idle' ? transcriptIndex : audio.activeIndex ?? transcriptIndex} media={<>{video}{audioControl}</>} repeat={transcriptRepeat} onRepeat={value => { audio.stop(); setTranscriptRepeat(value); }} onSelect={i => { audio.stop(); setTranscriptIndex(i); void audio.play(i, speedSupported ? speed : settings.tts.speed || 1, 0, gap, false, transcriptRepeat); }} onPlayAll={() => { if (audio.phase === 'idle') void audio.play(0, speedSupported ? speed : settings.tts.speed || 1, 0, gap, true, transcriptRepeat); else audio.stop(); }} playing={audio.phase !== 'idle'}/> : <div className="dictation-columns">
        {video}
        <div className="dictation-answer-panel"><div className="dictation-answer">
          {audioControl}

          {audio.error && <p role="alert" className="practice-notice">{audio.error}</p>}
          <label className="dictation-answer-label" htmlFor="dictation-answer">Viết lại điều bạn nghe</label><textarea key={segment.id} ref={answerRef} disabled={transitioning} id="dictation-answer" aria-label="Your dictation answer" value={input} maxLength={10000} autoComplete="off" autoCorrect="off" spellCheck={false} rows={4} placeholder="Gõ câu tiếng Anh tại đây…" onChange={e => { const value = e.target.value; inputVersion.current++; setDrafts(values => ({ ...values, [segment.id]: value })); setResult(null); cancelAdvance(); void onEdit(s => { (s.learning ||= emptyLearning()).drafts[segment.id] = value; }); }} onKeyDown={e => { if (e.nativeEvent.isComposing || e.altKey || popup || historyOpen || transitioning) return; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); replay(); } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void check(); } }}/>
          {result && <div className="dictation-feedback" data-correct={result.correct} role="status"><p>{result.correct ? 'Đúng rồi!' : result.words.some(word => word.status === 'extra') ? 'Chưa đúng. Có từ thừa trong câu; bỏ từ thừa rồi kiểm tra lại.' : 'Chưa đúng. Sửa từ được gợi ý rồi kiểm tra tiếp. Phần phía sau vẫn được che.'}</p><div className="dictation-alignment">{nearestDictationFeedback(result).map((word, i) => <span key={i} data-word-status={word.status} aria-label={word.status === 'hidden' ? 'Từ chưa mở' : word.status === 'hint' ? `Gợi ý từ cần sửa: ${word.text}` : undefined}>{word.text}</span>)}</div></div>}

          <div className="dictation-answer-actions">{correct ? <button type="button" className="club-button" data-intent="primary" onClick={() => { if (nextIndex === undefined || nextIndex >= session.segments.length) void changeView('summary'); else void go(nextIndex); }}> {nextIndex === undefined || nextIndex >= session.segments.length ? 'Xem tổng kết' : 'Câu tiếp'}<ChevronRight size={18}/></button> : <button type="button" className="club-button" data-intent="primary" onClick={() => { void check(); }} disabled={!input.trim() || saving}><Check size={18}/>{isGenerated ? 'Kiểm tra' : 'Check'}</button>}<button type="button" data-intent="ghost" disabled={correct || saving} onClick={() => { void help(); }}><Lightbulb size={18}/>Gợi ý</button></div>
          <div className="dictation-secondary"><button type="button" data-intent="ghost" disabled={translating} onClick={() => { void translate(); }}><Languages size={16}/>{translating ? 'Đang dịch…' : translationError ? 'Thử dịch lại' : 'Dịch câu'}</button><button type="button" data-intent="ghost" onClick={() => { audio.stop(); cancelAdvance(); setPopup('tips'); }}>Cách luyện & phím tắt</button><span role="status">{saving ? 'Đang lưu…' : saveError ? 'Chưa lưu được' : 'Tiến trình được lưu trên thiết bị'}</span></div>{translation && <p className="dictation-translation" lang="vi">{translation}</p>}{translationError && <p role="alert" className="practice-notice">{translationError}</p>}
        </div></div>
      </div>}
    </>}
    <Popup open={popup === 'options'} onClose={() => setPopup(null)} title="Tùy chọn nghe"><div className="dictation-options"><label>Nghe thêm sau mỗi câu<select value={repeats} onChange={e => { audio.stop(); setRepeats(Number(e.target.value)); }}>{[0,1,2,3].map(n => <option key={n} value={n}>{n === 0 ? 'Tắt lặp' : `${n} lượt thêm`}</option>)}</select></label><label>Khoảng nghỉ giữa lượt nghe<select value={gap} onChange={e => { audio.stop(); setGap(Number(e.target.value)); }}>{[.5,1,2].map(n => <option key={n} value={n}>{n} giây</option>)}</select></label><Switch label="Tự chuyển khi trả lời đúng" checked={autoNext} onCheckedChange={value => { cancelAdvance(); setAutoNext(value); }}>Tự chuyển khi trả lời đúng</Switch><p>{speedSupported ? 'Tốc độ chỉ áp dụng cho phiên luyện này. Giọng đọc lấy từ Cài đặt.' : 'Giọng này chưa hỗ trợ đổi tốc độ trong bài. Đổi giọng/provider ở Cài đặt nếu cần.'}</p><button type="button" className="club-button" data-intent="primary" onClick={() => setPopup(null)}>Xong</button></div></Popup>
    <Popup open={popup === 'picker'} onClose={() => setPopup(null)} title="Tiến trình câu luyện"><p className="dictation-muted">Hoàn thành câu hiện tại để tiếp tục. Danh sách này chỉ hiển thị tiến trình.</p><ol className="dictation-picker">{session.segments.map((s,i) => <li key={s.id} aria-current={i === index ? 'step' : undefined}><span>Câu {i+1}</span><span>{status(s.id)}</span></li>)}</ol></Popup>
    <Popup open={popup === 'tips'} onClose={() => setPopup(null)} title="Cách luyện & phím tắt"><div className="dictation-options"><p>Nghe câu, tự viết lại rồi kiểm tra. Phản hồi chỉ gợi ý một từ sai gần nhất; sửa từ đó rồi kiểm tra tiếp. Các từ phía sau được che. Xem transcript hoặc dịch được ghi là có hỗ trợ. Hoàn thành từng câu để tiếp tục; không có bỏ qua hoặc nhảy câu.</p><p><kbd>Ctrl/Cmd + Enter</kbd> để nghe lại ngay khi đang gõ. <kbd>Enter</kbd> kiểm tra, <kbd>Shift + Enter</kbd> xuống dòng. Escape dừng âm thanh.</p><p>Không phân biệt hoa/thường hoặc dấu câu. Chấp nhận các dạng rõ nghĩa như “I’m / I am”, “don’t / do not”. Giữ nguyên tên riêng, dạng viết số/chữ và cách diễn đạt đã nghe; không thay từ đồng nghĩa.</p><button type="button" className="club-button" data-intent="primary" onClick={() => setPopup(null)}>Đã hiểu</button></div></Popup>
  </div>;
}
