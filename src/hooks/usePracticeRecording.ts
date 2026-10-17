'use client';
import type { RefObject } from 'react';
import { useMicrophoneCapture } from './useMicrophoneCapture';
/** Shared bounded local recording; normal stop keeps final recognition/chunks, cancellation never submits. */
export function usePracticeRecording(onTranscript: (text: string) => void, inputRef?: RefObject<HTMLTextAreaElement | null>) {
    const capture = useMicrophoneCapture(text => onTranscript(text), { inputRef, maxDurationMs: 600_000 });
    return { ...capture, recording: capture.active, stop: capture.finish,
        duration: capture.report?.durationMs || 0, error: capture.error || capture.warning };
}
