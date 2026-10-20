import type {SpeakingAssessment} from '@/lib/speaking-assessment/types';
import type { CEFRLevel } from '@/types/skills';
import type {ShadowCaptureMode,ShadowSourceCheck} from './capture-policy';
export type ShadowFocus = 'general' | 'connected' | 'detail' | 'gist' | 'context';
export type ShadowSupport = 'echo' | 'text' | 'audio';
export interface ShadowPolicy { version: 1; policyVersion: 'shadowing-policy-1'; profileId: string; recommendedLevel: CEFRLevel; focus: ShadowFocus; support: ShadowSupport; lengthScale: number; provisional: boolean; reason: string; evidenceIds: string[]; source: 'profile' | 'self-selected' }
interface ShadowFeedbackBase { assessment?:SpeakingAssessment; sourceReview?:'learner-confirmed'; provider:string;model:string;assessedAt:number;reason:string;pronunciation:null;fluency:null;prosody:null }
export interface ShadowCorrection { expected:string;heard:string;tip:string }
export type ShadowAudioFeedback = ShadowFeedbackBase & ({rubricVersion:'qualitative-audio-1'} | {rubricVersion:'shadow-audio-2';quality:'usable'|'insufficient';practiceScore:number|null;corrections:ShadowCorrection[]} | {rubricVersion:'shadow-audio-3'|'shadow-audio-4'|'shadow-audio-5';quality:'usable'|'insufficient';practiceScore:number|null;corrections:ShadowCorrection[];contentMatch:'matched'|'partial'|'mismatch'|'wrong-language'|'unavailable'});
export interface ShadowTake { sourceCheck?:ShadowSourceCheck; captureMode?:ShadowCaptureMode; audioFeedback?: ShadowAudioFeedback; id: string; itemId: string; mode: 'shadow' | 'echo' | 'retell'; kind: 'recorded' | 'self-reported'; at: number; playbackStart: number | null; playbackEnd: number | null; captureStart: number | null; captureEnd: number | null; audioReference: string; recording?: Blob; quality: 'signal-present' | 'unknown' | 'silence'; }
export type ShadowRating = 'comfortable' | 'okay' | 'too-hard';
export interface ShadowAnswer { version: 1; takes: ShadowTake[]; difficult: boolean; rating: ShadowRating | null; retell: string; }
export interface ShadowCheckpoint { version: 1; phase: 'listen' | 'echo' | 'shadow' | 'compare'; showText: boolean; rate: number; }
export interface ShadowCue { meaning: string; focus: string; chunks: string[]; }
export interface LocalMediaReference { version: 1; fingerprint: string; name: string; mime: string; size: number; }
