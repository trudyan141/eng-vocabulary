export type AudioPlayback = { phase: 'idle' | 'loading' | 'playing'; resource: string };
const idle: AudioPlayback = { phase: 'idle', resource: '' };
let snapshot = idle;
const listeners = new Set<() => void>();
export const getAudioPlayback = () => snapshot;
export const getIdleAudioPlayback = () => idle;
export function subscribeAudioPlayback(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function publishAudioPlayback(phase: AudioPlayback['phase'], resource = '') {
  snapshot = phase === 'idle' ? idle : { phase, resource };
  for (const listener of listeners) listener();
}
