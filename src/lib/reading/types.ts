import type { CEFRLevel, GeneratedStory, ReadingMode } from '@/types/reading';
export const LEVELS: CEFRLevel[] = ['A1','A2','B1','B2','C1','C2'];
export type StudyMode = 'leisure'|'guided';
export type ReadingView = 'read'|'quiz'|'summary'|'review'|'cloze';
export interface ReadingSpec {schemaVersion:1;format:ReadingMode;studyMode:StudyMode;cefrLevel:CEFRLevel;durationMinutes:3|5|10;topic:string;extraInstructions:string}
export interface ReadingPreferences {schemaVersion:1;fontSize:18|20|22|24;lineHeight:1.6|1.8|2;highlightSavedTerms:boolean;lastSpec?:Omit<ReadingSpec,'extraInstructions'>}
export interface ReadingBlock {id:string;kind:'paragraph'|'heading'|'image'|'line';text:string;speaker?:string;imageUrl?:string}
export interface ReadingMaterial {format:ReadingMode;title:string;contentHash:string;blocks:ReadingBlock[]}
export interface ReadingSpan {blockId:string;start:number;end:number;quote:string}
export type QuestionKind='gist'|'detail'|'vocabulary'|'reference'|'inference';
export interface ReadingQuestion {id:string;kind:QuestionKind;stem:string;options:{id:string;text:string}[];correctOptionId:string;hintVi:string;explanationVi:string;evidence:ReadingSpan[]}
export interface QuestionSet {id:string;contentHash:string;revision:number;source:'curated'|'ai';generatedAt:number;questions:ReadingQuestion[]}
export interface AnswerEvent {id:string;questionSetId:string;questionId:string;optionId:string;ordinal:number;at:number;helpUsed:boolean}
export interface HelpEvent {id:string;kind:string;blockId?:string;questionId?:string;at:number}
export interface ReadingActivity {id:string;start:number;end:number;kind:'read'|'listen'|'assistance'|'quiz'}
export interface ReadingSession {id:string;storyId:string;contentHash:string;studyMode:StudyMode;cefrLevel:CEFRLevel;questionSetId:string|null;startedAt:number;updatedAt:number;endedAt:number|null;repeatExposure:boolean;draftAnswers:Record<string,{optionId:string|null;revision:number;updatedAt:number}>;answerEvents:AnswerEvent[];helpEvents:HelpEvent[];questionFlags:{id:string;questionId:string;kind:'reported'|'skipped';at:number}[];activity:ReadingActivity[];selfRating?:{value:'easy'|'right'|'hard';at:number};clozeDraft?:{seed:string;answers:Record<string,string>;checked:boolean;updatedAt:number};summaryDraft?:{text:string;updatedAt:number}}
export interface ReadingContext extends ReadingSpan {id:string;kind:'word'|'phrase';normalizedText:string;selectedText:string;meaningVi:string;storyId:string;contentHash:string;sentence:string;savedWordId?:string;createdAt:number;reviewDueLocalDate:string;savedTimeZone:string}
export interface ReadingRecord {id:string;schemaVersion:1;contentHash:string;revision:number;createdAt:number;updatedAt:number;bookmark?:{blockId:string;offset:number;updatedAt:number};readMarks:{id:string;isRead:boolean;at:number}[];questionSets:QuestionSet[];sessions:ReadingSession[];contexts:ReadingContext[];reviews:{id:string;contextId:string;reviewedAt:number}[]}
export interface ReadingTombstone {id:string;schemaVersion:1;deletedAt:number;contentHash:string}
export type ReadingStored = ReadingRecord|ReadingTombstone;
export interface ReadingBackup {schemaVersion:1;records:ReadingStored[]}
export interface ReadingLease {id:string;kind:'material-job'|'question-job'|'session-lease';owner:string;epoch:number;leaseUntil:number;updatedAt:number;state:'pending'|'staged'|'ready'|'cancelled';specHash?:string;model?:string;stagedStory?:GeneratedStory;storyId?:string;contentHash?:string}
export const isTombstone=(r:ReadingStored):r is ReadingTombstone=>'deletedAt' in r;
