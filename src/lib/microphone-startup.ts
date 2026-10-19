/** Discard device/duplex startup transients before encoding a speaker Shadowing take. */
export const MICROPHONE_WARMUP_MS = 500;
const STARTUP_TIMEOUT_MS = 3000;
const aborted = () => new DOMException('Đã hủy thu âm.', 'AbortError');

export function warmMicrophoneInput(stream: MediaStream, signal: AbortSignal, context?: AudioContext) {
    return new Promise<void>((resolve, reject) => {
        let liveSince: number | null = null;
        const tracks = stream.getAudioTracks?.() || [];
        const clean = () => { clearInterval(poll); clearTimeout(deadline); signal.removeEventListener('abort', cancel); };
        const finish = (error?: Error) => { clean(); if (error) reject(error); else resolve(); };
        const cancel = () => finish(aborted());
        const poll = setInterval(() => {
            if (tracks.some(track => track.readyState === 'ended') || context?.state === 'closed') return finish(new Error('Micro bị ngắt khi khởi động. Hãy thử thu lại.'));
            if (tracks.some(track => track.muted) || context && context.state !== 'running') { liveSince = null; return; }
            // Use the audio engine clock when available: suspended audio and muted
            // input never satisfy readiness merely because wall time has elapsed.
            const now = context ? context.currentTime * 1000 : performance.now();
            liveSince ??= now;
            if (now - liveSince >= MICROPHONE_WARMUP_MS) finish();
        }, 20);
        const deadline = setTimeout(() => finish(new Error('Micro chưa sẵn sàng. Kiểm tra thiết bị rồi thử thu lại.')), STARTUP_TIMEOUT_MS);
        signal.addEventListener('abort', cancel, { once: true });
        if (signal.aborted) cancel();
    });
}

