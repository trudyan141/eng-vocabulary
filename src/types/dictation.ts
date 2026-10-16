// Types for Listening/Dictation feature
import { 
  BASIC_VOCABULARY, 
  ACADEMIC_VOCABULARY, 
  ADVANCED_VOCABULARY,
  IDIOMS_AND_PHRASES,
  COMPLEX_GRAMMAR_PATTERNS 
} from '@/data/basic-vocabulary';

export type DictationLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'Beginner' | 'Intermediate' | 'Advanced';

export interface TranscriptSegment {
  id: number;
  text: string;
  start: number;
  duration: number;
}

export interface DictationSentence { id: number; text: string }
export interface DictationAttempt {
  first?: { correct: boolean; assisted: boolean; at: number };
  checks: number;
  correct: boolean;
  hint: number;
  skipped: boolean;
  updatedAt: number;
}
export interface DictationLearning {
  currentIndex: number;
  drafts: Record<string, string>;
  attempts: Record<string, DictationAttempt>;
  view?: 'dictation' | 'transcript' | 'summary';
  reviewIndices?: number[];
}
interface DictationSessionBase {
  id: string;
  title: string;
  level: DictationLevel;
  createdAt: string;
  completedSegments: number[]; // IDs of completed segments
  progress: number; // 0-100
  schemaVersion?: 1;
  revision?: number;
  learning?: DictationLearning;
  manualComplete?: boolean;
}
export type DictationSession = DictationSessionBase & (
  { source?: 'youtube'; videoId: string; url: string; segments: TranscriptSegment[]; totalDuration?: number } |
  { source: 'generated'; materialSource: 'ai' | 'sample'; spec: DictationSpec; segments: DictationSentence[] }
);
export type DictationCEFR = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export interface DictationSpec { topic: string; level: DictationCEFR; sentenceCount: number; extraInstructions: string }

export interface DictationHistoryItem {
  id: string;
  videoId?: string;
  title: string;
  url?: string;
  source?: 'youtube' | 'generated';
  manualComplete?: boolean;
  level: DictationLevel;
  duration: number; // in minutes
  totalSegments: number;
  completedSegments: number;
  progress: number; // 0-100
  createdAt: string;
}



// Normalize word for vocabulary lookup
function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z'-]/g, '');
}

// Analyze vocabulary complexity
function analyzeVocabulary(text: string): { 
  basicRatio: number; 
  academicRatio: number; 
  advancedRatio: number;
  avgWordLength: number;
} {
  const words = text.split(/\s+/)
    .map(normalizeWord)
    .filter(w => w.length > 1); // Filter out single char
  
  if (words.length === 0) {
    return { basicRatio: 1, academicRatio: 0, advancedRatio: 0, avgWordLength: 0 };
  }

  let basicCount = 0;
  let academicCount = 0;
  let advancedCount = 0;
  let totalLength = 0;

  for (const word of words) {
    totalLength += word.length;
    
    if (BASIC_VOCABULARY.has(word)) {
      basicCount++;
    } else if (ADVANCED_VOCABULARY.has(word)) {
      advancedCount++;
    } else if (ACADEMIC_VOCABULARY.has(word)) {
      academicCount++;
    }
    // Words not in any list are considered "unknown" - potentially difficult
  }

  return {
    basicRatio: basicCount / words.length,
    academicRatio: academicCount / words.length,
    advancedRatio: advancedCount / words.length,
    avgWordLength: totalLength / words.length,
  };
}

// Check for complex grammar patterns
function analyzeGrammar(text: string): { 
  complexPatternCount: number;
  idiomCount: number;
  avgSentenceLength: number;
  hasComplexStructures: boolean;
} {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const totalWords = text.split(/\s+/).filter(w => w.length > 0).length;
  const avgSentenceLength = sentences.length > 0 ? totalWords / sentences.length : 0;
  
  let complexPatternCount = 0;
  for (const pattern of COMPLEX_GRAMMAR_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) {
      complexPatternCount += matches.length;
    }
  }

  let idiomCount = 0;
  const lowerText = text.toLowerCase();
  for (const idiom of IDIOMS_AND_PHRASES) {
    if (lowerText.includes(idiom)) {
      idiomCount++;
    }
  }

  // Check for complex structures
  const hasComplexStructures = 
    /\b(however|therefore|nevertheless|furthermore|moreover|although|whereas|despite|notwithstanding)\b/i.test(text) ||
    /\b(in order to|as a result|on the other hand|in addition to|due to the fact|in spite of)\b/i.test(text);

  return {
    complexPatternCount,
    idiomCount,
    avgSentenceLength,
    hasComplexStructures,
  };
}

// Calculate vocabulary score (1-6 scale, maps to A1-C2)
function getVocabularyScore(vocabAnalysis: ReturnType<typeof analyzeVocabulary>): number {
  const { basicRatio, academicRatio, advancedRatio, avgWordLength } = vocabAnalysis;
  
  // High basic vocab + low academic/advanced = easier
  // Low basic vocab + high academic/advanced = harder
  
  if (basicRatio > 0.85 && advancedRatio < 0.02) {
    return 1; // A1 - Almost all basic words
  }
  if (basicRatio > 0.75 && advancedRatio < 0.05) {
    return 2; // A2 - Mostly basic words
  }
  if (basicRatio > 0.60 && advancedRatio < 0.08) {
    return 3; // B1 - Some academic vocabulary
  }
  if (basicRatio > 0.45 && (academicRatio > 0.10 || advancedRatio > 0.05)) {
    return 4; // B2 - Mix of vocabulary types
  }
  if (advancedRatio > 0.08 || academicRatio > 0.20) {
    return 5; // C1 - Significant advanced vocabulary
  }
  if (advancedRatio > 0.15 || avgWordLength > 7) {
    return 6; // C2 - High proportion of advanced vocabulary
  }
  
  // Default based on word length
  if (avgWordLength < 4.5) return 2;
  if (avgWordLength < 5.5) return 3;
  if (avgWordLength < 6.5) return 4;
  return 5;
}

// Calculate grammar score (1-6 scale)
function getGrammarScore(grammarAnalysis: ReturnType<typeof analyzeGrammar>): number {
  const { complexPatternCount, idiomCount, avgSentenceLength, hasComplexStructures } = grammarAnalysis;
  
  let score = 2; // Base score (A2)
  
  // Adjust based on sentence length
  if (avgSentenceLength > 25) score += 2;
  else if (avgSentenceLength > 18) score += 1;
  else if (avgSentenceLength < 8) score -= 1;
  
  // Adjust based on complex patterns
  if (complexPatternCount >= 5) score += 2;
  else if (complexPatternCount >= 2) score += 1;
  
  // Adjust for idioms
  if (idiomCount >= 3) score += 1;
  
  // Adjust for complex structures
  if (hasComplexStructures) score += 1;
  
  return Math.max(1, Math.min(6, score));
}

// Calculate speech rate score (1-6 scale)
function getSpeechRateScore(wpm: number): number {
  // Native speech: 150-180 wpm
  // Slow/clear: 100-130 wpm
  // Fast: 180-220 wpm
  
  if (wpm < 100) return 1;      // Very slow - A1
  if (wpm < 120) return 2;      // Slow - A2
  if (wpm < 145) return 3;      // Moderate - B1
  if (wpm < 165) return 4;      // Normal native - B2
  if (wpm < 185) return 5;      // Fast - C1
  return 6;                      // Very fast - C2
}

// Main function: Estimate difficulty level combining all factors
export function estimateLevel(segments: TranscriptSegment[]): DictationLevel {
  if (segments.length === 0) return 'Intermediate'; // Default
  
  const totalText = segments.map(s => s.text).join(' ');
  const totalWords = totalText.split(/\s+/).filter(w => w.length > 0).length;
  
  // Need minimum content for analysis
  if (totalWords < 20) {
    return 'Intermediate'; // Not enough content to analyze
  }
  
  const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);
  const wpm = totalDuration > 0 ? (totalWords / totalDuration) * 60 : 150;

  // Analyze all three factors
  const vocabAnalysis = analyzeVocabulary(totalText);
  const grammarAnalysis = analyzeGrammar(totalText);
  
  // Get individual scores (1-6 scale)
  const vocabScore = getVocabularyScore(vocabAnalysis);
  const grammarScore = getGrammarScore(grammarAnalysis);
  const speechScore = getSpeechRateScore(wpm);
  
  // Weighted combination:
  // - Vocabulary: 40% (most important for comprehension)
  // - Grammar: 30% (complex structures affect understanding)
  // - Speech Rate: 30% (important for listening)
  const weightedScore = (vocabScore * 0.4) + (grammarScore * 0.3) + (speechScore * 0.3);
  
  // Round to nearest level
  const finalScore = Math.round(weightedScore);
  
  // Map to simplified levels
  switch (finalScore) {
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
