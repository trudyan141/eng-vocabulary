'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { NewsArticle, ArticleDetail, NewsSite } from '@/data/newsData';
import { ExternalLink, Newspaper, Loader2, RefreshCw, Clock, ArrowLeft, Volume2, VolumeX, Pause, Play, SkipForward, Languages } from 'lucide-react';
import { getSettings } from '@/services/storage';
import { speakSentence, stopCurrentAudio } from '@/services/tts';
import { AppSettings } from '@/types';

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [sources, setSources] = useState<NewsSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  
  // Article detail state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
  // Text-to-speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentParagraph, setCurrentParagraph] = useState(0);
  const [ttsSettings, setTtsSettings] = useState<AppSettings['tts'] | null>(null);
  const paragraphsRef = useRef<string[]>([]);
  
  // Auto-translate state
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [currentTranslation, setCurrentTranslation] = useState<string | null>(null);
  const [translationLoading, setTranslationLoading] = useState(false);

  // Load TTS settings
  useEffect(() => {
    const loadTtsSettings = async () => {
      try {
        const settings = await getSettings();
        setTtsSettings(settings.tts);
      } catch {
        // Use defaults
      }
    };
    loadTtsSettings();
  }, []);
  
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
      const url = sourceId ? `/api/news?source=${sourceId}` : '/api/news';
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setArticles(data.articles);
        if (data.sources) {
          setSources(data.sources);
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
  }, []);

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
      const response = await fetch(`/api/news/article?url=${encodeURIComponent(article.link)}`);
      const data = await response.json();
      if (data.success) {
        setArticleDetail(data.article);
        
        // Cache the loaded detail
        try {
          localStorage.setItem(ARTICLE_DETAIL_CACHE_KEY, JSON.stringify(data.article));
        } catch { /* ignore */ }
      }
    } catch (err) {
      console.error('Failed to fetch article:', err);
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
    setSelectedSource(sourceId);
    fetchNews(sourceId);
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
    
    // Small delay to let previous loop exit
    await new Promise(r => setTimeout(r, 50));
    
    // Load settings if not available
    let settings = ttsSettings;
    if (!settings) {
      try {
        const appSettings = await getSettings();
        settings = appSettings.tts;
        setTtsSettings(settings);
      } catch {
        console.error('Failed to load TTS settings');
        return;
      }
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
        await speakSentence(text, settings);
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
    setIsPaused(true);
  };

  const resumeSpeaking = () => {
    // For browser TTS
    window.speechSynthesis.resume();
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
                      <VolumeX size={18} />
                    </button>
                    <span className="text-xs text-gray-400 hidden sm:inline ml-1">
                      {currentParagraph + 1}/{paragraphsRef.current.length || '?'}
                    </span>
                  </>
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
                  <h1 
                    onClick={() => startSpeaking(0)}
                    className={`text-2xl md:text-3xl font-bold text-white leading-tight cursor-pointer hover:text-violet-200 transition-colors ${isSpeaking && currentParagraph === 0 ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded' : ''}`}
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
                  
                  {/* Content with markdown styling - click to speak from position */}
                  <div className="space-y-4">
                    {articleDetail.content.split('\n\n').map((paragraph, idx) => {
                      // idx + 1 because title is paragraph 0
                      const paragraphIndex = idx + 1;
                      const isCurrentParagraph = isSpeaking && currentParagraph === paragraphIndex;
                      
                      // Check if it's a heading (## or ###)
                      if (paragraph.startsWith('## ')) {
                        return (
                          <h2 
                            key={idx} 
                            onClick={() => startSpeaking(paragraphIndex)}
                            className={`text-xl md:text-2xl font-bold text-violet-300 mt-6 mb-2 cursor-pointer hover:text-violet-200 transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                          >
                            {paragraph.replace('## ', '')}
                          </h2>
                        );
                      }
                      if (paragraph.startsWith('### ')) {
                        return (
                          <h3 
                            key={idx}
                            onClick={() => startSpeaking(paragraphIndex)}
                            className={`text-lg md:text-xl font-semibold text-violet-200 mt-4 mb-2 cursor-pointer hover:text-violet-100 transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                          >
                            {paragraph.replace('### ', '')}
                          </h3>
                        );
                      }
                      if (paragraph.startsWith('#### ')) {
                        return (
                          <h4 
                            key={idx}
                            onClick={() => startSpeaking(paragraphIndex)} 
                            className={`text-base md:text-lg font-semibold text-gray-200 mt-3 mb-1 cursor-pointer hover:text-white transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 rounded' : ''}`}
                          >
                            {paragraph.replace('#### ', '')}
                          </h4>
                        );
                      }
                      
                      // Regular paragraph - render bold text
                      const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
                      return (
                        <div key={idx}>
                          <p 
                            onClick={() => startSpeaking(paragraphIndex)}
                            className={`text-gray-300 text-lg leading-relaxed cursor-pointer hover:text-white transition-colors ${isCurrentParagraph ? 'bg-violet-900/30 -mx-2 px-2 py-1 rounded text-white' : ''}`}
                          >
                            {parts.map((part, i) => {
                              if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
                              }
                              return part;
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
              <div className="p-6 space-y-4">
                <h1 className="text-2xl font-bold text-white">
                  {selectedArticle.title}
                </h1>
                <p className="text-gray-400">
                  Unable to load article content. Please visit the original page.
                </p>
                <a
                  href={selectedArticle.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors"
                >
                  <span>Read original article</span>
                  <ExternalLink size={18} />
                </a>
              </div>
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

      <div className="relative space-y-6 pt-8">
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
        <div className="flex flex-wrap justify-center gap-2 px-4">
          <button
            onClick={() => handleSourceChange(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              !selectedSource
                ? 'bg-violet-600 text-white'
                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
            }`}
          >
            All Sources
          </button>
          {sources.map((source) => (
            <button
              key={source.id}
              onClick={() => handleSourceChange(source.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedSource === source.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`}
            >
              {source.name.split(' ')[0]}
            </button>
          ))}
          
          <button
            onClick={() => fetchNews(selectedSource)}
            disabled={loading}
            className="px-4 py-2 rounded-full text-sm font-medium bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white transition-all disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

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
