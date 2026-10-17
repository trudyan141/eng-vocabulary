/** Replace the captured selection, not the suffix or the previous interim hypothesis. */
export function insertDictation(base: string, start: number, end: number, transcript: string) {
    const from = Math.max(0, Math.min(base.length, start)), to = Math.max(from, Math.min(base.length, end));
    const words = transcript.trim();
    if (!words)
        return { text: base, caret: from };
    const before = base.slice(0, from), after = base.slice(to);
    const left = before && !/\s$/.test(before) && !/[\s.,!?;:)]/.test(words[0]) ? ' ' : '';
    const right = after && !/^\s|^[.,!?;:)]/.test(after) && !/[\s(]$/.test(words) ? ' ' : '';
    const inserted = left + words + right;
    return { text: before + inserted + after, caret: before.length + inserted.length };
}

/** A caret move commits earlier text; later engine revisions must not silently drop new words. */
export class DictationBuffer {
    private base = '';
    private start = 0;
    private end = 0;
    private consumed = '';
    private raw = '';
    reset(base: string, start = base.length, end = start) {
        this.base = base; this.start = start; this.end = end; this.consumed = ''; this.raw = '';
    }
    reanchor(base: string, start: number, end: number) {
        this.base = base; this.start = start; this.end = end; this.consumed = this.raw;
    }
    update(raw: string) {
        this.raw = raw;
        const prefixRevised = !!this.consumed && !raw.startsWith(this.consumed);
        // A caret move freezes its earlier text. Preserve it, expose raw ASR separately for review.
        const remaining = prefixRevised ? raw.split(/\s+/).slice(this.consumed.trim().split(/\s+/).length).join(' ') : raw.slice(this.consumed.length).trim();
        return { ...insertDictation(this.base, this.start, this.end, remaining), raw, prefixRevised };
    }
}
