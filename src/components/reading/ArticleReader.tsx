'use client';
import {newWordId} from '@/lib/cloud/word-identity';
import {useSettings} from '@/hooks/useSettings';

import {loadPractice,savePractice,type PracticeDraft} from '@/lib/cloud/practice';
import { useState, useEffect, useRef, useCallback, useMemo }  from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import type { ReactNode } from 'react';
import Popup from '@/components/ui/Popup';
import IconAction from '@/components/ui/IconAction';
import ReadingAssistance from './ReadingAssistance';
import { Languages } from 'lucide-react';
import type { ReadingBlock, ReadingMaterial, ReadingSpan } from '@/lib/reading/types';
import { canonicalText, canonicalMaterial, storyBlocks } from '@/lib/reading/blocks';
import { clozeTerms } from '@/lib/reading/progress';
import { useParagraphTranslation } from '@/hooks/useParagraphTranslation';
import WordItem from './article/WordItem';
import { Loader2, PlayCircle, PauseCircle } from 'lucide-react';
import { getSettings, getWordByText } from '@/services/storage';
import { speakSentence, isAudioCancellation, stopCurrentAudio, setTTSVolume, playURL, pauseCurrentAudio, resumeCurrentAudio, createSpeakerVoiceMap, speakConversationLine } from '@/services/tts';
import { AppSettings } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese, translateWordToVietnamese, translateBatch } from '@/services/translation';
import { useWords } from '@/hooks/useWords';
import type { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';
import type { ReadingMode, VoicePair, ConversationLine } from '@/types/reading';

// Subcomponents
import ReaderControls from './article/ReaderControls';
import WordTooltip from './article/WordTooltip';
import VocabularyList from './article/VocabularyList';
import ArticleImage from './article/ArticleImage';
import ArticleHeader from './article/ArticleHeader';
// ArticleParagraph will be used for future refactoring

// Speaker color palette for unique speaker identification (defined outside component for stable reference)
const SPEAKER_COLORS = [
  'text-accent', 'text-teal', 'text-warning', 'text-success',
  'text-warning', 'text-accent', 'text-teal', 'text-danger'
];

interface ArticleReaderProps {
  studyId?:string;
  title: string;
  content: string;
  source?: string;
  author?: string;
  pubDate?: string;
  imageUrl?: string;
  link?: string;
  onBack?: () => void;
  isLoading?: boolean;
  highlightedWords?: string[];
  vocabulary?: {word: string; meaning: string; partOfSpeech?: string}[];
  onProgressUpdate?: (progress: number) => void;
  // Conversation mode props
  mode?: ReadingMode;
  voicePair?: VoicePair;
  conversationLines?: ConversationLine[];
  imageLoadDelay?: number;
  fallbackImageUrl?: string;
  error?: string | null;
  onRetry?: () => void;
  cefrLevel?: string;
  readingBlocks?: ReadingBlock[];
  renderBlockTools?: (index:number)=>ReactNode;
  onReadingHelp?: (kind:string,blockIndex?:number,word?:string)=>void;
  onSaveReadingWord?: (word:SavedWord)=>Promise<boolean>;
  onOpenCloze?:()=>void;
  onPlaybackChange?:(state:{speaking:boolean;paused:boolean})=>void;
}

export default function ArticleReader({
  studyId,
  title,
  content: suppliedContent,
  source,
  author,
  pubDate,
  imageUrl,
  link,
  onBack,
  isLoading = false,
  highlightedWords = [],
  vocabulary = [],
  onProgressUpdate,
  mode = 'story',
  conversationLines,
  imageLoadDelay = 1000,
  fallbackImageUrl,
  error: suppliedError,
  onRetry,
  readingBlocks, renderBlockTools, onReadingHelp, onSaveReadingWord, onOpenCloze, onPlaybackChange,
}: ArticleReaderProps) {
  // Keep effects and audio/exercise callbacks safe too, even for callers with invalid runtime data.
  const content = typeof suppliedContent === 'string' ? canonicalText(suppliedContent) : '';
  const blocks = useMemo(()=>storyBlocks({content,mode,conversationLines}),[content,mode,conversationLines]);
  const error = suppliedError || (!isLoading && !content.trim()
    ? 'Bài đọc thiếu nội dung. Hãy quay lại và thử tạo bài mới.' : null);

  const [standaloneMaterial,setStandaloneMaterial]=useState<ReadingMaterial|null>(null);
  const [standaloneHelp,setStandaloneHelp]=useState(false),[standaloneSelection,setStandaloneSelection]=useState<ReadingSpan|null>(null);
  useEffect(()=>{if(readingBlocks||isLoading||error)return;let active=true;void canonicalMaterial(mode,title,blocks).then(material=>{if(active)setStandaloneMaterial(material)});return()=>{active=false}},[readingBlocks,isLoading,error,mode,title,blocks]);
  const displayedBlocks=readingBlocks||standaloneMaterial?.blocks;
  const blockTools=renderBlockTools||(standaloneMaterial?(index:number)=><IconAction label={`Trợ giúp đoạn ${index+1}`} onClick={()=>{const b=standaloneMaterial.blocks[index];if(!b||b.kind==='image')return;setStandaloneSelection({blockId:b.id,start:0,end:Math.min(300,b.text.length),quote:b.text.slice(0,300)});setStandaloneHelp(true)}}><Languages size={16}/></IconAction>:undefined);

  // Text-to-speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  useEffect(()=>{onPlaybackChange?.({speaking:isSpeaking,paused:isPaused})},[isSpeaking,isPaused,onPlaybackChange]);
  const [currentParagraph, setCurrentParagraph] = useState<number>(-1); // This is TTS index
  const [currentDisplayIndex, setCurrentDisplayIndex] = useState<number>(-1); // This is display index for highlighting
  const {settings:translationSettings}=useSettings();
  const [ttsSettings, setTtsSettings] = useState<AppSettings['tts'] | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  
  // Exercise Mode State
  const [exerciseMode, setExerciseMode] = useState(false);
  const [hiddenIndices, setHiddenIndices] = useState<Set<string>>(new Set()); // "paragraphIdx-wordIdx"
  const [userInputs, setUserInputs] = useState<Map<string, string>>(new Map());
  const [showResults, setShowResults] = useState(false);
  const pendingPractice=useRef<PracticeDraft|null>(null);const [draftReady,setDraftReady]=useState(!studyId);const [draftError,setDraftError]=useState('');
  useEffect(()=>{if(!studyId)return;let active=true;void loadPractice(`cloze:${studyId}`).then(row=>{if(!active)return;const data=row?.data as {hidden?:string[];answers?:[string,string][];results?:boolean;mode?:boolean}|undefined;if(data){setHiddenIndices(new Set(data.hidden));setUserInputs(new Map(data.answers));setShowResults(Boolean(data.results));setExerciseMode(Boolean(data.mode))}setDraftReady(true)}).catch(()=>setDraftError('Chưa mở được nháp điền từ.'));return()=>{active=false}},[studyId]);
  useEffect(()=>{if(!studyId||!draftReady)return;const draft:PracticeDraft={id:`cloze:${studyId}`,feature:'reading-news',href:link?`/reading/today-news?article=${encodeURIComponent(link)}`:'/reading/today-news',title,updatedAt:Date.now(),data:{hidden:[...hiddenIndices],answers:[...userInputs],results:showResults,mode:exerciseMode}};pendingPractice.current=draft;const timer=setTimeout(()=>{void savePractice(draft).then(()=>{if(pendingPractice.current===draft)pendingPractice.current=null;setDraftError('')}).catch(error=>setDraftError(error instanceof Error?error.message:'Chưa lưu được nháp điền từ. Giữ trang và thử lại.'))},500);return()=>clearTimeout(timer)},[studyId,draftReady,hiddenIndices,userInputs,showResults,exerciseMode,link,title]);
  useEffect(()=>()=>{if(pendingPractice.current)void savePractice(pendingPractice.current).catch(()=>window.dispatchEvent(new Event('cloud-storage-error')))},[]);


  // Generate hidden words for exercise mode
  const generateHiddenWords = useCallback(() => {
    const newHidden = new Set<string>();
    const targets = new Set(clozeTerms(content, vocabulary.map(v=>v.word),title));
    const used = new Set<string>();
    // Helper to process text and find eligible words
    const processText = (text: string, pIdx: number) => {
      // Split by bold markers first to avoid hiding bold words if we want, or treat them normally
      // For simplicity, let's parse the raw text for hideable words
      // But we need to match the rendering logic's splitting
      // The rendering logic splits by `(\*\*[^*]+\*\*)` then by `(\s+)`
      
      const parts = text.split(/(\*\*[^*]+\*\*)/g);
      let globalWordIdx = 0; // Tracking visual word index within paragraph
      
      parts.forEach((part) => {
        const isBold = part.startsWith('**') && part.endsWith('**');
        const content = isBold ? part.slice(2, -2) : part;
        const subWords = content.split(/(\s+)/);
        
        subWords.forEach((word) => {
          if (!word.match(/^\s+$/)) {
             // Eligible if: length > 3, contains letters
             const cleanWord = word.replace(/[.,!?;:()"']/g, '');
             if (cleanWord.length > 3 && /[a-zA-Z]/.test(cleanWord)) {
               const normalized=cleanWord.toLowerCase();
               if(targets.has(normalized)&&!used.has(normalized)){newHidden.add(`${pIdx}-${globalWordIdx}`);used.add(normalized)}
             }
             globalWordIdx++;
          }
        });
      });
    };

    if (mode === 'conversation' && conversationLines) {
      conversationLines.forEach((line, idx) => {
         processText(line.text, idx + 1); // +1 because 0 is title
      });
    } else {
      const paragraphs = content.split('\n\n').filter(p=>p.trim());
      paragraphs.forEach((p, idx) => {
         // Skip images, captions, headers logic mirrored from render
         if (!p.startsWith('[[IMAGE:') && !p.startsWith('##')) { // Just simple check, detailed check in loop
             processText(p, idx + 1);
         }
      });
    }
    setHiddenIndices(newHidden);
  }, [content, conversationLines, mode, vocabulary, title]);

  const toggleExerciseMode = () => {
    if (!exerciseMode) {
      generateHiddenWords();
      setUserInputs(new Map());
      setShowResults(false);
      // Stop audio if playing
      stopSpeaking();
    }
    setExerciseMode(!exerciseMode);
  };

  const handleInputChange = (key: string, value: string) => {
    setUserInputs(prev => {
      const next = new Map(prev);
      next.set(key, value);
      return next;
    });
  };

  const checkAnswers = () => {
    setShowResults(true);
  };


    
  const paragraphsRef = useRef<string[]>([]);
  const displayIndexMapRef = useRef<number[]>([]); // Maps TTS index -> display index
  const ttsIndexMapRef = useRef<Map<number, number>>(new Map()); // Reverse: display index -> TTS index
  // Create speaker voice map for conversation mode (memoized)
  const speakerVoiceMap = useMemo(() => {
    if (mode !== 'conversation' || !conversationLines) return new Map();
    const uniqueSpeakers = Array.from(
      new Map(conversationLines.map(line => [line.speaker, { name: line.speaker, gender: line.gender }])).values()
    );
    return createSpeakerVoiceMap(uniqueSpeakers);
  }, [mode, conversationLines]);
  
  // Create speaker color map (memoized)
  const speakerColorMap = useMemo(() => {
    if (mode !== 'conversation' || !conversationLines) return new Map<string, string>();
    const colorMap = new Map<string, string>();
    const seenSpeakers: string[] = [];
    conversationLines.forEach(line => {
      if (!seenSpeakers.includes(line.speaker)) {
        colorMap.set(line.speaker, SPEAKER_COLORS[seenSpeakers.length % SPEAKER_COLORS.length]);
        seenSpeakers.push(line.speaker);
      }
    });
    return colorMap;
  }, [mode, conversationLines]);
  
  // Auto-translate state
  const [autoTranslate, setAutoTranslate] = useState(false);
  const { translation: currentTranslation, loading: translationLoading } = useParagraphTranslation(paragraphsRef.current[currentParagraph], autoTranslate && isSpeaking, paragraphsRef.current[currentParagraph + 1]);
  const playbackRun = useRef(0);
  
  // Volume control state
  const [volume, setVolume] = useState(1); // 0-1
  const [isMuted, setIsMuted] = useState(false);
  
  // Refs for paragraph elements to enable auto-scroll
  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // Word lookup tooltip state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{x: number; y: number; placement?: 'top' | 'bottom'} | null>(null);
  const [wordData, setWordData] = useState<DictionaryEntry | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);
  const [wordLookupError, setWordLookupError] = useState<string | null>(null);
  const [wordMeaning, setWordMeaning] = useState<string | null>(null);
  const [loadingMeaning, setLoadingMeaning] = useState(false);
  const [meaningError, setMeaningError] = useState(false);
  const [showWordTooltip, setShowWordTooltip] = useState(false);
  const [vietnamesePron, setVietnamesePron] = useState<{vietnamesePronunciation?: string; stressNote?: string} | null>(null);
  
  // Extended word data
  const [definitionTranslations, setDefinitionTranslations] = useState<Map<string, string>>(new Map());
  const [translatedExamples, setTranslatedExamples] = useState<ExampleSentence[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const { addWord, refresh:refreshWords } = useWords();
  const wordLookupRun = useRef(0);
  const wordLookupAbort = useRef<AbortController | null>(null);
  useEffect(() => () => {
    wordLookupRun.current++;
    wordLookupAbort.current?.abort();
  }, [content]);

  // Load TTS settings and volume
  useEffect(() => {
    const loadTtsSettings = async () => {
      try {
        const settings = await getSettings();
        setTtsSettings(settings.tts);
        setGeminiApiKey(settings.geminiApiKey || '');
        
        // Load volume from localStorage
        const savedVolume = localStorage.getItem('tts_volume');
        const savedMuted = localStorage.getItem('tts_muted');
        if (savedVolume) setVolume(parseFloat(savedVolume));
        if (savedMuted) setIsMuted(savedMuted === 'true');
      } catch {
        // Use defaults
      }
    };
    void loadTtsSettings(); // Settings failures retain defaults.
  }, []);
  
  // Save volume to localStorage and update TTS volume in real-time
  useEffect(() => {
    localStorage.setItem('tts_volume', volume.toString());
    const currentVolume = isMuted ? 0 : volume;
    setTTSVolume(currentVolume); 
  }, [volume, isMuted]);
  
  useEffect(() => {
    localStorage.setItem('tts_muted', isMuted.toString());
  }, [isMuted]);
  
  // Auto-scroll to active paragraph
  useEffect(() => {
    if (currentDisplayIndex >= 0 && paragraphRefs.current[currentDisplayIndex]) {
      paragraphRefs.current[currentDisplayIndex]?.scrollIntoView({
        behavior: document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
        block: 'center',
        inline: 'nearest'
      });
    }
  }, [currentDisplayIndex]);

  // Update progress
  useEffect(() => {
    if (onProgressUpdate && paragraphsRef.current.length > 0) {
      const total = paragraphsRef.current.length;
      if (total === 0) return;
      if (currentParagraph === -1) return;

      const progress = Math.round(((currentParagraph + 1) / total) * 100);
      onProgressUpdate(progress);
    }
  }, [currentParagraph, onProgressUpdate]);

  // Cleanup: stop speech when component unmounts
  useEffect(() => {
    const invalidate = () => { playbackRun.current++; };
    return () => {
      invalidate();
      isSpeakingRef.current = false;
      stopCurrentAudio();
      window.speechSynthesis.cancel();
    };
  }, []);

  // Canonical block ordinals own display and TTS mapping for both modes.
  useEffect(() => {
    const map=[0,...blocks.flatMap((block,index)=>block.kind==='paragraph'||block.kind==='line'?[index+1]:[])];
    displayIndexMapRef.current=map;
    ttsIndexMapRef.current=new Map(map.map((display,tts)=>[display,tts]));
    paragraphsRef.current=[title,...blocks.filter(block=>block.kind==='paragraph'||block.kind==='line').map(block=>block.text)];
  },[blocks,title]);

  // Speak a specific paragraph or from start
  const startSpeaking = async (fromParagraph = 0) => {
    const run = ++playbackRun.current;
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();

    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      const wakeUp = new SpeechSynthesisUtterance('');
      wakeUp.volume = 0;
      window.speechSynthesis.speak(wakeUp);
    }
    
    await new Promise(r => setTimeout(r, 50));
    
    if (run !== playbackRun.current) return;
    let settings: AppSettings['tts'] | null;
    try {
      const appSettings = await getSettings();
      settings = appSettings.tts;
      setTtsSettings(settings);
    } catch {
      settings = ttsSettings;
      if (!settings && mode !== 'conversation') return; // Only require settings for story mode
    }
    
    const paragraphs=[title,...blocks.filter(block=>block.kind==='paragraph'||block.kind==='line').map(block=>block.text)];
    const displayIndexMap=[0,...blocks.flatMap((block,index)=>block.kind==='paragraph'||block.kind==='line'?[index+1]:[])];
    paragraphsRef.current = paragraphs;
    displayIndexMapRef.current = displayIndexMap;
    
    // Build reverse mapping: display index -> TTS index
    const reverseMap = new Map<number, number>();
    displayIndexMap.forEach((displayIdx, ttsIdx) => {
      reverseMap.set(displayIdx, ttsIdx);
    });
    ttsIndexMapRef.current = reverseMap;
    
    if (run !== playbackRun.current) return;
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setIsPaused(false);
    
    for (let idx = fromParagraph; idx < paragraphs.length; idx++) {
      if (!isSpeakingRef.current || run !== playbackRun.current) break;
      
      setCurrentParagraph(idx);
      setCurrentDisplayIndex(displayIndexMap[idx]); // Set display index for highlighting
      const text = paragraphs[idx];
      
      try {
        const currentVolume = isMuted ? 0 : volume;
        
        // Use different TTS based on mode
        if (mode === 'conversation' && conversationLines && idx > 0) {
          // For conversation lines (idx 0 is title, use normal TTS)
          const lineIdx = idx - 1;
          const line = conversationLines[lineIdx];
          const voiceId = speakerVoiceMap.get(line.speaker) || 'en-US-AvaNeural';
          
          await speakConversationLine(text, voiceId, { volume: currentVolume });
        } else {
          // For story mode or title, use settings-based TTS
          if (settings) {
            await speakSentence(text, settings, { volume: currentVolume });
          }
        }
      } catch (err) {
        // A cancelled/failed utterance is not paragraph completion. A newer run owns its UI.
        if (run !== playbackRun.current || !isSpeakingRef.current) return;
        playbackRun.current++;
        isSpeakingRef.current = false;
        stopCurrentAudio();
        setIsSpeaking(false);
        setIsPaused(false);
        if (!isAudioCancellation(err)) toast.error('Chưa đọc xong đoạn này. Bấm nút nghe ở đoạn để thử lại.');
        return;
      }
    }
    
    if (isSpeakingRef.current && run === playbackRun.current) {
      // Mark as completed - keep progress at 100% by not resetting currentParagraph
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setIsPaused(false);
      // Don't reset currentParagraph to 0 - keep it at the last index for 100% progress
    }
  };
  
  const isSpeakingRef = useRef(false);
  
  const skipToNextParagraph = () => {
    const nextIdx = currentParagraph + 1;
    if (nextIdx < paragraphsRef.current.length) {
      void startSpeaking(nextIdx).catch(() => stopSpeaking());
    } else {
      stopSpeaking();
    }
  };

  const handleParagraphClick = (displayIndex: number) => {
    // Convert display index to TTS index for playing
    const ttsIndex = ttsIndexMapRef.current.get(displayIndex);
    
    if (currentDisplayIndex === displayIndex && isSpeaking) {
      if (isPaused) {
        resumeSpeaking();
      } else {
        pauseSpeaking();
      }
    } else if (ttsIndex !== undefined) {
      void startSpeaking(ttsIndex).catch(() => stopSpeaking());
    }
  };

  const pauseSpeaking = () => {
    window.speechSynthesis.pause();
    pauseCurrentAudio();
    setIsPaused(true);
  };

  const resumeSpeaking = () => {
    window.speechSynthesis.resume();
    resumeCurrentAudio();
    setIsPaused(false);
  };

  const stopSpeaking = () => {
    playbackRun.current++;
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentParagraph(0);
  };
  
  // Handle text selection for word lookup
  const handleTextSelection = () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();
    
    if (text && text.split(' ').length === 1) {
      const range = selection?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      
      if (rect) {
        showTooltipAt(text, rect);
      }
    } else {
      closeTooltip();
    }
  };

  const showTooltipAt = (text: string, rect: DOMRect, blockIndex?:number) => {
     onReadingHelp?.('word-lookup',blockIndex,text);
     wordLookupRun.current++;
     wordLookupAbort.current?.abort();
     setSelectedWord(text);
     setVietnamesePron(null);
     setDefinitionTranslations(new Map());
     setTranslatedExamples([]);
     setIsSaved(false);
     setLoadingWord(false);
     setWordLookupError(null);
     setWordMeaning(null);
     setLoadingMeaning(false);
     setMeaningError(false);
     setLoadingQuick(false);
     const spaceAbove = rect.top;
     const placeBelow = spaceAbove < 320;
     
     setTooltipPosition({
       x: rect.left + (rect.width / 2),
       y: placeBelow ? rect.bottom + 10 : rect.top - 10,
       placement: placeBelow ? 'bottom' : 'top'
     });
     setShowWordTooltip(false); // Reset to Quick mode
     setWordData(null);
     setQuickTranslation(null);
  };

  // Handler for Vocabulary List clicks
  const handleVocabClick = (word: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    showTooltipAt(word, rect);
  };
  
  // Quick meaning lookup
  const [quickTranslation, setQuickTranslation] = useState<string | null>(null);
  const [loadingQuick, setLoadingQuick] = useState(false);

  const handleQuickLookup = async () => {
    if (!selectedWord) return;
    setLoadingQuick(true);
    setQuickTranslation(null);
    try {
      const translation = await translateToVietnamese(selectedWord, undefined, translationSettings);
      setQuickTranslation(translation || 'No translation found');
    } catch {
      setQuickTranslation('Failed to translate');
    } finally {
      setLoadingQuick(false);
    }
  };

  const loadWordMeaning = async (word: string, run: number, signal: AbortSignal) => {
    const current = () => run === wordLookupRun.current && !signal.aborted;
    setLoadingMeaning(true);
    setMeaningError(false);
    try {
      const meaning = await translateWordToVietnamese(word, signal, translationSettings);
      if (current()) setWordMeaning(meaning);
    } catch { if (current()) setMeaningError(true); }
    finally { if (current()) setLoadingMeaning(false); }
  };

  // Core dictionary data is usable immediately; optional enrichment never gates it.
  const handleWordLookup = async () => {
    if (!selectedWord) return;
    wordLookupAbort.current?.abort();
    const controller = new AbortController();
    wordLookupAbort.current = controller;
    const run = ++wordLookupRun.current;
    const current = () => run === wordLookupRun.current && !controller.signal.aborted;
    setLoadingWord(true);
    setWordLookupError(null);
    setShowWordTooltip(true);

    try {
      const savedWord = await getWordByText(selectedWord);
      if (!current()) return;
      if (savedWord?.vietnameseMeaning?.trim()) {
        setWordMeaning(savedWord.vietnameseMeaning);
      } else {
        void loadWordMeaning(selectedWord, run, controller.signal);
      }
      if (savedWord) {
        const syntheticPhonetics = [];
        if (savedWord.ukIpa) syntheticPhonetics.push({ text: savedWord.ukIpa, audio: savedWord.ukAudioUrl });
        if (savedWord.usIpa) syntheticPhonetics.push({ text: savedWord.usIpa, audio: savedWord.usAudioUrl });
        setWordData({ word: savedWord.word, phonetics: syntheticPhonetics,
          meanings: savedWord.meanings, license: savedWord.license, sourceUrls: savedWord.sourceUrls });
        setVietnamesePron({ vietnamesePronunciation: savedWord.vietnamesePronunciation, stressNote: savedWord.stressNote });
        setIsSaved(true);
        setTranslatedExamples(savedWord.examples || []);
        return;
      }

      const result = await lookupWord(selectedWord, controller.signal);
      if (!current()) return;
      if (!result.success || !result.data) {
        setWordLookupError(result.error || 'Chưa tải được dữ liệu từ điển. Hãy thử lại.');
        return;
      }
      const entry = result.data;
      setWordData(entry);
      setLoadingWord(false);
      const examples = extractExamplesFromEntry(entry).slice(0, 3);
      setTranslatedExamples(examples.map((text, idx) => ({ id: `ex-${idx}`, text, category: 'dictionary' })));

      const loadPronunciation = async () => {
        const cached = getCachedPronunciation(selectedWord);
        if (cached) { if (current()) setVietnamesePron(cached); return; }
        if (!geminiApiKey) return;
        const phonetics = extractPhonetics(entry);
        const pronunciation = await getVietnamesePronunciation(selectedWord, phonetics.ukIpa || phonetics.usIpa, geminiApiKey);
        if (pronunciation && current()) {
          setVietnamesePron(pronunciation);
          cachePronunciation(selectedWord, pronunciation);
        }
      };
      const definitions = [...new Set(entry.meanings.slice(0, 3)
        .map(meaning => meaning.definitions[0]?.definition).filter(Boolean))];
      // Bound the batch to the existing maximum: 3 definitions + 3 examples.
      // Each completion updates only the still-open lookup, preserving input order.
      void Promise.allSettled([
        loadPronunciation(),
        (async()=>{const translations=await translateBatch([...definitions,...examples],controller.signal,translationSettings);if(!current())return;setDefinitionTranslations(new Map(definitions.flatMap(text=>{const value=translations.get(text);return value?[[text,value] as [string,string]]:[]})));setTranslatedExamples(previous=>previous.map(ex=>({...ex,vietnameseTranslation:translations.get(ex.text)})))})(),
      ]);
    } catch { if (current()) setWordLookupError('Chưa tải được dữ liệu từ điển. Hãy thử lại.'); }
    finally { if (current()) setLoadingWord(false); }
  };

  const handleSave = async () => {
    if (!wordData || !selectedWord) return;
    setSaving(true);
    try {
      const phonetics = extractPhonetics(wordData);
      const wordToSave: SavedWord = {
        id: await newWordId(selectedWord),
        word: selectedWord.toLowerCase(),
        vietnameseMeaning: wordMeaning || undefined,
        ukIpa: phonetics.ukIpa,
        usIpa: phonetics.usIpa,
        ukAudioUrl: phonetics.ukAudioUrl,
        usAudioUrl: phonetics.usAudioUrl,
        vietnamesePronunciation: vietnamesePron?.vietnamesePronunciation,
        stressNote: vietnamesePron?.stressNote,
        meanings: wordData.meanings,
        license: wordData.license,
        sourceUrls: wordData.sourceUrls,
        examples: translatedExamples,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const success = onSaveReadingWord ? await onSaveReadingWord(wordToSave) : await addWord(wordToSave);
      if (success) { setIsSaved(true); if(onSaveReadingWord)await refreshWords(); }
    } catch (error) { toast.error(error instanceof Error?error.message:'Chưa lưu được từ. Hãy thử lại.'); } finally {
      setSaving(false);
    }
  };
  
  const closeTooltip = useCallback(() => {
    wordLookupRun.current++;
    wordLookupAbort.current?.abort();
    setSelectedWord(null);
    setTooltipPosition(null);
    setShowWordTooltip(false);
    setWordData(null);
    setVietnamesePron(null);
  }, []);

  return (
    <div className="relative pb-20"> 
      {/* Sticky Header */}
      <Popup open={standaloneHelp&&!readingBlocks} onClose={()=>setStandaloneHelp(false)} title="Trợ giúp đọc">{standaloneMaterial&&<ReadingAssistance material={standaloneMaterial} selection={standaloneSelection} onSelection={setStandaloneSelection} onHelp={async()=>{}} onSave={async()=>{throw Error('Lưu cụm theo ngữ cảnh hiện hỗ trợ bài Practice Reading.')}} readOnly/>}</Popup>
      <ReaderControls 
        title={title}
        onBack={onBack}
        isLoading={isLoading || Boolean(error)}
        isSpeaking={isSpeaking}
        isPaused={isPaused}
        currentDisplayIndex={currentDisplayIndex}
        totalParagraphs={paragraphsRef.current.length}
        volume={volume}
        isMuted={isMuted}
        autoTranslate={autoTranslate}
        link={link}
        exerciseMode={exerciseMode}
        onStartSpeaking={() => startSpeaking(0)}
        onPauseSpeaking={pauseSpeaking}
        onResumeSpeaking={resumeSpeaking}
        onStopSpeaking={stopSpeaking}
        onSkipParagraph={skipToNextParagraph}
        onVolumeChange={setVolume}
        onToggleMute={() => setIsMuted(!isMuted)}
        onToggleAutoTranslate={() => {if(!autoTranslate)onReadingHelp?.('auto-translation');setAutoTranslate(!autoTranslate)}}
        onToggleExerciseMode={onOpenCloze||toggleExerciseMode}
      />

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        <article className="bg-surface/60 backdrop-blur-sm border border-line/50 rounded-2xl overflow-hidden pb-8">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 text-accent animate-spin" />
              <p className="text-muted">Loading...</p>
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-danger text-center max-w-md">
                <p className="mb-2 font-medium">Failed to load article content</p>
                <p className="text-sm opacity-80 mb-4">{error}</p>
                {onRetry && (
                  <button data-intent="secondary"
                    onClick={onRetry}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-danger rounded-lg transition-colors text-sm font-medium"
                  >
                    Try Again
                  </button>
                )}
              </div>
            </div>
          )}

          {!isLoading && !error && (
            <>
              {imageUrl && (
                <ArticleImage 
                  imageUrl={imageUrl} 
                  title={title} 
                  loadDelay={imageLoadDelay}
                  fallbackImageUrl={fallbackImageUrl}
                />
              )}
              
              {draftError&&<p role="alert" className="club-error">{draftError}</p>}
      <ArticleHeader
                title={title}
                source={source}
                author={author}
                pubDate={pubDate}
                isSpeaking={isSpeaking}
                isPaused={isPaused}
                currentDisplayIndex={currentDisplayIndex}
                autoTranslate={autoTranslate}
                currentTranslation={currentTranslation}
                translationLoading={translationLoading}
                onTitleClick={() => handleParagraphClick(0)}
              />
              
              <div className="p-6 pt-0 space-y-4">
                {/* Body Paragraphs / Conversation Lines */}
                <div className="space-y-4 reader-content" onMouseUp={handleTextSelection} onTouchEnd={handleTextSelection}>
                  {mode === 'conversation' && conversationLines ? (
                    // Conversation mode: render each line with styled speaker name
                    conversationLines.map((line, idx) => {
                      const paragraphIndex = idx + 1; // 0 is title
                      const isCurrentParagraph = isSpeaking && currentDisplayIndex === paragraphIndex;
                      const words = line.text.split(/(\*\*[^*]+\*\*)/g);
                      const nameColor = speakerColorMap.get(line.speaker) || 'text-muted';
                      let wordGlobalIndex = 0; // For unique IDs within the paragraph

                      return (
                        <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} data-reading-block={displayedBlocks?.[idx]?.id} className="flex items-start gap-2 group">
                          <div className="article-block-controls"><button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`} onClick={() => handleParagraphClick(paragraphIndex)} className="article-paragraph-play">
                             {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                           </button>{blockTools?.(idx)}</div>
                          <div className="flex-1 min-w-0">
                            <p data-reading-text={displayedBlocks?.[idx]?.id} className={`article-reading-text text-secondary break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 py-1 rounded text-ink' : ''}`}>
                              {/* Styled speaker name */}
                              <span className={`${nameColor} font-semibold text-sm mr-2`}>{line.speaker}:</span>
                              {words.map((part, i) => {
                                const isBold = part.startsWith('**') && part.endsWith('**');
                                const textContent = isBold ? part.slice(2, -2) : part;
                                const subWords = textContent.split(/(\s+)/);
                                
                                return (
                                  <span key={i} className={isBold ? "text-warning font-bold" : ""}>
                                    {subWords.map((word, wIdx) => {
                                      if (word.match(/^\s+$/)) return <span key={wIdx}>{word}</span>;
                                      
                                      const cleanWord = word.replace(/[.,!?;:()"']/g, '');
                                      const isHighlighted = !isBold && highlightedWords.some(hw => hw.toLowerCase() === cleanWord.toLowerCase());
                                      const key = `${paragraphIndex}-${wordGlobalIndex}`;
                                      const isHidden = exerciseMode && hiddenIndices.has(key);
                                      const userValue = userInputs.get(key) || '';
                                      
                                      const el = (
                                        <WordItem
                                          key={wIdx}
                                          word={word}
                                          itemKey={key}
                                          isBold={isBold}
                                          isHighlighted={isHighlighted}
                                          isHidden={isHidden}
                                          userValue={userValue}
                                          showResults={showResults}
                                          exerciseMode={exerciseMode}
                                          onInputChange={handleInputChange}
                                          onWordClick={(w, e) => {
                                            e.stopPropagation();
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            showTooltipAt(w, rect, paragraphIndex-1);
                                          }}
                                        />
                                      );
                                      wordGlobalIndex++;
                                      return el;
                                    })}
                                  </span>
                                );
                              })}
                            </p>
                            {isCurrentParagraph && autoTranslate && (
                              <div className="text-accent text-base italic mt-2 -mx-2 px-2 py-2 bg-accent-soft rounded border-l-2 border-blue-500">
                                {translationLoading ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin"/> Translating...</span> : (currentTranslation && <span>🇻🇳 {currentTranslation}</span>)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    // Story mode: render paragraphs with headings
                    content.split('\n\n').filter(p=>p.trim()).map((paragraph, idx) => {
                      const paragraphIndex = idx + 1; // 0 is title
                      const isCurrentParagraph = isSpeaking && currentDisplayIndex === paragraphIndex;
                      
                      if (paragraph.startsWith('## ')) {
                         return (
                          <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-6 mb-2">
                                <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`} onClick={() => handleParagraphClick(paragraphIndex)} className="article-paragraph-play">
                                  {isCurrentParagraph && !isPaused ? <PauseCircle size={20} /> : <PlayCircle size={20} />}
                                </button>
                            <h2 className={`flex-1 min-w-0 text-xl md:text-2xl font-bold text-accent break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
                              {paragraph.replace('## ', '')}
                            </h2>
                          </div>
                        );
                      }
                      if (paragraph.startsWith('### ')) {
                        return (
                          <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-4 mb-2">
                                <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`} onClick={() => handleParagraphClick(paragraphIndex)} className="article-paragraph-play">
                                  {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                                </button>
                            <h3 className={`flex-1 min-w-0 text-lg md:text-xl font-semibold text-accent break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
                              {paragraph.replace('### ', '')}
                            </h3>
                          </div>
                        );
                      }
                      if (paragraph.startsWith('#### ')) {
                         return (
                          <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-3 mb-1">
                            <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`} onClick={() => handleParagraphClick(paragraphIndex)} className="article-paragraph-play">
                              {isCurrentParagraph && !isPaused ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                            </button>
                            <h4 className={`flex-1 min-w-0 text-base md:text-lg font-semibold text-ink break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
                              {paragraph.replace('#### ', '')}
                            </h4>
                          </div>
                        );
                      }
                      
                      // Inline Image marker: [[IMAGE:url]]
                      if (paragraph.startsWith('[[IMAGE:') && paragraph.endsWith(']]')) {
                        const imageUrl = paragraph.slice(8, -2); // ...
                        return (
                          <div key={idx} className="my-4">
                            <Image unoptimized width={960} height={540} sizes="(max-width: 768px) 100vw, 768px"
                              src={imageUrl} 
                              alt="Article image"
                              className="w-full rounded-lg object-cover max-h-[500px]"
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </div>
                        );
                      }
                      
                      // Caption (italic): *text*
                      if (paragraph.startsWith('*') && paragraph.endsWith('*') && !paragraph.startsWith('**')) {
                        const captionText = paragraph.slice(1, -1);
                        return (
                          <p key={idx} className="text-sm text-muted italic text-center -mt-2 mb-4">
                            {captionText}
                          </p>
                        );
                      }

                      // Standard paragraph
                      const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
                      let wordGlobalIndex = 0;

                      return (
                        <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} data-reading-block={displayedBlocks?.[idx]?.id} className="flex items-start gap-2 group">
                          <div className="article-block-controls"><button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`} onClick={() => handleParagraphClick(paragraphIndex)} className="article-paragraph-play">
                            {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                          </button>{blockTools?.(idx)}</div>
                          <div className="flex-1 min-w-0">
                            <p data-reading-text={displayedBlocks?.[idx]?.id} className={`article-reading-text text-secondary break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 py-1 rounded text-ink' : ''}`}>
                              {parts.map((part, i) => {
                                const isBold = part.startsWith('**') && part.endsWith('**');
                                const textContent = isBold ? part.slice(2, -2) : part;
                                const words = textContent.split(/(\s+)/);
                                return (
                                  <span key={i} className={isBold ? "text-ink font-semibold" : ""}>
                                    {words.map((word, wIdx) => {
                                      if (word.match(/^\s+$/)) return <span key={wIdx}>{word}</span>;
                                      
                                      const cleanWord = word.replace(/[.,!?;:()"']/g, '');
                                      const isHighlighted = highlightedWords.some(hw => hw.toLowerCase() === cleanWord.toLowerCase());
                                      const key = `${paragraphIndex}-${wordGlobalIndex}`;
                                      const isHidden = exerciseMode && hiddenIndices.has(key);
                                      const userValue = userInputs.get(key) || '';

                                      const el = (
                                        <WordItem 
                                          key={wIdx}
                                          word={word}
                                          itemKey={key}
                                          isBold={isBold}
                                          isHighlighted={isHighlighted}
                                          isHidden={isHidden}
                                          userValue={userValue}
                                          showResults={showResults}
                                          exerciseMode={exerciseMode}
                                          onInputChange={handleInputChange}
                                          onWordClick={(w, e) => {
                                            e.stopPropagation();
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            showTooltipAt(w, rect, paragraphIndex-1);
                                          }}
                                        />
                                      );
                                      wordGlobalIndex++;
                                      return el;
                                    })}
                                  </span>
                                );
                              })}
                            </p>
                            {isCurrentParagraph && autoTranslate && (
                              <div className="text-accent text-base italic mt-2 -mx-2 px-2 py-2 bg-accent-soft rounded border-l-2 border-blue-500">
                                {translationLoading ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin"/> Translating...</span> : (currentTranslation && <span>🇻🇳 {currentTranslation}</span>)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Exercise Mode Check Button */}
                {exerciseMode && !showResults && (
                   <div className="flex justify-center pt-8 pb-4">
                      <button data-intent="primary"
                        onClick={checkAnswers}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-on-accent font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105"
                      >
                         Check Answers
                      </button>
                   </div>
                )}
                {exerciseMode && showResults && (
                   <div className="flex justify-center pt-8 pb-4">
                     <div className="bg-panel text-ink px-6 py-3 rounded-xl border border-line">
                        <p className="text-center font-medium">Check the colors for your results!</p>
                        <button data-intent="secondary"
                             onClick={toggleExerciseMode}
                             className="mt-2 text-accent hover:text-accent text-sm underline"
                        >
                            Exit Exercise Mode
                        </button>
                     </div>
                   </div>
                )}

              </div>
            </>
          )}
        </article>
        
        {/* Vocabulary Review Section (New Component) */}
        <VocabularyList 
          vocabulary={vocabulary} 
          onWordClick={handleVocabClick} 
        />
      </div>
      
      {/* Word Tooltip Portal (New Component) */}
      {tooltipPosition && selectedWord && (
        <WordTooltip 
          word={selectedWord}
          position={tooltipPosition}
          showFullDetails={showWordTooltip}
          loadingQuick={loadingQuick}
          quickTranslation={quickTranslation}
          loadingWord={loadingWord}
          lookupError={wordLookupError}
          wordMeaning={wordMeaning}
          loadingMeaning={loadingMeaning}
          meaningError={meaningError}
          onRetryMeaning={() => {
            if (selectedWord && wordLookupAbort.current) void loadWordMeaning(selectedWord, wordLookupRun.current, wordLookupAbort.current.signal);
          }}
          wordData={wordData}
          vietnamesePron={vietnamesePron}
          isSaved={isSaved}
          saving={saving}
          definitionTranslations={definitionTranslations}
          onClose={closeTooltip}
          onQuickLookup={handleQuickLookup}
          onWordLookup={handleWordLookup}
          onSave={handleSave}
          onPlayAudio={playURL}
        />
      )}
    </div>
  );
}
