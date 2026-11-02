/** Signal observations only: never pronunciation, speech detection or a proficiency score. */
export interface SignalSummary {
    samples: number;
    rmsDbfs: number | null;
    peak: number;
    clippedRatio: number;
    level: 'unknown' | 'quiet' | 'low' | 'present' | 'clipping';
}
export class SignalMeter {
    private squares = 0;
    private samples = 0;
    private clipped = 0;
    private peak = 0;
    add(values: ArrayLike<number>) {
        for (let i = 0; i < values.length; i++) {
            const value = values[i];
            if (!Number.isFinite(value)) continue;
            const absolute = Math.abs(value);
            this.squares += value * value;
            this.peak = Math.max(this.peak, absolute);
            this.clipped += absolute >= 0.99 ? 1 : 0;
            this.samples++;
        }
    }
    summary(): SignalSummary {
        const rms = this.samples ? Math.sqrt(this.squares / this.samples) : 0;
        const clippedRatio = this.samples ? this.clipped / this.samples : 0;
        return { samples: this.samples, rmsDbfs: this.samples ? Math.max(-100, 20 * Math.log10(Math.max(rms, 0.00001))) : null,
            peak: this.peak, clippedRatio, level: !this.samples ? 'unknown' : clippedRatio > 0.01 ? 'clipping' : rms < 0.003 ? 'quiet' : rms < 0.012 ? 'low' : 'present' };
    }
}
export type CaptureProcessing = 'standard' | 'unprocessed' | 'headphones' | 'shadow-reference';
export interface RecordingReport {
    version: 1;
    durationMs: number;
    bytes: number;
    mimeType: string;
    processing: CaptureProcessing;
    signal: SignalSummary;
    limitReached: boolean;
}
export interface CaptureReport extends RecordingReport {
    recognition: 'final' | 'interim' | 'timeout' | 'interrupted' | 'empty' | 'unavailable';
    readyMs: number;
    finalizeMs: number;
    prefixRevised: boolean;
}
export function signalAdvice(signal: SignalSummary) {
    switch (signal.level) {
        case 'quiet': return 'Bản thu có tín hiệu rất nhỏ. Kiểm tra micro và nghe lại trước khi gửi.';
        case 'low': return 'Tín hiệu hơi nhỏ. Thử nói gần micro hơn và nghe lại.';
        case 'clipping': return 'Tín hiệu có thể bị rè. Thử đưa micro xa hơn một chút.';
        case 'present': return 'Có tín hiệu âm thanh; chưa xác định đó là lời nói, tiếng nền hay tiếng mẫu.';
        default: return 'Chưa đo được mức tín hiệu. Bạn vẫn có thể nghe lại bản thu.';
    }
}
/** Allowlist: exports no learner text/audio, device identifiers, provider data or keys. */
export function measurementExport(report: CaptureReport | RecordingReport) {
    return { version: 1, durationMs: report.durationMs, bytes: report.bytes, mimeType: report.mimeType,
        processing: report.processing, signal: { samples: report.signal.samples, rmsDbfs: report.signal.rmsDbfs,
            peak: report.signal.peak, clippedRatio: report.signal.clippedRatio, level: report.signal.level },
        limitReached: report.limitReached,
        ...('recognition' in report ? { recognition: report.recognition, readyMs: report.readyMs, finalizeMs: report.finalizeMs, prefixRevised: report.prefixRevised } : {}) };
}
