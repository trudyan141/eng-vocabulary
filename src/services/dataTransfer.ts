import { 
  getAllWords, 
  getAllFlashcards, 
  getSettings, 
  saveWord, 
  saveFlashcard, 
  saveSettings 
} from './storage';
import { 
  STORAGE_KEY, 
  HistoryItem, 
  loadHistory, 
  saveHistory 
} from '@/components/roleplay/utils';
import { AppSettings, SavedWord, FlashcardState, WordPronunciationScore } from '@/types';
import { RoleplaySession } from '@/types/roleplay';
import { IPAScore } from '@/hooks/useIPAScores';
import { ReadingHistoryItem, GeneratedStory } from '@/types/reading';
import { DictationHistoryItem, DictationSession } from '@/types/dictation';

// Constants for reading feature
const READING_STORAGE_KEY = 'reading_history';
const STORY_PREFIX = 'reading_story_';

interface ExportData {
  version: number;
  timestamp: number;
  settings: AppSettings;
  roleplay: {
    history: HistoryItem[];
    sessions: Record<string, RoleplaySession>;
  };
  vocabulary: {
    words: SavedWord[];
    flashcards: FlashcardState[];
  };
  ipaScores?: Record<string, IPAScore>;
  wordPronunciationScores?: Record<string, WordPronunciationScore>;
  reading?: {
    history: ReadingHistoryItem[];
    stories: GeneratedStory[];
  };
  dictation?: {
    history: DictationHistoryItem[];
    sessions: Record<string, DictationSession>;
  };
}

// Helper to get all stored sessions from localStorage
function getAllSessions(): Record<string, RoleplaySession> {
  const sessions: Record<string, RoleplaySession> = {};
  
  if (typeof window === 'undefined') return sessions;

  // Find all keys starting with STORAGE_KEY + "_"
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(`${STORAGE_KEY}_`)) {
      try {
        const value = localStorage.getItem(key);
        if (value) {
          const session = JSON.parse(value);
          // Use ID from key to be safe, e.g. roleplay_session_123 -> 123
          const id = key.replace(`${STORAGE_KEY}_`, '');
          sessions[id] = session;
        }
      } catch (e) {
        console.warn('Failed to parse session', key, e);
      }
    }
  }
  return sessions;
}

export async function exportData(): Promise<string> {
  const settings = await getSettings();
  const words = await getAllWords();
  const flashcards = await getAllFlashcards();
  const history = loadHistory();

  const sessions = getAllSessions();
  
  // IPA Scores
  let ipaScores: Record<string, IPAScore> = {};
  if (typeof window !== 'undefined') {
      try {
          const stored = localStorage.getItem('ipa-pronunciation-scores');
          if (stored) {
              ipaScores = JSON.parse(stored);
          }
      } catch(e) { console.error('Failed to export IPA scores', e); }
  }

  // Word Pronunciation Scores
  let wordPronunciationScores: Record<string, WordPronunciationScore> = {};
  if (typeof window !== 'undefined') {
      try {
          const stored = localStorage.getItem('word-pronunciation-scores');
          if (stored) {
              wordPronunciationScores = JSON.parse(stored);
          }
      } catch(e) { console.error('Failed to export word pronunciation scores', e); }
  }

  // Reading History & Stories
  let readingData: { history: ReadingHistoryItem[], stories: GeneratedStory[] } = { history: [], stories: [] };
  if (typeof window !== 'undefined') {
    try {
      const historyJson = localStorage.getItem(READING_STORAGE_KEY);
      const history = historyJson ? JSON.parse(historyJson) : [];
      
      const stories: GeneratedStory[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORY_PREFIX)) {
          const val = localStorage.getItem(key);
          if (val) stories.push(JSON.parse(val));
        }
      }
      
      readingData = { history, stories };
    } catch (e) { console.error('Failed to export reading data', e); }
  }

  // Dictation History & Sessions
  let dictationData: { history: DictationHistoryItem[], sessions: Record<string, DictationSession> } = { history: [], sessions: {} };
  if (typeof window !== 'undefined') {
    try {
      const dictationHistoryJson = localStorage.getItem('dictation_history');
      const history = dictationHistoryJson ? JSON.parse(dictationHistoryJson) : [];
      
      const sessions: Record<string, DictationSession> = {};
      const DICTATION_SESSION_KEY = 'dictation_sessions';
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`${DICTATION_SESSION_KEY}_`)) {
          try {
            const value = localStorage.getItem(key);
            if (value) {
              const session: DictationSession = JSON.parse(value);
              // Extract ID from key: dictation_sessions_dict_123 -> dict_123
              const id = key.replace(`${DICTATION_SESSION_KEY}_`, '');
              sessions[id] = session;
            }
          } catch (e) {
            console.warn('Failed to parse dictation session', key, e);
          }
        }
      }
      
      dictationData = { history, sessions };
    } catch (e) { console.error('Failed to export dictation data', e); }
  }

  // Sanitize settings to remove API keys before export
  const safeSettings = { ...settings };
  
  // Remove sensitive keys
  delete safeSettings.geminiApiKey;
  if (safeSettings.tts) {
    // Create a new tts object to avoid mutating the original deep reference if any
    safeSettings.tts = { ...safeSettings.tts };
    delete safeSettings.tts.elevenLabsApiKey;
    delete safeSettings.tts.murfApiKey;
    // @ts-expect-error - Handle potential legacy keys or keys not in current interface
    delete safeSettings.tts.voiceRssApiKey;
  }

  const data: ExportData = {
    version: 1,
    timestamp: Date.now(),
    settings: safeSettings,
    roleplay: {
      history,
      sessions,
    },
    vocabulary: {
      words,
      flashcards,
    },
    ipaScores,
    wordPronunciationScores,
    reading: readingData,
    dictation: dictationData,
  };

  return JSON.stringify(data, null, 2);
}

export async function importData(jsonContent: string): Promise<{ success: boolean; message: string }> {
  try {
    const data: ExportData = JSON.parse(jsonContent);

    if (!data.version || !data.roleplay || !data.vocabulary) {
      throw new Error('Invalid data format');
    }

    // 1. Import Settings (Optional: Merge or Overwrite? Let's overwrite as it's config)
    // Preserving ID is handled by saveSettings
    if (data.settings) {
      await saveSettings(data.settings);
    }

    // 2. Import Vocabulary (Merge)
    // Fetch all existing words first to check for duplicates by TEXT, not just ID
    const existingWords = await getAllWords();
    const existingWordSet = new Set(existingWords.map(w => w.word.toLowerCase()));
    
    let newWords = 0;
    for (const word of data.vocabulary.words) {
      // Check if word text already exists (case-insensitive)
      if (existingWordSet.has(word.word.toLowerCase())) {
        continue; // Skip duplicate
      }
      
      await saveWord(word);
      existingWordSet.add(word.word.toLowerCase()); // Add to set to prevent duplicates within the import file itself
      newWords++;
    }

    if (data.vocabulary.flashcards) {
      for (const fc of data.vocabulary.flashcards) {
        await saveFlashcard(fc);
      }
    }

    // 3. Import Roleplay History (Merge)
    const currentHistory = loadHistory();
    const importedHistory = data.roleplay.history || [];
    const mergedHistory = [...currentHistory];
    
    let newHistoryItems = 0;
    importedHistory.forEach(importedItem => {
      const exists = currentHistory.some(h => h.id === importedItem.id);
      if (!exists) {
        mergedHistory.push(importedItem);
        newHistoryItems++;
      }
    });
    
    // Sort by createdAt desc
    mergedHistory.sort((a, b) => b.createdAt - a.createdAt);
    saveHistory(mergedHistory);

    // 4. Import Roleplay Sessions
    const importedSessions = data.roleplay.sessions || {};
    let newSessions = 0;
    Object.entries(importedSessions).forEach(([id, session]) => {
      // Check if exists in localStorage
      const key = `${STORAGE_KEY}_${id}`;
      // Only import if NOT exists to prevent overwriting local progress?
      // Or overwrite?
      // "ko làm mất data đang có" -> If I have a session, keep mine.
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify(session));
        newSessions++;
      }
    });

    // 5. Import IPA Scores (Merge)
    if (data.ipaScores) {
        try {
            const currentScoresStr = localStorage.getItem('ipa-pronunciation-scores');
            const currentScores: Record<string, IPAScore> = currentScoresStr ? JSON.parse(currentScoresStr) : {};
            
            // Merge strategy: Overwrite if imported has higher score or newer? 
            // Let's stick to "Merge, prefer imported if better score"
            Object.entries(data.ipaScores).forEach(([soundId, importedScore]) => {
                const currentFn = currentScores[soundId];
                if (!currentFn || importedScore.score > currentFn.score) {
                    currentScores[soundId] = importedScore;
                }
            });
            
            localStorage.setItem('ipa-pronunciation-scores', JSON.stringify(currentScores));
        } catch(e) {
            console.error('Failed to import IPA scores', e);
        }
    }

    // 6. Import Word Pronunciation Scores (Merge)
    if (data.wordPronunciationScores) {
        try {
            const currentScoresStr = localStorage.getItem('word-pronunciation-scores');
            const currentScores: Record<string, WordPronunciationScore> = currentScoresStr ? JSON.parse(currentScoresStr) : {};
            
            // Merge strategy: Prefer higher score
            Object.entries(data.wordPronunciationScores).forEach(([wordId, importedScore]) => {
                const currentScore = currentScores[wordId];
                if (!currentScore || importedScore.score > currentScore.score) {
                    currentScores[wordId] = importedScore;
                }
            });
            
            localStorage.setItem('word-pronunciation-scores', JSON.stringify(currentScores));
        } catch(e) {
            console.error('Failed to import word pronunciation scores', e);
        }
    }

    // 7. Import Reading Data
    let newStories = 0;
    if (data.reading) {
      try {
        // Import History
        const currentReadingHistoryStr = localStorage.getItem(READING_STORAGE_KEY);
        const currentReadingHistory: ReadingHistoryItem[] = currentReadingHistoryStr ? JSON.parse(currentReadingHistoryStr) : [];
        const importedReadingHistory = data.reading.history || [];
        
        // Merge history: Keep existing, add new ones if ID not present. 
        // If ID present, maybe update progress/isRead if imported is "better"? 
        // For simplicity, let's keep local if exists, or maybe merge flags.
        const mergedReadingHistory = [...currentReadingHistory];
        
        importedReadingHistory.forEach(importedItem => {
          const existingIndex = mergedReadingHistory.findIndex(h => h.id === importedItem.id);
          if (existingIndex === -1) {
            mergedReadingHistory.push(importedItem);
          } else {
            // Optional: Update progress if imported is higher?
            const existing = mergedReadingHistory[existingIndex];
            if ((importedItem.progress || 0) > (existing.progress || 0)) {
               mergedReadingHistory[existingIndex].progress = importedItem.progress;
            }
            if (importedItem.isRead && !existing.isRead) {
               mergedReadingHistory[existingIndex].isRead = true;
            }
          }
        });
        
        // Sort history by date desc
        mergedReadingHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(mergedReadingHistory));

        // Import Stories
        const importedStories = data.reading.stories || [];
        importedStories.forEach(story => {
          const key = `${STORY_PREFIX}${story.id}`;
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify(story));
            newStories++;
          }
        });
      } catch (e) {
        console.error('Failed to import reading data', e);
      }
    }

    // 8. Import Dictation Data
    let newDictationSessions = 0;
    if (data.dictation) {
      try {
        const DICTATION_STORAGE_KEY = 'dictation_history';
        const DICTATION_SESSION_KEY = 'dictation_sessions';

        // History
        const currentDictationHistoryStr = localStorage.getItem(DICTATION_STORAGE_KEY);
        const currentDictationHistory: DictationHistoryItem[] = currentDictationHistoryStr ? JSON.parse(currentDictationHistoryStr) : [];
        const importedDictationHistory = data.dictation.history || [];
        
        const mergedDictationHistory = [...currentDictationHistory];
        
        importedDictationHistory.forEach(importedItem => {
          // Check if exists
          const existingIndex = mergedDictationHistory.findIndex(h => h.id === importedItem.id);
          if (existingIndex === -1) {
              mergedDictationHistory.push(importedItem);
          } else {
             // Prefer the one with more progress
             const existing = mergedDictationHistory[existingIndex];
             if ((importedItem.progress || 0) > (existing.progress || 0)) {
                 mergedDictationHistory[existingIndex] = importedItem; // Replace with better progress
             }
          }
        });
        
        // Sort
        mergedDictationHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        localStorage.setItem(DICTATION_STORAGE_KEY, JSON.stringify(mergedDictationHistory));
        
        // Sessions
        const importedSessions = data.dictation.sessions || {};
        Object.entries(importedSessions).forEach(([id, session]) => {
           const key = `${DICTATION_SESSION_KEY}_${id}`;
           const existingStr = localStorage.getItem(key);
           
           if (!existingStr) {
               // New session, just add
               localStorage.setItem(key, JSON.stringify(session));
               newDictationSessions++;
           } else {
               // Existing session, check progress
               try {
                   const existingSession: DictationSession = JSON.parse(existingStr);
                   if ((session.progress || 0) > (existingSession.progress || 0)) {
                       // Imported has more progress, overwrite
                       localStorage.setItem(key, JSON.stringify(session));
                   }
               } catch(e) { console.warn('Error parsing existing session', e); }
           }
        });

      } catch (e) {
        console.error('Failed to import dictation data', e);
      }
    }

    return { 
      success: true, 
      message: `Imported successfully!\nAdded/Updated:\n- ${newHistoryItems} conversations\n- ${newSessions} roleplay sessions\n- ${newWords} words\n- ${newStories} reading stories\n- ${newDictationSessions} dictation sessions` 
    };

  } catch (error) {
    console.error('Import error:', error);
    return { success: false, message: 'Failed to import data. Invalid file format.' };
  }
}
