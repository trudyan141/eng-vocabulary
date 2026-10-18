// Word and Dictionary Types
export interface Phonetic {
  text?: string;
  audio?: string;
  sourceUrl?: string;
  license?: {
    name: string;
    url: string;
  };
}

export interface Definition {
  definition: string;
  synonyms: string[];
  antonyms: string[];
  example?: string;
}

export interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
  synonyms: string[];
  antonyms: string[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: Phonetic[];
  meanings: Meaning[];
  license?: {
    name: string;
    url: string;
  };
  sourceUrls?: string[];
}

// Example Sentence with audio
export interface ExampleSentence {
  id: string;
  text: string;
  category: "dictionary" | "general";
  vietnameseTranslation?: string;
  audioUrl?: string;
  audioCached?: boolean;
}

// Saved Word
export interface SavedWord {
  id: string;
  word: string;
  vietnameseMeaning?: string;
  license?: DictionaryEntry['license'];
  sourceUrls?: string[];
  ukIpa?: string;
  usIpa?: string;
  ukAudioUrl?: string;
  usAudioUrl?: string;
  vietnamesePronunciation?: string;
  stressNote?: string;
  meanings: Meaning[];
  examples: ExampleSentence[];
  createdAt: number;
  updatedAt: number;
}

// Flashcard State for Spaced Repetition
export interface FlashcardState {
  wordId: string;
  easeFactor: number;
  interval: number; // in days
  repetitions: number;
  dueDate: number; // timestamp
  lastReviewDate?: number;
}

// TTS Types
export type TTSProvider = "elevenlabs" | "murf" | "speechma" | "browser" | "puter" | "edge";

export interface TTSSettings {
  provider: TTSProvider;
  elevenLabsApiKey?: string;
  elevenLabsModel?: string;
  puterModel?: string;
  puterEngine?: 'standard' | 'neural' | 'generative';
  murfApiKey?: string;
  selectedVoice?: string;
  speed?: number;
}

export interface VoiceConfig {
  model?: string;
  engine?: 'standard' | 'neural' | 'generative';
  voiceId?: string;
  speed?: number;
  pitch?: number;
  volume?: number; // 0-1
}

export interface Voice {
  /** Browser catalogue metadata only; not a saved preference or quality guarantee. */
  localService?: boolean;
  enhancedLabel?: boolean;
  id: string;
  name: string;
  language: string;
  gender?: string;
}

// Audio Cache Entry
export interface AudioCacheEntry {
  id: string; // text + provider + voiceId hash
  text: string;
  provider: TTSProvider;
  voiceId?: string;
  audioBlob: Blob;
  createdAt: number;
}

// App Settings
export interface RoleplaySettings {
  autoSubmit: boolean; // Auto-send message after silence
  silenceDuration: number; // Duration of silence to trigger send (ms)
}

export interface AppSettings {
  dictationAutoNext?: boolean;
  listeningAutoPlay?: boolean;
  reading?: import('@/lib/reading/types').ReadingPreferences;
  palette?: "sunshine" | "sakura" | "mint" | "orchid" | "ocean" | "graphite" | "manga";
  soundEffects?: boolean;
  mascotEnabled?: boolean;
  reducedMotion?: boolean;
  tts: TTSSettings;
  roleplay: RoleplaySettings;
  theme: "light" | "dark" | "system";
  geminiApiKey?: string;
  geminiSkillsModel?: string;
  supadataApiKey?: string; // For YouTube transcript via Supadata.ai
}

// Review Rating for Spaced Repetition
export type ReviewRating = 0 | 1 | 2 | 3; // Again, Hard, Good, Easy

// Word Pronunciation Score
export interface WordPronunciationScore {
  wordId: string;
  word: string;
  score: number; // 0-100
  attempts: number;
  lastPracticed: number; // timestamp
}
