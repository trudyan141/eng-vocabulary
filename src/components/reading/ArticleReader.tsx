'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { 
  Loader2, PlayCircle, Clock, PauseCircle, RotateCw
} from 'lucide-react';
import { getSettings, getWordByText } from '@/services/storage';
import { speakSentence, stopCurrentAudio, setTTSVolume, playURL, pauseCurrentAudio, resumeCurrentAudio } from '@/services/tts';
import { AppSettings } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese } from '@/services/translation';
import { useWords } from '@/hooks/useWords';
import type { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';

// Subcomponents
import ReaderControls from './article/ReaderControls';
import WordTooltip from './article/WordTooltip';
import VocabularyList from './article/VocabularyList';

interface ArticleReaderProps {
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
}

export default function ArticleReader({
  title,
  content,
  source,
  author,
  pubDate,
  imageUrl,
  link,
  onBack,
  isLoading = false,
  highlightedWords = [],
  vocabulary = [],
  onProgressUpdate
}: ArticleReaderProps) {
    console.log('ArticleReader', { title, content, source, author, pubDate, imageUrl, link, onBack, isLoading, highlightedWords, vocabulary, onProgressUpdate });
  // Text-to-speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Delay image loading to allow generation time
  useEffect(() => {
    if (imageUrl) {
      const timer = setTimeout(() => setImageReady(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [imageUrl]);
  const [currentParagraph, setCurrentParagraph] = useState<number>(-1);
  const [ttsSettings, setTtsSettings] = useState<AppSettings['tts'] | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const paragraphsRef = useRef<string[]>([]);
  
  // Auto-translate state
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [currentTranslation, setCurrentTranslation] = useState<string | null>(null);
  const [translationLoading, setTranslationLoading] = useState(false);
  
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
  const [showWordTooltip, setShowWordTooltip] = useState(false);
  const [vietnamesePron, setVietnamesePron] = useState<{vietnamesePronunciation?: string; stressNote?: string} | null>(null);
  
  // Extended word data
  const [definitionTranslations, setDefinitionTranslations] = useState<Map<string, string>>(new Map());
  const [translatedExamples, setTranslatedExamples] = useState<ExampleSentence[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const { addWord, isWordSaved } = useWords();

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
    loadTtsSettings();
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
  
  // Fetch translation when autoTranslate is enabled mid-speech
  useEffect(() => {
    if (autoTranslate && isSpeaking && paragraphsRef.current[currentParagraph]) {
      const text = paragraphsRef.current[currentParagraph];
      setTranslationLoading(true);
      setCurrentTranslation(null);
      
      fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, from: 'en', to: 'vi' }),
      })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) setCurrentTranslation(data.translated);
        })
        .catch(() => {})
        .finally(() => setTranslationLoading(false));
    } else if (!autoTranslate) {
      setCurrentTranslation(null);
    }
  }, [autoTranslate, isSpeaking, currentParagraph]);

  // Auto-scroll to active paragraph
  useEffect(() => {
    if (currentParagraph >= 0 && paragraphRefs.current[currentParagraph]) {
      paragraphRefs.current[currentParagraph]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest'
      });
    }
  }, [currentParagraph]);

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
    return () => {
      isSpeakingRef.current = false;
      stopCurrentAudio();
      window.speechSynthesis.cancel();
    };
  }, []);

  // Text-to-speech functions
  const getPlainText = (content: string) => {
    return content
      .replace(/## /g, '')
      .replace(/### /g, '')
      .replace(/#### /g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/\n+/g, '. ')
      .trim();
  };

  // Speak a specific paragraph or from start
  const startSpeaking = async (fromParagraph = 0) => {
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();

    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      const wakeUp = new SpeechSynthesisUtterance('');
      wakeUp.volume = 0;
      window.speechSynthesis.speak(wakeUp);
    }
    
    await new Promise(r => setTimeout(r, 50));
    
    let settings: AppSettings['tts'] | null;
    try {
      const appSettings = await getSettings();
      settings = appSettings.tts;
      setTtsSettings(settings);
    } catch {
      settings = ttsSettings;
      if (!settings) return;
    }
    
    const paragraphs = [title, ...content.split('\n\n').map(p => getPlainText(p))].filter(p => p.trim().length > 0);
    paragraphsRef.current = paragraphs;
    
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setIsPaused(false);
    setCurrentTranslation(null);
    
    for (let idx = fromParagraph; idx < paragraphs.length; idx++) {
      if (!isSpeakingRef.current) break;
      
      setCurrentParagraph(idx);
      const text = paragraphs[idx];
      
      if (autoTranslate && text.length > 0) {
        setTranslationLoading(true);
        setCurrentTranslation(null);
        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, from: 'en', to: 'vi' }),
          });
          if (res.ok) {
            const data = await res.json();
            setCurrentTranslation(data.translated);
          }
        } catch { /* ignore */ } finally {
          setTranslationLoading(false);
        }
      } else {
        setCurrentTranslation(null);
        setTranslationLoading(false);
      }
      
      try {
        const currentVolume = isMuted ? 0 : volume;
        await speakSentence(text, settings, { volume: currentVolume });
      } catch (err) {
        console.error('TTS error:', err);
      }
    }
    
    if (isSpeakingRef.current) {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentParagraph(0);
    }
  };
  
  const isSpeakingRef = useRef(false);
  
  const skipToNextParagraph = () => {
    const nextIdx = currentParagraph + 1;
    if (nextIdx < paragraphsRef.current.length) {
      startSpeaking(nextIdx);
    } else {
      stopSpeaking();
    }
  };

  const handleParagraphClick = (index: number) => {
    if (currentParagraph === index && isSpeaking) {
      if (isPaused) {
        resumeSpeaking();
      } else {
        pauseSpeaking();
      }
    } else {
      startSpeaking(index);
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
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentParagraph(0);
    setCurrentTranslation(null);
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

  const showTooltipAt = (text: string, rect: DOMRect) => {
     setSelectedWord(text);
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
      const translation = await translateToVietnamese(selectedWord);
      setQuickTranslation(translation || 'No translation found');
    } catch {
      setQuickTranslation('Failed to translate');
    } finally {
      setLoadingQuick(false);
    }
  };

  // Lookout word definition
  const handleWordLookup = async () => {
    if (!selectedWord) return;
    setLoadingWord(true);
    setShowWordTooltip(true);
    
    try {
      const savedWord = await getWordByText(selectedWord);
      
      if (savedWord) {
        const syntheticPhonetics = [];
        if (savedWord.ukIpa) syntheticPhonetics.push({ text: savedWord.ukIpa, audio: savedWord.ukAudioUrl });
        if (savedWord.usIpa) syntheticPhonetics.push({ text: savedWord.usIpa, audio: savedWord.usAudioUrl });
        
        setWordData({
          word: savedWord.word,
          phonetics: syntheticPhonetics,
          meanings: savedWord.meanings,
          license: { name: '', url: '' },
          sourceUrls: []
        });

        setVietnamesePron({
          vietnamesePronunciation: savedWord.vietnamesePronunciation,
          stressNote: savedWord.stressNote
        });
        setIsSaved(true);
        setTranslatedExamples(savedWord.examples || []);
        
        setLoadingWord(false);
        return;
      }
      
      const result = await lookupWord(selectedWord);
      if (result.success && result.data) {
        setWordData(result.data);
        
        const cached = getCachedPronunciation(selectedWord);
        if (cached) {
          setVietnamesePron(cached);
        } else if (geminiApiKey) {
          const phonetics = extractPhonetics(result.data);
          try {
            const vnPron = await getVietnamesePronunciation(
              selectedWord,
              phonetics.ukIpa || phonetics.usIpa,
              geminiApiKey
            );
            setVietnamesePron(vnPron);
            if (vnPron) cachePronunciation(selectedWord, vnPron);
          } catch (err) {
            console.error(err);
          }
        }

        const translations = new Map<string, string>();
        for (const meaning of result.data.meanings.slice(0, 3)) {
          const firstDef = meaning.definitions[0]?.definition;
          if (firstDef) {
            const translation = await translateToVietnamese(firstDef);
            if (translation) translations.set(firstDef, translation);
          }
        }
        setDefinitionTranslations(translations);

        const examples = extractExamplesFromEntry(result.data);
        const translatedExs: ExampleSentence[] = [];
        await Promise.all(examples.slice(0, 3).map(async (text, idx) => {
          const translation = await translateToVietnamese(text);
          translatedExs.push({
            id: `ex-${idx}`,
            text,
            category: 'dictionary',
            vietnameseTranslation: translation || undefined
          });
        }));
        setTranslatedExamples(translatedExs);

        const saved = await isWordSaved(selectedWord);
        setIsSaved(saved);
      }
    } catch { /* ignore */ } finally {
      setLoadingWord(false);
    }
  };

  const handleSave = async () => {
    if (!wordData || !selectedWord) return;
    setSaving(true);
    try {
      const phonetics = extractPhonetics(wordData);
      const wordToSave: SavedWord = {
        id: `word-${Date.now()}`,
        word: selectedWord.toLowerCase(),
        ukIpa: phonetics.ukIpa,
        usIpa: phonetics.usIpa,
        ukAudioUrl: phonetics.ukAudioUrl,
        usAudioUrl: phonetics.usAudioUrl,
        vietnamesePronunciation: vietnamesePron?.vietnamesePronunciation,
        stressNote: vietnamesePron?.stressNote,
        meanings: wordData.meanings,
        examples: translatedExamples,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const success = await addWord(wordToSave);
      if (success) setIsSaved(true);
    } catch { /* ignore */ } finally {
      setSaving(false);
    }
  };
  
  const closeTooltip = useCallback(() => {
    setSelectedWord(null);
    setTooltipPosition(null);
    setShowWordTooltip(false);
    setWordData(null);
    setVietnamesePron(null);
  }, []);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('vi-VN', { 
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  return (
    <div className="relative pb-20"> 
      {/* Sticky Header */}
      <ReaderControls 
        title={title}
        onBack={onBack}
        isLoading={isLoading}
        isSpeaking={isSpeaking}
        isPaused={isPaused}
        currentParagraph={currentParagraph}
        totalParagraphs={paragraphsRef.current.length}
        volume={volume}
        isMuted={isMuted}
        autoTranslate={autoTranslate}
        link={link}
        onStartSpeaking={() => startSpeaking(0)}
        onPauseSpeaking={pauseSpeaking}
        onResumeSpeaking={resumeSpeaking}
        onStopSpeaking={stopSpeaking}
        onSkipParagraph={skipToNextParagraph}
        onVolumeChange={setVolume}
        onToggleMute={() => setIsMuted(!isMuted)}
        onToggleAutoTranslate={() => setAutoTranslate(!autoTranslate)}
      />

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        <article className="bg-gray-900/60 backdrop-blur-sm border border-gray-800/50 rounded-2xl overflow-hidden">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
              <p className="text-gray-400">Loading...</p>
            </div>
          )}

          {!isLoading && (
            <>
              {imageUrl && !imageError && (
                <div className="w-full h-64 md:h-80 bg-gray-800 relative group">
                  {!imageReady ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
                      <span className="text-sm">Creating illustration...</span>
                    </div>
                  ) : (
                    <>
                      <img 
                        src={`${imageUrl}&retry=${retryCount}`} 
                        alt={title} 
                        className="w-full h-full object-cover animate-in fade-in duration-700"
                        onError={() => setImageError(true)}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRetryCount(prev => prev + 1);
                        }}
                        className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                        title="Reload image"
                      >
                        <RotateCw size={16} />
                      </button>
                    </>
                  )}
                </div>
              )}
              
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {source && <span className="px-3 py-1 bg-violet-500/20 text-violet-400 rounded-full font-medium">{source}</span>}
                  {author && <span className="text-gray-400">by {author}</span>}
                  {pubDate && (
                    <span className="flex items-center gap-1 text-gray-500">
                      <Clock size={14} /> {formatDate(pubDate)}
                    </span>
                  )}
                </div>
                
                {/* Title */}
                <div className="flex items-start gap-2 group mb-4">
                  <button onClick={() => handleParagraphClick(0)} className="flex-shrink-0 mt-2 text-violet-400 hover:text-violet-300 transition-colors">
                    {isSpeaking && currentParagraph === 0 && !isPaused ? <PauseCircle size={24} /> : <PlayCircle size={24} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <h1 className={`text-2xl md:text-3xl font-bold text-white leading-tight break-words transition-colors ${isSpeaking && currentParagraph === 0 ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded' : ''}`}>
                      {title}
                    </h1>
                    {isSpeaking && currentParagraph === 0 && autoTranslate && (
                      <div className="text-blue-300 text-base italic mt-2 -mx-2 px-2 py-2 bg-blue-900/20 rounded border-l-2 border-blue-500">
                        {translationLoading ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin"/> Translating...</span> : (currentTranslation && <span>🇻🇳 {currentTranslation}</span>)}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Body Paragraphs */}
                <div className="space-y-4" onMouseUp={handleTextSelection} onTouchEnd={handleTextSelection}>
                  {content.split('\n\n').map((paragraph, idx) => {
                    const paragraphIndex = idx + 1; // 0 is title
                    const isCurrentParagraph = isSpeaking && currentParagraph === paragraphIndex;
                    
                    if (paragraph.startsWith('## ')) {
                       return (
                        <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-6 mb-2">
                          <button onClick={() => handleParagraphClick(paragraphIndex)} className="flex-shrink-0 mt-1.5 text-violet-400 hover:text-violet-300">
                            {isCurrentParagraph && !isPaused ? <PauseCircle size={20} /> : <PlayCircle size={20} />}
                          </button>
                          <h2 className={`flex-1 min-w-0 text-xl md:text-2xl font-bold text-violet-300 break-words ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}>
                            {paragraph.replace('## ', '')}
                          </h2>
                        </div>
                      );
                    }
                    if (paragraph.startsWith('### ')) {
                      return (
                        <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-4 mb-2">
                          <button onClick={() => handleParagraphClick(paragraphIndex)} className="flex-shrink-0 mt-1 text-violet-400 hover:text-violet-300">
                            {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                          </button>
                          <h3 className={`flex-1 min-w-0 text-lg md:text-xl font-semibold text-violet-200 break-words ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}>
                            {paragraph.replace('### ', '')}
                          </h3>
                        </div>
                      );
                    }
                    if (paragraph.startsWith('#### ')) {
                       return (
                        <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group mt-3 mb-1">
                          <button onClick={() => handleParagraphClick(paragraphIndex)} className="flex-shrink-0 mt-0.5 text-violet-400 hover:text-violet-300">
                            {isCurrentParagraph && !isPaused ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                          </button>
                          <h4 className={`flex-1 min-w-0 text-base md:text-lg font-semibold text-gray-200 break-words ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}>
                            {paragraph.replace('#### ', '')}
                          </h4>
                        </div>
                      );
                    }

                    // Standard paragraph
                    const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
                    return (
                      <div key={idx} ref={el => { paragraphRefs.current[paragraphIndex] = el; }} className="flex items-start gap-2 group">
                        <button onClick={() => handleParagraphClick(paragraphIndex)} className="flex-shrink-0 mt-1.5 text-gray-500 hover:text-violet-400">
                          {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={`text-gray-300 text-base md:text-lg leading-relaxed break-words select-none ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded text-white' : ''}`}>
                            {parts.map((part, i) => {
                              const isBold = part.startsWith('**') && part.endsWith('**');
                              const textContent = isBold ? part.slice(2, -2) : part;
                              const words = textContent.split(/(\s+)/);
                              return (
                                <span key={i} className={isBold ? "text-white font-semibold" : ""}>
                                  {words.map((word, wIdx) => {
                                    if (word.match(/^\s+$/)) return <span key={wIdx}>{word}</span>;
                                    return (
                                      <span 
                                        key={wIdx}
                                        className={`cursor-pointer hover:bg-violet-500/20 hover:text-violet-300 active:bg-violet-500/40 rounded px-0.5 -mx-0.5 transition-colors ${
                                          highlightedWords.some(hw => hw.toLowerCase() === word.toLowerCase().replace(/[.,!?;:()"']/g, '')) 
                                            ? 'text-amber-400 font-bold' 
                                            : ''
                                        }`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const rect = e.currentTarget.getBoundingClientRect();
                                          showTooltipAt(word.replace(/[.,!?;:()"']/g, ''), rect);
                                        }}
                                      >
                                        {word}
                                      </span>
                                    );
                                  })}
                                </span>
                              );
                            })}
                          </p>
                          {isCurrentParagraph && autoTranslate && (
                            <div className="text-blue-300 text-base italic mt-2 -mx-2 px-2 py-2 bg-blue-900/20 rounded border-l-2 border-blue-500">
                              {translationLoading ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin"/> Translating...</span> : (currentTranslation && <span>🇻🇳 {currentTranslation}</span>)}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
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
