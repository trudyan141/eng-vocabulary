'use client';
import { useEffect, useRef, useState } from 'react';
import { Volume2, Mic, Square } from 'lucide-react';
import type { IpaSound } from '@/data/ipa-data';
import { speakSentence, stopCurrentAudio } from '@/services/tts';
import { useSettings } from '@/hooks/useSettings';
import { useMicrophoneCapture } from '@/hooks/useMicrophoneCapture';
import { ipaWordMatch } from '@/lib/ipa-word-match';
import Popup from '@/components/ui/Popup';
import CaptureReview, { CaptureStatus } from './CaptureReview';
import './capture-review.css';
interface IPAPracticeModalProps {
    sound: IpaSound; targetWord?: string; isOpen: boolean; onClose: () => void;
    onSaveScore: (score: number) => void | Promise<void>; currentScore?: number;
}
export default function IPAPracticeModal({ sound, targetWord, isOpen, onClose, onSaveScore }: IPAPracticeModalProps) {
    const { settings } = useSettings();
    const capture = useMicrophoneCapture(() => {}, { maxDurationMs: 15_000, maxTextLength: 2000 });
    const practiceWord = targetWord || sound.examples?.[0]?.word || sound.name;
    const transcription = sound.examples?.find(example => example.word === practiceWord)?.transcription || `/${sound.symbol}/`;
    const saved = useRef<number | null>(null), alive = useRef(true);
    const [error, setError] = useState('');
    const match = capture.phase === 'ready' && capture.rawText && capture.report?.signal.level !== 'quiet' ? ipaWordMatch(practiceWord, capture.rawText) : null;
    useEffect(() => { alive.current = true; return () => { alive.current = false; stopCurrentAudio(); }; }, []);
    useEffect(() => {
        if (!isOpen || !match || saved.current === capture.id) return;
        saved.current = capture.id;
        // Keep the existing score map/formula. Never describe this text match as an acoustic result.
        void Promise.resolve(onSaveScore(match.score)).catch(() => { if (alive.current) setError('Chưa lưu được độ khớp chữ. Bạn vẫn có thể nghe lại và thử lại.'); });
    }, [isOpen, match, capture.id, onSaveScore]);
    const close = () => { capture.clear(); stopCurrentAudio(); onClose(); };
    const listen = async () => {
        capture.cancel(); setError('');
        try { await speakSentence(practiceWord, settings.tts); }
        catch { if (alive.current) setError('Chưa phát được giọng đã chọn. Hãy thử lại.'); }
    };
    return <Popup open={isOpen} onClose={close} title="Luyện nhận diện từ">
        <div className="ipa-practice" aria-label="Pronunciation practice">
            <div><h2 className="ipa-practice-word" lang="en">{practiceWord}</h2><p className="ipa-practice-phonetics">{transcription}</p></div>
            <p>Nghe mẫu, thu một từ rồi bấm Dừng. Dùng tai nghe để hạn chế tiếng mẫu lọt vào micro.</p>
            <div className="ipa-practice-actions">
                <button data-intent="secondary" onClick={() => void listen()}><Volume2 size={20} aria-hidden="true"/>Nghe mẫu</button>
                <button data-intent="primary" className="record-control" data-recording={capture.recording} aria-label={capture.recording ? 'Dừng ghi âm phát âm' : 'Ghi âm phát âm'} disabled={!capture.supported || capture.phase === 'preparing' || capture.finalizing} onClick={() => { setError(''); if (capture.recording) void capture.finish(true); else void capture.start(''); }}>
                    {capture.recording ? <Square size={20} aria-hidden="true"/> : <Mic size={20} aria-hidden="true"/>}{capture.finalizing ? 'Đang chốt…' : capture.recording ? 'Dừng' : 'Thu từ này'}
                </button>
                <CaptureReview audio={capture.audio} report={capture.report} rawText={capture.rawText} phase={capture.phase} processing={capture.processing} setProcessing={capture.setProcessing}/>
            </div>
            <CaptureStatus {...capture}/>
            {capture.rawText ? <p lang="en">Máy nghe: {capture.rawText}</p> : null}
            {match ? <div className="ipa-practice-result"><strong>Độ khớp chữ: {match.score}%</strong><p>{match.score === 100 ? 'Bộ nhận dạng đã nhận ra từ đích.' : 'Bản chữ chưa khớp hoàn toàn. Nghe lại mẫu và bản thu rồi thử tiếp nhé.'}</p></div> : null}
            <p>Phát âm từng âm: chưa đo. Độ khớp chữ không xác nhận bạn phát âm đúng hoặc sai âm nào.</p>
            {error ? <p role="status">{error}</p> : null}
        </div>
    </Popup>;
}
