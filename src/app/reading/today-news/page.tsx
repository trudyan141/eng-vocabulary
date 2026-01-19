'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { NewsArticle, ArticleDetail, NewsSite, newsSites } from '@/data/newsData';
import { 
  Newspaper, Loader2, X, Plus, AlertTriangle, 
  RefreshCw, RotateCcw, ArrowLeft,
} from 'lucide-react';
import ArticleReader from '@/components/reading/ArticleReader';

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  // const [sources, setSources] = useState<NewsSite[]>([]); // Removed unused state
  const [customSources, setCustomSources] = useState<NewsSite[]>([]); // User added sources
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  
  // Add Source Modal State
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [addingSource, setAddingSource] = useState(false);
  const [addSourceError, setAddSourceError] = useState<string | null>(null);

  // Load custom sources from storage
  useEffect(() => {
    const savedCustom = localStorage.getItem('custom_news_sources');
    
    if (savedCustom) {
      try {
        const parsed = JSON.parse(savedCustom);
        setCustomSources(parsed);
      } catch { /* ignore */ }
    } else {
        // First time load: START EMPTY as requested
        // No defaults loaded automatically
        setCustomSources([]);
    }
    setLoading(false); // Stop initial loading since we have no sources to fetch initially
  }, []);

  // Save custom sources
  const saveCustomSources = (newSources: NewsSite[]) => {
    setCustomSources(newSources);
    localStorage.setItem('custom_news_sources', JSON.stringify(newSources));
  };
  
  const handleAddSource = async (urlOverride?: string, nameOverride?: string, idOverride?: string, imageOverride?: string) => {
    const urlToAdd = urlOverride || newSourceUrl;
    if (!urlToAdd) return;
    
    // Check if already exists
    if (customSources.some(s => s.url === urlToAdd || (idOverride && s.id === idOverride))) {
      setAddSourceError('This source is already added.');
      return;
    }

    // Basic URL validation
    let url = urlToAdd.trim();
    if (!url.startsWith('http')) {
      url = 'https://' + url;
    }
    
    setAddingSource(true);
    setAddSourceError(null);
    
    try {
      if (idOverride) {
        // Adding a "Suggested" source (Pre-defined)
        const newSite: NewsSite = {
          id: idOverride,
          name: nameOverride || 'News Source',
          description: '',
          url: url,
          imageUrl: imageOverride || '',
        };
        
        const updated = [...customSources, newSite];
        saveCustomSources(updated);
        setShowAddSource(false);
        setNewSourceUrl('');
        // Trigger fetch for this new source
        fetchNews(null, true, updated);
      } else {
        // Adding a completely custom URL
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
          fetchNews(null, true, updated);
        } else {
          setAddSourceError(data.error || 'Failed to fetch site info');
        }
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
      const updated = customSources.filter(s => s.id !== id);
      saveCustomSources(updated);
      
      if (selectedSource === id) {
        setSelectedSource(null);
        fetchNews(null, true, updated);
      } else {
         fetchNews(selectedSource, true, updated);
      }
    }
  };

  const handleResetSources = () => {
    if (confirm('Remove all sources?')) {
      setCustomSources([]);
      localStorage.removeItem('custom_news_sources');
      setSelectedSource(null);
      setArticles([]);
    }
  };
  
  // Article detail state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);


  const fetchNews = useCallback(async (
      sourceId?: string | null, 
      forceRefresh = false, 
      overrideSources?: NewsSite[]
  ) => {
    const activeSources = overrideSources || customSources;
    if (activeSources.length === 0) {
      setArticles([]);
      setLoading(false);
      return;
    }

    const CACHE_KEY = 'news_cache_v2';
    const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
    setLoading(true);
    setError(null);
    
    const cacheKey = `${CACHE_KEY}_${sourceId || 'all'}`;
    
    // Try to load from cache first
    if (!forceRefresh && !overrideSources) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { articles: cachedArticles, timestamp } = JSON.parse(cached);
          const isValid = Date.now() - timestamp < CACHE_TTL;
          
          if (cachedArticles && cachedArticles.length > 0) {
            setArticles(cachedArticles);
            if (isValid) {
              setLoading(false);
              return;
            }
          }
        }
      } catch { /* ignore */ }
    }
    
    try {
      let fetchedArticles: NewsArticle[] = [];
      const sourcesToFetch = sourceId 
        ? activeSources.filter(s => s.id === sourceId)
        : activeSources;

      const promises = sourcesToFetch.map(source => {
        // If it's one of our built-in sources (vnexpress, etc), use the dedicated API
        const isBuiltIn = newsSites.some(ns => ns.id === source.id);
        
        if (isBuiltIn) {
             return fetch(`/api/news?source=${source.id}`)
                .then(r => r.json())
                .then(d => d.success ? d.articles : [])
                .catch(() => []);
        } else {
             // Custom generic source
             return fetch(`/api/news?source=custom&url=${encodeURIComponent(source.url)}&name=${encodeURIComponent(source.name)}`)
                .then(r => r.json())
                .then(d => d.success ? d.articles : [])
                .catch(() => []);
        }
      });
      
      const results = await Promise.all(promises);
      results.forEach(articles => {
        fetchedArticles = [...fetchedArticles, ...articles];
      });
      
      // Deduplicate by link
      const uniqueArticles = Array.from(new Map(fetchedArticles.map(item => [item.link, item])).values());
      // Sort by date new to old
      uniqueArticles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

      setArticles(uniqueArticles);
        
      // Save to cache
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          articles: uniqueArticles,
          timestamp: Date.now(),
        }));
      } catch { /* ignore */ }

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
    } catch { /* ignore */ }
  }, []);

  const fetchArticleDetail = async (article: NewsArticle) => {
    setSelectedArticle(article);
    setLoadingDetail(true);
    setArticleDetail(null);
    
    try {
      localStorage.setItem(ARTICLE_CACHE_KEY, JSON.stringify(article));
    } catch { /* ignore */ }
    
    try {
      setError(null);
      const response = await fetch(`/api/news/article?url=${encodeURIComponent(article.link)}`);
      const data = await response.json();
      if (data.success) {
        setArticleDetail(data.article);
        try {
          localStorage.setItem(ARTICLE_DETAIL_CACHE_KEY, JSON.stringify(data.article));
        } catch { /* ignore */ }
      } else {
        setError(data.details || data.error || 'PARSE_FAILED');
      }
    } catch (err) {
      console.error('Failed to fetch article:', err);
      setError('Network connection failed. Please check your internet.');
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    // Only fetch if we have sources
    if (customSources.length > 0) {
      fetchNews();
    }
  }, [fetchNews, customSources.length]);

  const handleSourceChange = (sourceId: string | null) => {
    if (loading) return;
    setSelectedSource(sourceId);
    setArticles([]); 
    fetchNews(sourceId, true);
  };

  const handleBack = useCallback(() => {
    setSelectedArticle(null);
    setArticleDetail(null);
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
          error={error}
          onRetry={() => selectedArticle && fetchArticleDetail(selectedArticle)}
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
            Daily Reading Practice
          </h1>
          
          <p className="text-gray-400 max-w-md mx-auto">
            Read English news from your favorite websites
          </p>
        </div>

        {/* Source Filter */}
        <div className="flex flex-col items-center gap-4 px-4">
          <div className="flex flex-wrap justify-center gap-2">
            {/* Show "All Sources" button only if we have sources */}
            {customSources.length > 0 && (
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
            )}
            
            {/* Active Sources */}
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
                  className={`absolute right-1 top-1/2 -translate-y-1/2 p-1.5 bg-gray-700/50 hover:bg-red-500/80 rounded-full text-gray-300 hover:text-white opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all ${loading ? 'cursor-not-allowed' : ''}`}
                  title="Remove source"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            
            {/* Add Source Button is always visible */}
            <button
              onClick={() => setShowAddSource(true)}
              disabled={loading && customSources.length > 0} // Only disable if actually loading something
              className={`px-3 py-2 rounded-full bg-gray-800/50 text-violet-400 border border-violet-500/30 hover:bg-violet-500/10 hover:text-violet-300 transition-all flex items-center gap-1 ${loading && customSources.length > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Add News Source"
            >
              <Plus size={16} />
              {customSources.length === 0 && <span className="text-sm font-medium">Add Source</span>}
            </button>
            
            {customSources.length > 0 && (
                <div className="flex items-center gap-2 pl-2 border-l border-gray-700/50">
                <button
                    onClick={() => fetchNews(selectedSource, true)}
                    disabled={loading}
                    className="p-2 rounded-full text-sm font-medium bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white transition-all disabled:opacity-50"
                    title="Refresh"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                </button>
                
                <button
                    onClick={handleResetSources}
                    disabled={loading}
                    className={`p-2 rounded-full text-sm font-medium bg-gray-800/50 text-gray-400 hover:bg-red-900/30 hover:text-red-400 transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Remove all sources"
                >
                    <RotateCcw size={16} />
                </button>
                </div>
            )}
          </div>
        </div>

        {/* Add Source Modal */}
        {showAddSource && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddSource(false)}>
            <div className="bg-gray-900 border border-violet-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl shadow-violet-500/10 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Plus size={20} className="text-violet-400" />
                Add Website for Reading Practice
              </h2>
              
              <div className="space-y-6">
                <div>
                   <label className="block text-sm font-medium text-gray-400 mb-1">Website URL</label>
                   <input
                      type="url"
                      placeholder="https://example.com"
                      value={newSourceUrl}
                      onChange={(e) => setNewSourceUrl(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all text-sm"
                    />
                </div>
                  
                {addSourceError && (
                   <p className="text-red-400 text-sm">{addSourceError}</p>
                )}

                <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowAddSource(false)}
                      className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleAddSource()}
                      disabled={addingSource || !newSourceUrl}
                      className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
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
            <p className="text-gray-400">Loading your news feed...</p>
          </div>
        )}


        {/* Error State */}
        {error && !loading && customSources.length > 0 && (
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => fetchNews(selectedSource, true)}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State - No Articles Found */}
        {!loading && !error && customSources.length > 0 && articles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center px-4">
            <Newspaper className="w-12 h-12 text-gray-700" />
            <h3 className="text-lg font-medium text-gray-300">No articles found</h3>
            <p className="text-gray-500 max-w-xs">
              We couldn&apos;t load any articles from your sources. Please check the URLs or try refreshing.
            </p>
            <button
              onClick={() => fetchNews(selectedSource, true)}
              className="mt-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Articles Grid */}
        {!loading && !error && articles.length > 0 && (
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
      </div>
    </div>
  );
}
