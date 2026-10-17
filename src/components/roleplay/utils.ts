import { learningStorage } from '@/lib/cloud/storage';
// Roleplay types
export { type RoleplayMode, type CEFRLevel, type IELTSBand, type SpeakingType } from '@/types/roleplay';
import { RoleplayMode, CEFRLevel, IELTSBand, RoleplaySession, RoleplayAssessment, SpeakingType } from '@/types/roleplay';

// History item type
export interface HistoryItem {
  id: string;
  title: string;
  topic: string;
  speakingType: SpeakingType;
  mode: RoleplayMode;
  level: CEFRLevel | IELTSBand;
  createdAt: number;
  messageCount: number;
  score?: number; // 0-100 based on assessment
  isCompleted?: boolean;
}

// Web Speech Recognition types
export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

export interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

export interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

export interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onnomatch: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

// Constants
export const STORAGE_KEY = 'roleplay_session';
export const HISTORY_KEY = 'roleplay_history';
export const MAX_HISTORY = 20;

export const QUICK_PROMPTS = [
  '🍽️ Ordering food at restaurant',
  '✈️ Airport check-in',
  '💼 Job interview B2',
  '🏨 Hotel booking IELTS 6.0',
  '🛒 Shopping for clothes',
  '🏥 Doctor appointment',
];

export const QUICK_PROMPTS_OPINIONS = [
  '💬 Opinion: Benefits of learning languages',
  '🤔 Opinion: Should children use smartphones?',
  '🌍 Opinion: Is travel important for education?',
  '📚 Opinion: Reading books vs watching movies',
  '🏠 Opinion: Living in city vs countryside',
  '🎓 Opinion: Online vs traditional education',
];

// Helper functions
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function createEmptySession(): RoleplaySession {
  return {
    id: generateId(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    speakingType: 'roleplay',
    mode: 'CEFR',
    targetLevel: 'B1',
    topic: '',
    scenario: null,
    messages: [],
    assessments: [],
    suggestions: [],
    completedObjectiveIds: [],
    allObjectivesCompleted: false,
  };
}

export function saveSession(session: RoleplaySession): void {
  try {
    learningStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    console.error('Failed to save session');
  }
}

export function loadSession(): RoleplaySession | null {
  try {
    const saved = learningStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function loadHistory(): HistoryItem[] {
  try {
    const saved = learningStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryItem[]): void {
  try {
    learningStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    console.error('Failed to save history');
  }
}

export function saveSessionToHistory(session: RoleplaySession): void {
  // Save if session has scenario (roleplay), opinionQuestion (opinions), or customQuestions (custom_qa) and messages
  // For Custom Q&A, we save immediately (1 message) because user input the questions.
  // For others, we wait for user interaction (2 messages).
  const isCustomQA = session.speakingType === 'custom_qa' && session.customQuestions && session.customQuestions.length > 0;
  const minMessages = isCustomQA ? 1 : 2;

  if ((!session.scenario && !session.opinionQuestion && !isCustomQA) || session.messages.length < minMessages) return;
  
  const history = loadHistory();
  const existingIndex = history.findIndex(h => h.id === session.id);
  
  let title = session.topic;
  if (session.scenario) title = session.scenario.title;
  else if (session.opinionQuestion) title = session.opinionQuestion.topic;
  else if (session.customQuestions && session.customQuestions.length > 0) title = `Q&A: ${session.customQuestions[0].substring(0, 30)}...`;

  const historyItem: HistoryItem = {
    id: session.id,
    title,
    topic: session.topic,
    speakingType: session.speakingType,
    mode: session.mode,
    level: session.targetLevel,
    createdAt: session.createdAt,
    messageCount: session.messages.length,
    score: session.finalScore,
    isCompleted: session.isCompleted,
  };
  
  if (existingIndex >= 0) {
    history[existingIndex] = historyItem;
  } else {
    history.unshift(historyItem);
  }
  
  saveHistory(history);
}

// Calculate final score based on detailed assessment
// CEFR: A1=1, A2=2, B1=3, B2=4, C1=5, C2=6
// IELTS: Use actual band score (4.0-9.0)
// Weights: Pronunciation 30%, Vocabulary 40%, Phrases 30%
export function calculateFinalScore(
  mode: RoleplayMode,
  targetLevel: CEFRLevel | IELTSBand,
  pronunciationLevel: string | number, // Allow string (API response)
  vocabularyLevel: string | number,
  phrasesLevel: string | number
): number {
  const CEFR_POINTS: Record<string, number> = {
    'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6
  };

  const getPoints = (lvl: string | number): number | null => {
    if (typeof lvl === 'number') return lvl;
    if (typeof lvl === 'string' && CEFR_POINTS[lvl]) return CEFR_POINTS[lvl];
    return null; // Invalid or Not applicable
  };

  let targetPoints: number;
  if (mode === 'CEFR') {
    targetPoints = CEFR_POINTS[targetLevel as string] || 3;
  } else {
    targetPoints = typeof targetLevel === 'number' ? targetLevel : 6.0;
  }

  const pronPoints = getPoints(pronunciationLevel);
  const vocabPoints = getPoints(vocabularyLevel);
  const phrasePoints = getPoints(phrasesLevel);

  // Determine weights based on availability
  // If Pronunciation is N/A (e.g. text input), redistribute weights
  const isPronAvailable = pronPoints !== null;
  
  const weightPron = isPronAvailable ? 30 : 0;
  const weightVocab = isPronAvailable ? 40 : 50;
  const weightPhrase = isPronAvailable ? 30 : 50;

  // Calculate weighted score (max 100 per component within its weight slice? No, scale to 100 total)
  // Formula: (Points / Target) * Weight
  // Example: (1/1) * 30 = 30.
  // Warning: If Points > Target, score > Weight. Cap it?
  // Logic: "Perfect match = 100% of weight". "Exceed = >100%?"
  // Usually score is capped at 100 TOTAL.
  // Individual components shouldn't be capped strictly at weight if we want to allow bonus?
  // User got 100 because of bonus.
  // Let's cap individual ratio at 1.2? (Bonus 20%). Or strict cap at 1.0?
  // "Standard" is cap at 1.0 (Meeting level = perfect score).
  
  const pronScore = isPronAvailable ? Math.min(weightPron, (pronPoints! / targetPoints) * weightPron) : 0;
  // Actually, Math.min(weightPron, ...) caps it at the weight contribution.
  // So if Weight=30, max score is 30.
  
  const vocabScore = Math.min(weightVocab, ((vocabPoints || 0) / targetPoints) * weightVocab);
  const phraseScore = Math.min(weightPhrase, ((phrasePoints || 0) / targetPoints) * weightPhrase);
  
  // If vocab/phrase also invalid (null), they contribute 0.

  const totalScore = pronScore + vocabScore + phraseScore;
  
  return Math.round(Math.min(100, totalScore * (100 / (weightPron + weightVocab + weightPhrase))));
  // Wait, weights sum to 100. So `totalScore` is already 0-100?
  // Yes.
  // If vocab invalid -> 0.
  
  return Math.round(totalScore);
}

export function loadSessionFromHistory(id: string): RoleplaySession | null {
  try {
    const saved = learningStorage.getItem(`${STORAGE_KEY}_${id}`);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveSessionWithId(session: RoleplaySession): void {
  try {
    learningStorage.setItem(`${STORAGE_KEY}_${session.id}`, JSON.stringify(session));
    saveSession(session);
    saveSessionToHistory(session);
  } catch {
    console.error('Failed to save session');
  }
}

export function deleteFromHistory(id: string): void {
  const history = loadHistory();
  const filtered = history.filter(h => h.id !== id);
  saveHistory(filtered);
  try {
    learningStorage.removeItem(`${STORAGE_KEY}_${id}`);
  } catch {
    console.error('Failed to delete session');
  }
}

export function parseUserRequest(input: string): { 
  topic: string; 
  mode: RoleplayMode; 
  level: CEFRLevel | IELTSBand;
  objectiveCount?: number;
  customObjectives?: string[];
} {
  const lowerInput = input.toLowerCase();
  let topic = input;
  let mode: RoleplayMode = 'CEFR';
  let level: CEFRLevel | IELTSBand = 'B1';
  let objectiveCount: number | undefined;
  let customObjectives: string[] | undefined;
  
  // Extract IELTS level
  const ieltsMatch = lowerInput.match(/ielts\s*(\d\.?\d?)/i);
  if (ieltsMatch) {
    const band = parseFloat(ieltsMatch[1]);
    const validBand = Math.round(band * 2) / 2;
    mode = 'IELTS';
    level = Math.max(4, Math.min(9, validBand)) as IELTSBand;
    topic = topic.replace(/ielts\s*\d\.?\d?/gi, '').trim();
  }
  
  // Extract CEFR level
  const cefrMatch = lowerInput.match(/\b(a1|a2|b1|b2|c1|c2)\b/i);
  if (cefrMatch && !ieltsMatch) {
    mode = 'CEFR';
    level = cefrMatch[1].toUpperCase() as CEFRLevel;
    topic = topic.replace(/\b(a1|a2|b1|b2|c1|c2)\b/gi, '').trim();
  }
  
  // Extract objective count (e.g., "with 3 objectives", "one objective", "a very simple object")
  const wordNumbers: Record<string, number> = {
    'one': 1, 'a': 1, 'single': 1,
    'two': 2, 'three': 3, 'four': 4, 'five': 5
  };
  
  // Match digit numbers - support both "object" and "objective"
  const digitCountMatch = lowerInput.match(/(?:with\s+)?(\d+)\s+(?:simple\s+)?(?:object|objective)s?/i);
  // Match word numbers - support both "object" and "objective", with optional "very simple"
  const wordCountMatch = lowerInput.match(/(?:with\s+)?(one|a|single|two|three|four|five)\s+(?:very\s+)?(?:simple\s+)?(?:object|objective)s?/i);
  
  if (digitCountMatch) {
    objectiveCount = Math.min(5, Math.max(1, parseInt(digitCountMatch[1])));
    topic = topic.replace(/(?:with\s+)?\d+\s+(?:simple\s+)?(?:object|objective)s?/gi, '').trim();
  } else if (wordCountMatch) {
    const word = wordCountMatch[1].toLowerCase();
    objectiveCount = wordNumbers[word] || 1;
    topic = topic.replace(/(?:with\s+)?(one|a|single|two|three|four|five)\s+(?:very\s+)?(?:simple\s+)?(?:object|objective)s?/gi, '').trim();
  }
  
  // Extract custom objectives (e.g., "objectives: greet, order, pay" or "with objectives: task1, task2")
  const objectivesMatch = input.match(/(?:with\s+)?objectives?\s*[:：]\s*(.+?)(?:\.|$)/i);
  if (objectivesMatch) {
    const objectivesStr = objectivesMatch[1];
    customObjectives = objectivesStr
      .split(/[,،;]/)
      .map(s => s.trim())
      .filter(s => s.length > 0 && s.length < 100);
    
    if (customObjectives.length > 0) {
      objectiveCount = customObjectives.length;
      topic = topic.replace(/(?:with\s+)?objectives?\s*[:：]\s*.+?(?:\.|$)/gi, '').trim();
    }
  }
  
  // Clean up topic
  topic = topic.replace(/\s+/g, ' ').trim();
  if (!topic) topic = 'General conversation practice';
  
  return { topic, mode, level, objectiveCount, customObjectives };
}

export function extractPlainText(content: string): string {
  return content
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^---$/gm, '')
    .replace(/📍|🎯|✓|⚠|💡|⬆️/g, '')
    .replace(/You will play as:.*\n/g, '')
    .replace(/I will play as:.*\n/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

export function getNextCEFRLevel(current?: CEFRLevel): string {
  const order: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  if (!current) return 'B2';
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : 'C2';
}

export function getTwoStepsCEFRLevel(current?: CEFRLevel): string {
  const order: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  if (!current) return 'C1';
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 2 ? order[idx + 2] : 'C2';
}

export function getAssessment(
  assessmentId: string | undefined,
  assessments: RoleplayAssessment[]
): RoleplayAssessment | undefined {
  if (!assessmentId) return undefined;
  return assessments.find(a => a.id === assessmentId);
}
