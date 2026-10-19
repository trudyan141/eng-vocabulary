import { openMicrophoneRecording } from '../microphone-recording';
import type { CaptureProcessing, RecordingReport } from '../capture-quality';
import type {ShadowSourceCheck} from './capture-policy';
/** One owner for model playback and optional raw microphone capture. No ASR/upload. */
export const MAX_RECORDING_MS = 120_000;
export const MAX_RECORDING_BYTES = 5 * 1024 * 1024;
export const MAX_SESSION_BYTES = 25 * 1024 * 1024;
export const MAX_TAKES_PER_ITEM = 5;
export const SHADOW_TAIL_MS = 1500;
/** Cap only speaker playback during concurrent capture; never change global volume. */
export const SHADOW_MODEL_VOLUME = 0.35;
export type AudioPhase = 'idle' | 'preparing' | 'listening' | 'shadowing' | 'finishing';
export interface Capture { stop(): Promise<Blob>; cancel(): void; report?(): RecordingReport | null; sourceCheck?():ShadowSourceCheck|null;failed?:Promise<never> }
export interface AudioPorts {
 capture(signal: AbortSignal): Promise<Capture>;
 play(signal: AbortSignal, started: () => void): Promise<void>;
 stopPlayback(): void;
 now(): number;
 tail(signal: AbortSignal): Promise<void>;
}
export interface CaptureEvidence { sourceCheck?:ShadowSourceCheck|null;report?: RecordingReport | null; audio?: Blob; captureStart: number | null; playbackStart: number; playbackEnd: number; captureEnd: number | null }
const cancelled = () => new DOMException('Đã dừng lượt luyện.', 'AbortError');
export class ShadowAudioController {
 private request: AbortController | null = null;
 private capture: Capture | null = null;
 constructor(private ports: AudioPorts, private phase: (p: AudioPhase) => void) {}
 stop() { this.request?.abort(); this.request = null; this.capture?.cancel(); this.capture = null; this.ports.stopPlayback(); this.phase('idle'); }
 async run(record: boolean): Promise<CaptureEvidence> {
  this.stop(); const request = new AbortController(); this.request = request;
  const current = () => { if (request.signal.aborted || this.request !== request) throw cancelled(); };
  let capture: Capture | undefined;
  let playbackStart: number | null = null, captureStart: number | null = null;
  this.phase('preparing');
  try {
   if (record) { capture = await this.ports.capture(request.signal); current(); this.capture = capture; captureStart = this.ports.now(); }
   const playback=this.ports.play(request.signal, () => { if (!request.signal.aborted && this.request === request) { playbackStart = this.ports.now(); this.phase(record ? 'shadowing' : 'listening'); } });
   await (capture?.failed?Promise.race([playback,capture.failed]):playback);
   current(); if (playbackStart === null) throw new Error('Mẫu chưa thực sự phát. Hãy thử lại.');
   const playbackEnd = this.ports.now(); let audio: Blob | undefined;
   if (capture) { this.phase('finishing'); const tail=this.ports.tail(request.signal);await (capture.failed?Promise.race([tail,capture.failed]):tail); current(); audio = await capture.stop(); current(); if (!audio.size || audio.size > MAX_RECORDING_BYTES) throw new Error('Bản thu rỗng hoặc vượt 5 MiB. Hãy thu một câu ngắn hơn.'); }
   const result = { audio, report: capture?.report?.(),sourceCheck:capture?.sourceCheck?.(),captureStart, playbackStart, playbackEnd, captureEnd: capture ? this.ports.now() : null };
   this.capture = null; this.request = null; this.phase('idle'); return result;
  } catch (error) { capture?.cancel(); if (this.request === request) this.stop(); throw error; }
 }
}
export function waitForTail(signal: AbortSignal, durationMs = SHADOW_TAIL_MS) {
 return new Promise<void>((resolve, reject) => {
  if (signal.aborted) return reject(cancelled());
  const stop = () => { clearTimeout(timer); reject(cancelled()); };
  const timer = setTimeout(() => { signal.removeEventListener('abort', stop); resolve(); }, durationMs);
  signal.addEventListener('abort', stop, { once: true });
 });
}
/** Await final dataavailable/onstop before exposing a take. Always release tracks. */
export async function openRawCapture(signal: AbortSignal, processing: CaptureProcessing = 'standard'): Promise<Capture> {
 if(signal.aborted)throw cancelled();
 let report: RecordingReport | null = null;
 const raw = await openMicrophoneRecording(signal, { maxDurationMs: MAX_RECORDING_MS, processing });
 return { stop: async () => {
  const result = await raw.stop(); report = result.report;
  if (signal.aborted) throw cancelled();
  if (report.limitReached || !result.audio?.size) throw new Error(result.warning || 'Bản thu rỗng hoặc vượt giới hạn. Hãy thử một câu ngắn hơn.');
  return result.audio;
 }, cancel: raw.cancel, report: () => report };
}
