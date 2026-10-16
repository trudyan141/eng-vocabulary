// Types for Practice Reading & Listening feature

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type IELTSLevel = '4.5' | '5.0' | '5.5' | '6.0' | '6.5' | '7.0' | '7.5' | '8.0' | '8.5' | '9.0';

// Reading mode - Story or Conversation
export type ReadingMode = 'story' | 'conversation';

// Voice pair for conversations (AI will choose based on context)
export type VoicePair = 'male-male' | 'male-female' | 'female-female';

// Speaker gender for TTS voice selection
export type SpeakerGender = 'male' | 'female';

// Conversation line with speaker flag
export interface ConversationLine {
  speaker: string; // e.g., "Alice", "Bob"
  text: string;
  gender: SpeakerGender; // For TTS voice selection
}

export interface VocabularyWord {
  word: string;
  meaning: string;
  partOfSpeech?: string;
}

export interface GeneratedStory {
  readingSpec?: import('@/lib/reading/types').ReadingSpec;
  contentHash?: string;
  actualWordCount?: number;
  estimatedDurationMinutes?: number;
  materialSource?: 'ai'|'curated';
  curatedId?: string;
  id: string;
  title: string;
  content: string; // The story text with paragraphs (for story mode)
  cefrLevel: CEFRLevel;
  ieltsLevel?: IELTSLevel;
  duration: number; // in minutes
  topic?: string;
  vocabularyWords: VocabularyWord[]; // Key words to highlight
  imageUrl?: string; // Generated/fetched image
  createdAt: string;
  // Conversation mode fields
  mode?: ReadingMode; // 'story' or 'conversation'
  voicePair?: VoicePair; // For conversation mode
  conversationLines?: ConversationLine[]; // Parsed dialogue lines
}

export interface ReadingHistoryItem {
  id: string;
  title: string;
  cefrLevel: CEFRLevel;
  duration: number;
  createdAt: string;
  progress?: number; // Reading progress percentage (0-100)
  isRead?: boolean; // Manually marked as read
  mode?: ReadingMode; // Tag to show 'Story' or 'Conversation' in history
}

export interface GenerateStoryRequest {
  prompt: string; // User's request
  cefrLevel?: CEFRLevel;
  ieltsLevel?: IELTSLevel;
  duration?: number; // in minutes
  topic?: string;
  mode?: ReadingMode; // 'story' or 'conversation'
}

export interface GenerateStoryResponse {
  success: boolean;
  story?: GeneratedStory;
  error?: string;
}

// Mapping CEFR to approximate word count per minute (reading speed)
export const CEFR_READING_SPEED: Record<CEFRLevel, number> = {
  'A1': 80,  // ~80 words per minute
  'A2': 100, // ~100 words per minute
  'B1': 150, // ~150 words per minute
  'B2': 180, // ~180 words per minute
  'C1': 200, // ~200 words per minute
  'C2': 220, // ~220 words per minute
};

// Calculate target word count based on level and duration
export function calculateTargetWordCount(level: CEFRLevel, durationMinutes: number): number {
  return CEFR_READING_SPEED[level] * durationMinutes;
}
