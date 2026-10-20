'use client';
import SpeakingAssessmentResult from './SpeakingAssessmentResult';
import { useEffect, useRef, useState } from 'react';
import { Volume2, Mic, Square, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { IpaSound } from '@/data/ipa-data';
import { speakSentence, stopCurrentAudio } from '@/services/tts';
import { useSettings } from '@/hooks/useSettings';
import { useMicrophoneCapture } from '@/hooks/useMicrophoneCapture';
import { requestIpaAudioFeedback, type IpaAudioFeedback } from '@/lib/ipa-audio-feedback';
import { currentScope } from '@/lib/cloud/scope';
import type { IPAScore, IpaSaveContext } from '@/lib/ipa-progress';
import Popup from '@/components/ui/Popup';
import CaptureReview from './CaptureReview';
import IpaProgress from './IpaProgress';
import './capture-review.css';
interface Props {
    sound: IpaSound; targetWord?: string; isOpen: boolean; onClose: () => void;
    onSaveScore: (score: number, feedback?: IpaAudioFeedback, context?: IpaSaveContext) => void | Promise<void>;
    currentScore?: number; previousResult?: IPAScore;
}
interface Run extends IpaSaveContext { id: number; word: string; key: string; model: string }
interface Job { id: number; word: string; status: 'pending' | 'saving' | 'saved' | 'insufficient' | 'error' | 'save-error'; feedback?: IpaAudioFeedback; error?: string }
export default function IPAPracticeModal({ sound, targetWord, isOpen, onClose, onSaveScore, previousResult }: Props) {
    const { settings } = useSettings();
    const capture = useMicrophoneCapture(() => {}, { recognize: false, stopAfterSilence: true, maxDurationMs: 10_000, maxTextLength: 2000 });
    const word = targetWord || sound.examples?.[0]?.word || sound.name;
    const transcription = sound.examples?.find(example => example.word === word)?.transcription || `/${sound.symbol}/`;
    const run = useRef<Run | null>(null), request = useRef<AbortController | null>(null), alive = useRef(true), handled = useRef<number | null>(null);
    const saveCallback = useRef(onSaveScore);
    useEffect(() => { saveCallback.current = onSaveScore; }, [onSaveScore]);
    const cancelCapture = capture.cancel;
    const [job, setJob] = useState<Job | null>(null), [error, setError] = useState('');
    const activeJob = job?.id === capture.id && job.word === word ? job : null;
    const pending = activeJob?.status === 'pending' || activeJob?.status === 'saving';
    const invalidate = () => { request.current?.abort(); request.current = null; run.current = null; };
    useEffect(() => {
        alive.current = true;
        const cancel = () => { invalidate(); setJob(value => value?.status === 'pending' || value?.status === 'saving' ? null : value); };
        const hidden = () => { if (document.hidden) cancel(); };
        window.addEventListener('learning-stop-audio', cancel); document.addEventListener('visibilitychange', hidden);
        return () => { alive.current = false; invalidate(); cancelCapture(); stopCurrentAudio(); window.removeEventListener('learning-stop-audio', cancel); document.removeEventListener('visibilitychange', hidden); };
    }, [word, isOpen, cancelCapture]);
    const save = async (take: Run, feedback: IpaAudioFeedback) => {
        if (run.current !== take || !alive.current || typeof feedback.practiceScore !== 'number') return;
        setJob({ id: take.id, word: take.word, status: 'saving', feedback });
        try {
            await saveCallback.current(feedback.practiceScore, feedback, take);
            if (run.current === take && alive.current) setJob({ id: take.id, word: take.word, status: 'saved', feedback });
        } catch {
            if (run.current === take && alive.current) setJob({ id: take.id, word: take.word, status: 'save-error', feedback, error: 'Chưa lưu được tiến độ. Kết quả vẫn còn; hãy thử lưu lại.' });
        }
    };
    const process = async (take: Run) => {
        const state = capture.getSnapshot();
        if (run.current !== take || request.current || !state.audio || !state.report || state.id !== take.id) return;
        const abort = new AbortController(); request.current = abort;
        setJob({ id: take.id, word: take.word, status: 'pending' });
        try {
            const feedback = await requestIpaAudioFeedback({ audio: state.audio, durationMs: state.report.durationMs, word: take.word, targetSound: sound.symbol, consent: true,attemptId:take.attemptId }, take.key, take.model, abort.signal);
            if (abort.signal.aborted || run.current !== take || !alive.current) return;
            if (feedback.quality === 'insufficient') setJob({ id: take.id, word: take.word, status: 'insufficient', feedback });
            else await save(take, feedback);
        } catch (failure) {
            if (!abort.signal.aborted && run.current === take && alive.current) setJob({ id: take.id, word: take.word, status: 'error', error: failure instanceof Error ? failure.message : 'Bấm Đánh giá lại với bản thu đang giữ.' });
        } finally { if (request.current === abort) request.current = null; }
    };
    // Exactly one automatic assessment for a completed, user-started take; no regrade on render/reopen.
    const processRef = useRef(process);
    useEffect(() => { processRef.current = process; });
    useEffect(() => {
        const take = run.current;
        if (!isOpen || capture.phase !== 'ready' || !take || take.id !== capture.id || handled.current === take.id) return;
        handled.current = take.id; void processRef.current(take);
    }, [isOpen, capture.phase, capture.id]);
    const begin = () => {
        if (capture.active || pending) return;
        invalidate(); setJob(null); setError('');
        const starting = capture.start(''); // Shared audio-stop event runs before the new take owns a plan.
        run.current = { id: capture.getSnapshot().id, word, scope: currentScope(), attemptId: crypto.randomUUID(), key: settings.geminiApiKey || '', model: settings.geminiSkillsModel || '' };
        void starting;
    };
    const close = () => { invalidate(); capture.clear(); stopCurrentAudio(); onClose(); };
    const listen = async () => {
        invalidate(); capture.cancel(); setJob(null); setError('');
        try { await speakSentence(word, settings.tts); } catch { if (alive.current) setError('Chưa phát được mẫu. Bạn có thể thử lại.'); }
    };
    const feedback = activeJob?.feedback;
    const showPrevious = !activeJob && !capture.active && previousResult;
    const retry=()=>{if(run.current){const next={...run.current,key:settings.geminiApiKey||'',model:settings.geminiSkillsModel||''};run.current=next;void process(next)}};
    return <Popup open={isOpen} onClose={close} title="Luyện phát âm IPA">
        <div className="ipa-practice" aria-label="Pronunciation practice">
            <div><h2 className="ipa-practice-word" lang="en">{word}</h2><p className="ipa-practice-phonetics">{transcription}</p></div>
            <p>Chạm micro rồi đọc một từ. Mic tự dừng khi bạn ngừng nói.</p>
            <div className="ipa-practice-actions">
                <button data-intent="secondary" aria-label="Nghe mẫu" title="Nghe mẫu" disabled={pending} onClick={() => void listen()}><Volume2 size={20} aria-hidden="true"/></button>
                <button data-intent={activeJob?.status === 'error' || activeJob?.status === 'save-error' ? 'secondary' : 'primary'} className="record-control" data-recording={capture.recording} aria-label={capture.recording ? 'Dừng ghi âm phát âm' : 'Thu và chấm phát âm'} title={capture.recording ? 'Dừng ghi âm' : 'Thu và chấm · Gửi bản thu tới Gemini, dùng hạn mức trong Cài đặt'} aria-busy={capture.phase === 'preparing' || capture.finalizing || pending} disabled={!capture.supported || capture.phase === 'preparing' || capture.finalizing || pending} onClick={() => capture.recording ? void capture.finish() : begin()}>
                    {capture.phase === 'preparing' || capture.finalizing || pending ? <LoaderCircle size={20} aria-hidden="true"/> : capture.recording ? <Square size={20} aria-hidden="true"/> : <Mic size={20} aria-hidden="true"/>}
                </button>
                <CaptureReview iconOnly audio={capture.audio} report={capture.report} phase={capture.phase}/>
            </div>
            {pending ? <p role="status">{activeJob?.status === 'saving' ? 'Đang lưu tiến độ…' : 'Đang chấm bản thu…'}</p> : null}
            {activeJob?.status === 'pending' ? <button data-intent="secondary" onClick={() => { invalidate(); setJob(null); }}>Hủy chấm</button> : null}
            {feedback ? <section className="ipa-audio-feedback" aria-label="Kết quả luyện IPA" aria-live="polite">
                {feedback.assessment?<SpeakingAssessmentResult assessment={feedback.assessment}/>:feedback.quality === 'usable' && feedback.practiceScore !== null ? <><h3 title="Điểm AI là ước lượng để luyện tập">Điểm luyện tập · {feedback.practiceScore}/100</h3><IpaProgress score={feedback.practiceScore} label={word}/></> : <h3>Thu lại hoặc đánh giá lại bản nói</h3>}
                <p>{feedback.reason}</p>
                {activeJob?.status === 'saved' ? <span role="status" className="sr-only">Đã lưu tiến độ</span> : null}
            </section> : showPrevious ? <section className="ipa-audio-feedback" aria-label="Kết quả lần trước"><h3>Lần luyện trước</h3>{previousResult.assessment&&<SpeakingAssessmentResult assessment={previousResult.assessment}/>}<IpaProgress score={previousResult.score} label={word} legacy={!previousResult.evaluationSource}/>{previousResult.feedback ? <p>{previousResult.feedback}</p> : null}</section> : null}
            {capture.phase === 'ready' && !capture.audio ? <p role="alert">Chưa có bản thu để chấm. Hãy thu lại.</p> : null}
            {capture.error || error || activeJob?.error ? <p role="alert">{capture.error ? 'Không thu được âm thanh. Kiểm tra micro và quyền trình duyệt rồi thử lại.' : error || activeJob?.error}</p> : null}
            {activeJob?.status === 'error'||activeJob?.status==='insufficient' ? <button data-intent="primary" onClick={retry}>Đánh giá lại</button> : null}
            {activeJob?.status === 'save-error' ? <button data-intent="primary" onClick={() => { if (run.current && feedback) void save(run.current, feedback); }}>Lưu kết quả</button> : null}
            {!settings.geminiApiKey ? <p>Thêm Gemini key trong <Link href="/settings" onClick={close}>Cài đặt</Link> để thu và chấm.</p> : null}
        </div>
    </Popup>;
}
