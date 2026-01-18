'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { NewsArticle, ArticleDetail, NewsSite } from '@/data/newsData';
import { 
  Newspaper, Loader2, X, Plus, AlertTriangle, 
  RefreshCw, RotateCcw, ArrowLeft,
} from 'lucide-react';
import ArticleReader from '@/components/reading/ArticleReader';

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




  const handleSourceChange = (sourceId: string | null) => {
    if (loading) return;
    setSelectedSource(sourceId);
    setArticles([]); // Clear articles immediately when switching
    fetchNews(sourceId, true);
  };

  // Stop speech when going back and clear reading cache
  const handleBack = useCallback(() => {
    setSelectedArticle(null);
    setArticleDetail(null);
    
    // Clear reading cache
    try {
      localStorage.removeItem('reading_article');
      localStorage.removeItem('reading_article_detail');
    } catch { /* ignore */ }
  }, []);

  // Article detail view
  if (selectedArticle) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 overflow-y-auto">
        <ArticleReader
          title={articleDetail?.title || selectedArticle.title}
          content={articleDetail?.content || ''}
          source={articleDetail?.source || selectedArticle.source}
          author={articleDetail?.author}
          pubDate={articleDetail?.pubDate || selectedArticle.pubDate}
          imageUrl={articleDetail?.imageUrl || selectedArticle.imageUrl}
          fallbackImageUrl={selectedArticle.imageUrl}
          link={selectedArticle.link}
          onBack={handleBack}
          isLoading={loadingDetail}
          imageLoadDelay={0}
        />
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
