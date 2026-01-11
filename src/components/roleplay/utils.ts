// Roleplay types
export { type RoleplayMode, type CEFRLevel, type IELTSBand } from '@/types/roleplay';
import { RoleplayMode, CEFRLevel, IELTSBand, RoleplaySession, RoleplayAssessment } from '@/types/roleplay';

// History item type
export interface HistoryItem {
  id: string;
  title: string;
  topic: string;
  mode: RoleplayMode;
  level: CEFRLevel | IELTSBand;
  createdAt: number;
  messageCount: number;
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

// Helper functions
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function createEmptySession(): RoleplaySession {
  return {
    id: generateId(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    console.error('Failed to save session');
  }
}

export function loadSession(): RoleplaySession | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function loadHistory(): HistoryItem[] {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch {
    console.error('Failed to save history');
  }
}

export function saveSessionToHistory(session: RoleplaySession): void {
  if (!session.scenario || session.messages.length < 2) return;
  
  const history = loadHistory();
  const existingIndex = history.findIndex(h => h.id === session.id);
  
  const historyItem: HistoryItem = {
    id: session.id,
    title: session.scenario.title,
    topic: session.topic,
    mode: session.mode,
    level: session.targetLevel,
    createdAt: session.createdAt,
    messageCount: session.messages.length,
  };
  
  if (existingIndex >= 0) {
    history[existingIndex] = historyItem;
  } else {
    history.unshift(historyItem);
  }
  
  saveHistory(history);
}

export function loadSessionFromHistory(id: string): RoleplaySession | null {
  try {
    const saved = localStorage.getItem(`${STORAGE_KEY}_${id}`);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveSessionWithId(session: RoleplaySession): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${session.id}`, JSON.stringify(session));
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
    localStorage.removeItem(`${STORAGE_KEY}_${id}`);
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

export function getAssessment(
  assessmentId: string | undefined,
  assessments: RoleplayAssessment[]
): RoleplayAssessment | undefined {
  if (!assessmentId) return undefined;
  return assessments.find(a => a.id === assessmentId);
}
