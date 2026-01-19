// Types for Listening/Dictation feature

export type DictationLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'Beginner' | 'Intermediate' | 'Advanced';

export interface TranscriptSegment {
  id: number;
  text: string;
  start: number;
  duration: number;
}

export interface DictationSession {
  id: string;
  videoId: string;
  title: string;
  url: string;
  segments: TranscriptSegment[];
  totalDuration: number; // in seconds
  level: DictationLevel;
  createdAt: string;
  completedSegments: number[]; // IDs of completed segments
  progress: number; // 0-100
}

export interface DictationHistoryItem {
  id: string;
  videoId: string;
  title: string;
  url: string;
  level: DictationLevel;
  duration: number; // in minutes
  totalSegments: number;
  completedSegments: number;
  progress: number; // 0-100
  createdAt: string;
}

// Helper to count syllables (heuristic)
function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

// Estimate difficulty level based on Flesch-Kincaid Grade Level and Speech Rate
export function estimateLevel(segments: TranscriptSegment[]): DictationLevel {
  if (segments.length === 0) return 'B1'; // Default
  
  const totalText = segments.map(s => s.text).join(' ');
  const totalWords = totalText.split(/\s+/).filter(w => w.length > 0).length;
  const totalSentences = totalText.split(/[.!?]+/).filter(s => s.trim().length > 0).length || 1;
  const totalSyllables = totalText.split(/\s+/).reduce((sum, word) => sum + countSyllables(word), 0);
  const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);

  // Flesch-Kincaid Grade Level
  // Formula: 0.39 * (words/sentences) + 11.8 * (syllables/words) - 15.59
  const avgWordsPerSentence = totalWords / totalSentences;
  const avgSyllablesPerWord = totalSyllables / totalWords;
  const fkGrade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  
  // Speech Rate (Words Per Minute)
  const wpm = (totalWords / totalDuration) * 60;

  // Base CEFR mapping from FK Grade
  // Adjusted thresholds to be more lenient based on user feedback
  // < 4: A1, 4-6: A2, 6-8: B1, 8-11: B2, 11-14: C1, > 14: C2
  let score = 0;
  if (fkGrade < 4) score = 1;       // A1
  else if (fkGrade < 6) score = 2;  // A2
  else if (fkGrade < 8) score = 3;  // B1
  else if (fkGrade < 11) score = 4; // B2
  else if (fkGrade < 14) score = 5; // C1
  else score = 6;                   // C2

  // Adjust based on speed
  // Slow speech (< 120 wpm) reduces difficulty
  // Fast speech (> 160 wpm) increases difficulty
  if (wpm < 120) score = Math.max(1, score - 1);
  else if (wpm > 170) score = Math.min(6, score + 1);

  switch (score) {
    case 1: 
    case 2: return 'Beginner';
    case 3: 
    case 4: return 'Intermediate';
    case 5: 
    case 6: return 'Advanced';
    default: return 'Intermediate';
  }
}

// Calculate total duration from segments
export function calculateTotalDuration(segments: TranscriptSegment[]): number {
  if (segments.length === 0) return 0;
  const lastSegment = segments[segments.length - 1];
  return Math.ceil((lastSegment.start + lastSegment.duration) / 60); // in minutes
}
