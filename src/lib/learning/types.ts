import type {SpeakingAssessment} from '@/lib/speaking-assessment/types';
import type { FixedState } from './assessment-fixed-types';
import type {ShadowPolicy,ShadowAnswer,ShadowCheckpoint,ShadowCue,LocalMediaReference} from '@/lib/shadowing/types';
import type {ActiveInterval} from './active-time';
import type { CEFRLevel, ExerciseType } from '@/types/skills';
export type { CEFRLevel, ExerciseType };
export const EXERCISE_TYPES: ExerciseType[] = ['speed_listener','connected_speech','dictation_pro','vocab_in_context','shadow_master','speaking_sprint_432','vocab_activator','forbidden_word','sentence_builder'];
export const LEVELS: CEFRLevel[] = ['A1','A2','B1','B2','C1','C2'];
export type Subskill = 'gist' | 'detail' | 'connected' | 'context';
export const TAGS: Subskill[] = ['gist','detail','connected','context'];
export interface RecordBase { id: string; schemaVersion: 1; createdAt: number; updatedAt: number }
export interface Profile extends RecordBase {
 assessmentFormat?: 'fixed-form-1'; assessmentStage?: 'listening'|'complete';
 assessmentId: string | null; practiceAdjustments?: Partial<Record<Subskill,CEFRLevel>>; listening: CEFRLevel | null; speaking: CEFRLevel | null;
 subscores: Partial<Record<Subskill, { correct: number; total: number }>>;
 source: 'diagnostic' | 'legacy' | 'practice'; confidence: 'provisional' | 'coverage-met' | 'unverified';
 acoustic: { pronunciation: number | null; fluency: number | null }; targetListening: CEFRLevel; targetSpeaking: CEFRLevel;
}
export interface Roadmap extends RecordBase { activeRevisionId: string; targetListening: CEFRLevel; targetSpeaking: CEFRLevel; profileRevisionId: string }
export interface Day { id: string; week: number; number: number; title: string; exerciseIds: string[]; review: boolean }
export interface Revision extends RecordBase { shadowingReview?: { reviewedAttemptIds: string[]; support: 'echo'|'text'|'audio'; lengthScale: number }; roadmapId: string; profileRevisionId: string; priorRevisionId: string | null; reason: string; days: Day[] }
export interface Exercise extends RecordBase {
 roadmapId: string | null; revisionId: string | null; dayId: string | null; profileRevisionId: string;
 shadowing?: ShadowPolicy; generationMode?: 'ai'|'curated'|'local-media'; assessmentSlot?: boolean; type: ExerciseType; difficulty: CEFRLevel; minutes: number; title: string; target: Subskill; wordIds: string[]; words: string[]; specVersion: number; topic: string;
}
export interface TextItem { kind: 'text'; id: string; prompt: string; script: string; answer: string; alternatives: string[]; explanation: string; chunks?: string[] }
export interface ChoiceItem { kind: 'choice'; id: string; prompt: string; script: string; options: string[]; correctIndex: number; explanation: string }
export interface SpeechItem { shadowing?: ShadowCue; mediaStart?: number; mediaEnd?: number; kind: 'speech'; id: string; prompt: string; script: string; targetWords: string[]; forbiddenWords: string[]; roundSeconds: number | null; rubric: string }
export type Item = TextItem | ChoiceItem | SpeechItem;
export interface Content extends RecordBase { exerciseId: string; specVersion: number; type: ExerciseType; difficulty: CEFRLevel; source: 'curated' | 'ai' | 'local-media'; media?: LocalMediaReference; model: string; promptVersion: string; title: string; items: Item[] }
export interface Answer { assessment?:SpeakingAssessment; submissionId?:string; shadowing?: ShadowAnswer; itemId: string; text: string; choice: number | null; status: 'correct' | 'incorrect' | 'submitted' | 'skipped'; score: number | null; explanation: string; assisted: boolean; activeMs: number; recording?: Blob; recordedMs?: number; contextWords?: string[]; evaluationSource?: 'local' | 'ai' | 'unscored'; rubricVersion?: string }
export interface Attempt extends RecordBase { exerciseId: string; contentKey: string; roadmapId: string | null; revisionId: string | null; dayId: string | null; answers: Answer[]; status: 'completed' | 'incomplete'; score: number | null; activeMs: number; activeIntervals?: ActiveInterval[]; timezone: string }
export interface SpeechModel { version: 'speech-model-2'; taskKey: string; sample: string; level: CEFRLevel; model: string; source: 'ai'|'curated'; createdAt: number }
export interface Checkpoint extends RecordBase { speechModels?: Record<string,SpeechModel>; shadowing?: ShadowCheckpoint; exerciseId: string; contentKey: string; attemptId: string; cursor: number; draft: string; choice: number | null; answers: Answer[]; activeMs: number; epoch: number; completed: boolean; roundMs?: number; activeIntervals?: ActiveInterval[]; hints: string[] }
export type JobError = 'missing_key'|'invalid_key'|'permission'|'model'|'configuration'|'quota'|'timeout'|'cancelled'|'network'|'provider'|'invalid_content'|'stale_revision'|'storage';
export interface Generation extends RecordBase { exerciseId: string; specVersion: number; profileRevisionId: string; state: 'running'|'ready'|'failed'|'cancelled'; epoch: number; owner: string; leaseUntil: number; contentKey: string | null; error: JobError | null; retryAfter: number | null }
export interface Activity extends RecordBase { attemptId: string; exerciseId: string; roadmapId: string | null; revisionId: string | null; dayId: string | null; activeMs: number; timezone: string; activeIntervals?: ActiveInterval[]; type: 'completion' }
export interface DiagnosticResponse { itemId: string; tag: Subskill; level: CEFRLevel; correct: boolean; response: string }
export interface Assessment extends RecordBase { speakingAssessment?:SpeakingAssessment; assessmentFormat?: 'fixed-form-1'; fixedForm?: FixedState; replacementExerciseId?: string; state: 'draft'|'finalized'; step: 'device'|'listening'|'speaking'|'results'; bankVersion: string; selectionBankVersion?: string; algorithmVersion?: string; startLevel?: CEFRLevel; responses: DiagnosticResponse[]; currentItemId: string | null; speakingDraft: string; speakingFeedback: string | null; speakingLevel: CEFRLevel | null; profileId: string | null; recording?: Blob; recordedMs?: number }
export interface StoreMap { skillAssessments: Assessment; skillProfiles: Profile; skillRoadmaps: Roadmap; skillRoadmapRevisions: Revision; skillExercises: Exercise; skillContents: Content; skillAttempts: Attempt; skillCheckpoints: Checkpoint; skillGeneration: Generation; skillActivity: Activity }
export const STORES: (keyof StoreMap)[] = ['skillAssessments','skillProfiles','skillRoadmaps','skillRoadmapRevisions','skillExercises','skillContents','skillAttempts','skillCheckpoints','skillGeneration','skillActivity'];
export type SkillStore = keyof StoreMap;
export type SkillsBackup = { [K in SkillStore]: StoreMap[K][] };
export const contentKey = (e: Pick<Exercise,'id'|'specVersion'>) => `${e.id}:v${e.specVersion}`;
export const base = (id = crypto.randomUUID()): RecordBase => ({id,schemaVersion:1,createdAt:Date.now(),updatedAt:Date.now()});
export const TYPE_NAMES: Record<ExerciseType,string> = {speed_listener:'Nghe ý chính',connected_speech:'Nghe rõ những từ nối',dictation_pro:'Nghe và chép từng đoạn',vocab_in_context:'Từ trong câu chuyện',shadow_master:'Shadowing · Nói theo mẫu',speaking_sprint_432:'Thử thách nói 4–3–2',vocab_activator:'Chủ động dùng từ',forbidden_word:'Diễn đạt theo cách khác',sentence_builder:'Ghép câu có ý nghĩa'};
