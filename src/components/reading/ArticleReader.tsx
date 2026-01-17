'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { 
  Loader2, Play, Pause, Volume2, X, ExternalLink, Check, BookmarkPlus, Zap, BookOpen, Clock, 
  ArrowLeft, VolumeX, SkipForward, Square, PlayCircle, Languages 
} from 'lucide-react';
import { getSettings, getWordByText } from '@/services/storage';
import { speakSentence, stopCurrentAudio, setTTSVolume, playURL, pauseCurrentAudio, resumeCurrentAudio } from '@/services/tts';
import { AppSettings } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese } from '@/services/translation';
import { useWords } from '@/hooks/useWords';
import type { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';
import Link from 'next/link';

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
  highlightedWords = []
}: ArticleReaderProps) {
    console.log(imageUrl,'imageUrl');
  // Text-to-speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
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
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  
  // Refs for paragraph elements to enable auto-scroll
  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // Word lookup tooltip state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{x: number; y: number; placement?: 'top' | 'bottom'} | null>(null);
  const [wordData, setWordData] = useState<DictionaryEntry | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);
  const [showWordTooltip, setShowWordTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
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
    // First stop any existing speech
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();

    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      const wakeUp = new SpeechSynthesisUtterance('');
      wakeUp.volume = 0;
      window.speechSynthesis.speak(wakeUp);
    }
    
    await new Promise(r => setTimeout(r, 50));
    
    // Always load fresh settings
    let settings: AppSettings['tts'] | null;
    try {
      const appSettings = await getSettings();
      settings = appSettings.tts;
      setTtsSettings(settings);
    } catch {
      settings = ttsSettings;
      if (!settings) return;
    }
    
    // Build paragraphs array
    const paragraphs = [title, ...content.split('\n\n').map(p => getPlainText(p))].filter(p => p.trim().length > 0);
    paragraphsRef.current = paragraphs;
    
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setIsPaused(false);
    setCurrentTranslation(null);
    
    // Speak paragraphs sequentially
    for (let idx = fromParagraph; idx < paragraphs.length; idx++) {
      if (!isSpeakingRef.current) break;
      
      setCurrentParagraph(idx);
      const text = paragraphs[idx];
      
      // Fetch translation if auto-translate is enabled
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
        setSelectedWord(text);
        const spaceAbove = rect.top;
        const placeBelow = spaceAbove < 320;
        
        setTooltipPosition({
          x: rect.left + (rect.width / 2),
          y: placeBelow ? rect.bottom + 10 : rect.top - 10,
          placement: placeBelow ? 'bottom' : 'top'
        });
        setShowWordTooltip(false);
        setWordData(null);
        setQuickTranslation(null);
      }
    } else {
      setSelectedWord(null);
      setTooltipPosition(null);
      setShowWordTooltip(false);
      setQuickTranslation(null);
    }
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
      // 1. Check local DB first
      const savedWord = await getWordByText(selectedWord);
      
      if (savedWord) {
        // Fake phonetics for display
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
      
      // 2. Fetch from API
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        closeTooltip();
      }
    };
    if (showWordTooltip) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showWordTooltip, closeTooltip]);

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
      <div className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800/50">
        <div className="max-w-3xl mx-auto py-3 px-4 flex items-center justify-between gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
              <span className="font-medium hidden sm:inline">Back</span>
            </button>
          )}
          
          {/* TTS Controls */}
          {!isLoading && (
            <div className="flex items-center gap-1 sm:gap-2">
              {!isSpeaking ? (
                <button
                  onClick={() => startSpeaking(0)}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors"
                  title="Read article aloud"
                >
                  <Volume2 size={18} />
                  <span className="text-sm hidden sm:inline">Listen</span>
                </button>
              ) : (
                <>
                  {isPaused ? (
                    <button
                      onClick={resumeSpeaking}
                      className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors"
                      title="Resume"
                    >
                      <Play size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={pauseSpeaking}
                      className="flex items-center gap-2 px-3 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg transition-colors"
                      title="Pause"
                    >
                      <Pause size={18} />
                    </button>
                  )}
                  <button
                    onClick={skipToNextParagraph}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                    title="Skip to next paragraph"
                  >
                    <SkipForward size={18} />
                  </button>
                  <button
                    onClick={stopSpeaking}
                    className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
                    title="Stop"
                  >
                    <Square size={18} fill="currentColor" />
                  </button>
                  <span className="text-xs text-gray-400 hidden sm:inline ml-1">
                    {currentParagraph + 1}/{paragraphsRef.current.length || '?'}
                  </span>
                </>
              )}
              
              {/* Volume Control */}
              {(isSpeaking || isPaused) && (
                <div className="relative flex items-center gap-1">
                  <button
                    onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                    className="flex items-center gap-1 px-2.5 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  >
                    {isMuted || volume === 0 ? <VolumeX size={16} className="text-red-400"/> : <Volume2 size={16} />}
                    <span className="text-xs hidden sm:inline">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
                  </button>
                  
                  {showVolumeSlider && (
                    <div 
                      className="absolute left-0 top-full mt-1 z-10 bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl flex flex-col items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:bg-gray-700 rounded-lg">
                        {isMuted ? <VolumeX size={20} className="text-red-400" /> : <Volume2 size={20} className="text-violet-400" />}
                      </button>
                      <input
                        type="range" min="0" max="100"
                        value={Math.round(volume * 100)}
                        onChange={(e) => {
                          const newVolume = parseInt(e.target.value) / 100;
                          setVolume(newVolume);
                          if (newVolume > 0 && isMuted) setIsMuted(false);
                        }}
                        className="w-24 sm:w-32 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                        style={{background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${volume * 100}%, #4b5563 ${volume * 100}%, #4b5563 100%)`}}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {/* Auto-translate toggle */}
          <div className="flex items-center gap-1 bg-gray-800/50 px-2 py-1.5 rounded-lg">
            <Languages size={14} className="text-gray-400" />
            <span className="text-xs text-gray-400 hidden sm:inline">VI</span>
            <button
              onClick={() => setAutoTranslate(!autoTranslate)}
              className={`relative w-10 h-5 rounded-full transition-colors ${autoTranslate ? 'bg-blue-600' : 'bg-gray-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${autoTranslate ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
          
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors">
              <ExternalLink size={16} />
              <span className="text-sm hidden sm:inline">Original</span>
            </a>
          )}
        </div>
      </div>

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
              {imageUrl && (
                <div className="w-full h-64 md:h-80 bg-gray-800">
                  <img src={imageUrl} alt={title} className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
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
                  <button onClick={() => startSpeaking(0)} className="flex-shrink-0 mt-2 text-violet-400 hover:text-violet-300 transition-colors">
                    <PlayCircle size={24} />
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
                          <button onClick={() => startSpeaking(paragraphIndex)} className="flex-shrink-0 mt-1.5 text-violet-400 hover:text-violet-300">
                            <PlayCircle size={20} />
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
                          <button onClick={() => startSpeaking(paragraphIndex)} className="flex-shrink-0 mt-1 text-violet-400 hover:text-violet-300">
                            <PlayCircle size={18} />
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
                          <button onClick={() => startSpeaking(paragraphIndex)} className="flex-shrink-0 mt-0.5 text-violet-400 hover:text-violet-300">
                            <PlayCircle size={16} />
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
                        <button onClick={() => startSpeaking(paragraphIndex)} className="flex-shrink-0 mt-1.5 text-gray-500 hover:text-violet-400">
                          <PlayCircle size={18} />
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
                                          const cleanWord = word.replace(/[.,!?;:()"']/g, '');
                                          if (cleanWord) {
                                            setSelectedWord(cleanWord);
                                            setTooltipPosition({
                                              x: rect.left + (rect.width / 2),
                                              y: rect.top - 10
                                            });
                                            setShowWordTooltip(false);
                                            setWordData(null);
                                            setQuickTranslation(null);
                                          }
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
      </div>
      
      {/* Word Tooltip Portal */}
      {tooltipPosition && selectedWord && typeof window !== 'undefined' && createPortal(
        <div
          ref={tooltipRef}
          style={{
            position: 'fixed',
            left: (window.innerWidth < 768 && showWordTooltip) ? '50%' : `${tooltipPosition.x}px`,
            top: (window.innerWidth < 768 && showWordTooltip) ? '50%' : `${tooltipPosition.y}px`,
            transform: (window.innerWidth < 768 && showWordTooltip) ? 'translate(-50%, -50%)' : tooltipPosition.placement === 'bottom' ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
            zIndex: 9999,
            width: (window.innerWidth < 768 && showWordTooltip) ? '95vw' : 'auto',
            maxWidth: '100vw'
          }}
        >
          {!showWordTooltip ? (
            <div className="flex flex-col gap-2 p-2 bg-gray-900/95 backdrop-blur-xl border border-violet-500/20 rounded-xl shadow-2xl">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-gray-800">
                <span className="text-sm font-bold text-white max-w-[150px] truncate">{selectedWord}</span>
                <button onClick={closeTooltip} className="text-gray-500 hover:text-white"><X size={14} /></button>
              </div>
              {quickTranslation && (
                <div className="px-2 py-1 mb-1">
                  <p className="text-emerald-400 font-medium text-lg">{quickTranslation}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={handleQuickLookup} disabled={loadingQuick} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold">
                  {loadingQuick ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} fill="currentColor" />} Nhanh
                </button>
                <button onClick={handleWordLookup} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-semibold">
                   <BookOpen size={14} /> Study
                </button>
              </div>
            </div>
          ) : (
             <div className="bg-gray-900/95 backdrop-blur-xl border-2 border-violet-500/30 rounded-2xl shadow-2xl shadow-violet-500/20 max-w-md w-[90vw] overflow-hidden">
               <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border-b border-violet-500/20">
                 <h3 className="text-xl font-bold text-white">{selectedWord}</h3>
                 <div className="flex items-center gap-2">
                   <button onClick={handleSave} disabled={saving || isSaved} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${isSaved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-violet-600 hover:bg-violet-500 text-white'}`}>
                     {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />} {isSaved ? 'Saved' : 'Save'}
                   </button>
                   <button onClick={closeTooltip} className="text-gray-400 hover:text-white p-1.5"><X size={20} /></button>
                 </div>
               </div>
               <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar">
                 {loadingWord ? (
                   <div className="flex items-center justify-center py-8"><Loader2 className="animate-spin text-violet-400" size={24} /></div>
                 ) : wordData ? (
                   <div className="space-y-4">
                     {(() => {
                       const phonetics = extractPhonetics(wordData);
                       return (phonetics.ukIpa || phonetics.usIpa || vietnamesePron?.vietnamesePronunciation) && (
                         <div className="space-y-2">
                           <div className="flex gap-2">
                             {phonetics.ukIpa && (
                               <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-2 py-1 border border-violet-500/20">
                                 <span className="text-violet-300 font-mono text-sm">🇬🇧 {phonetics.ukIpa}</span>
                                 {phonetics.ukAudioUrl && (
                                   <button onClick={() => playURL(phonetics.ukAudioUrl!)} className="text-violet-400"><Volume2 size={14} /></button>
                                 )}
                               </div>
                             )}
                             {phonetics.usIpa && (
                               <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-2 py-1 border border-violet-500/20">
                                 <span className="text-violet-300 font-mono text-sm">🇺🇸 {phonetics.usIpa}</span>
                                 {phonetics.usAudioUrl && (
                                   <button onClick={() => playURL(phonetics.usAudioUrl!)} className="text-violet-400"><Volume2 size={14} /></button>
                                 )}
                               </div>
                             )}
                           </div>
                           {vietnamesePron?.vietnamesePronunciation && (
                             <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-lg p-3">
                               <div className="text-xs font-bold text-fuchsia-400 mb-1">🇻🇳 Pronunciation</div>
                               <div className="text-fuchsia-200 font-mono text-lg">{vietnamesePron.vietnamesePronunciation}</div>
                               {vietnamesePron.stressNote && <div className="text-fuchsia-300/70 text-xs mt-1 italic">({vietnamesePron.stressNote})</div>}
                             </div>
                           )}
                         </div>
                       );
                     })()}
                     {wordData.meanings.slice(0, 2).map((m, i) => (
                       <div key={i} className="space-y-2">
                         <div className="inline-block text-xs uppercase text-violet-400 font-bold bg-violet-500/20 px-2 py-1 rounded">{m.partOfSpeech}</div>
                         <ul className="space-y-2">
                           {m.definitions.slice(0, 2).map((d, j) => (
                             <li key={j} className="text-sm text-gray-200 pl-3 border-l-2 border-violet-500/30">
                               <p>{d.definition}</p>
                               {definitionTranslations.get(d.definition) && <p className="text-emerald-400 mt-1 font-medium">→ {definitionTranslations.get(d.definition)}</p>}
                             </li>
                           ))}
                         </ul>
                       </div>
                     ))}
                   </div>
                 ) : <p className="text-gray-400 text-center">Word not found</p>}
               </div>
             </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
