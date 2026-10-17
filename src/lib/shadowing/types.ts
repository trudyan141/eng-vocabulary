import type { CEFRLevel } from '@/types/skills';
export type ShadowFocus = 'general' | 'connected' | 'detail' | 'gist' | 'context';
export type ShadowSupport = 'echo' | 'text' | 'audio';
export interface ShadowPolicy { version: 1; policyVersion: 'shadowing-policy-1'; profileId: string; recommendedLevel: CEFRLevel; focus: ShadowFocus; support: ShadowSupport; lengthScale: number; provisional: boolean; reason: string; evidenceIds: string[]; source: 'profile' | 'self-selected' }
export interface ShadowAudioFeedback { provider:string;model:string;assessedAt:number;reason:string;pronunciation:null;fluency:null;prosody:null;rubricVersion:'qualitative-audio-1' }
export interface ShadowTake { audioFeedback?: ShadowAudioFeedback; id: string; itemId: string; mode: 'shadow' | 'echo' | 'retell'; kind: 'recorded' | 'self-reported'; at: number; playbackStart: number | null; playbackEnd: number | null; captureStart: number | null; captureEnd: number | null; audioReference: string; recording?: Blob; quality: 'signal-present' | 'unknown' | 'silence'; }
export type ShadowRating = 'comfortable' | 'okay' | 'too-hard';
export interface ShadowAnswer { version: 1; takes: ShadowTake[]; difficult: boolean; rating: ShadowRating | null; retell: string; }
export interface ShadowCheckpoint { version: 1; phase: 'listen' | 'echo' | 'shadow' | 'compare'; showText: boolean; rate: number; }
export interface ShadowCue { meaning: string; focus: string; chunks: string[]; }
export interface LocalMediaReference { version: 1; fingerprint: string; name: string; mime: string; size: number; }
