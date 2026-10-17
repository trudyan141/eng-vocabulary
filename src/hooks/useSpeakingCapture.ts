'use client';
import type { RefObject } from 'react';
import { useMicrophoneCapture } from './useMicrophoneCapture';
export function useSpeakingCapture(onText: (text: string, original: string, caret: number) => void, inputRef?: RefObject<HTMLTextAreaElement | null>) {
    const capture = useMicrophoneCapture(onText, { inputRef, maxDurationMs: 180_000, maxTextLength: 12_000 });
    return { ...capture, listening: capture.phase === 'recording', status: capture.error || capture.warning,
        stop: capture.cancel };
}
