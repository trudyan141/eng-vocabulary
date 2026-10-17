/** One owner for model playback and optional raw microphone capture. No ASR/upload. */
export const MAX_RECORDING_MS = 120_000;
export const MAX_RECORDING_BYTES = 5 * 1024 * 1024;
export const MAX_SESSION_BYTES = 25 * 1024 * 1024;
export const MAX_TAKES_PER_ITEM = 5;
export const SHADOW_TAIL_MS = 1500;
export type AudioPhase = 'idle' | 'preparing' | 'listening' | 'shadowing' | 'finishing';
export interface Capture { stop(): Promise<Blob>; cancel(): void }
export interface AudioPorts {
 capture(signal: AbortSignal): Promise<Capture>;
 play(signal: AbortSignal, started: () => void): Promise<void>;
 stopPlayback(): void;
 now(): number;
 tail(signal: AbortSignal): Promise<void>;
}
export interface CaptureEvidence { audio?: Blob; captureStart: number | null; playbackStart: number; playbackEnd: number; captureEnd: number | null }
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
   await this.ports.play(request.signal, () => { if (!request.signal.aborted && this.request === request) { playbackStart = this.ports.now(); this.phase(record ? 'shadowing' : 'listening'); } });
   current(); if (playbackStart === null) throw new Error('Mẫu chưa thực sự phát. Hãy thử lại.');
   const playbackEnd = this.ports.now(); let audio: Blob | undefined;
   if (capture) { this.phase('finishing'); await this.ports.tail(request.signal); current(); audio = await capture.stop(); current(); if (!audio.size || audio.size > MAX_RECORDING_BYTES) throw new Error('Bản thu rỗng hoặc vượt 5 MiB. Hãy thu một câu ngắn hơn.'); }
   const result = { audio, captureStart, playbackStart, playbackEnd, captureEnd: capture ? this.ports.now() : null };
   this.capture = null; this.request = null; this.phase('idle'); return result;
  } catch (error) { capture?.cancel(); if (this.request === request) this.stop(); throw error; }
 }
}
export function waitForTail(signal: AbortSignal) {
 return new Promise<void>((resolve, reject) => {
  if (signal.aborted) return reject(cancelled());
  const stop = () => { clearTimeout(timer); reject(cancelled()); };
  const timer = setTimeout(() => { signal.removeEventListener('abort', stop); resolve(); }, SHADOW_TAIL_MS);
  signal.addEventListener('abort', stop, { once: true });
 });
}
/** Await final dataavailable/onstop before exposing a take. Always release tracks. */
export async function openRawCapture(signal: AbortSignal): Promise<Capture> {
 if(signal.aborted)throw cancelled();
 if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('Thiết bị chưa hỗ trợ thu âm. Bạn vẫn có thể luyện không thu.');
 let stream: MediaStream;
 try { stream=await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch(e) { if(e instanceof Error&&e.name==='NotAllowedError')throw new Error('Bạn chưa cho phép micro. Có thể tắt thu âm để luyện không thu.');throw e; }
 const release = () => stream.getTracks().forEach(track => track.stop());
 if (signal.aborted) { release(); throw cancelled(); }
 const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(type => MediaRecorder.isTypeSupported(type));
 let recorder: MediaRecorder;
 try { recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined); } catch (e) { release(); throw e; }
 const chunks: Blob[] = []; let bytes = 0, failure: Error | null = null;
 let resolve!: (blob: Blob) => void, reject!: (e: unknown) => void;
 const done = new Promise<Blob>((yes, no) => { resolve = yes; reject = no; });
 // Cancellation can precede the consumer's await.
 void done.catch(() => {});
 const cancel = () => { failure = cancelled(); if (recorder.state !== 'inactive') recorder.stop(); else { release(); reject(failure); } };
 const cleanup = () => { clearTimeout(limit); signal.removeEventListener('abort', cancel); release(); };
 recorder.ondataavailable = e => { if (e.data.size) { bytes += e.data.size; if (bytes <= MAX_RECORDING_BYTES) chunks.push(e.data); else { failure = new Error('Bản thu vượt giới hạn 5 MiB.'); if (recorder.state !== 'inactive') recorder.stop(); } } };
 recorder.onerror = () => { failure = new Error('Thu âm bị gián đoạn. Hãy thử lại.'); if (recorder.state !== 'inactive') recorder.stop(); else { cleanup(); reject(failure); } };
 recorder.onstop = () => { cleanup(); if (failure) reject(failure); else resolve(new Blob(chunks, { type: recorder.mimeType })); };
 const limit = setTimeout(() => { failure = new Error('Lượt thu quá hai phút. Hãy luyện từng câu ngắn.'); if (recorder.state !== 'inactive') recorder.stop(); }, MAX_RECORDING_MS);
 signal.addEventListener('abort', cancel, { once: true });
 try { recorder.start(250); } catch (e) { cleanup(); reject(e); throw e; }
 return { stop: () => { if (recorder.state !== 'inactive') recorder.stop(); return done; }, cancel };
}
