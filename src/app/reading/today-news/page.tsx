'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { NewsArticle, ArticleDetail, NewsSite } from '@/data/newsData';
import { 
  Newspaper, Loader2, X, Plus,
  RefreshCw, RotateCcw, ArrowLeft,
} from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import ArticleThumbnail from '@/components/reading/article/ArticleThumbnail';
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
  const sourceDialog = useRef<HTMLDivElement>(null);
  useDialogFocus(sourceDialog, () => setShowAddSource(false), showAddSource);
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
        void fetchNews(null, true, updated);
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
          void fetchNews(null, true, updated);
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
        void fetchNews(null, true, updated);
      } else {
         void fetchNews(selectedSource, true, updated);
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

    const CACHE_KEY = 'news_cache_v4';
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
        // All sources now use the generic scraper with URL
        return fetch(`/api/news?url=${encodeURIComponent(source.url)}&name=${encodeURIComponent(source.name)}`)
          .then(r => r.json())
          .then(d => { if (!d.success) throw new Error('Source unavailable'); return d.articles; });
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
      void fetchNews(); // fetchNews owns loading/error state.
    }
  }, [fetchNews, customSources.length]);

  const handleSourceChange = (sourceId: string | null) => {
    if (loading) return;
    setSelectedSource(sourceId);
    setArticles([]); 
    void fetchNews(sourceId, true);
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
      <div className="study-shell overflow-y-auto block">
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
    <div className="club-page news-page min-h-screen relative text-ink">

      <div className="relative space-y-6 pt-4">
        {/* Back Button */}
        <div className="px-4">
          <Link 
            href="/reading" 
            className="club-button secondary"
          >
            <ArrowLeft size={18} />
            <span>Back to Reading</span>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="news-hero text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-panel rounded-2xl border-2 border-line-strong">
            <Newspaper className="text-accent" size={28} />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-ink">
            Daily Reading Practice
          </h1>
          
          <p className="text-muted max-w-md mx-auto">
            Read English news from your favorite websites
          </p>
        </div>

        {/* Source Filter */}
        <div className="flex flex-col items-center gap-4 px-4">
          <div className="flex flex-wrap justify-center gap-2">
            {/* Show "All Sources" button only if we have sources */}
            {customSources.length > 0 && (
                <button data-intent="secondary"
                    onClick={() => handleSourceChange(null)}
                    disabled={loading}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        !selectedSource
                        ? 'bg-panel text-accent border-2 border-line-strong'
                        : 'bg-surface text-secondary hover:bg-hover border-2 border-line'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    All Sources
                </button>
            )}
            
            {/* Active Sources */}
            {customSources.map((source) => (
              <div key={source.id} className="flex items-center gap-2">
                <button data-intent="secondary"
                  onClick={() => handleSourceChange(source.id)}
                  disabled={loading}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedSource === source.id
                      ? 'bg-panel text-accent border-2 border-line-strong'
                      : 'bg-surface text-secondary hover:bg-hover border-2 border-line'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {source.name.slice(0, 15)}{source.name.length > 15 ? '...' : ''}
                </button>
                <button data-intent="danger"
                  onClick={(e) => handleDeleteSource(e, source.id)}
                  disabled={loading}
                  className={`inline-flex size-11 items-center justify-center bg-surface hover:bg-hover border-2 border-line rounded-2xl text-muted hover:text-danger transition-colors ${loading ? 'cursor-not-allowed' : ''}`}
                  aria-label={`Remove ${source.name}`} title="Remove source"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            
            {/* Add Source Button is always visible */}
            <button data-intent="primary"
              onClick={() => setShowAddSource(true)}
              disabled={loading && customSources.length > 0} // Only disable if actually loading something
              className={`club-button ${loading && customSources.length > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-label="Add News Source" title="Add News Source"
            >
              <Plus size={16} />
              {customSources.length === 0 && <span className="text-sm font-medium">Add Source</span>}
            </button>
            
            {customSources.length > 0 && (
                <div className="flex items-center gap-2 pl-2 border-l border-line/50">
                <button data-intent="secondary"
                    onClick={() => fetchNews(selectedSource, true)}
                    disabled={loading}
                    className="club-button secondary news-source-action"
                    aria-label="Refresh" title="Refresh"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                </button>
                
                <button data-intent="warning"
                    onClick={handleResetSources}
                    disabled={loading}
                    className={`club-button secondary news-source-action ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    aria-label="Remove all sources" title="Remove all sources"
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
            <div ref={sourceDialog} role="dialog" aria-modal="true" aria-labelledby="add-source-title" className="bg-surface border-2 border-line-strong rounded-3xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <h2 id="add-source-title" className="text-xl font-bold text-ink mb-4 flex items-center gap-2">
                <Plus size={20} className="text-accent" />
                Add Website for Reading Practice
              </h2>
              
              <div className="space-y-6">
                <div>
                   <label htmlFor="news-source-url" className="block text-sm font-medium text-muted mb-1">Website URL</label>
                   <input
                      id="news-source-url" type="url"
                      placeholder="https://example.com"
                      value={newSourceUrl}
                      onChange={(e) => setNewSourceUrl(e.target.value)}
                      className="w-full bg-panel border border-line rounded-lg px-4 py-3 text-ink focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-sm"
                    />
                </div>
                  
                {addSourceError && (
                   <p className="text-danger text-sm">{addSourceError}</p>
                )}

                <div className="flex gap-3 pt-2">
                    <button data-intent="secondary"
                      onClick={() => setShowAddSource(false)}
                      className="flex-1 px-4 py-2 bg-panel hover:bg-hover text-secondary rounded-lg transition-colors text-sm"
                    >
                      Cancel
                    </button>
                    <button data-intent="primary"
                      onClick={() => handleAddSource()}
                      disabled={addingSource || !newSourceUrl}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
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
            <Loader2 className="w-10 h-10 text-accent animate-spin" />
            <p className="text-muted">Loading your news feed...</p>
          </div>
        )}


        {/* Error State */}
        {error && !loading && customSources.length > 0 && (
          <div className="text-center py-20">
            <p className="text-danger mb-4">{error}</p>
            <button data-intent="primary"
              onClick={() => fetchNews(selectedSource, true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-2xl transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State - No Articles Found */}
        {!loading && !error && customSources.length > 0 && articles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center px-4">
            <Newspaper className="w-12 h-12 text-accent" />
            <h3 className="text-lg font-medium text-secondary">No articles found</h3>
            <p className="text-muted max-w-xs">
              We couldn&apos;t load any articles from your sources. Please check the URLs or try refreshing.
            </p>
            <button data-intent="primary"
              onClick={() => fetchNews(selectedSource, true)}
              className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-2xl transition-colors flex items-center gap-2"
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
              <button data-intent="secondary"
                key={article.id}
                onClick={() => fetchArticleDetail(article)}
                className="group relative overflow-hidden bg-surface border-2 border-line rounded-3xl text-left shadow-[var(--shadow)] transition-colors hover:border-line-strong hover:bg-hover"
              >
                <div className="flex gap-4 p-4">
                  <ArticleThumbnail src={article.imageUrl} source={article.source} />

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-accent font-medium">
                        {article.source.split(' ')[0]}
                      </span>
                    </div>
                    
                    <h3 className="text-sm md:text-base font-semibold text-ink group-hover:text-accent transition-colors line-clamp-3">
                      {article.title}
                    </h3>
                    
                    {article.description && (
                      <p className="text-sm text-muted line-clamp-3">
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
