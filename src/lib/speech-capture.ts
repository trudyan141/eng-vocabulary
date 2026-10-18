import type { SpeechRecognition, SpeechRecognitionEvent } from '@/components/roleplay/utils';
import { DictationBuffer } from './speaking-dictation';
import type { RawRecording } from './microphone-recording';
import type { CaptureProcessing, CaptureReport } from './capture-quality';
export type CapturePhase = 'idle' | 'preparing' | 'recording' | 'finalizing' | 'ready';
export interface CaptureState {
    id: number; phase: CapturePhase; text: string; rawText: string; caret: number;
    audio: Blob | null; report: CaptureReport | null; error: string; warning: string;
}
export interface CapturePorts {
    recognition(): SpeechRecognition | null;
    record(signal: AbortSignal, processing: CaptureProcessing, onLimit: () => void): Promise<RawRecording>;
    cue(): Promise<void>;
    now(): number;
}
export class SpeechCaptureController {
    private state: CaptureState = { id: 0, phase: 'idle', text: '', rawText: '', caret: 0, audio: null, report: null, error: '', warning: '' };
    private listeners = new Set<() => void>();
    private epoch = 0;
    private request: AbortController | null = null;
    private recognition: SpeechRecognition | null = null;
    private recording: RawRecording | null = null;
    private dictation = new DictationBuffer();
    private finishing: Promise<CaptureState> | null = null;
    private settleRecognition: (() => void) | null = null;
    private timer: ReturnType<typeof setTimeout> | undefined;
    private deadline: ReturnType<typeof setTimeout> | undefined;
    private ended = false;
    private interim = false;
    private timedOut = false;
    private interrupted = false;
    private started = 0;
    private readyMs = 0;
    private revised = false;
    constructor(private ports: CapturePorts, private onText: (text: string, raw: string, caret: number) => void,
        private options = { maxDurationMs: 180_000, maxTextLength: 20_000, finalWaitMs: 1500 }) {}
    subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
    setOnText = (listener: (text: string, raw: string, caret: number) => void) => { this.onText = listener; };
    getSnapshot = () => this.state;
    private publish(patch: Partial<CaptureState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach(listener => listener()); }
    private detach(abort: boolean) {
        const r = this.recognition; this.recognition = null;
        if (!r) return;
        r.onresult = null; r.onstart = null; r.onerror = null; r.onend = null;
        if (abort) try { r.abort(); } catch {}
    }
    cancel = () => {
        const active = ['preparing', 'recording', 'finalizing'].includes(this.state.phase);
        this.epoch++; this.request?.abort(); this.request = null;
        clearTimeout(this.timer); clearTimeout(this.deadline);
        this.settleRecognition?.(); this.settleRecognition = null; this.finishing = null;
        this.detach(true); this.recording?.cancel(); this.recording = null;
        if (active) this.publish({ phase: 'idle', audio: null, report: null });
    };
    clear = () => { this.cancel(); this.publish({ audio: null, report: null, error: '', warning: '', rawText: '' }); };
    discardAudio = () => this.publish({ audio: null });
    reanchor = (base: string, start: number, end: number) => this.dictation.reanchor(base, start, end);
    async start(base = '', start = base.length, end = start, processing: CaptureProcessing = 'standard') {
        if (['preparing', 'recording', 'finalizing'].includes(this.state.phase)) return;
        this.cancel(); const token = ++this.epoch, request = new AbortController(); this.request = request;
        this.dictation.reset(base, start, end); this.started = this.ports.now(); this.ended = false; this.interim = false; this.timedOut = false; this.interrupted = false; this.revised = false;
        this.publish({ id: token, phase: 'preparing', text: base, rawText: '', caret: start, audio: null, report: null, error: '', warning: '' });
        let r: SpeechRecognition | null = null;
        try {
            r = this.ports.recognition();
            await this.ports.cue();
            if (token !== this.epoch) return;
            try {
                const take = await this.ports.record(request.signal, processing, () => { if (token === this.epoch) void this.finish(); });
                if (token !== this.epoch) { take.cancel(); return; }
                this.recording = take;
            } catch (error) {
                if (token !== this.epoch) return;
                if (error instanceof Error && ['NotAllowedError', 'SecurityError'].includes(error.name)) throw error;
                if (!r) throw error;
                this.publish({ warning: 'Không có bản thu nghe lại; vẫn có thể dùng nhận chữ của trình duyệt.' });
            }
            if (token !== this.epoch) return;
            this.readyMs = Math.max(0, this.ports.now() - this.started);
            this.publish({ phase: 'recording' });
            if (!r) this.publish({ warning: 'Nhận chữ chưa được hỗ trợ; bạn có thể nghe lại và tự nhập transcript.' });
            else {
                this.recognition = r; r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
                r.onresult = (event: SpeechRecognitionEvent) => {
                    if (token !== this.epoch) return;
                    const parts: string[] = []; let interim = false;
                    for (let i = 0; i < event.results.length; i++) { parts.push(event.results[i][0].transcript); if (!event.results[i].isFinal) interim = true; }
                    this.interim = interim;
                    const result = this.dictation.update(parts.join(' ').trim().slice(0, this.options.maxTextLength));
                    const text = result.text.slice(0, this.options.maxTextLength), caret = Math.min(result.caret, text.length);
                    this.revised ||= result.prefixRevised;
                    this.publish({ text, rawText: result.raw, caret, ...(result.prefixRevised ? { warning: 'Trình duyệt sửa phần chữ trước con trỏ. Kiểm tra chữ máy nghe trong bản thu trước khi gửi.' } : {}) });
                    this.onText(text, result.raw, caret);
                };
                r.onstart = () => { if (token === this.epoch) this.readyMs = Math.max(0, this.ports.now() - this.started); };
                r.onend = () => { if (token !== this.epoch) return; this.ended = true; this.settleRecognition?.(); if (this.state.phase === 'recording') void this.finish(); };
                r.onerror = event => {
                    if (token !== this.epoch) return;
                    this.interrupted = true;
                    const category = (event as Event & { error?: string }).error;
                    this.publish({ error: category === 'not-allowed' || category === 'service-not-allowed' ? 'Chưa có quyền mic. Cho phép mic hoặc nhập câu trả lời.' : category === 'no-speech' ? 'Chưa nghe thấy lời nói. Nghe lại bản thu hoặc thử lại.' : 'Nhận chữ bị gián đoạn. Bản thu và chữ đã nhận vẫn được giữ.' });
                    this.ended = true; this.settleRecognition?.(); if (this.state.phase === 'recording') void this.finish();
                };
                try { r.start(); } catch { this.interrupted = true; this.detach(true); this.ended = true; this.publish({ error: 'Nhận chữ chưa sẵn sàng. Dừng để nghe lại bản thu hoặc tự nhập chữ.' }); }
            }
            if (this.state.phase === 'recording') this.deadline = setTimeout(() => { if (token === this.epoch) void this.finish(); }, this.options.maxDurationMs);
        } catch (error) {
            if (token !== this.epoch) return;
            this.cancel(); this.publish({ error: error instanceof Error && ['NotAllowedError', 'SecurityError'].includes(error.name) ? 'Bạn chưa cho phép micro. Bạn vẫn có thể luyện bằng cách gõ.' : 'Không mở được micro. Hãy thử lại hoặc nhập câu trả lời.' });
        }
    }
    finish = (): Promise<CaptureState> => {
        if (this.finishing) return this.finishing;
        if (this.state.phase === 'preparing') { this.cancel(); return Promise.resolve(this.state); }
        if (this.state.phase !== 'recording') return Promise.resolve(this.state);
        const token = this.epoch, finishedAt = this.ports.now(), r = this.recognition;
        clearTimeout(this.deadline); this.publish({ phase: 'finalizing' });
        const ended = new Promise<void>(resolve => {
            this.settleRecognition = resolve;
            if (!r || this.ended) { resolve(); return; }
            this.timer = setTimeout(() => { this.timedOut = true; resolve(); }, this.options.finalWaitMs);
            try { r.stop(); } catch { this.timedOut = true; resolve(); }
        });
        this.finishing = (async () => {
            await ended;
            if (token !== this.epoch) return this.state;
            clearTimeout(this.timer); this.settleRecognition = null;
            this.detach(true);
            let recorded: Awaited<ReturnType<RawRecording['stop']>> | undefined;
            try { recorded = await this.recording?.stop(); }
            catch { if (token === this.epoch) { this.recording?.cancel(); this.publish({ error: 'Bản thu chưa hoàn tất. Chữ vẫn được giữ; hãy nghe/thu lại trước khi gửi.' }); } }
            if (token !== this.epoch) return this.state;
            this.recording = null;
            this.request = null;
            const report: CaptureReport = { version: 1, durationMs: recorded?.report.durationMs ?? Math.max(0, this.ports.now() - this.started),
                bytes: recorded?.report.bytes || 0, mimeType: recorded?.report.mimeType || '', processing: recorded?.report.processing || 'standard',
                signal: recorded?.report.signal || { samples: 0, rmsDbfs: null, peak: 0, clippedRatio: 0, level: 'unknown' }, limitReached: recorded?.report.limitReached || false,
                recognition: !r ? 'unavailable' : this.interrupted ? 'interrupted' : this.timedOut ? 'timeout' : !this.state.rawText.trim() ? 'empty' : this.interim ? 'interim' : 'final',
                readyMs: this.readyMs, finalizeMs: Math.max(0, this.ports.now() - finishedAt), prefixRevised: this.revised };
            this.publish({ phase: 'ready', audio: recorded?.audio || null, report,
                warning: recorded?.warning || (this.timedOut || this.interim ? 'Chữ chưa được trình duyệt chốt chắc chắn. Kiểm tra lại trước khi gửi.' : this.state.warning) });
            this.finishing = null; return this.state;
        })();
        return this.finishing;
    };
}
