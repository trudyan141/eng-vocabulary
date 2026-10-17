'use client';
import {getDB} from '@/services/storage';
import NewsLearningReader from '@/components/reading/NewsLearningReader';
import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';


import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { NewsArticle, ArticleDetail, NewsSite } from '@/data/newsData';
import { 
  Newspaper, Loader2, Trash2, Plus,
  RefreshCw, ArrowLeft, ChevronDown,
} from 'lucide-react';
import Popup from '@/components/ui/Popup';
import IconAction from '@/components/ui/IconAction';
import './news-sources.css';
import { cleanNewsArticleImages } from '@/lib/news-images';
import ArticleThumbnail from '@/components/reading/article/ArticleThumbnail';


export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [showSources, setShowSources] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const cursors = useRef<Record<string, number | null>>({});
  const requestVersion = useRef(0);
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
    const savedCustom = learningStorage.getItem('custom_news_sources');
    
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
  const saveCustomSources = async (newSources: NewsSite[]) => {
    learningStorage.setItem('custom_news_sources', JSON.stringify(newSources));await flushLearningStorage();setCustomSources(newSources);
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
        await saveCustomSources(updated);
        setShowAddSource(false);
        setNewSourceUrl('');
        // Trigger fetch for this new source
        setSelectedSource(null);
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
          await saveCustomSources(updated);
          setShowAddSource(false);
          setNewSourceUrl('');
          // Refresh to include new source content
          setSelectedSource(null);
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

  const handleDeleteSource = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Remove this news source?')) {
      const updated = customSources.filter(s => s.id !== id);
      await saveCustomSources(updated);
      
      if (selectedSource === id) setSelectedSource(null);
    }
  };

  const handleResetSources = async () => {
    if (confirm('Remove all sources?')) {
      learningStorage.setItem('custom_news_sources','[]');await flushLearningStorage();
      setCustomSources([]);
      setSelectedSource(null);
      requestVersion.current++;
      setArticles([]);
      setHasMore(false);
      setLoading(false);
      setLoadingMore(false);
    }
  };
  
  // Article detail state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);


  const fetchNews = useCallback(async (sourceId: string | null = null, append = false) => {
    const version = ++requestVersion.current;
    if (!append) cursors.current = {};
    const sources = (sourceId ? customSources.filter(s => s.id === sourceId) : customSources)
      .filter(s => !append || cursors.current[s.id] !== null);
    if (!sources.length) { setArticles([]); setLoading(false); setHasMore(false); return; }
    if (append) setLoadingMore(true); else { setLoadingMore(false); setLoading(true); }
    setError(null);
    const results = await Promise.allSettled(sources.map(async source => {
      const offset = append ? cursors.current[source.id] || 0 : 0;
      const response = await fetch(`/api/news?url=${encodeURIComponent(source.url)}&name=${encodeURIComponent(source.name)}&offset=${offset}`);
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error('Source unavailable');
      return { source, data };
    }));
    if (version !== requestVersion.current) return;
    const incoming: NewsArticle[] = [];
    let failures = 0;
    for (const result of results) {
      if (result.status === 'rejected') { failures++; continue; }
      const { source, data } = result.value;
      incoming.push(...data.articles);
      cursors.current[source.id] = data.hasMore ? data.nextOffset : null;
    }
    setArticles(previous => {
      const unique = [...new Map([...(append ? previous : []), ...incoming].map(a => [a.link, a])).values()];
      return append ? unique : unique.sort((a, b) => (Date.parse(b.pubDate) || 0) - (Date.parse(a.pubDate) || 0));
    });
    setHasMore(sources.some(source => cursors.current[source.id] !== null));
    if (failures) setError(failures === sources.length && !append ? 'Failed to fetch news. Please try again.' : 'Some sources could not load. Try again to load the missing articles.');
    setLoading(false);
    setLoadingMore(false);
  }, [customSources]);

  // Cache keys for article detail
  const ARTICLE_CACHE_KEY = 'reading_article';
  const ARTICLE_DETAIL_CACHE_KEY = 'reading_article_detail';

  // Restore reading state on mount
  useEffect(() => {
    try {
      const cachedArticle = learningStorage.getItem(ARTICLE_CACHE_KEY);
      const cachedDetail = learningStorage.getItem(ARTICLE_DETAIL_CACHE_KEY);
      
      if (cachedArticle && cachedDetail) {
        setSelectedArticle(JSON.parse(cachedArticle));
        const article = JSON.parse(cachedArticle);
        setArticleDetail(cleanNewsArticleImages(JSON.parse(cachedDetail), article.link));
      }
    } catch { /* ignore */ }
  }, []);

  const detailEpoch=useRef(0);
  const fetchArticleDetail = async (article: NewsArticle) => {
    const run=++detailEpoch.current;
    setSelectedArticle(article);
    setLoadingDetail(true);
    setArticleDetail(null);
    
    try {
      learningStorage.setItem(ARTICLE_CACHE_KEY, JSON.stringify(article));
    } catch { /* ignore */ }
    
    try {
      setError(null);
      const response = await fetch(`/api/news/article?url=${encodeURIComponent(article.link)}`);
      const data = await response.json();
      if(run!==detailEpoch.current)return;
      if (data.success) {
        setArticleDetail(cleanNewsArticleImages(data.article, article.link));
        try {
          learningStorage.setItem(ARTICLE_DETAIL_CACHE_KEY, JSON.stringify(data.article));
        } catch { /* ignore */ }
      } else {
        setError(data.details || data.error || 'PARSE_FAILED');
      }
    } catch (err) {
      console.error('Failed to fetch article:', err);
      setError('Network connection failed. Please check your internet.');
    } finally {
      if(run===detailEpoch.current)setLoadingDetail(false);
    }
  };

  useEffect(() => {
    const versionRef = requestVersion;
    void fetchNews(selectedSource);
    return () => { versionRef.current++; };
  }, [fetchNews, selectedSource]);

  const handleSourceChange = (sourceId: string | null) => {
    setSelectedSource(sourceId);
    setShowSources(false);
  };

  const handleBack = useCallback(() => {
    detailEpoch.current++;const url=new URL(location.href);url.searchParams.delete('article');history.replaceState(null,'',url);
    setSelectedArticle(null);
    setArticleDetail(null);
    try {
      learningStorage.removeItem('reading_article');
      learningStorage.removeItem('reading_article_detail');
    } catch { /* ignore */ }
  }, []);

  useEffect(()=>{const link=new URL(location.href).searchParams.get('article');if(!link)return;let active=true;void(async()=>{const records=await(await getDB()).getAll('news');const saved=records.filter(r=>r.url===link).sort((a,b)=>b.updatedAt-a.updatedAt)[0];if(!active)return;if(saved){setSelectedArticle({id:saved.id,link,title:saved.title,description:'',pubDate:'',source:'News',sourceId:'saved'});setArticleDetail({title:saved.title,content:saved.content,source:'News'})}else{await fetchArticleDetail({id:link,link,title:'News',description:'',pubDate:'',source:'News',sourceId:'link'})}})().catch(()=>setError('Chưa mở được bài đã lưu.'));return()=>{active=false};
  // The deep link is resolved once on entry; selection owns subsequent updates.
  },[]);

  // Article detail view
  if (selectedArticle) {
    return (
      <div className="study-shell overflow-y-auto block">
        <NewsLearningReader article={selectedArticle} detail={articleDetail} loading={loadingDetail} error={error} onBack={handleBack} onRetry={()=>void fetchArticleDetail(selectedArticle)}/>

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

        <div className="news-toolbar">
          {customSources.length > 0 && <button data-intent="secondary" className="club-button secondary news-source-picker" aria-haspopup="dialog" aria-expanded={showSources} onClick={() => setShowSources(true)}>
            <span>{customSources.find(s => s.id === selectedSource)?.name || `All Sources (${customSources.length})`}</span><ChevronDown size={18}/>
          </button>}
          <button data-intent="primary" className="club-button" onClick={() => setShowAddSource(true)} aria-label="Add News Source"><Plus size={18}/><span>Add Source</span></button>
          {customSources.length > 0 && <button data-intent="secondary" className="club-button secondary news-source-action" onClick={() => fetchNews(selectedSource)} disabled={loading || loadingMore} aria-label="Refresh"><RefreshCw size={18} className={loading ? 'animate-spin' : ''}/></button>}
        </div>
        <Popup open={showSources} onClose={() => setShowSources(false)} title="News Sources">
          <div className="news-source-manager">
            <button data-intent="secondary" className="club-button secondary" aria-pressed={!selectedSource} onClick={() => handleSourceChange(null)}>All Sources ({customSources.length})</button>
            <ul className="news-source-list">{customSources.map(source => <li className="news-source-row" key={source.id}>
              <button data-intent="ghost" className="news-source-choice" aria-pressed={selectedSource === source.id} onClick={() => handleSourceChange(source.id)}><strong>{source.name}</strong><span>{source.url}</span></button>
              <IconAction tone="danger" onClick={e => {void handleDeleteSource(e,source.id).catch(()=>setError('Chưa lưu được việc xóa nguồn. Hãy thử lại.'))}} label={`Remove ${source.name}`}><Trash2 size={19}/></IconAction>
            </li>)}</ul>
            {customSources.length > 0 && <div className="news-source-footer"><button data-intent="danger" className="club-button danger news-source-reset" onClick={()=>{void handleResetSources().catch(()=>setError('Chưa lưu được việc reset nguồn. Hãy thử lại.'))}}><Trash2 size={18}/>Remove all sources</button></div>}
          </div>
        </Popup>

        {/* Add Source Modal */}
        <Popup open={showAddSource} onClose={() => setShowAddSource(false)} title="Add Website for Reading Practice">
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
        </Popup>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-accent animate-spin" />
            <p className="text-muted">Loading your news feed...</p>
          </div>
        )}


        {/* Error State */}
        {error && !loading && customSources.length > 0 && (
          <div className="text-center px-4" role="status">
            <p className="text-danger mb-4">{error}</p>
            <button data-intent="primary"
              onClick={() => fetchNews(selectedSource, articles.length > 0)}
              disabled={loadingMore}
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
              onClick={() => fetchNews(selectedSource)}
              className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-2xl transition-colors flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Articles Grid */}
        {!loading && articles.length > 0 && (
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
        {!loading && hasMore && <div className="news-load-more"><button data-intent="secondary" className="club-button secondary" disabled={loadingMore} onClick={() => fetchNews(selectedSource, true)}>{loadingMore ? <Loader2 size={18} className="animate-spin"/> : <ChevronDown size={18}/>}<span>{loadingMore ? 'Loading more…' : 'Load more'}</span></button></div>}
      </div>
    </div>
  );
}
