import { WordSilenceDetector } from './word-silence-detector';
import { SignalMeter, type CaptureProcessing, type RecordingReport } from './capture-quality';
export const RECORDING_BYTE_LIMIT = 5 * 1024 * 1024;
export interface RawRecording {
    stop(): Promise<{ audio: Blob | null; report: RecordingReport; warning: string }>;
    cancel(): void;
    pause?: () => void;
    resume?: () => void;
}
interface RecordingOptions {
    stopAfterSilence?: boolean;
    onSilence?: () => void;
    maxDurationMs: number;
    processing?: CaptureProcessing;
    onLimit?: () => void;
    onLevel?: (rms: number, waveform: Float32Array) => void;
    channelCount?: 1 | 2;
}
const aborted = () => new DOMException('Đã hủy thu âm.', 'AbortError');
/** This stream owns the local recording; browser ASR may independently use its vendor service. */
export async function openMicrophoneRecording(signal: AbortSignal, options: RecordingOptions): Promise<RawRecording> {
    if (signal.aborted) throw aborted();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('Thiết bị chưa hỗ trợ bản thu nghe lại.');
    const processing = options.processing || 'standard';
    // Headsets can have low native gain. Keep gain balancing independent of
    // echo/noise filtering, which can suppress speech spoken along with a model.
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: processing === 'standard', noiseSuppression: processing === 'standard', ...(options.channelCount ? { channelCount: options.channelCount } : {}), ...(processing === 'unprocessed' ? { autoGainControl: false } : processing === 'headphones' ? { autoGainControl: true } : {}) } }); }
    catch (error) { if (error instanceof Error && ['NotAllowedError', 'SecurityError'].includes(error.name)) throw new DOMException('Bạn chưa cho phép micro. Bạn vẫn có thể luyện bằng cách gõ.', 'NotAllowedError'); throw new Error('Không mở được micro. Hãy kiểm tra thiết bị rồi thử lại.'); }
    const release = () => stream.getTracks().forEach(track => track.stop());
    if (signal.aborted) { release(); throw aborted(); }
    let recorder: MediaRecorder;
    try {
        const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(type => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type));
        recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 64_000 });
    } catch { release(); throw new Error('Không tạo được bản thu. Chữ đã nhận vẫn được giữ.'); }
    const chunks: Blob[] = [], meter = new SignalMeter(), endpoint = options.stopAfterSilence ? new WordSilenceDetector() : null;
    const started = performance.now();
    let bytes = 0, limitReached = false, warning = '', settled = false, stopping = false, paused = false, pausedMs = 0, pauseStarted = 0;
    let context: AudioContext | undefined, source: MediaStreamAudioSourceNode | undefined, analyser: AnalyserNode | undefined;
    let sampleTimer: ReturnType<typeof setInterval> | undefined, stopTimer: ReturnType<typeof setTimeout> | undefined;
    // No decoded whole-recording buffers; observe a small, reusable window at 10 Hz.
    try {
        if (typeof AudioContext !== 'undefined') {
            context = new AudioContext();
            source = context.createMediaStreamSource(stream);
            analyser = context.createAnalyser(); analyser.fftSize = 1024; source.connect(analyser);
            const window = new Float32Array(1024);
            sampleTimer = setInterval(() => {
                if (!paused && context?.state === 'running' && analyser) {
                    analyser.getFloatTimeDomainData(window);
                    meter.add(window);
                    let squares = 0;
                    for (const value of window) squares += value * value;
                    const rms = Math.sqrt(squares / window.length);
                    options.onLevel?.(rms, window);
                    if (endpoint && endpoint.sample(rms, performance.now() - started - pausedMs)) options.onSilence?.();
                }
            }, 100);
            void context.resume().catch(() => {});
        }
    } catch { try { source?.disconnect(); analyser?.disconnect(); } catch {} void context?.close().catch(() => {}); context = undefined; }
    let resolve!: (value: Awaited<ReturnType<RawRecording['stop']>>) => void;
    const done = new Promise<Awaited<ReturnType<RawRecording['stop']>>>(yes => { resolve = yes; });
    const cleanup = () => {
        clearTimeout(limitTimer); clearTimeout(stopTimer); clearInterval(sampleTimer);
        signal.removeEventListener('abort', cancel); try { source?.disconnect(); analyser?.disconnect(); } catch {}
        void context?.close().catch(() => {}); context = undefined; release();
    };
    const settle = (discard = false) => {
        if (settled) return; settled = true;
        if (paused && pauseStarted) pausedMs += performance.now() - pauseStarted;
        const durationMs = Math.max(0, Math.min(options.maxDurationMs, performance.now() - started - pausedMs));
        cleanup();
        const mimeType = recorder.mimeType || chunks[0]?.type || '';
        const audio = !discard && bytes && mimeType.startsWith('audio/') ? new Blob(chunks, { type: mimeType }) : null;
        recorder.ondataavailable = null; recorder.onstop = null; recorder.onerror = null;
        chunks.length = 0;
        resolve({ audio, warning, report: { version: 1, durationMs, bytes: audio?.size || 0, mimeType,
            processing, signal: meter.summary(), limitReached } });
    };
    const stop = () => {
        if (!stopping && !settled) {
            stopping = true;
            stopTimer = setTimeout(() => { warning = 'Bản thu chưa hoàn tất. Chữ được giữ; hãy thử thu lại.'; settle(true); }, 2000);
            // An inactive recorder may still have final dataavailable/onstop events queued.
            try { if (recorder.state !== 'inactive') recorder.stop(); }
            catch { warning = 'Không hoàn tất được bản thu. Chữ vẫn được giữ.'; settle(true); }
        }
        return done;
    };
    const cancel = () => {
        if (settled) return;
        recorder.ondataavailable = null; recorder.onstop = null;
        try { if (recorder.state !== 'inactive') recorder.stop(); } catch {}
        // Release immediately; late chunks must not retain an abandoned take.
        settle(true);
    };
    const pause = () => {
        if (settled || stopping || paused) return;
        try {
            if (recorder.state === 'recording' && typeof recorder.pause === 'function') {
                recorder.pause();
                paused = true;
                pauseStarted = performance.now();
            }
        } catch {}
    };
    const resume = () => {
        if (settled || stopping || !paused) return;
        try {
            if (recorder.state === 'paused' && typeof recorder.resume === 'function') {
                recorder.resume();
                if (pauseStarted) pausedMs += performance.now() - pauseStarted;
                pauseStarted = 0;
                paused = false;
            }
        } catch {}
    };
    const limit = () => { if (settled) return; limitReached = true; warning = 'Đã dừng ở giới hạn bản thu. Bạn có thể tiếp tục bằng lượt mới.'; options.onLimit?.(); void stop(); };
    const limitTimer = setTimeout(limit, options.maxDurationMs);
    recorder.ondataavailable = event => {
        if (settled || !event.data.size) return;
        if (bytes + event.data.size > RECORDING_BYTE_LIMIT) {
            warning = 'Bản thu vượt 5 MiB nên không được giữ; chữ vẫn còn. Hãy thu đoạn ngắn hơn.';
            limitReached = true; options.onLimit?.();
            settle(true);
            try { if (recorder.state !== 'inactive') recorder.stop(); } catch {}
            return;
        }
        bytes += event.data.size; chunks.push(event.data);
    };
    recorder.onerror = () => { warning = 'Bản thu bị gián đoạn; chữ vẫn được giữ.'; options.onLimit?.(); cancel(); };
    recorder.onstop = () => settle();
    signal.addEventListener('abort', cancel, { once: true });
    try { recorder.start(250); } catch { cancel(); throw new Error('Không bắt đầu được bản thu. Hãy thử lại hoặc nhập chữ.'); }
    if (signal.aborted) cancel();
    return { stop, cancel, pause, resume };
}
