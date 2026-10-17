import {currentScope} from '@/lib/cloud/scope';
import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';
import { normalizedTerm } from '@/lib/reading/blocks';
import { allReadingRecords, preflightReadingBackup, mergeReadingBackup } from './readingLearningStorage';
import { isTombstone, type ReadingBackup } from '@/lib/reading/types';
import {speakingDeletionKey} from '@/services/speakingStorage';
import { 
  getAllWords,
  getDB,
  getRawDB,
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
import { dictationDeletionKey, importDictation, preflightDictationImport } from './dictationStorage';

import { getReadingBackup, loadReadingHistory, loadReadingStory, READING_STORAGE_KEY } from './readingStorage';
import { assertBackup, mergeBackupSettings, withoutCredentials } from '@/lib/backup';
import {exportSkills} from '@/lib/learning/repository';
import {encodeLearning,decodeLearning,mergeSkills} from '@/lib/learning/backup';
import {assertSkillsBackup} from '@/lib/learning/schema';
import type {SkillsBackup} from '@/lib/learning/types';
const STORY_PREFIX = 'story_';

interface ExportData {
  progress?:{schemaVersion:1;events:import('@/lib/cloud/practice').StudyEvent[];drafts:import('@/lib/cloud/practice').PracticeDraft[];news:{id:string;url:string;title:string;content:string;contentHash:string;updatedAt:number;read:boolean;bookmark:number}[];newsSources:unknown[];recovery?:{id:string;value:unknown}[]};
  version: number;
  timestamp: number;
  skills?: SkillsBackup;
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
    learning?: ReadingBackup;
  };
  dictation?: {
    history: DictationHistoryItem[];
    sessions: Record<string, DictationSession>;
  };
}

// Helper to get all stored sessions from learningStorage
function getAllSessions(): Record<string, RoleplaySession> {
  const sessions: Record<string, RoleplaySession> = {};
  
  if (typeof window === 'undefined') return sessions;

  // Find all keys starting with STORAGE_KEY + "_"
  for (let i = 0; i < learningStorage.length; i++) {
    const key = learningStorage.key(i);
    if (key && key.startsWith(`${STORAGE_KEY}_`)) {
      try {
        const value = learningStorage.getItem(key);
        if (value) {
          const session = JSON.parse(value);
          // Use ID from key to be safe, e.g. roleplay_session_123 -> 123
          const id = key.replace(`${STORAGE_KEY}_`, '');
          sessions[id] = session;
        }
      } catch {
        console.warn('Failed to parse speaking session');
      }
    }
  }
  // Some historical sessions existed only as the active snapshot. Include them without rewriting storage.
  try {
    const active = learningStorage.getItem(STORAGE_KEY);
    if(active) { const session = JSON.parse(active); if(session && typeof session.id === 'string' && !sessions[session.id]) sessions[session.id] = session; }
  } catch { console.warn('Failed to parse active speaking session'); }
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
          const stored = learningStorage.getItem('ipa-pronunciation-scores');
          if (stored) {
              ipaScores = JSON.parse(stored);
          }
      } catch(e) { console.error('Failed to export IPA scores', e); }
  }

  // Word Pronunciation Scores
  let wordPronunciationScores: Record<string, WordPronunciationScore> = {};
  if (typeof window !== 'undefined') {
      try {
          const stored = learningStorage.getItem('word-pronunciation-scores');
          if (stored) {
              wordPronunciationScores = JSON.parse(stored);
          }
      } catch(e) { console.error('Failed to export word pronunciation scores', e); }
  }

  const readingRecords=await allReadingRecords();
  const deletedReading=new Set(readingRecords.filter(isTombstone).map(r=>r.id));
  const readingData = typeof window !== 'undefined' ? getReadingBackup() : { history: [], stories: [] };

  // Dictation History & Sessions
  let dictationData: { history: DictationHistoryItem[], sessions: Record<string, DictationSession> } = { history: [], sessions: {} };
  if (typeof window !== 'undefined') {
    try {
      const dictationHistoryJson = learningStorage.getItem('dictation_history');
      const history = dictationHistoryJson ? JSON.parse(dictationHistoryJson) : [];
      
      const sessions: Record<string, DictationSession> = {};
      const DICTATION_SESSION_KEY = 'dictation_sessions';
      
      for (let i = 0; i < learningStorage.length; i++) {
        const key = learningStorage.key(i);
        if (key && key.startsWith(`${DICTATION_SESSION_KEY}_`)) {
          try {
            const value = learningStorage.getItem(key);
            if (value) {
              const session: DictationSession = JSON.parse(value);
              // Extract ID from key: dictation_sessions_dict_123 -> dict_123
              const id = key.replace(`${DICTATION_SESSION_KEY}_`, '');
              if (!learningStorage.getItem(dictationDeletionKey(id))) sessions[id] = session;
            }
          } catch (e) {
            console.warn('Failed to parse dictation session', key, e);
          }
        }
      }
      
      dictationData = { history: history.filter((h: DictationHistoryItem) => !learningStorage.getItem(dictationDeletionKey(h.id))), sessions };
    } catch (e) { console.error('Failed to export dictation data', e); }
  }

  const safeSettings = withoutCredentials(settings);

  await flushLearningStorage();
  const learningDB=await getDB();
  const data: ExportData = {
    progress:{schemaVersion:1,events:await learningDB.getAll('events'),drafts:await learningDB.getAll('practice'),news:await learningDB.getAll('news'),newsSources:JSON.parse(learningStorage.getItem('custom_news_sources')||'[]'),recovery:(await(await getRawDB()).getAllFromIndex('cloudEntities','by-scope',currentScope())).filter(r=>r.kind==='recovery').map(r=>({id:r.id,value:r.value}))},
    version: 2,
    timestamp: Date.now(),
    skills: await exportSkills(),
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
    reading: {history:readingData.history.filter(r=>!deletedReading.has(r.id)),stories:readingData.stories.filter(r=>!deletedReading.has(r.id)),learning:{schemaVersion:1,records:readingRecords}},
    dictation: dictationData,
  };

  return JSON.stringify(await encodeLearning(withoutCredentials(data)), null, 2);
}

export async function importData(jsonContent: string): Promise<{ success: boolean; message: string }> {
  try {
    if(jsonContent.length>50*1024*1024)throw new Error('Backup exceeds 50 MB limit.');
    const parsed: unknown = JSON.parse(jsonContent);
    assertBackup(parsed);
    const data = parsed as ExportData;
    if (data.dictation) preflightDictationImport(data.dictation);
    const skills=data.skills===undefined?undefined:decodeLearning(data.skills);
    if(skills)assertSkillsBackup(skills);

    if (!data.version || !data.roleplay || !data.vocabulary) {
      throw new Error('Invalid data format');
    }

    const existingWords=await getAllWords();
    const existingByText=new Map(existingWords.map(word=>[normalizedTerm(word.word),word.id]));
    const existingIds=new Set(existingWords.map(word=>word.id)),importedIds=new Map<string,string>();
    const plannedWords:SavedWord[]=[];
    for(const word of data.vocabulary.words){const normalized=normalizedTerm(word.word);const existing=existingByText.get(normalized);const id=existing||(existingIds.has(word.id)?`word-${crypto.randomUUID()}`:word.id);importedIds.set(word.id,id);if(!existing){plannedWords.push({...word,id});existingByText.set(normalized,id);existingIds.add(id)}}
    if(data.progress){const db=await getDB();for(const event of data.progress.events){const normalized=remapProgressEvent(event,importedIds);const old=await db.get('events',event.id);if(old&&JSON.stringify(old)!==JSON.stringify(normalized))throw Error('Backup có event cùng ID khác nội dung.')}}
    if(data.reading?.learning)await preflightReadingBackup(data.reading.learning.records,data.reading.stories,importedIds);
    const deletedReading=new Set((await allReadingRecords()).filter(isTombstone).map(r=>r.id));
    if(skills)await mergeSkills(skills as SkillsBackup);

    // Merge non-secret preferences; retain local provider credentials.
    if (data.settings) {
      await saveSettings(mergeBackupSettings(await getSettings(), data.settings));
    }

    // Apply the preflighted word identity plan without changing existing review schedules.
    let newWords = 0;
    for(const word of plannedWords){await saveWord(word);newWords++;}
    const existingCards = new Set((await getAllFlashcards()).map(card => card.wordId));
    for (const card of data.vocabulary.flashcards || []) {
      const wordId = importedIds.get(card.wordId);
      if (wordId && !existingCards.has(wordId)) {
        await saveFlashcard({ ...card, wordId });
        existingCards.add(wordId);
      }
    }

    // 3. Import Roleplay History (Merge)
    const currentHistory = loadHistory();
    const importedHistory = data.roleplay.history || [];
    const mergedHistory = [...currentHistory];
    
    let newHistoryItems = 0;
    importedHistory.forEach(importedItem => {
      const exists = mergedHistory.some(h => h.id === importedItem.id);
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
      // Check if exists in learningStorage
      const key = `${STORAGE_KEY}_${id}`;
      // Only import if NOT exists to prevent overwriting local progress?
      // Or overwrite?
      // "ko làm mất data đang có" -> If I have a session, keep mine.
      if (!learningStorage.getItem(key) && !learningStorage.getItem(speakingDeletionKey(id))) {
        learningStorage.setItem(key, JSON.stringify(session));

        newSessions++;
      }
    });

    // 5. Import IPA Scores (Merge)
    if (data.ipaScores) {
        try {
            const currentScoresStr = learningStorage.getItem('ipa-pronunciation-scores');
            const currentScores: Record<string, IPAScore> = currentScoresStr ? JSON.parse(currentScoresStr) : {};
            
            // Merge strategy: Overwrite if imported has higher score or newer? 
            // Let's stick to "Merge, prefer imported if better score"
            Object.entries(data.ipaScores).forEach(([soundId, importedScore]) => {
                const currentFn = currentScores[soundId];
                if (!currentFn || importedScore.score > currentFn.score) {
                    currentScores[soundId] = importedScore;
                }
            });
            
            learningStorage.setItem('ipa-pronunciation-scores', JSON.stringify(currentScores));
        } catch(e) {
            console.error('Failed to import IPA scores', e);
        }
    }

    // 6. Import Word Pronunciation Scores (Merge)
    if (data.wordPronunciationScores) {
        try {
            const currentScoresStr = learningStorage.getItem('word-pronunciation-scores');
            const currentScores: Record<string, WordPronunciationScore> = currentScoresStr ? JSON.parse(currentScoresStr) : {};
            
            // Merge strategy: Prefer higher score
            Object.entries(data.wordPronunciationScores).forEach(([wordId, importedScore]) => {
                const currentScore = currentScores[wordId];
                if (!currentScore || importedScore.score > currentScore.score) {
                    currentScores[wordId] = importedScore;
                }
            });
            
            learningStorage.setItem('word-pronunciation-scores', JSON.stringify(currentScores));
        } catch(e) {
            console.error('Failed to import word pronunciation scores', e);
        }
    }

    // 7. Import Reading Data
    let newStories = 0;
    if (data.reading) {
      try {
        // Import History
        const currentReadingHistory = loadReadingHistory();
        const importedReadingHistory = (data.reading.history || []).filter(r=>!deletedReading.has(r.id));
        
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
        learningStorage.setItem(READING_STORAGE_KEY, JSON.stringify(mergedReadingHistory));

        // Import Stories
        const importedStories = (data.reading.stories || []).filter(r=>!deletedReading.has(r.id));
        importedStories.forEach(story => {
          const key = `${STORY_PREFIX}${story.id}`;
          if (!loadReadingStory(story.id)) {
            learningStorage.setItem(key, JSON.stringify(story));
            newStories++;
          }
        });
        if(data.reading.learning)await mergeReadingBackup(data.reading.learning.records,importedIds);
      } catch { throw new Error('Import chưa hoàn tất phần Reading. Một số phần trước đã lưu; có thể thử lại file để tiếp tục.'); }
    }

    // 8. Import Dictation Data
    let newDictationSessions = 0;
    if (data.dictation) newDictationSessions = await importDictation(data.dictation);

    if(data.progress){const db=await getDB(),tx=db.transaction(['events','practice','news'],'readwrite');for(const row of data.progress.events){if(!await tx.objectStore('events').get(row.id))await tx.objectStore('events').put(remapProgressEvent(row,importedIds))}for(const row of data.progress.drafts){const oldId=row.id.startsWith('writing:')?row.id.slice(8):null;const newId=oldId&&importedIds.get(oldId);const next=newId?{...row,id:`writing:${newId}`,href:`/exercise/${encodeURIComponent(newId)}`}:row;if(!await tx.objectStore('practice').get(next.id))await tx.objectStore('practice').put(next)};for(const row of data.progress.news)if(!await tx.objectStore('news').get(row.id))await tx.objectStore('news').put(row);await tx.done;const sources=JSON.parse(learningStorage.getItem('custom_news_sources')||'[]') as {url:string}[];const byUrl=new Map(sources.map(source=>[source.url,source]));for(const source of data.progress.newsSources as {url:string}[])if(!byUrl.has(source.url))byUrl.set(source.url,source);learningStorage.setItem('custom_news_sources',JSON.stringify([...byUrl.values()]))}
    if(data.progress?.recovery){const raw=await getRawDB();for(const row of data.progress.recovery){const id=JSON.stringify([currentScope(),'recovery',row.id]);if(!await raw.get('cloudEntities',id))await raw.put('cloudEntities',{id,scope:currentScope(),kind:'recovery',key:row.id,value:row.value,revision:0,deleted:false,localVersion:1,updatedAt:Date.now()})}}
    await flushLearningStorage();
    return { 
      success: true, 
      message: `Imported successfully!\nAdded/Updated:\n- ${newHistoryItems} conversations\n- ${newSessions} roleplay sessions\n- ${newWords} words\n- ${newStories} reading stories\n- ${newDictationSessions} dictation sessions` 
    };

  } catch {
    console.error('Import failed');
    return { success: false, message: 'Failed to import data. Invalid file format.' };
  }
}

function remapProgressEvent(row:import('@/lib/cloud/practice').StudyEvent,ids:Map<string,string>){const wordId=row.wordId?ids.get(row.wordId):undefined;if(!wordId)return row;const href=row.href===`/exercise/${encodeURIComponent(row.wordId!)}`?`/exercise/${encodeURIComponent(wordId)}`:row.href;return {...row,wordId,resourceId:row.resourceId===row.wordId?wordId:row.resourceId,...(href?{href}:{})}}
