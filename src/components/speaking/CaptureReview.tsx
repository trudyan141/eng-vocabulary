'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioLines, Download } from 'lucide-react';
import Popup from '@/components/ui/Popup';
import Switch from '@/components/ui/Switch';
import { measurementExport, signalAdvice, type CaptureProcessing, type CaptureReport, type RecordingReport } from '@/lib/capture-quality';
import type { CapturePhase } from '@/lib/speech-capture';
import './capture-review.css';
export interface CaptureReviewProps {
    audio: Blob | null; report: CaptureReport | RecordingReport | null; phase?: CapturePhase;
    rawText?: string; text?: string; processing?: CaptureProcessing; iconOnly?: boolean;
    setProcessing?: (processing: CaptureProcessing) => void;
}
export function CaptureStatus({ phase, error, warning, report, className = '' }: { className?: string; phase: CapturePhase; error: string; warning: string; report: CaptureReport | null }) {
    const message = error || (phase === 'preparing' ? 'Đang mở micro…' : phase === 'finalizing' ? 'Đang chốt chữ và bản thu…' : warning || (report && ['quiet', 'low', 'clipping'].includes(report.signal.level) ? signalAdvice(report.signal) : ''));
    return message ? <p className={`capture-status ${className}`} role="status">{message}</p> : null;
}
export default function CaptureReview({ audio, report, rawText, text, phase = 'ready', processing, setProcessing, iconOnly = false }: CaptureReviewProps) {
    const [open, setOpen] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const active = ['preparing', 'recording', 'finalizing'].includes(phase);
    useEffect(() => {
        if (!open || !audio || !audioRef.current) return;
        const url = URL.createObjectURL(audio), player = audioRef.current;
        player.src = url;
        return () => { player.pause(); player.removeAttribute('src'); player.load(); URL.revokeObjectURL(url); };
    }, [audio, open]);
    useEffect(() => {
        if (!open) return;
        const stop = (event: Event) => { if ((event as CustomEvent<{ source?: HTMLAudioElement }>).detail?.source !== audioRef.current) audioRef.current?.pause(); };
        const hidden = () => { if (document.hidden) audioRef.current?.pause(); };
        window.addEventListener('learning-stop-audio', stop); document.addEventListener('visibilitychange', hidden);
        return () => { window.removeEventListener('learning-stop-audio', stop); document.removeEventListener('visibilitychange', hidden); };
    }, [open]);
    const close = () => { audioRef.current?.pause(); setOpen(false); };
    const download = () => {
        if (!report) return;
        const url = URL.createObjectURL(new Blob([JSON.stringify(measurementExport(report), null, 2)], { type: 'application/json' }));
        const a = document.createElement('a'); a.href = url; a.download = 'microphone-measurements.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    return <>
        <button data-intent="ghost" className="capture-review-trigger" aria-label="Bản thu và chất lượng micro" title="Bản thu và chất lượng micro" onClick={() => setOpen(true)}><AudioLines size={18} aria-hidden="true"/>{!iconOnly ? <span>Bản thu</span> : null}</button>
        <Popup open={open} onClose={close} title="Bản thu và chất lượng micro">
            <section className="capture-review">
                <p>Bản thu ở trên thiết bị. Nhận chữ có thể dùng dịch vụ của trình duyệt; không có model mới được tải vào app.</p>
                {active ? <p role="status">{phase === 'preparing' ? 'Đang mở micro…' : phase === 'finalizing' ? 'Đang hoàn tất bản thu…' : 'Đang thu. Bấm Dừng để nghe lại và xem số đo.'}</p> : audio ? <audio ref={audioRef} controls aria-label="Nghe lại bản thu micro" onPlay={() => window.dispatchEvent(new CustomEvent('learning-stop-audio', { detail: { source: audioRef.current } }))}/> : <p>Chưa có bản thu nghe lại. Bạn vẫn có thể kiểm tra bản chữ hoặc thử thu một lượt.</p>}
                {report ? <>
                    <p>{signalAdvice(report.signal)}</p>
                    <dl className="capture-measurements">
                        <div><dt>Thời lượng</dt><dd>{(report.durationMs / 1000).toFixed(1)} giây</dd></div>
                        <div><dt>Dung lượng</dt><dd>{(report.bytes / 1024).toFixed(1)} KiB</dd></div>
                        <div><dt>Mức tín hiệu</dt><dd>{report.signal.rmsDbfs === null ? 'Chưa đo' : `${report.signal.rmsDbfs.toFixed(1)} dBFS`}</dd></div>
                        <div><dt>Mẫu tín hiệu chạm ngưỡng rè</dt><dd>{report.signal.samples ? `${(report.signal.clippedRatio * 100).toFixed(1)}%` : 'Chưa đo'}</dd></div>
                        {'recognition' in report ? <><div><dt>Kết quả chữ</dt><dd>{{ final: 'Đã có kết quả cuối', empty: 'Chưa nhận được chữ', interim: 'Cần kiểm tra chữ tạm', timeout: 'Hết thời gian chờ chốt', interrupted: 'Nhận chữ bị gián đoạn', unavailable: 'Nhận chữ chưa có' }[report.recognition]}</dd></div><div><dt>Đợi chốt</dt><dd>{Math.round(report.finalizeMs)} ms</dd></div></> : null}
                    </dl>
                    <p className="capture-limitation">Đây là số đo tín hiệu và thời gian, chưa phải điểm phát âm hay độ trôi chảy. Tín hiệu có thể gồm quạt, loa hoặc tiếng mẫu.</p>
                    <button data-intent="secondary" className="capture-measurements-download" onClick={download}><Download size={16} aria-hidden="true"/>Tải số đo không kèm nội dung</button>
                </> : null}
                {rawText ? <div className="capture-transcripts"><h3>Chữ máy nghe trong lượt này</h3><p lang="en">{rawText}</p>{text !== undefined && text !== rawText ? <><h3>Bản chữ đang dùng</h3><p lang="en">{text}</p><p>Hai bản có thể khác do chỉnh tay hoặc ghép vào nội dung đã có. Chấm nội dung dùng bản chữ bạn xác nhận.</p></> : null}</div> : null}
                {setProcessing ? <div className="capture-processing"><Switch checked={processing === 'unprocessed'} disabled={active} label="Thu đối chiếu không lọc vọng và ồn" onCheckedChange={value => setProcessing(value ? 'unprocessed' : 'standard')}>Thu đối chiếu không lọc vọng và ồn</Switch><p>Áp dụng cho lượt thu tiếp theo, nếu trình duyệt hỗ trợ. Chỉ điều khiển bản thu nghe lại; dịch vụ nhận chữ có thể dùng luồng riêng. Mặc định là thu chuẩn.</p></div> : null}
            </section>
        </Popup>
    </>;
}
