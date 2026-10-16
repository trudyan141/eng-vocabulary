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
