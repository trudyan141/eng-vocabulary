/** Lightweight endpoint heuristic, not speech recognition. Only used for short IPA takes. */
export class WordSilenceDetector {
    private floor = Infinity;
    private voicedFrames = 0;
    private lastVoice = -1;
    private openingPeak = 0;
    private openingFrames = 0;
    private openingLastVoice = -1;
    private done = false;
    sample(rms: number, elapsedMs: number): boolean {
        if (this.done || !Number.isFinite(rms)) return false;
        if (elapsedMs < 400) {
            this.floor = Math.min(this.floor, Math.max(0.0001, rms));
            this.openingPeak = Math.max(this.openingPeak, rms);
            if (rms > 0.004) { this.openingFrames++; this.openingLastVoice = elapsedMs; }
            return false;
        }
        // An immediate word may occupy calibration. A substantial drop confirms its quiet tail;
        // steady fan noise alone never creates this drop.
        if (this.voicedFrames < 2 && this.openingFrames >= 2 && rms < this.openingPeak * 0.25) {
            this.voicedFrames = 2; this.lastVoice = this.openingLastVoice;
        }
        const threshold = Math.max(0.0015, (Number.isFinite(this.floor) ? this.floor : 0.0003) * 3);
        if (rms > threshold) { this.voicedFrames++; this.lastVoice = elapsedMs; }
        else if (this.voicedFrames < 2) this.voicedFrames = 0;
        if (this.voicedFrames >= 2 && elapsedMs >= 900 && elapsedMs - this.lastVoice >= 900) { this.done = true; return true; }
        return false;
    }
}
