'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { NewsArticle, ArticleDetail, NewsSite } from '@/data/newsData';
import { 
  Newspaper, Loader2, Play, Pause, ChevronLeft, ChevronRight, Volume2, RotateCcw, X, Plus, AlertTriangle, 
  ExternalLink, RefreshCw, Check, BookmarkPlus, Zap, BookOpen, Clock, ArrowLeft, VolumeX, SkipForward, 
  Square, PlayCircle, Languages, Search as SearchIcon 
} from 'lucide-react';
import { getSettings, getWordByText } from '@/services/storage';
import { speakSentence, stopCurrentAudio, setTTSVolume, playURL, pauseCurrentAudio, resumeCurrentAudio } from '@/services/tts';
import { AppSettings } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese } from '@/services/translation';
import { useWords } from '@/hooks/useWords';
import type { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [sources, setSources] = useState<NewsSite[]>([]);
  const [customSources, setCustomSources] = useState<NewsSite[]>([]); // User added sources
  const [hiddenDefaultIds, setHiddenDefaultIds] = useState<string[]>([]); // User deleted default sources
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  
  // Add Source Modal State
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [addingSource, setAddingSource] = useState(false);
  const [addSourceError, setAddSourceError] = useState<string | null>(null);

  // Load custom configs from storage
  useEffect(() => {
    const savedCustom = localStorage.getItem('custom_news_sources');
    const savedHidden = localStorage.getItem('hidden_default_sources');
    
    if (savedCustom) {
      try {
        setCustomSources(JSON.parse(savedCustom));
      } catch { /* ignore */ }
    }
    
    if (savedHidden) {
      try {
        setHiddenDefaultIds(JSON.parse(savedHidden));
      } catch { /* ignore */ }
    }
  }, []);

  // Save custom sources
  const saveCustomSources = (newSources: NewsSite[]) => {
    setCustomSources(newSources);
    localStorage.setItem('custom_news_sources', JSON.stringify(newSources));
  };

  // Save hidden defaults
  const saveHiddenDefaults = (ids: string[]) => {
    setHiddenDefaultIds(ids);
    localStorage.setItem('hidden_default_sources', JSON.stringify(ids));
  };
  
  const handleAddSource = async () => {
    if (!newSourceUrl) return;
    
    // Basic URL validation
    let url = newSourceUrl.trim();
    if (!url.startsWith('http')) {
      url = 'https://' + url;
    }
    
    setAddingSource(true);
    setAddSourceError(null);
    
    try {
      // Fetch metadata
      const res = await fetch(`/api/news/meta?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      
      if (data.success) {
        const newSite: NewsSite = {
          id: `custom-${Date.now()}`,
          name: data.data.name,
          description: data.data.description,
          url: data.data.url,
          imageUrl: data.data.imageUrl,
        };
        
        const updated = [...customSources, newSite];
        saveCustomSources(updated);
        setShowAddSource(false);
        setNewSourceUrl('');
        // Refresh to include new source content
        fetchNews(null, true);
      } else {
        setAddSourceError(data.error || 'Failed to fetch site info');
      }
    } catch {
      setAddSourceError('Failed to add source. Please check the URL.');
    } finally {
      setAddingSource(false);
    }
  };

  const handleDeleteSource = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Remove this news source?')) {
      // Check if it's a custom source
      if (customSources.some(s => s.id === id)) {
        const updated = customSources.filter(s => s.id !== id);
        saveCustomSources(updated);
      } else {
        // It's a default source, hide it
        const updated = [...hiddenDefaultIds, id];
        saveHiddenDefaults(updated);
      }
      
      if (selectedSource === id) {
        setSelectedSource(null);
        fetchNews(null, true);
      }
    }
  };

  const handleResetSources = () => {
    if (confirm('Reset to default sources list?')) {
      setCustomSources([]);
      setHiddenDefaultIds([]);
      localStorage.removeItem('custom_news_sources');
      localStorage.removeItem('hidden_default_sources');
      setSelectedSource(null);
      fetchNews(null, true);
    }
  };
  
  // Article detail state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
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
    console.log('[Volume Control] Setting volume to:', currentVolume);
    setTTSVolume(currentVolume); // Update volume immediately for currently playing audio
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

  const fetchNews = useCallback(async (sourceId?: string | null, forceRefresh = false) => {
    const CACHE_KEY = 'news_cache';
    const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
    setLoading(true);
    setError(null);
    
    const cacheKey = `${CACHE_KEY}_${sourceId || 'all'}`;
    
    // Try to load from cache first (instant display)
    if (!forceRefresh) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { articles: cachedArticles, sources: cachedSources, timestamp } = JSON.parse(cached);
          const isValid = Date.now() - timestamp < CACHE_TTL;
          
          if (cachedArticles && cachedArticles.length > 0) {
            setArticles(cachedArticles);
            if (cachedSources) setSources(cachedSources);
            
            // If cache is still valid, don't fetch
            if (isValid) {
              setLoading(false);
              return;
            }
            // Otherwise, we'll refresh in background
            setLoading(false);
          }
        }
      } catch {
        // Cache error, continue to fetch
      }
    }
    
    try {
      let data;
      let fetchedArticles: NewsArticle[] = [];
      let fetchedSources: NewsSite[] = [];
      
      // Check if selecting a custom source
      const customSource = customSources.find(s => s.id === sourceId);
      
      if (customSource) {
        // Fetch specific custom source
        const url = `/api/news?source=custom&url=${encodeURIComponent(customSource.url)}&name=${encodeURIComponent(customSource.name)}`;
        const response = await fetch(url);
        data = await response.json();
        if (data.success) {
          fetchedArticles = data.articles;
          fetchedSources = data.sources; // defaults
        }
      } else if (sourceId) {
        // Fetch specific default source
        const url = `/api/news?source=${sourceId}`;
        const response = await fetch(url);
        data = await response.json();
        if (data.success) {
          fetchedArticles = data.articles;
          fetchedSources = data.sources;
        }
      } else {
        // Fetch ALL (Default + Custom)
        // 1. Fetch defaults
        const defaultRes = await fetch('/api/news');
        const defaultData = await defaultRes.json();
        
        if (defaultData.success) {
          fetchedArticles = defaultData.articles;
          fetchedSources = defaultData.sources;
          
          // 2. Fetch custom sources in parallel
          if (customSources.length > 0) {
            const customPromises = customSources.map(s => 
              fetch(`/api/news?source=custom&url=${encodeURIComponent(s.url)}&name=${encodeURIComponent(s.name)}`)
                .then(r => r.json())
                .then(d => d.success ? d.articles : [])
                .catch(() => [])
            );
            
            const customResults = await Promise.all(customPromises);
            customResults.forEach(articles => {
              fetchedArticles = [...fetchedArticles, ...articles];
            });
            
            // Deduplicate by link if needed, or sort
            fetchedArticles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
          }
        }
        
        // Mock data object for consistency
        data = { success: true, articles: fetchedArticles, sources: fetchedSources };
      }

      if (data && data.success) {
        setArticles(fetchedArticles);
        // Merge defaults + custom for the UI list
        // Note: data.sources usually contains just the defaults from API
        // We'll trust local customSources state for the custom ones
        if (data.sources) {
          setSources(data.sources); // Only defaults
        }
        
        // Save to cache
        try {
          localStorage.setItem(cacheKey, JSON.stringify({
            articles: data.articles,
            sources: data.sources,
            timestamp: Date.now(),
          }));
        } catch {
          // localStorage full or unavailable
        }
      } else {
        setError('Failed to fetch news');
      }
    } catch (err) {
      setError('Failed to fetch news. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [customSources]);

  // Cache keys for article detail
  const ARTICLE_CACHE_KEY = 'reading_article';
  const ARTICLE_DETAIL_CACHE_KEY = 'reading_article_detail';

  // Restore reading state on mount
  useEffect(() => {
    try {
      const cachedArticle = localStorage.getItem(ARTICLE_CACHE_KEY);
      const cachedDetail = localStorage.getItem(ARTICLE_DETAIL_CACHE_KEY);
      
      if (cachedArticle && cachedDetail) {
        setSelectedArticle(JSON.parse(cachedArticle));
        setArticleDetail(JSON.parse(cachedDetail));
      }
    } catch {
      // Ignore cache errors
    }
  }, []);

  const fetchArticleDetail = async (article: NewsArticle) => {
    setSelectedArticle(article);
    setLoadingDetail(true);
    setArticleDetail(null);
    
    // Save selected article to cache immediately
    try {
      localStorage.setItem(ARTICLE_CACHE_KEY, JSON.stringify(article));
    } catch { /* ignore */ }
    
    try {
      setError(null);
      const response = await fetch(`/api/news/article?url=${encodeURIComponent(article.link)}`);
      const data = await response.json();
      if (data.success) {
        setArticleDetail(data.article);
        
        // Cache the loaded detail
        try {
          localStorage.setItem(ARTICLE_DETAIL_CACHE_KEY, JSON.stringify(data.article));
        } catch { /* ignore */ }
      } else {
        setError(data.error || 'PARSE_FAILED');
      }
    } catch (err) {
      console.error('Failed to fetch article:', err);
      setError('NETWORK_ERROR');
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);


  // Cleanup: stop speech when component unmounts or page refreshes
  useEffect(() => {
    const handleBeforeUnload = () => {
      isSpeakingRef.current = false;
      stopCurrentAudio();
      window.speechSynthesis.cancel();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      handleBeforeUnload();
    };
  }, []);

  const handleSourceChange = (sourceId: string | null) => {
    if (loading) return;
    setSelectedSource(sourceId);
    setArticles([]); // Clear articles immediately when switching
    fetchNews(sourceId, true);
  };

  // Stop speech when going back and clear reading cache
  const handleBack = () => {
    stopSpeaking();
    setSelectedArticle(null);
    setArticleDetail(null);
    
    // Clear reading cache
    try {
      localStorage.removeItem('reading_article');
      localStorage.removeItem('reading_article_detail');
    } catch { /* ignore */ }
  };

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

  // Speak a specific paragraph or from start - using TTS service
  const startSpeaking = async (fromParagraph = 0) => {
    if (!articleDetail) return;
    
    // First stop any existing speech
    isSpeakingRef.current = false;
    stopCurrentAudio();
    window.speechSynthesis.cancel();

    // MOBILE FIX: Immediately trigger a silent, empty utterance to "wake up" the TTS engine
    // This must happen synchronously within the user's click event handler
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      const wakeUp = new SpeechSynthesisUtterance('');
      wakeUp.volume = 0;
      window.speechSynthesis.speak(wakeUp);
    }
    
    // Small delay to let previous loop exit
    await new Promise(r => setTimeout(r, 50));
    
    // Always load fresh settings to catch speed/voice changes
    let settings: AppSettings['tts'] | null;
    try {
      const appSettings = await getSettings();
      settings = appSettings.tts;
      setTtsSettings(settings); // Update state as well
    } catch {
      console.error('Failed to load TTS settings');
      settings = ttsSettings; // Fallback to state
      if (!settings) return;
    }
    
    console.log('Starting TTS with settings:', settings);
    
    // Build paragraphs array
    const paragraphs = [articleDetail.title, ...articleDetail.content.split('\n\n').map(p => getPlainText(p))].filter(p => p.trim().length > 0);
    paragraphsRef.current = paragraphs;
    
    console.log('Speaking', paragraphs.length, 'paragraphs from index', fromParagraph);
    
    // Set ref directly (state update is async and won't be ready for loop)
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setIsPaused(false);
    setCurrentTranslation(null);
    
    // Speak paragraphs sequentially
    for (let idx = fromParagraph; idx < paragraphs.length; idx++) {
      // Check if stopped (must check ref, not state)
      if (!isSpeakingRef.current) {
        console.log('Speaking stopped');
        break;
      }
      
      setCurrentParagraph(idx);
      const text = paragraphs[idx];
      console.log('Speaking paragraph', idx + 1, '/', paragraphs.length);
      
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
        } catch {
          // Ignore translation errors
        } finally {
          setTranslationLoading(false);
        }
      } else {
        setCurrentTranslation(null);
        setTranslationLoading(false);
      }
      
      try {
        // Use TTS service with full settings (supports Murf AI, ElevenLabs, etc.)
        const currentVolume = isMuted ? 0 : volume;
        await speakSentence(text, settings, { volume: currentVolume });
      } catch (err) {
        console.error('TTS error:', err);
        // Don't break on error - might just be interrupted
      }
    }
    
    // Clean up only if we weren't interrupted by another call
    if (isSpeakingRef.current) {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentParagraph(0);
    }
  };
  
  // Ref to track speaking state for async loop (manually managed)
  const isSpeakingRef = useRef(false);
  
  // Skip to next paragraph
  const skipToNextParagraph = () => {
    const nextIdx = currentParagraph + 1;
    if (nextIdx < paragraphsRef.current.length) {
      startSpeaking(nextIdx);
    } else {
      stopSpeaking();
    }
  };

  const pauseSpeaking = () => {
    // For browser TTS
    window.speechSynthesis.pause();
    // For custom audio
    pauseCurrentAudio();
    setIsPaused(true);
  };

  const resumeSpeaking = () => {
    // For browser TTS
    window.speechSynthesis.resume();
    // For custom audio
    resumeCurrentAudio();
    setIsPaused(false);
  };

  const stopSpeaking = () => {
    // CRITICAL: Set ref to false to stop async loop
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
    
    if (text && text.split(' ').length === 1) { // Single word only
      const range = selection?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      
      if (rect) {
        setSelectedWord(text);
        
        // Smart positioning: Check if there's space above
        const spaceAbove = rect.top;
        const placeBelow = spaceAbove < 320; // If less than 320px above, place below
        
        setTooltipPosition({
          x: rect.left + (rect.width / 2),
          y: placeBelow ? rect.bottom + 10 : rect.top - 10,
          placement: placeBelow ? 'bottom' : 'top'
        });
        setShowWordTooltip(false);
        setWordData(null);
        setQuickTranslation(null); // Reset quick translation
      }
    } else {
      setSelectedWord(null);
      setTooltipPosition(null);
      setShowWordTooltip(false);
      setQuickTranslation(null);
    }
  };
  
  // Quick meaning lookup (only Vietnamese translation)
  const [quickTranslation, setQuickTranslation] = useState<string | null>(null);
  const [loadingQuick, setLoadingQuick] = useState(false);

  const handleQuickLookup = async () => {
    if (!selectedWord) return;
    
    setLoadingQuick(true);
    setQuickTranslation(null);
    
    try {
      // 1. Check local DB first
      const savedWord = await getWordByText(selectedWord);
      
      if (savedWord) {
        // Use translation from saved word if available
        // Note: SavedWord doesn't duplicate the translation string directly, but we can look for it in cached Pronounciation if we stored it there?
        // Actually, for "quick translation" we usually want the simple string.
        // We can just re-translate quickly or scan meansings.
        // Let's scan meanings for a quick translation
        // const firstMeaning = savedWord.meanings[0]?.definitions[0]?.definition; // This is English
        // We don't store the simple VN translation on the root object.
        // So we might still need to translate if not cached somewhere else.
        // BUT, if we have cached translation in memory? no.
        // Let's just try to translate normally, OR check if we can get it from saved data?
        // Actually user request: "lay data những từ đã lưu ra trước" -> implies using the data.
        
        // If we want to be fast, we can see if we have definition translations stored? No.
        // Let's just stick to translateToVietnamese for this Simple button for now unless we add a field to SavedWord.
        // Wait, standard `translateToVietnamese` calls are cached? Not necessarily.
        // Let's assume for "Quick" basic translation we still call the service, BUT allow checking cache if we implement it.
        // Let's stick to service call for Quick button as it's just a string.
      }

      const translation = await translateToVietnamese(selectedWord);
      setQuickTranslation(translation || 'No translation found');
    } catch (error) {
      console.error('Quick lookup failed:', error);
      setQuickTranslation('Failed to translate');
    } finally {
      setLoadingQuick(false);
    }
  };

  // Lookup word definition (Study mode)
  const handleWordLookup = async () => {
    if (!selectedWord) return;
    
    setLoadingWord(true);
    setShowWordTooltip(true);
    
    try {
      // 1. Check local DB first
      const savedWord = await getWordByText(selectedWord);
      
      if (savedWord) {
        // Use cached data
        setWordData({
          word: savedWord.word,
          phonetics: [], // We use saved IPAs separately
          meanings: savedWord.meanings || [],
          license: { name: '', url: '' },
          sourceUrls: []
        } as DictionaryEntry);

        // Map saved data to state
        setVietnamesePron({
          vietnamesePronunciation: savedWord.vietnamesePronunciation,
          stressNote: savedWord.stressNote
        });
        setIsSaved(true);
        setTranslatedExamples(savedWord.examples || []);
        
        // Reconstruct definition translations map?
        // We don't strictly save this map, but we could try to re-process or just fetch missing updates.
        // For now, let's just use what we have. If user wants green text, we might need to re-translate or store it.
        // To ensure green text appears, we might need to re-run translation if it wasn't strictly stored as a map.
        // However, "savedWord" logic usually implies we have the content.
        // Let's re-run the translation logic for definitions to be safe for the UI display, 
        // OR better yet, if we saved it, we should trust it.
        // Since we didn't save the definition translations Map explicitly (only examples), 
        // we'll run the translation for definitions in background or just skip it for now?
        // User wants "lay data ... ra".
        
        // Let's load the main word data from local
        // but still fetch translations if missing to ensure UI looks good?
        // Or just lazy load them.
        
        // For simple approach: Load local data, then try to fill gaps if any.
        // But critically: Don't call lookupWord API if we have the word.
        
        // Fill IPAs
        // We need to pass these to the result?
        // Actually WordResult uses 'wordData' (DictionaryEntry).
        // It consumes 'ukIpa', 'usIpa', etc. from props passed to it?
        // No, in the tooltip we render it manually.
        // We use 'wordData' object.
        
        // Wait, the tooltip jsx uses:
        // phonetics.ukIpa (extracted from wordData)
        // So we need to put IPAs into wordData or handle them separately.
        
        // Issue: savedWord stores ukIpa/usIpa flat, but DictionaryEntry has them in 'phonetics' array.
        // We need to reconstruct a DictionaryEntry that resembles the structure for 'extractPhonetics' to work,
        // OR modify tooltip to look at 'savedWord' logic.
        // Currently tooltip uses `extractPhonetics(wordData)`.
        
        // Let's fake the phonetics in wordData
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

        // Translations map
        // Since we don't save this map, let's quickly re-generate it typically or just accept it might be empty initially.
        // Or we can just run the translation service in parallel (it's cheap/cached likely).
        // Let's run translation just for definitions to keep the UI "green" consistent
        setLoadingWord(false); // Show immediately
        
        // Background fetch for translations if needed
        const translations = new Map<string, string>();
        for (const meaning of savedWord.meanings.slice(0, 3)) {
          const firstDef = meaning.definitions[0]?.definition;
          if (firstDef) {
             translateToVietnamese(firstDef).then(t => {
               if (t) setDefinitionTranslations(prev => new Map(prev).set(firstDef, t));
             });
          }
        }
        return;
      }
      
      // 2. Fetch from API if not saved
      const result = await lookupWord(selectedWord);
      if (result.success && result.data) {
        setWordData(result.data);
        
        // Get Vietnamese pronunciation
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
            
            // Cache the pronunciation
            if (vnPron) {
              cachePronunciation(selectedWord, vnPron);
            }
          } catch (err) {
            console.error('Vietnamese pronunciation failed:', err);
          }
        }

        // Translate definitions
        const translations = new Map<string, string>();
        for (const meaning of result.data.meanings.slice(0, 3)) {
          const firstDef = meaning.definitions[0]?.definition;
          if (firstDef) {
            const translation = await translateToVietnamese(firstDef);
            if (translation) {
              translations.set(firstDef, translation);
            }
          }
        }
        setDefinitionTranslations(translations);

        // Translate examples
        const examples = extractExamplesFromEntry(result.data);
        const translatedExs: ExampleSentence[] = [];
        
        // Parallel translation for examples (limit to 3)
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

        // Check if saved
        const saved = await isWordSaved(selectedWord);
        setIsSaved(saved);
      }
    } catch (error) {
      console.error('Word lookup failed:', error);
    } finally {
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
      if (success) {
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Failed to save word:', err);
    } finally {
      setSaving(false);
    }
  };
  
  // Close tooltip
  const closeTooltip = useCallback(() => {
    setSelectedWord(null);
    setTooltipPosition(null);
    setShowWordTooltip(false);
    setWordData(null);
    setVietnamesePron(null);
  }, []);

  // Handle click outside to close tooltip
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


  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('vi-VN', { 
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Article detail view
  if (selectedArticle) {
    return (
      <div className="min-h-screen relative">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-950/20 via-gray-950 to-gray-950" />
        
        {/* Fixed Sticky Header - outside scroll container */}
        <div className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800/50">
          <div className="max-w-3xl mx-auto py-3 px-4 flex items-center justify-between gap-2">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
              <span className="font-medium hidden sm:inline">Back</span>
            </button>
            
            {/* TTS Controls */}
            {articleDetail && (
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
                
                {/* Volume Control - Only show when speaking */}
                {articleDetail && (isSpeaking || isPaused) && (
                  <div className="relative flex items-center gap-1">
                    <button
                      onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                      className="flex items-center gap-1 px-2.5 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                      title="Volume Control"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX size={16} className="text-red-400" />
                      ) : volume < 0.5 ? (
                        <Volume2 size={16} className="opacity-60" />
                      ) : (
                        <Volume2 size={16} />
                      )}
                      <span className="text-xs hidden sm:inline">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
                    </button>
                    
                    {/* Volume Slider Tooltip */}
                    {showVolumeSlider && (
                      <div 
                        className="absolute left-0 top-full mt-1 z-10 bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl flex flex-col items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Mute Button Inside Tooltip */}
                        <button
                          onClick={() => setIsMuted(!isMuted)}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title={isMuted ? 'Unmute' : 'Mute'}
                        >
                          {isMuted ? (
                            <VolumeX size={20} className="text-red-400" />
                          ) : (
                            <Volume2 size={20} className="text-violet-400" />
                          )}
                        </button>
                        
                        {/* Volume Slider */}
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={Math.round(volume * 100)}
                          onChange={(e) => {
                            const newVolume = parseInt(e.target.value) / 100;
                            setVolume(newVolume);
                            if (newVolume > 0 && isMuted) setIsMuted(false);
                          }}
                          className="w-24 sm:w-32 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${volume * 100}%, #4b5563 ${volume * 100}%, #4b5563 100%)`
                          }}
                        />
                        <span className="text-xs text-gray-400">{Math.round(volume * 100)}%</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Auto-translate toggle - separate from TTS controls */}
            {articleDetail && (
              <div className="flex items-center gap-1 bg-gray-800/50 px-2 py-1.5 rounded-lg">
                <Languages size={14} className="text-gray-400" />
                <span className="text-xs text-gray-400 hidden sm:inline">VI</span>
                <button
                  onClick={() => setAutoTranslate(!autoTranslate)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    autoTranslate ? 'bg-blue-600' : 'bg-gray-600'
                  }`}
                  title={autoTranslate ? 'Tắt dịch tự động' : 'Bật dịch tự động sang tiếng Việt'}
                >
                  <span 
                    className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      autoTranslate ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
            
            <a
              href={selectedArticle.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors"
            >
              <ExternalLink size={16} />
              <span className="text-sm hidden sm:inline">Original</span>
            </a>
          </div>

        {/* Edge Neural is now default - no need for TTS recommendation banner */}
        </div>

        {/* Article content container */}
        <div className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
          {/* Article content */}
          <article className="bg-gray-900/60 backdrop-blur-sm border border-gray-800/50 rounded-2xl overflow-hidden">
            {/* Loading state */}
            {loadingDetail && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                <p className="text-gray-400">Loading article...</p>
              </div>
            )}

            {/* Article loaded */}
            {!loadingDetail && articleDetail && (
              <>
                {/* Image */}
                {(articleDetail.imageUrl || selectedArticle.imageUrl) && (
                  <div className="w-full h-64 md:h-80 bg-gray-800">
                    <img
                      src={articleDetail.imageUrl || selectedArticle.imageUrl}
                      alt={articleDetail.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                <div className="p-6 space-y-4">
                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="px-3 py-1 bg-violet-500/20 text-violet-400 rounded-full font-medium">
                      {articleDetail.source}
                    </span>
                    {articleDetail.author && (
                      <span className="text-gray-400">by {articleDetail.author}</span>
                    )}
                    {articleDetail.pubDate && (
                      <span className="flex items-center gap-1 text-gray-500">
                        <Clock size={14} />
                        {formatDate(articleDetail.pubDate)}
                      </span>
                    )}
                  </div>
                  
                  {/* Title - clickable to speak, highlights when speaking */}
                  <div className="flex items-start gap-2 group mb-4">
                    <button
                      onClick={() => startSpeaking(0)}
                      className="flex-shrink-0 mt-2 text-violet-400 hover:text-violet-300 transition-colors"
                      title="Play"
                    >
                      <PlayCircle size={24} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <h1 
                        className={`text-2xl md:text-3xl font-bold text-white leading-tight break-words transition-colors ${isSpeaking && currentParagraph === 0 ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded' : ''}`}
                      >
                        {articleDetail.title || selectedArticle.title}
                      </h1>
                      {/* Translation for title */}
                      {isSpeaking && currentParagraph === 0 && autoTranslate && (
                        <div className="text-blue-300 text-base italic mt-2 -mx-2 px-2 py-2 bg-blue-900/20 rounded border-l-2 border-blue-500">
                          {translationLoading ? (
                            <span className="flex items-center gap-2">
                              <Loader2 size={14} className="animate-spin" />
                              Translating to Vietnamese...
                            </span>
                          ) : currentTranslation ? (
                            <span>🇻🇳 {currentTranslation}</span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Content with markdown styling - click to speak from position */}
                  <div className="space-y-4" onMouseUp={handleTextSelection} onTouchEnd={handleTextSelection}>
                    {articleDetail.content.split('\n\n').map((paragraph, idx) => {
                      // idx + 1 because title is paragraph 0
                      const paragraphIndex = idx + 1;
                      const isCurrentParagraph = isSpeaking && currentParagraph === paragraphIndex;
                      
                      // Check if it's a heading (## or ###)
                      if (paragraph.startsWith('## ')) {
                        return (
                          <div 
                            key={idx}
                            ref={el => { paragraphRefs.current[paragraphIndex] = el; }}
                            className="flex items-start gap-2 group mt-6 mb-2"
                          >
                            <button
                              onClick={() => startSpeaking(paragraphIndex)}
                              className="flex-shrink-0 mt-1.5 text-violet-400 hover:text-violet-300 transition-colors"
                              title="Play"
                            >
                              <PlayCircle size={20} />
                            </button>
                            <h2
                              className={`flex-1 min-w-0 text-xl md:text-2xl font-bold text-violet-300 break-words transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                            >
                              {paragraph.replace('## ', '')}
                            </h2>
                          </div>
                        );
                      }
                      if (paragraph.startsWith('### ')) {
                        return (
                          <div 
                            key={idx}
                            ref={el => { paragraphRefs.current[paragraphIndex] = el; }}
                            className="flex items-start gap-2 group mt-4 mb-2"
                          >
                            <button
                              onClick={() => startSpeaking(paragraphIndex)}
                              className="flex-shrink-0 mt-1 text-violet-400 hover:text-violet-300 transition-colors"
                              title="Play"
                            >
                              <PlayCircle size={18} />
                            </button>
                            <h3
                              className={`flex-1 min-w-0 text-lg md:text-xl font-semibold text-violet-200 break-words transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                            >
                              {paragraph.replace('### ', '')}
                            </h3>
                          </div>
                        );
                      }
                      if (paragraph.startsWith('#### ')) {
                        return (
                          <div 
                            key={idx}
                            ref={el => { paragraphRefs.current[paragraphIndex] = el; }}
                            className="flex items-start gap-2 group mt-3 mb-1"
                          >
                            <button
                              onClick={() => startSpeaking(paragraphIndex)}
                              className="flex-shrink-0 mt-0.5 text-violet-400 hover:text-violet-300 transition-colors"
                              title="Play"
                            >
                              <PlayCircle size={16} />
                            </button>
                            <h4
                              className={`flex-1 min-w-0 text-base md:text-lg font-semibold text-gray-200 break-words transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                            >
                              {paragraph.replace('#### ', '')}
                            </h4>
                          </div>
                        );
                      }
                      
                      // Regular paragraph - render bold text
                      const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
                      return (
                        <div 
                          key={idx}
                          ref={el => { paragraphRefs.current[paragraphIndex] = el; }}
                          className="flex items-start gap-2 group"
                        >
                          <button
                            onClick={() => startSpeaking(paragraphIndex)}
                            className="flex-shrink-0 mt-1.5 text-gray-500 hover:text-violet-400 transition-colors"
                            title="Play"
                          >
                            <PlayCircle size={18} />
                          </button>
                          <div className="flex-1 min-w-0">
                            <p 
                              className={`text-gray-300 text-base md:text-lg leading-relaxed break-words transition-colors select-none ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded text-white' : ''}`}
                            >
                              {parts.map((part, i) => {
                                const isBold = part.startsWith('**') && part.endsWith('**');
                                const textContent = isBold ? part.slice(2, -2) : part;
                                
                                // Split by spaces but preserve them for layout
                                const words = textContent.split(/(\s+)/);
                                
                                return (
                                  <span key={i} className={isBold ? "text-white font-semibold" : ""}>
                                    {words.map((word, wIdx) => {
                                      // If it's just whitespace, render it as is
                                      if (word.match(/^\s+$/)) return <span key={wIdx}>{word}</span>;
                                      
                                      // Render clickable word
                                      return (
                                        <span 
                                          key={wIdx}
                                          className="cursor-pointer hover:bg-violet-500/20 hover:text-violet-300 active:bg-violet-500/40 rounded px-0.5 -mx-0.5 transition-colors"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            // Handle click
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            const cleanWord = word.replace(/[.,!?;:()"']/g, '');
                                            if (cleanWord) {
                                              setSelectedWord(cleanWord);
                                              setTooltipPosition({
                                                x: rect.left + (rect.width / 2),
                                                y: rect.top - 10
                                              });
                                              setShowWordTooltip(false); // Reset to show the small "Quick/Study" options first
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
                            {/* Show Vietnamese translation below highlighted paragraph */}
                            {isCurrentParagraph && autoTranslate && (
                              <div className="text-blue-300 text-base italic mt-2 -mx-2 px-2 py-2 bg-blue-900/20 rounded border-l-2 border-blue-500">
                                {translationLoading ? (
                                  <span className="flex items-center gap-2">
                                    <Loader2 size={14} className="animate-spin" />
                                    Translating to Vietnamese...
                                  </span>
                                ) : currentTranslation ? (
                                  <span>🇻🇳 {currentTranslation}</span>
                                ) : null}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Footer */}
                  <div className="pt-6 border-t border-gray-800">
                    <a
                      href={selectedArticle.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium rounded-xl transition-all duration-300 hover:scale-105"
                    >
                      <span>Read on {articleDetail.source}</span>
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>
              </>
            )}

            {/* Error state - show basic info */}
            {!loadingDetail && !articleDetail && (
              <div className="p-6 space-y-6 text-center">
                <h1 className="text-2xl font-bold text-white max-w-2xl mx-auto">
                  {selectedArticle.title}
                </h1>
                <div className="bg-slate-900/50 rounded-2xl p-8 border border-slate-800">
                  <p className="text-slate-400 mb-2">
                    Unable to load article content.
                  </p>
                  {error && <p className="text-red-400/60 text-xs mb-6 font-mono uppercase tracking-widest">Error: {error}</p>}
                  
                  <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
                    <a
                      href={selectedArticle.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors w-full sm:w-auto justify-center"
                    >
                      <ExternalLink size={18} />
                      <span>Read Original</span>
                    </a>
                    
                    <button
                      onClick={() => fetchArticleDetail(selectedArticle)}
                      className="inline-flex items-center gap-2 px-6 py-3 border border-slate-700 hover:bg-slate-800 text-white rounded-xl transition-colors w-full sm:w-auto justify-center"
                    >
                      <span>Try Again</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Word Lookup Tooltip - rendered via portal at body level */}
            {tooltipPosition && selectedWord && typeof window !== 'undefined' && createPortal(
              <div
                ref={tooltipRef}
                style={{
                  position: 'fixed',
                  left: (window.innerWidth < 768 && showWordTooltip) ? '50%' : `${tooltipPosition.x}px`,
                  top: (window.innerWidth < 768 && showWordTooltip) ? '50%' : `${tooltipPosition.y}px`,
                  transform: (window.innerWidth < 768 && showWordTooltip) 
                    ? 'translate(-50%, -50%)' // Center on screen for mobile study mode
                    : tooltipPosition.placement === 'bottom' 
                      ? 'translate(-50%, 0)' // Place below
                      : 'translate(-50%, -100%)', // Normal position above word
                  zIndex: 9999,
                  width: (window.innerWidth < 768 && showWordTooltip) ? '95vw' : 'auto',
                  maxWidth: '100vw'
                }}
              >
                {!showWordTooltip ? (
                  <div className="flex flex-col gap-2 p-2 bg-gray-900/95 backdrop-blur-xl border border-violet-500/20 rounded-xl shadow-2xl">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-gray-800">
                      <span className="text-sm font-bold text-white max-w-[150px] truncate">{selectedWord}</span>
                      <button onClick={closeTooltip} className="text-gray-500 hover:text-white">
                        <X size={14} />
                      </button>
                    </div>

                    {/* Quick Translation Result */}
                    {quickTranslation && (
                      <div className="px-2 py-1 mb-1">
                        <p className="text-emerald-400 font-medium text-lg">{quickTranslation}</p>
                      </div>
                    )}

                    <div className="flex gap-2">
                       {/* Quick Meaning Button */}
                       <button
                        onClick={handleQuickLookup}
                        disabled={loadingQuick}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all text-xs font-semibold"
                        title="Chỉ hiện nghĩa tiếng Việt"
                      >
                         {loadingQuick ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} fill="currentColor" />}
                         Nhanh
                      </button>

                      {/* Full Study Button */}
                      <button
                        onClick={handleWordLookup}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all text-xs font-semibold"
                        title="Tra đầy đủ (Phát âm, Ví dụ...)"
                      >
                         <BookOpen size={14} />
                         Study
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-900/95 backdrop-blur-xl border-2 border-violet-500/30 rounded-2xl shadow-2xl shadow-violet-500/20 max-w-md w-[90vw] overflow-hidden">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border-b border-violet-500/20">
                      <h3 className="text-xl font-bold text-white">{selectedWord}</h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSave}
                          disabled={saving || isSaved}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isSaved 
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                              : 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/25'
                          }`}
                        >
                          {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                          {isSaved ? 'Saved' : 'Save Word'}
                        </button>
                        <button onClick={closeTooltip} className="text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-lg p-1.5">
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                    <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar">
                      {loadingWord ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="animate-spin text-violet-400" size={24} />
                        </div>
                      ) : wordData ? (
                        <div className="space-y-4">
                          {(() => {
                            const phonetics = extractPhonetics(wordData);
                            return (phonetics.ukIpa || phonetics.usIpa) && (
                              <div className="space-y-2">
                                <div className="flex gap-2">
                                  {phonetics.ukIpa && (
                                    <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-3 py-2 border border-violet-500/20">
                                      <span className="text-violet-300 font-mono text-sm">🇬🇧 {phonetics.ukIpa}</span>
                                      {phonetics.ukAudioUrl && (
                                        <button
                                          onClick={() => playURL(phonetics.ukAudioUrl!)}
                                          className="text-violet-400 hover:text-violet-300 transition-colors"
                                        >
                                          <Volume2 size={16} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                  {phonetics.usIpa && (
                                    <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-3 py-2 border border-violet-500/20">
                                      <span className="text-violet-300 font-mono text-sm">�� {phonetics.usIpa}</span>
                                      {phonetics.usAudioUrl && (
                                        <button
                                          onClick={() => playURL(phonetics.usAudioUrl!)}
                                          className="text-violet-400 hover:text-violet-300 transition-colors"
                                        >
                                          <Volume2 size={16} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                                {/* Vietnamese Pronunciation */}
                                {vietnamesePron?.vietnamesePronunciation && (
                                  <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-lg p-3">
                                    <div className="text-xs font-bold text-fuchsia-400 mb-1">�� Vietnamese Pronunciation</div>
                                    <div className="text-fuchsia-200 font-mono text-lg">{vietnamesePron.vietnamesePronunciation}</div>
                                    {vietnamesePron.stressNote && (
                                      <div className="text-fuchsia-300/70 text-xs mt-1 italic">({vietnamesePron.stressNote})</div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          {wordData.meanings.slice(0, 2).map((meaning, idx) => (
                            <div key={idx} className="space-y-2.5">
                              <div className="inline-block text-xs uppercase text-violet-400 font-bold bg-violet-500/20 px-2.5 py-1 rounded-md">
                                {meaning.partOfSpeech}
                              </div>
                              <ul className="space-y-2">
                                {meaning.definitions.slice(0, 2).map((def, defIdx) => {
                                  const translation = definitionTranslations.get(def.definition);
                                  return (
                                    <li key={defIdx} className="text-sm text-gray-200 leading-relaxed pl-4 border-l-2 border-violet-500/30">
                                      <p>{def.definition}</p>
                                      {translation && (
                                        <p className="text-emerald-400 mt-1 font-medium">→ {translation}</p>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}
                          {translatedExamples.length > 0 && (
                            <div className="space-y-2.5 bg-emerald-500/5 rounded-lg p-3 border border-emerald-500/20">
                              <div className="text-xs uppercase text-emerald-400 font-bold">💡 Examples</div>
                              <ul className="space-y-3">
                                {translatedExamples.slice(0, 2).map((example, idx) => (
                                  <li key={idx} className="space-y-1">
                                    <p className="text-sm text-gray-300 italic leading-relaxed">&ldquo;{example.text}&rdquo;</p>
                                    {example.vietnameseTranslation && (
                                      <p className="text-xs text-emerald-400/90 pl-2 border-l border-emerald-500/30">
                                        {example.vietnameseTranslation}
                                      </p>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-400 text-sm text-center py-4">Word not found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>,
              document.body
            )}
          </article>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-950/20 via-gray-950 to-gray-950" />

      <div className="relative space-y-6 pt-4">
        {/* Back Button */}
        <div className="px-4">
          <Link 
            href="/reading" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Reading</span>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-full backdrop-blur-sm border border-violet-500/20">
            <Newspaper className="text-violet-400" size={28} />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold gradient-text">
            Today&apos;s News
          </h1>
          
          <p className="text-gray-400 max-w-md mx-auto">
            Read English news from Vietnam to improve your reading skills
          </p>
        </div>

        {/* Source Filter */}
        <div className="flex flex-col items-center gap-4 px-4">
          {/* Source Tabs */}
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => handleSourceChange(null)}
              disabled={loading}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !selectedSource
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              All Sources
            </button>
            
            {/* Default Sources */}
            {sources
              .filter(s => !hiddenDefaultIds.includes(s.id))
              .map((source) => (
              <div key={source.id} className="relative group">
                <button
                  onClick={() => handleSourceChange(source.id)}
                  disabled={loading}
                  className={`pr-8 pl-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedSource === source.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {source.name.split(' ')[0]}
                </button>
                <button
                  onClick={(e) => handleDeleteSource(e, source.id)}
                  disabled={loading}
                  className={`absolute right-1 top-1/2 -translate-y-1/2 p-1.5 bg-gray-700/50 hover:bg-red-500/80 rounded-full text-gray-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all ${loading ? 'cursor-not-allowed' : ''}`}
                  title="Remove source"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            
            {/* Custom Sources */}
            {customSources.map((source) => (
              <div key={source.id} className="relative group">
                <button
                  onClick={() => handleSourceChange(source.id)}
                  disabled={loading}
                  className={`pr-8 pl-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedSource === source.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {source.name.slice(0, 15)}{source.name.length > 15 ? '...' : ''}
                </button>
                <button
                  onClick={(e) => handleDeleteSource(e, source.id)}
                  disabled={loading}
                  className={`absolute right-1 top-1/2 -translate-y-1/2 p-1.5 bg-gray-700/50 hover:bg-red-500/80 rounded-full text-gray-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all ${loading ? 'cursor-not-allowed' : ''}`}
                  title="Remove source"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            
            {/* Add Source Button */}
            <button
              onClick={() => setShowAddSource(true)}
              disabled={loading}
              className={`px-3 py-2 rounded-full bg-gray-800/50 text-violet-400 border border-violet-500/30 hover:bg-violet-500/10 hover:text-violet-300 transition-all flex items-center gap-1 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Add News Source"
            >
              <Plus size={16} />
            </button>
            
            {/* Controls */}
            <div className="flex items-center gap-2 pl-2 border-l border-gray-700/50">
              <button
                onClick={() => fetchNews(selectedSource, true)}
                disabled={loading}
                className="p-2 rounded-full text-sm font-medium bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white transition-all disabled:opacity-50"
                title="Refresh"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              </button>
              
              {(customSources.length > 0 || hiddenDefaultIds.length > 0) && (
                <button
                  onClick={handleResetSources}
                  disabled={loading}
                  className={`p-2 rounded-full text-sm font-medium bg-gray-800/50 text-gray-400 hover:bg-red-900/30 hover:text-red-400 transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title="Reset to defaults"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Add Source Modal */}
        {showAddSource && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddSource(false)}>
            <div className="bg-gray-900 border border-violet-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl shadow-violet-500/10" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Plus size={20} className="text-violet-400" />
                Add News Source
              </h2>
              
              <div className="space-y-4">
                {/* Warning */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex gap-3 text-sm">
                  <AlertTriangle className="text-amber-400 shrink-0" size={18} />
                  <p className="text-amber-200/80">
                    Recommended: <strong>Vietnamese-English</strong> sites (e.g., Saigoneer) or <strong>free international</strong> news (e.g., Reuters).
                    <br />
                    Note: Paid sites like <strong>CNN, BBC, NYT</strong> may block access.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Website URL</label>
                  <input
                    type="url"
                    placeholder="example.com"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                  />
                </div>

                {addSourceError && (
                  <p className="text-red-400 text-sm">{addSourceError}</p>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowAddSource(false)}
                    className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddSource}
                    disabled={addingSource || !newSourceUrl}
                    className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {addingSource ? <Loader2 size={16} className="animate-spin" /> : 'Add Source'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            <p className="text-gray-400">Loading news from all sources...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => fetchNews(selectedSource)}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Articles Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4">
            {articles.map((article) => (
              <button
                key={article.id}
                onClick={() => fetchArticleDetail(article)}
                className="group relative overflow-hidden bg-gray-900/60 backdrop-blur-sm border border-gray-800/50 rounded-xl text-left transition-all duration-300 hover:border-violet-500/50 hover:bg-gray-800/60 hover:scale-[1.01]"
              >
                <div className="flex gap-4 p-4">
                  {/* Thumbnail */}
                  <div className="flex-shrink-0 w-24 h-24 md:w-32 md:h-32 bg-gray-800 rounded-lg overflow-hidden">
                    {article.imageUrl ? (
                      <img
                        src={article.imageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          if (target.parentElement) {
                            target.parentElement.innerHTML = `<div class="flex items-center justify-center w-full h-full"><span class="text-2xl font-bold text-violet-400">${article.source.charAt(0)}</span></div>`;
                          }
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full">
                        <span className="text-2xl font-bold text-violet-400">
                          {article.source.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-violet-400 font-medium">
                        {article.source.split(' ')[0]}
                      </span>
                    </div>
                    
                    <h3 className="text-sm md:text-base font-semibold text-white group-hover:text-violet-300 transition-colors line-clamp-3">
                      {article.title}
                    </h3>
                    
                    {article.description && (
                      <p className="text-xs md:text-sm text-gray-400 line-clamp-2">
                        {article.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && articles.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">No articles found</p>
            <button
              onClick={() => fetchNews(null, true)}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
            >
              Load All Sources
            </button>
          </div>
        )}

        {/* Footer actions */}
        {!loading && !error && articles.length > 0 && (
          <div className="flex flex-col items-center gap-3 py-6">
            <p className="text-sm text-gray-500">
              Showing {articles.length} articles from {selectedSource ? sources.find(s => s.id === selectedSource)?.name || 'selected source' : 'all sources'}
            </p>
            <button
              onClick={() => fetchNews(selectedSource, true)}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              <span>Refresh News</span>
            </button>
          </div>
        )}

        {/* Tips */}
        <div className="text-center pb-8 pt-4">
          <p className="text-xs text-gray-500">
            💡 Click on an article to read the full content in English
          </p>
        </div>
      </div>
    </div>
  );
}
