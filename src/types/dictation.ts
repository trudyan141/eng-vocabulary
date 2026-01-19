// Types for Listening/Dictation feature

export type DictationLevel = 'Beginner' | 'Intermediate' | 'Advanced';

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

// Estimate difficulty level based on speech rate and word complexity
export function estimateLevel(segments: TranscriptSegment[]): DictationLevel {
  if (segments.length === 0) return 'Intermediate';
  
  // Calculate average words per second (speech rate)
  const totalWords = segments.reduce((sum, seg) => sum + seg.text.split(/\s+/).length, 0);
  const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);
  const wordsPerSecond = totalWords / totalDuration;
  
  // Average words per segment (complexity indicator)
  const avgWordsPerSegment = totalWords / segments.length;
  
  // Beginner: slow speech, short sentences
  // Advanced: fast speech, long sentences
  if (wordsPerSecond < 2 && avgWordsPerSegment < 8) {
    return 'Beginner';
  } else if (wordsPerSecond > 3 || avgWordsPerSegment > 12) {
    return 'Advanced';
  }
  return 'Intermediate';
}

// Calculate total duration from segments
export function calculateTotalDuration(segments: TranscriptSegment[]): number {
  if (segments.length === 0) return 0;
  const lastSegment = segments[segments.length - 1];
  return Math.ceil((lastSegment.start + lastSegment.duration) / 60); // in minutes
}
