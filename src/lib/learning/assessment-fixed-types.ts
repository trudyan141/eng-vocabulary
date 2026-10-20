import type {SpeakingAssessment,AssessmentRecap} from '@/lib/speaking-assessment/types';
import type { CEFRLevel, Subskill } from './types';
export interface FixedOption { id:string; text:string }
export interface FixedQuestion { id:string; passageId:string; level:CEFRLevel; tag:Subskill; prompt:string; options:FixedOption[]; answerOptionId:string }
export interface FixedPassage { id:string; level:CEFRLevel; script:string; audio:string; voice:string; rate:number; scriptHash:string; audioHash:string; questions:FixedQuestion[] }
export interface FixedSpeakingTask { id:string; level:CEFRLevel; main:string; followup:string; prepSeconds:number; speakSeconds:number }
export interface FixedTestForm { id:string; number:number; title:string; passages:FixedPassage[]; speaking:FixedSpeakingTask[] }
export interface FixedManifest { formVersion:string; passageIds:string[]; questionIds:string[]; taskIds:string[]; turnIds:string[]; audioHashes:string[]; rubricVersion:'fixed-speaking-1' }
export interface FixedScores { task:number; language:number; organisation:number; pronunciation:number; fluency:number }
export interface FixedTaskResult { assessment?:SpeakingAssessment; taskId:string; attemptIds:string[]; scores:FixedScores; feedback:string; suggestion:string; model:string }
export interface FixedSummary { recap?:AssessmentRecap; level:CEFRLevel; feedback:string; suggestion:string; source:'rules'|'gemini'; model?:string; pronunciation?:number; fluency?:number }
export interface FixedTurn { turnId:string; attemptId:string; status:'submitted'|'skipped'; durationMs:number; audioAvailable:boolean; recording?:Blob }
export interface FixedState {
 manifest:FixedManifest; revision:number;
 listening:{cursor:number; plays:Record<string,number>; completedAt:number|null; result:FixedSummary|null};
 speaking:{cursor:number; turns:FixedTurn[]; results:FixedTaskResult[]; summary:FixedSummary|null};
}
export const FIXED_FORMAT='fixed-form-1' as const;
export const FIXED_ALGORITHM='fixed-form-score-1';
export const SCORE_FIELDS=['task','language','organisation','pronunciation','fluency'] as const;
