export type ReadAloudSourceType = 'paste' | 'txt' | 'md' | 'pdf' | 'docx' | 'image' | 'sample';

export type ReadAloudEngineId = 'A' | 'B' | 'C';

export type LinkingType =
  | 'catenation'
  | 'intrusion'
  | 'gemination'
  | 'elision'
  | 'assimilation'
  | 'weak_form'
  | 'ending_sound';

export interface LinkingSpot {
  id: string;
  paragraphIndex: number;
  wordStartIndex: number;
  wordEndIndex: number;
  phrase: string;
  type: LinkingType;
  ipaHint?: string;
  pronunciationGuide: string;
  explanationVi?: string;
  source: 'auto' | 'user';
}

export interface ParagraphWordToken {
  index: number;
  text: string;
  clean: string;
  ipa?: string;
  arpabet?: string[];
  endingSoundWarning?: string;
}

export interface AnalyzedParagraph {
  index: number;
  text: string;
  tokens: ParagraphWordToken[];
}

export type ReadAloudCriteriaKey =
  | 'wordAccuracy'
  | 'pronunciationEnding'
  | 'wordStress'
  | 'pacingFluency'
  | 'intonationStress'
  | 'connectedSpeech';

export interface ReadAloudCriteriaScores {
  wordAccuracy: number;
  pronunciationEnding: number;
  wordStress: number;
  pacingFluency: number;
  intonationStress: number;
  connectedSpeech: number | null;
}

export interface GopPhonemeScore {
  phoneme: string;
  score: number;
  expected?: string;
  actual?: string;
}

export interface WordIssue {
  paragraphIndex: number;
  wordIndex: number;
  expected: string;
  heard?: string;
  severity: 'minor' | 'major' | 'omitted' | 'inserted';
  category:
    | 'ending_sound'
    | 'vowel_consonant'
    | 'word_stress'
    | 'omission'
    | 'insertion'
    | 'misread';
  ipa?: string;
  tipVi: string;
  gopPhonemes?: GopPhonemeScore[];
}

export interface LinkingEvaluation {
  spotId: string;
  phrase: string;
  paragraphIndex: number;
  status: 'natural' | 'separated' | 'missed';
  tipVi?: string;
}

export interface WordTiming {
  paragraphIndex: number;
  wordIndex: number;
  word: string;
  startMs: number;
  endMs: number;
  confidence?: number;
}

export interface VadTelemetry {
  speechDurationMs: number;
  totalDurationMs: number;
  pauseCount: number;
  longPauseCount: number;
  estimatedWpm: number;
  pauseTimestampsMs: number[];
}

export interface CriterionFeedback {
  issueVi: string;
  howToFixVi: string;
}

export interface ReadAloudAssessmentResult {
  engineUsed: ReadAloudEngineId;
  linkingEnabled: boolean;
  overallScore: number;
  criteriaScores: ReadAloudCriteriaScores;
  criteriaFeedback?: Partial<Record<ReadAloudCriteriaKey, CriterionFeedback>>;
  strength: string;
  priorities: string[];
  wordIssues: WordIssue[];
  linkingEvaluations: LinkingEvaluation[];
  wordTimings?: WordTiming[];
  vadTelemetry?: VadTelemetry;
  blindTranscript?: string;
  createdAt: number;
}

export interface ReadAloudPassage {
  id: string;
  title: string;
  sourceType: ReadAloudSourceType;
  paragraphs: string[];
  autoLinkingSpots: LinkingSpot[];
  customLinkingSpots: LinkingSpot[];
  bestOverallScore: number | null;
  bestByCriterion: Partial<Record<ReadAloudCriteriaKey, number>>;
  attemptCount: number;
  lastPracticedAt: number | null;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface ReadAloudAttempt {
  id: string;
  passageId: string;
  scopeMode: 'paragraph' | 'full';
  paragraphIndex: number | null;
  engineUsed: ReadAloudEngineId;
  linkingEnabled: boolean;
  overallScore: number;
  criteriaScores: ReadAloudCriteriaScores;
  criteriaFeedback?: Partial<Record<ReadAloudCriteriaKey, CriterionFeedback>>;
  strength: string;
  priorities: string[];
  wordIssues: WordIssue[];
  linkingEvaluations: LinkingEvaluation[];
  wordTimings?: WordTiming[];
  vadTelemetry?: VadTelemetry;
  blindTranscript?: string;
  audioAvailableLocal: boolean;
  audioRefKey?: string;
  createdAt: number;
}

export interface ReadAloudPreferences {
  engine: ReadAloudEngineId;
  linkingEnabled: boolean;
  hideHintsWhileRecording: boolean;
  ttsVoiceId: string;
  ttsSpeed: number;
  micProcessing: 'unprocessed' | 'standard';
  sidecarUrl: string;
  sidecarToken: string;
}

export type SidecarConnectionState =
  | { status: 'local'; url: string; latencyMs: number }
  | { status: 'remote'; url: string; latencyMs: number }
  | { status: 'offline'; url: string; reason: string };
