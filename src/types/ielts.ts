export type IeltsSkill = 'listening' | 'reading' | 'writing' | 'speaking';

export type IeltsQuestionType =
  | 'mcq_single'
  | 'mcq_multi'
  | 'tfng'
  | 'ynng'
  | 'gap_fill'
  | 'short_answer'
  | 'matching_headings'
  | 'matching_features'
  | 'matching_info'
  | 'map_diagram';

export type IeltsAnswerValue = string | string[];

export interface IeltsOption {
  key: string;
  text: string;
}

export interface IeltsQuestion {
  id: string;
  questionNumber: number;
  type: IeltsQuestionType;
  prompt: string;
  options?: IeltsOption[];
  /** Multiple acceptable variants (e.g. ['15 May', '15th May']) or required multi-select keys */
  correctAnswers: string[];
  /** For mcq_multi: exact number of selections required (e.g. 2 or 3) */
  selectCount?: number;
  /** Word limit for gap_fill / short_answer */
  maxWords?: number;
  allowNumber?: boolean;
  /** Exact quote in Reading passage for Locate Evidence feature */
  evidenceQuote?: string;
  /** Paragraph label in Reading passage (e.g. 'A', 'B') */
  evidenceParagraph?: string;
  explanationVi: string;
  /** Full natural Vietnamese sentence translation shown with feedback */
  translationVi?: string;
  /** Audio seek timestamp in seconds for Listening replay */
  audioSeekSeconds?: number;
  audioDurationSeconds?: number;
}

export interface IeltsQuestionGroup {
  id: string;
  title: string;
  instruction: string;
  questionType: IeltsQuestionType;
  /** Shared options box (e.g. Word Bank or Headings list i-viii) */
  sharedOptions?: IeltsOption[];
  /** Optional summary/notes template with {{1}}, {{2}} placeholders for inline gap fill */
  templateText?: string;
  /** Optional SVG or image URL for map/diagram labelling */
  visualSvg?: string;
  imageUrl?: string;
  questions: IeltsQuestion[];
}

export interface IeltsTranscriptLine {
  id: string;
  speaker: string;
  voice?: string;
  text: string;
  translationVi?: string;
  startSeconds?: number;
  endSeconds?: number;
  isAnswerCue?: boolean;
}

export interface IeltsListeningPart {
  partNumber: 1 | 2 | 3 | 4;
  title: string;
  context: string;
  accent?: 'UK' | 'AU' | 'US' | 'Mixed';
  audioUrl?: string;
  youtubeVideoId?: string;
  youtubeStartSeconds?: number;
  transcript: IeltsTranscriptLine[];
  groups: IeltsQuestionGroup[];
}

export interface IeltsParagraph {
  label: string; // 'A', 'B', 'C', ...
  text: string;
}

export interface IeltsReadingPassage {
  passageNumber: 1 | 2 | 3;
  title: string;
  subtitle?: string;
  topic: string;
  paragraphs: IeltsParagraph[];
  groups: IeltsQuestionGroup[];
}

export type IeltsWritingChartType =
  | 'line'
  | 'bar'
  | 'pie'
  | 'table'
  | 'mixed'
  | 'map'
  | 'process'
  | 'essay';

export interface IeltsWritingTask {
  id: string;
  taskNumber: 1 | 2;
  title: string;
  category: string;
  chartType: IeltsWritingChartType;
  prompt: string;
  visualSvg?: string;
  visualSummary?: string;
  imageUrl?: string;
  minWords: 150 | 250;
  recommendedMinutes: 20 | 40;
  outlineHintsVi?: string[];
  modelEssayBand8: string;
  keyVocabulary: { word: string; meaningVi: string; example?: string }[];
}

export interface IeltsSpeakingPart1Topic {
  id: string;
  topic: string;
  questions: string[];
  sampleAnswers?: { question: string; answerBand8: string }[];
  vocabulary?: { word: string; meaningVi: string }[];
}

export interface IeltsSpeakingPart2CueCard {
  id: string;
  category: 'Person' | 'Place' | 'Object/Event' | 'Experience';
  topic: string;
  cueCardTitle: string;
  bullets: string[];
  prepIdeasVi?: string[];
  sampleBand8: string;
  vocabulary?: { word: string; meaningVi: string }[];
}

export interface IeltsSpeakingPart3 {
  id: string;
  linkedCueCardId?: string;
  topic: string;
  questions: string[];
  peelHintsVi?: string[];
  sampleBand8: string;
}

export interface IeltsSpeakingTest {
  part1: IeltsSpeakingPart1Topic[];
  part2: IeltsSpeakingPart2CueCard;
  part3: IeltsSpeakingPart3;
}

export type IeltsTestSeries = 'cambridge' | 'actual' | 'forecast';

export interface IeltsMockTest {
  id: string;
  title: string;
  series: IeltsTestSeries;
  year: number;
  badgeLabel: string;
  description: string;
  listening: IeltsListeningPart[];
  reading: IeltsReadingPassage[];
  writing: {
    task1: IeltsWritingTask;
    task2: IeltsWritingTask;
  };
  speaking: IeltsSpeakingTest;
}

export interface IeltsMockTestMeta {
  id: string;
  title: string;
  series: IeltsTestSeries;
  year: number;
  badgeLabel: string;
  description: string;
  listeningCount: number;
  readingCount: number;
  writingCount: number;
  speakingParts: number;
}

export type IeltsHighlightColor = 'yellow' | 'blue' | 'pink';

export interface IeltsHighlight {
  id: string;
  passageId: string;
  paragraphLabel: string;
  quote: string;
  color: IeltsHighlightColor;
  note?: string;
  createdAt: number;
}

export type IeltsExamMode = 'strict' | 'practice';
export type IeltsExamScope = 'full' | IeltsSkill;

export interface IeltsCriterionScore {
  name: string;
  band: number;
  commentVi: string;
  evidence?: string[];
}

export interface IeltsWritingCorrection {
  original: string;
  improved: string;
  reasonVi: string;
}

export interface IeltsLexicalUpgrade {
  basic: string;
  upgraded: string;
  meaningVi: string;
}

export interface IeltsWritingAssessment {
  overallBand: number;
  criteria: {
    taskResponse: IeltsCriterionScore;
    coherenceCohesion: IeltsCriterionScore;
    lexicalResource: IeltsCriterionScore;
    grammaticalRange: IeltsCriterionScore;
  };
  wordCountPenalty?: string;
  templateAlert?: string;
  summaryVi: string;
  corrections: IeltsWritingCorrection[];
  lexicalUpgrades: IeltsLexicalUpgrade[];
  modelEssayBand8: string;
  isFallback?: boolean;
  assessedAt: number;
}

export interface IeltsSpeakingAssessment {
  overallBand: number;
  criteria: {
    fluencyCoherence: IeltsCriterionScore;
    lexicalResource: IeltsCriterionScore;
    grammaticalRange: IeltsCriterionScore;
    pronunciation: IeltsCriterionScore;
  };
  transcript: string;
  summaryVi: string;
  strengthsVi: string[];
  improvementsVi: string[];
  upgradedResponse: string;
  sampleBand8: string;
  isFallback?: boolean;
  assessedAt: number;
}

export interface IeltsDraft {
  draftId: string; // e.g. 'mock:cambridge-18-test-01' or 'drill:reading:...'
  testId: string;
  testTitle?: string;
  kind: 'mock' | 'skill_drill';
  scope: IeltsExamScope;
  mode: IeltsExamMode;
  currentSection: IeltsSkill;
  remainingSecondsBySection: Record<IeltsSkill, number>;
  listeningAnswers: Record<number, IeltsAnswerValue>;
  readingAnswers: Record<number, IeltsAnswerValue>;
  writingResponses: {
    task1: string;
    task2: string;
  };
  speakingNotes: string;
  speakingTranscripts: Partial<Record<'part1' | 'part2' | 'part3', string>>;
  flags: Record<string, boolean>; // e.g. 'reading:12', 'listening:5'
  highlights: IeltsHighlight[];
  lastSavedAt: number;
}

export interface IeltsQuestionTypeStat {
  type: IeltsQuestionType;
  correct: number;
  total: number;
  percentage: number;
}

export interface IeltsAttempt {
  id: string;
  testId: string;
  testTitle: string;
  kind: 'mock' | 'skill_drill';
  scope: IeltsExamScope;
  mode: IeltsExamMode;
  startedAt: number;
  completedAt: number;
  durationSeconds: number;
  listeningAnswers?: Record<number, IeltsAnswerValue>;
  readingAnswers?: Record<number, IeltsAnswerValue>;
  writingResponses?: {
    task1: string;
    task2: string;
  };
  speakingTranscripts?: Partial<Record<'part1' | 'part2' | 'part3', string>>;
  flags?: Record<string, boolean>;
  highlights?: IeltsHighlight[];
  scores: {
    listeningRaw?: number;
    listeningTotal?: number;
    listeningBand?: number;
    readingRaw?: number;
    readingTotal?: number;
    readingBand?: number;
    writingTask1Band?: number;
    writingTask2Band?: number;
    writingBand?: number;
    speakingBand?: number;
    overallBand?: number;
  };
  listeningTypeStats?: IeltsQuestionTypeStat[];
  readingTypeStats?: IeltsQuestionTypeStat[];
  writingAssessments?: {
    task1?: IeltsWritingAssessment;
    task2?: IeltsWritingAssessment;
  };
  speakingAssessment?: IeltsSpeakingAssessment;
}

export type IeltsRoadmapStageId = 'stage0' | 'stage1' | 'stage2' | 'stage3';

export type IeltsPlacementCategory = 'grammar' | 'vocabulary' | 'reading' | 'listening';

export interface IeltsPlacementQuestion {
  id: string;
  category: IeltsPlacementCategory;
  prompt: string;
  passageSnippet?: string;
  audioDialogue?: { speaker: string; voiceId: string; text: string }[];
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationVi: string;
  translationVi: string;
}

export interface IeltsPlacementTestSet {
  id: string;
  title: string;
  focusLabel: string;
  questions: IeltsPlacementQuestion[];
}

export interface IeltsGrammarQuizItem {
  question: string;
  options: { key: 'A' | 'B' | 'C'; text: string }[];
  correctKey: 'A' | 'B' | 'C';
  explanationVi: string;
  translationVi: string;
}

export interface IeltsGrammarMicroLesson {
  id: string;
  title: string;
  summaryVi: string;
  /** Highlighted formula chips so key syntax jumps out cleanly */
  formulas: string[];
  /** Line-by-line rule breakdown instead of a dense wall of text */
  rulePointsVi: { label: string; detail: string }[];
  ruleVi: string;
  examples: { en: string; vi: string }[];
  quizzes: IeltsGrammarQuizItem[];
}

export interface IeltsRoadmapTask {
  id: string;
  title: string;
  descriptionVi: string;
  href?: string;
  ctaLabel?: string;
  tabTarget?: 'roadmap' | 'grammar' | 'vocab';
  grammarLessonId?: string;
  vocabPackId?: string;
}

export interface IeltsRoadmapStage {
  id: IeltsRoadmapStageId;
  badge: string;
  title: string;
  bandRange: string;
  durationHint: string;
  warningNote?: string;
  tasks: IeltsRoadmapTask[];
}

export interface IeltsRoadmapProgress {
  startingStage: IeltsRoadmapStageId | null;
  dailyMinutes: 30 | 60 | 120;
  targetBand: number;
  completedTaskIds: string[];
  completedGrammarLessonIds?: string[];
  grammarQuizAnswers?: Record<string, 'A' | 'B' | 'C'>;
  lastPlacementSetId?: string;
  lastPlacementScore?: {
    correct: number;
    total: number;
    assignedStage: IeltsRoadmapStageId;
    takenAt: number;
  };
  updatedAt: number;
}

export type IeltsMistakeReason =
  | 'tfng_vs_ng'
  | 'missed_paraphrase'
  | 'wrong_paragraph'
  | 'word_limit_spelling'
  | 'listening_distractor'
  | 'listening_speed'
  | 'vocab_gap';

export interface IeltsMistakeEntry {
  id: string;
  skill: 'listening' | 'reading';
  sourceId: string;
  sourceTitle: string;
  questionNumber: number;
  questionType: IeltsQuestionType;
  prompt: string;
  userAnswer: string;
  correctAnswers: string[];
  explanationVi: string;
  translationVi?: string;
  evidenceQuote?: string;
  evidenceParagraph?: string;
  reason?: IeltsMistakeReason;
  resolved: boolean;
  failCount: number;
  lastFailedAt: number;
  resolvedAt?: number;
}

export interface IeltsParaphrasePair {
  id: string;
  topic: 'Environment' | 'Education' | 'Technology' | 'Urbanisation' | 'Health & Society';
  phraseA: string;
  phraseB: string;
  meaningVi: string;
  exampleSource?: string;
}

export interface IeltsPersonalStory {
  id: string;
  title: string;
  category: 'Person' | 'Place' | 'Object/Event' | 'Experience';
  notes: string;
  usableCueCards: string[];
  updatedAt: number;
}

export type IeltsDrillSkillType =
  | 'skimming_scanning'
  | 'tfng_logic'
  | 'paraphrase_trap'
  | 'listening_distractor'
  | 'writing_overview'
  | 'speaking_peel';

export interface IeltsAiDrillQuestion {
  id: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
  translationVi?: string;
}

export interface SavedIeltsAiDrill {
  id: string;
  skill: IeltsDrillSkillType;
  level: 'beginner' | 'intermediate';
  title: string;
  targetTechniqueVi: string;
  contextText: string;
  dialogueLines?: { speaker: string; voiceId: string; text: string }[];
  questions: IeltsAiDrillQuestion[];
  sampleModel?: string;
  isFallback?: boolean;
  createdAt: number;
  updatedAt: number;
  deleted?: boolean;
}

export interface IeltsAiDrillProgress {
  drillId: string;
  skill: IeltsDrillSkillType;
  answers: Record<string, string>;
  submitted: boolean;
  correctCount: number;
  totalCount: number;
  attemptsCount: number;
  completedAt?: number;
  updatedAt: number;
}
