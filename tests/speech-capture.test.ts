import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SpeechCaptureController, type CapturePorts } from '../src/lib/speech-capture';
import { DictationBuffer } from '../src/lib/speaking-dictation';
import { SignalMeter, measurementExport, type CaptureReport } from '../src/lib/capture-quality';
import type { SpeechRecognition } from '../src/components/roleplay/utils';
function fixture(withRecognition = true) {
    let stopped = 0, aborted = 0, cancelled = 0, records = 0, now = 0;
    const output: string[] = [], order: string[] = [];
    const recognition = { start() { this.onstart?.(); }, stop() { stopped++; }, abort() { aborted++; },
        onstart: null as (() => void) | null, onend: null as (() => void) | null,
        onerror: null as ((event: unknown) => void) | null, onresult: null as ((event: unknown) => void) | null };
    const report = { version: 1 as const, durationMs: 1000, bytes: 4, mimeType: 'audio/webm', processing: 'standard' as const, signal: new SignalMeter().summary(), limitReached: false };
    const ports: CapturePorts = { recognition: () => withRecognition ? recognition as unknown as SpeechRecognition : null,
        record: async () => { records++; order.push('record'); return { stop: async () => ({ audio: new Blob(['test'], { type: 'audio/webm' }), report, warning: '' }), cancel: () => { cancelled++; } }; },
        cue: async () => { order.push('cue'); }, now: () => ++now };
    const controller = new SpeechCaptureController(ports, text => output.push(text), { maxDurationMs: 1000, maxTextLength: 100, finalWaitMs: 15 });
    const emit = (text: string, final = true) => recognition.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: final })] });
    return { controller, recognition, ports, emit, output, order, report, counts: () => ({ stopped, aborted, cancelled, records }) };
}
test('normal finish retains late final words, is idempotent and waits for final recording bytes', async () => {
    const f = fixture(); let release!: (value: { audio: Blob; report: typeof f.report; warning: string }) => void;
    f.ports.record = async () => ({ stop: () => new Promise(resolve => { release = resolve; }), cancel() {} });
    await f.controller.start(''); f.emit('I want', false);
    const finishing = f.controller.finish(); assert.equal(f.controller.finish(), finishing);
    assert.equal(f.counts().stopped, 1); assert.equal(f.counts().aborted, 0);
    f.emit('I want some water'); f.recognition.onend?.();
    await Promise.resolve(); assert.equal(f.controller.getSnapshot().phase, 'finalizing');
    release({ audio: new Blob(['tail'], { type: 'audio/webm' }), report: f.report, warning: '' });
    const result = await finishing;
    assert.equal(result.text, 'I want some water'); assert.equal(result.report?.recognition, 'final'); assert.equal(result.audio?.size, 4);
    assert.equal(f.output.at(-1), 'I want some water');
});
test('cancel rejects late callbacks and cannot finish or erase a new take', async () => {
    const f = fixture(); await f.controller.start(''); const late = f.recognition.onresult;
    f.emit('Earlier', false); const oldFinish = f.controller.finish(); f.controller.cancel();
    await f.controller.start('New draft'); const id = f.controller.getSnapshot().id;
    late?.({ results: [Object.assign([{ transcript: 'stale private fixture' }], { isFinal: true })] });
    await oldFinish; assert.equal(f.controller.getSnapshot().id, id); assert.equal(f.controller.getSnapshot().text, 'New draft');
    f.controller.cancel(); assert.equal(f.counts().cancelled, 2);
});
test('cancelling pending permission releases a late stream and double-start opens only once', async () => {
    const f = fixture(); let resolve!: (value: Awaited<ReturnType<CapturePorts['record']>>) => void;
    f.ports.record = () => new Promise(yes => { resolve = yes; });
    const pending = f.controller.start(''); await Promise.resolve();
    await f.controller.start('duplicate'); assert.equal(f.controller.getSnapshot().text, '');
    let cancelled = 0; f.controller.cancel(); resolve({ stop: async () => ({ audio: null, report: f.report, warning: '' }), cancel: () => { cancelled++; } });
    await pending; assert.equal(cancelled, 1); assert.equal(f.controller.getSnapshot().phase, 'idle');
});
test('timeout keeps draft and an explicit unfinalized warning; no restart loop', async () => {
    const f = fixture(); await f.controller.start(''); f.emit('An unfinished sentence', false);
    const result = await f.controller.finish(); assert.equal(result.text, 'An unfinished sentence'); assert.equal(result.report?.recognition, 'timeout'); assert.match(result.warning, /Kiểm tra/);
    assert.equal(f.counts().records, 1); assert.equal(result.phase, 'ready');
});
test('no ASR still produces local audio and no fabricated transcript; cue precedes recording', async () => {
    const f = fixture(false); await f.controller.start('Typed'); const result = await f.controller.finish();
    assert.equal(result.rawText, ''); assert.equal(result.text, 'Typed'); assert.equal(result.report?.recognition, 'unavailable'); assert.equal(result.audio?.size, 4);
    assert.deepEqual(f.order, ['cue', 'record']);
});
test('permission denial does not silently retry through browser recognition', async () => {
    const f = fixture(); f.ports.record = async () => { throw new DOMException('synthetic denial', 'NotAllowedError'); };
    await f.controller.start('Keep draft'); assert.equal(f.controller.getSnapshot().phase, 'idle'); assert.match(f.controller.getSnapshot().error, /chưa cho phép/); assert.equal(f.recognition.onresult, null);
});
test('recognition service error keeps partial text and audio without claiming final text', async () => {
    const f = fixture(); await f.controller.start(''); f.emit('Keep this partial sentence', false);
    f.recognition.onerror?.({ error: 'network' }); const result = await f.controller.finish();
    assert.equal(result.text, 'Keep this partial sentence'); assert.equal(result.report?.recognition, 'interrupted'); assert.equal(result.audio?.size, 4); assert.match(result.error, /gián đoạn/);
});
test('interim replacements/caret suffix and revised prefix preserve new text with review provenance', () => {
    const d = new DictationBuffer(); d.reset('Could you recommend pasta today?', 20, 25);
    assert.equal(d.update('a').text, 'Could you recommend a today?');
    assert.equal(d.update('a vegetarian dish').text, 'Could you recommend a vegetarian dish today?');
    d.reset(''); d.update('I want'); d.reanchor('I want please.', 6, 6);
    const revision = d.update('You want some water');
    assert.equal(revision.text, 'I want some water please.'); assert.equal(revision.raw, 'You want some water'); assert.equal(revision.prefixRevised, true);
});
test('signal observations distinguish unmeasured/quiet/low/clipped, never language ability', () => {
    const meter = new SignalMeter(); assert.equal(meter.summary().level, 'unknown');
    meter.add(new Float32Array(10)); assert.equal(meter.summary().level, 'quiet');
    const low = new SignalMeter(); low.add([0.005, -0.005]); assert.equal(low.summary().level, 'low');
    const clipped = new SignalMeter(); clipped.add([1, -1, 0]); assert.equal(clipped.summary().level, 'clipping');
    const report: CaptureReport = { version: 1, durationMs: 100, bytes: 8, mimeType: 'audio/wav', processing: 'standard', signal: clipped.summary(), limitReached: false, recognition: 'final', readyMs: 1, finalizeMs: 2, prefixRevised: false };
    const exported = JSON.stringify(measurementExport({ ...report, transcript: 'must not export', audio: new Blob(['private']), apiKey: 'synthetic-secret' } as CaptureReport));
    assert.doesNotMatch(exported, /must not export|private|apiKey|synthetic-secret|pronunciation|fluency/);
});
test('recognition ending without any words is empty, never a final transcript', async () => {
    const f = fixture(); await f.controller.start(''); f.recognition.onend?.();
    const result = await f.controller.finish(); assert.equal(result.rawText, ''); assert.equal(result.report?.recognition, 'empty');
});
