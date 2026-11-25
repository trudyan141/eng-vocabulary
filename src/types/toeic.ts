export type ToeicPart = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ToeicOptionKey = 'A' | 'B' | 'C' | 'D';

export interface ToeicQuestion {
  id: string;
  part: ToeicPart;
  questionNumber: number;
  questionText?: string;
  imageUrl?: string;
  options: {
    label: ToeicOptionKey;
    text?: string;
  }[];
  correctAnswer: ToeicOptionKey;
  transcript?: string;
  vietnameseTranslation?: string;
  explanation?: string;
  tags?: string[];
}

export interface ToeicQuestionGroup {
  id: string;
  part: ToeicPart;
  title?: string;
  passageText?: string;
  passageImages?: string[];
  transcript?: string;
  vietnameseTranslation?: string;
  audioStartSeconds?: number;
  audioEndSeconds?: number;
  questions: ToeicQuestion[];
}

export interface ToeicPartDefinition {
  partNumber: ToeicPart;
  title: string;
  instructions: string;
  audioUrl?: string;
  groups: ToeicQuestionGroup[];
}

export type ToeicTestType = 'official' | 'mock';

export interface ToeicTest {
  id: string;
  title: string;
  year: number;
  series: string;
  type?: ToeicTestType;
  totalQuestions: number;
  timeLimitMinutes: number;
  audioUrl?: string;
  parts: ToeicPartDefinition[];
}

export interface ToeicDraft {
  testId: string;
  mode: 'full' | 'part' | 'mini';
  selectedPart?: ToeicPart;
  startedAt: number;
  lastSavedAt: number;
  remainingSeconds: number;
  answers: Record<number, ToeicOptionKey>;
  flags: number[];
  currentQuestionNumber: number;
}

export interface ToeicScoreBreakdown {
  listeningRaw: number;
  readingRaw: number;
  listeningScaled: number;
  readingScaled: number;
  totalScaled: number;
}

export interface ToeicPartStat {
  correct: number;
  total: number;
  percentage: number;
}

export interface ToeicAttempt {
  id: string;
  testId: string;
  testTitle: string;
  mode: 'full' | 'part' | 'mini';
  selectedPart?: ToeicPart;
  startedAt: number;
  completedAt: number;
  timeSpentSeconds: number;
  answers: Record<number, ToeicOptionKey>;
  flags: number[];
  score: ToeicScoreBreakdown;
  partStats: Record<number, ToeicPartStat>;
}
