'use client';
import { useEffect, useLayoutEffect, useRef, useState, useCallback, useSyncExternalStore, type RefObject } from 'react';
import { SpeechCaptureController } from '@/lib/speech-capture';
import { openMicrophoneRecording } from '@/lib/microphone-recording';
import { recordingStartCue, recordingStopCue } from '@/services/recordingFeedback';
import { stopCurrentAudio } from '@/services/tts';
import type { CaptureProcessing } from '@/lib/capture-quality';
export interface MicrophoneOptions { recognize?: boolean; stopAfterSilence?: boolean; maxDurationMs?: number; maxTextLength?: number; inputRef?: RefObject<HTMLTextAreaElement | null> }
export function useMicrophoneCapture(onText: (text: string, raw: string, caret: number) => void, options: MicrophoneOptions = {}) {
    const callback = useRef(onText), caret = useRef<number | null>(null), live = useRef(false);
    useLayoutEffect(() => { callback.current = onText; });
    const maxDurationMs = options.maxDurationMs ?? 180_000;
    const [controller] = useState(() => new SpeechCaptureController({
        recognition: () => { if (options.recognize === false) return null; const API = window.SpeechRecognition || window.webkitSpeechRecognition; return API ? new API() : null; },
        record: (signal, processing, onLimit) => openMicrophoneRecording(signal, { maxDurationMs, processing, onLimit, stopAfterSilence: options.stopAfterSilence, onSilence: onLimit }),
        cue: recordingStartCue, now: () => performance.now(),
    }, () => {},
    { maxDurationMs, maxTextLength: options.maxTextLength ?? 20_000, finalWaitMs: 1500 }));
    useLayoutEffect(() => { controller.setOnText((text, raw, position) => { if (live.current) { caret.current = position; callback.current(text, raw, position); } }); }, [controller]);
    const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
    const [processing, setProcessing] = useState<CaptureProcessing>('standard');
    const supported = useSyncExternalStore(() => () => {}, () => !!(window.SpeechRecognition || window.webkitSpeechRecognition || typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof MediaRecorder !== 'undefined'), () => false);
    useLayoutEffect(() => { if (caret.current !== null && options.inputRef?.current) { options.inputRef.current.setSelectionRange(caret.current, caret.current); caret.current = null; } });
    useEffect(() => {
        live.current = true;
        const cancel = () => controller.cancel();
        const hidden = () => { if (document.hidden) cancel(); };
        const key = (event: KeyboardEvent) => { if (event.key === 'Escape') cancel(); };
        window.addEventListener('learning-stop-audio', cancel); document.addEventListener('visibilitychange', hidden); document.addEventListener('keydown', key);
        return () => { live.current = false; controller.cancel(); window.removeEventListener('learning-stop-audio', cancel); document.removeEventListener('visibilitychange', hidden); document.removeEventListener('keydown', key); };
    }, [controller]);
    useEffect(() => {
        const reanchor = (event: Event) => {
            const el = options.inputRef?.current;
            if (!el || event.target !== el || controller.getSnapshot().phase !== 'recording') return;
            if (event instanceof KeyboardEvent && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
            controller.reanchor(el.value, el.selectionStart, el.selectionEnd);
        };
        const edit = (event: Event) => { if (event.target === options.inputRef?.current) controller.cancel(); };
        document.addEventListener('pointerup', reanchor); document.addEventListener('keyup', reanchor); document.addEventListener('input', edit);
        return () => { document.removeEventListener('pointerup', reanchor); document.removeEventListener('keyup', reanchor); document.removeEventListener('input', edit); };
    }, [controller, options.inputRef]);
    const start = async (base?: string, from?: number, to?: number) => {
        if (['preparing', 'recording', 'finalizing'].includes(controller.getSnapshot().phase)) return;
        window.dispatchEvent(new Event('learning-stop-audio')); stopCurrentAudio();
        const el = options.inputRef?.current, text = base ?? el?.value ?? '';
        await controller.start(text, from ?? el?.selectionStart ?? text.length, to ?? el?.selectionEnd ?? text.length, processing);
    };
    const finish = useCallback(async (announce = false) => {
        const active = controller.getSnapshot().phase === 'recording';
        const result = await controller.finish();
        if (announce && active && result.phase === 'ready') recordingStopCue();
        return result;
    }, [controller]);
    return { ...snapshot, supported, start, finish, cancel: controller.cancel, clear: controller.clear, discardAudio: controller.discardAudio,
        reanchor: controller.reanchor, getSnapshot: controller.getSnapshot, processing, setProcessing,
        active: ['preparing', 'recording', 'finalizing'].includes(snapshot.phase),
        recording: snapshot.phase === 'preparing' || snapshot.phase === 'recording', finalizing: snapshot.phase === 'finalizing' };
}
