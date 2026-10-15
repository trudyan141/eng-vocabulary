// Types for CEFR Skill Assessment, Adaptive Roadmap & Training Exercises

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface SpeakingBreakdown {
  fluency: number;           // 0-100
  vocabularyRange: number;   // 0-100
  grammarAccuracy: number;   // 0-100
  pronunciation: number;     // 0-100
  level: CEFRLevel;
  feedback: string;
}

export interface ListeningBreakdown {
  gistComprehension: number;    // 0-100
  detailExtraction: number;     // 0-100
  connectedSpeech: number;      // 0-100
  unknownVocabHandling: number; // 0-100
  level: CEFRLevel;
  feedback: string;
}

export interface AssessmentSnapshot {
  timestamp: number;
  listeningLevel: CEFRLevel;
  speakingLevel: CEFRLevel;
  listeningScore: number;
  speakingScore: number;
  scores: Record<string, number>;
}

export interface SkillProfile {
  id: 'current';
  overallLevel: CEFRLevel;
  listeningLevel: CEFRLevel;
  listeningScore: number;
  speakingLevel: CEFRLevel;
  speakingScore: number;
  listeningBreakdown: ListeningBreakdown;
  speakingBreakdown: SpeakingBreakdown;
  assessmentHistory: AssessmentSnapshot[];
  lastAssessedAt: number;
  createdAt: number;
}

export type ExerciseType =
  | 'dictation_pro'
  | 'connected_speech'
  | 'speed_listener'
  | 'vocab_in_context'
  | 'shadow_master'
  | 'speaking_sprint_432'
  | 'vocab_activator'
  | 'forbidden_word'
  | 'sentence_builder';

export interface PlannedExercise {
  id: string;
  type: ExerciseType;
  title: string;
  skill: 'listening' | 'speaking';
  targetSubSkill: string;
  difficulty: CEFRLevel;
  estimatedMinutes: number;
  description: string;
  completed?: boolean;
  score?: number;
}

export interface RoadmapWeek {
  weekNumber: number;
  theme: string;
  focus: string;
  exercises: PlannedExercise[];
  completedExercises: string[];
  unlocked: boolean;
}

export interface LearningRoadmap {
  id: string;
  targetListening: CEFRLevel;
  targetSpeaking: CEFRLevel;
  estimatedWeeks: number;
  weeks: RoadmapWeek[];
  createdAt: number;
  updatedAt: number;
}

export interface ListeningQuestion {
  id: string;
  level: CEFRLevel;
  type: 'select' | 'dictation' | 'comprehension' | 'connected_speech';
  audioText: string;
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
}

export interface SpeakingTask {
  id: string;
  level: CEFRLevel;
  taskType: 'self_intro' | 'picture_desc' | 'story_telling' | 'opinion' | 'debate';
  prompt: string;
  helperKeywords: string[];
  prepSeconds: number;
  speakSeconds: number;
}
