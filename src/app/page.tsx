'use client';
import {newWordId} from '@/lib/cloud/word-identity';
import {recordStudyEvent} from '@/lib/cloud/practice';
import {loadWordPhonetics, type WordPhonetics} from '@/services/word-phonetics';
import {enrichWordVietnamese} from '@/services/storage';

import { useState, useCallback, useRef, useEffect } from 'react';
import { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateBatch, translateWordToVietnamese } from '@/services/translation';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';
import { getWordSuggestionsDebounced, WordSuggestion } from '@/services/autocomplete';
import { getWordByText, enrichWordMeaning } from '@/services/storage';
import { useWords } from '@/hooks/useWords';
import { useSettings } from '@/hooks/useSettings';
import dynamic from 'next/dynamic';
const WordResult = dynamic(() => import('@/components/WordResult'));
import ChibiMascot from '@/components/manga/ChibiMascot';
import { Loader2, Search, ArrowRight, BookOpen, Headphones, Mic, Library, ArrowUpRight, Bookmark, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { withDeadline } from '@/lib/http';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    entry: DictionaryEntry;
    examples: ExampleSentence[];
    definitionTranslations: Map<string, string>;
    ukIpa?: string;
    usIpa?: string;
    ukAudioUrl?: string;
    usAudioUrl?: string;
    vietnamesePronunciation?: string;
    stressNote?: string;
  } | null>(null);
  const [vietnameseMeaning, setVietnameseMeaning] = useState('');
  const [meaningLoading, setMeaningLoading] = useState(false);
  const [meaningError, setMeaningError] = useState(false);
  const meaningRef = useRef({ word: '', meaning: '' });
  const phoneticsRef = useRef<{word:string;values:WordPhonetics}>({word:'',values:{}});
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<WordSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const { addWord, words } = useWords();
  const requestRef = useRef(0);
  const searchedQuery = useRef('');
  const searchController = useRef<AbortController | null>(null);
  useEffect(() => () => { requestRef.current++; searchController.current?.abort(); }, []);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const { settings } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus();
  }, []);

  // Autocomplete effect
  useEffect(() => {
    if (query.length >= 2) {
      return getWordSuggestionsDebounced(query, (newSuggestions) => {
        if (query.trim().toLowerCase() === searchedQuery.current) return;
        setActiveSuggestion(-1);
        setSuggestions(newSuggestions);
        setShowSuggestions(newSuggestions.length > 0);
      });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  useEffect(() => {
    if(!result || (result.ukIpa && result.usIpa))return;
    const word=result.entry.word, controller=new AbortController();
    void loadWordPhonetics(word,settings,controller.signal,result).then(async phonetics=>{
      if(controller.signal.aborted)return;
      phoneticsRef.current={word:word.toLowerCase(),values:phonetics};
      setResult(current=>current?.entry.word===word?{...current,...phonetics}:current);
      const saved=await getWordByText(word);
      if(saved&&!controller.signal.aborted)await enrichWordVietnamese(saved.id,phonetics);
    }).catch(()=>{});
    return ()=>controller.abort();
  // The word identity owns this request; a partial result must not start an endless retry.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[result?.entry.word,settings.geminiApiKey,settings.geminiSkillsModel]);

  const handleSelectSuggestion = (word: string) => {
    setQuery(word);
    setShowSuggestions(false);
  };

  const loadMeaning = useCallback(async (word: string, requestId: number, signal: AbortSignal) => {
    setMeaningLoading(true); setMeaningError(false);
    try {
      const meaning = meaningRef.current.word === word && meaningRef.current.meaning
        ? meaningRef.current.meaning
        : await translateWordToVietnamese(word, signal, {geminiApiKey:settings.geminiApiKey, geminiSkillsModel:settings.geminiSkillsModel});
      if (requestId !== requestRef.current || signal.aborted) return;
      meaningRef.current = {word, meaning}; setVietnameseMeaning(meaning);
      // A transaction merges with the latest record; never overwrites learner edits.
      await enrichWordMeaning(word, meaning);
    } catch {
      if (requestId === requestRef.current && !signal.aborted) setMeaningError(true);
    } finally {
      if (requestId === requestRef.current) setMeaningLoading(false);
    }
  }, [settings.geminiApiKey, settings.geminiSkillsModel]);

  const handleSearch = useCallback(async (searchTerm?: string) => {
    const word = (searchTerm ?? query).trim().toLowerCase();
    if (!word) return;

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    const requestId = ++requestRef.current;
    setQuery(word);
    searchedQuery.current = word;
    setSuggestions([]);
    setTranslating(false);
    setShowSuggestions(false);
    setLoading(true);
    setError(null);
    setResult(null);
    setIsSaved(false); setVietnameseMeaning(''); setMeaningError(false); setMeaningLoading(false);
    meaningRef.current = {word, meaning:''};
    phoneticsRef.current={word,values:{}};

    try {
      // 1. First check if word exists in our saved words (local DB)
      const savedWord = await withDeadline(getWordByText(word), 1_500).catch(() => undefined);
      if (requestId !== requestRef.current) return;
      
      if (savedWord?.vietnameseMeaning?.trim()) {
        meaningRef.current = {word, meaning:savedWord.vietnameseMeaning};
        setVietnameseMeaning(savedWord.vietnameseMeaning);
      } else {
        void loadMeaning(word, requestId, controller.signal);
      }
      if (savedWord) {
        // Word found in local DB - use cached data
        const cachedPronunciation = getCachedPronunciation(word);
        
        setResult({
          entry: {
            word: savedWord.word,
            phonetics: [],
            meanings: savedWord.meanings,
            license: savedWord.license,
            sourceUrls: savedWord.sourceUrls,
          },
          examples: savedWord.examples,
          definitionTranslations: new Map(),
          ukIpa: savedWord.ukIpa,
          usIpa: savedWord.usIpa,
          ukAudioUrl: savedWord.ukAudioUrl,
          usAudioUrl: savedWord.usAudioUrl,
          vietnamesePronunciation: savedWord.vietnamesePronunciation || cachedPronunciation?.vietnamesePronunciation,
          stressNote: savedWord.stressNote || cachedPronunciation?.stressNote,
        });
        void recordStudyEvent({id:crypto.randomUUID(),feature:'vocabulary',resourceId:savedWord.word,type:'lookup',at:Date.now(),href:'/'}).catch(()=>{});
        setIsSaved(true);
        setLoading(false);
        return;
      }

      // 2. If not in DB, lookup from dictionary API
      const lookupResult = await lookupWord(word, controller.signal);
      if (requestId !== requestRef.current) return;
      
      if (!lookupResult.success || !lookupResult.data) {
        setError(lookupResult.error || 'Word not found');
        return;
      }

      const entry = lookupResult.data;
      const phonetics = extractPhonetics(entry);
      const apiExamples = extractExamplesFromEntry(entry);
      
      const examples: ExampleSentence[] = apiExamples.map((text, idx) => ({
        id: `example-${idx}`,
        text,
        category: 'dictionary' as const,
      }));

      // Check cached pronunciation first
      const cachedPronunciation = getCachedPronunciation(word);
      
      setResult({
        entry,
        examples,
        definitionTranslations: new Map(),
        vietnamesePronunciation: cachedPronunciation?.vietnamesePronunciation,
        stressNote: cachedPronunciation?.stressNote,
        ...phonetics,
      });

      void recordStudyEvent({id:crypto.randomUUID(),feature:'vocabulary',resourceId:word,type:'lookup',at:Date.now(),href:'/'}).catch(()=>{});
      setIsSaved(words.some(saved => saved.word.toLowerCase() === word));
      setLoading(false);

      // 3. Translate and get pronunciation in background
      setTranslating(true);
      try {
        const definitionTranslations = new Map<string, string>();
        
        const definitions = entry.meanings.slice(0, 3).map(meaning => meaning.definitions[0]?.definition).filter(Boolean);
        const translated=await translateBatch([...definitions,...examples.slice(0,4).map(ex=>ex.text)],controller.signal,{geminiApiKey:settings.geminiApiKey,geminiSkillsModel:settings.geminiSkillsModel});
        const translatedExamples=examples.map((ex,index)=>index<4?({...ex,vietnameseTranslation:translated.get(ex.text)}):ex);
        for(const text of definitions){const value=translated.get(text);if(value)definitionTranslations.set(text,value)}
        if (requestId !== requestRef.current) return;
        setResult(prev => prev ? { ...prev, examples: translatedExamples, definitionTranslations } : null);

        // Get Vietnamese pronunciation from Gemini if not cached
        let pronunciationResult = cachedPronunciation;
        if (!pronunciationResult && settings.geminiApiKey) {
          try {
            pronunciationResult = await getVietnamesePronunciation(
              word,
              phonetics.ukIpa || phonetics.usIpa,
              settings.geminiApiKey,
              controller.signal
            );

            
            // Cache the pronunciation
            if (pronunciationResult) {
              cachePronunciation(word, pronunciationResult);
            }
          } catch (pronError: unknown) {
            const errorMsg = pronError instanceof Error ? pronError.message : String(pronError);
            if (errorMsg.includes('RATE_LIMIT')) {
              toast.error('⏳ ' + errorMsg.replace('RATE_LIMIT: ', ''), { duration: 6000 });
            } else if (errorMsg.includes('API_KEY_INVALID')) {
              toast.error('🔑 ' + errorMsg.replace('API_KEY_INVALID: ', ''), { duration: 6000 });
            } else {
              console.error('Pronunciation error:', pronError);
            }
          }
        }

        if (requestId !== requestRef.current) return;
        setResult(prev => prev ? {
          ...prev,
          examples: translatedExamples,
          definitionTranslations,
          vietnamesePronunciation: pronunciationResult?.vietnamesePronunciation,
          stressNote: pronunciationResult?.stressNote,
        } : null);
      } catch (err) {
        console.error('Translation error:', err);
      } finally {
        if (requestId === requestRef.current) setTranslating(false);
      }
    } catch (err) {
      if (requestId === requestRef.current) setError('Could not look up this word. Check your connection and try again.');
      console.error(err);
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, [query, words, settings.geminiApiKey, settings.geminiSkillsModel, loadMeaning]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') setShowSuggestions(false);
    if (showSuggestions && suggestions.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      setActiveSuggestion(index => event.key === 'ArrowDown' ? (index + 1) % suggestions.length : (index - 1 + suggestions.length) % suggestions.length);
    }
    if (event.key === 'Enter' && showSuggestions && activeSuggestion >= 0) {
      event.preventDefault();
      const word = suggestions[activeSuggestion].word;
      setQuery(word);
      void handleSearch(word);
    }
  };

  const handleSave = async () => {
    if (!result) return;

    setSaving(true);
    try {
      const wordToSave: SavedWord = {
        id: await newWordId(result.entry.word),
        word: result.entry.word.toLowerCase(),
        ukIpa: result.ukIpa,
        usIpa: result.usIpa,
        ukAudioUrl: result.ukAudioUrl,
        usAudioUrl: result.usAudioUrl,
        vietnameseMeaning: vietnameseMeaning || undefined,
        vietnamesePronunciation: result.vietnamesePronunciation,
        stressNote: result.stressNote,
        meanings: result.entry.meanings,
        license: result.entry.license,
        sourceUrls: result.entry.sourceUrls,
        examples: result.examples,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const success = await addWord(wordToSave);
      // A false hook result can also mean a failed write. Verify before showing Saved.
      const persisted = await getWordByText(wordToSave.word);
      if (!persisted) throw new Error('Word was not persisted');
      if (phoneticsRef.current.word===wordToSave.word) await enrichWordVietnamese(persisted.id,phoneticsRef.current.values);
      const latestMeaning = meaningRef.current;
      if (latestMeaning.word === wordToSave.word && latestMeaning.meaning) {
        await enrichWordMeaning(wordToSave.word, latestMeaning.meaning);
      }
      if (success) {
        setIsSaved(true);
        toast.success('Word saved to your collection!');
        
        // Cache the pronunciation for this word
        if (result.vietnamesePronunciation) {
          cachePronunciation(result.entry.word.toLowerCase(), {
            vietnamesePronunciation: result.vietnamesePronunciation,
            stressNote: result.stressNote,
          });
        }
      } else {
        toast.info('Word already exists in your collection');
        setIsSaved(true);
      }
    } catch (err) {
      toast.error('Failed to save word');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const practice = [
    { href: '/reading', title: 'Something worth reading', detail: 'News & stories, with a dictionary at your fingertips.', icon: BookOpen, color: 'var(--lilac)', art: 'Aa' },
    { href: '/listening/daily-dictation', title: 'Catch every word', detail: 'Listen, type, and train your ear for English.', icon: Headphones, color: 'var(--mint)', art: '♪' },
    { href: '/speaking', title: 'Find the words out loud', detail: 'Conversations & pronunciation, at your pace.', icon: Mic, color: 'var(--peach)', art: '/ə/' },
  ];

  return <div>
    <header className="desk-header">
      <div><p className="desk-mobile-brand mb-2 lg:hidden font-bold">CoachMyEnglish</p><h1>The language desk</h1><p>A place for the words you want to keep.</p></div>
      <Link prefetch={false} href="/vocabulary/my-words" className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent"><Bookmark size={18} /><span className="hidden sm:inline">Your collection</span><span className="grid size-8 place-items-center rounded-full bg-accent-soft text-accent">{words.length}</span></Link>
    </header>
    <form onSubmit={event => { event.preventDefault(); void handleSearch(); }}>
      <label htmlFor="word-search" className="sr-only">Look up an English word</label>
      <div className="relative">
        <div className="desk-search">
          <Search size={22} className="text-muted shrink-0" aria-hidden="true" />
          <input id="word-search" ref={inputRef} type="search" value={query}
            onChange={event => setQuery(event.target.value)} onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)} onBlur={() => setShowSuggestions(false)}
            placeholder="What word is on your mind?" autoComplete="off" spellCheck={false}
            role="combobox" aria-autocomplete="list" aria-expanded={showSuggestions}
            aria-controls="word-suggestions" aria-activedescendant={activeSuggestion >= 0 ? `suggestion-${activeSuggestion}` : undefined} />
          <button data-intent="secondary" type="submit" disabled={loading || !query.trim()} aria-label="Look up word">
            {loading ? <Loader2 size={19} className="animate-spin" /> : <><span className="hidden sm:inline">Look up</span><ArrowRight size={19} /></>}
          </button>
        </div>
        {showSuggestions && suggestions.length > 0 && <ul id="word-suggestions" role="listbox" aria-label="Word suggestions" className="absolute z-30 mt-2 inset-x-0 rounded-xl border border-line bg-surface shadow-lg overflow-hidden">
          {suggestions.map((suggestion, index) => <li id={`suggestion-${index}`} role="option" aria-selected={activeSuggestion === index} key={`${suggestion.word}-${index}`}>
            <button data-intent="secondary" type="button" tabIndex={-1} onMouseDown={event => { event.preventDefault(); handleSelectSuggestion(suggestion.word); void handleSearch(suggestion.word); }} className="w-full px-4 py-3 text-left text-ink hover:bg-panel">{suggestion.word}</button>
          </li>)}
        </ul>}
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted"><span className="mr-1">Try a word</span>{['curiosity', 'resilient', 'serendipity'].map(word => <button data-intent="ghost" type="button" key={word} onClick={() => void handleSearch(word)} className="text-action word-suggestion">{word}</button>)}</div>
    </form>

    <section className="desk-result" aria-live="polite" aria-busy={loading}>
      {loading && <div role="status" className="p-6 rounded-xl bg-surface border border-line flex items-center gap-3 text-muted"><Loader2 size={20} className="animate-spin" />Looking up “{query}”…<button data-intent="secondary" type="button" className="ml-auto text-sm underline" onClick={() => { requestRef.current++; searchController.current?.abort(); setLoading(false); setTranslating(false); }}>Cancel search</button></div>}
      {error && <div role="alert" className="rounded-xl border border-danger/30 bg-danger/5 p-5 text-danger"><p>{error}</p><button data-intent="secondary" className="mt-3 underline font-semibold" onClick={() => void handleSearch()}>Try again</button></div>}
      {result && <WordResult entry={result.entry} examples={result.examples} definitionTranslations={result.definitionTranslations}
        ukIpa={result.ukIpa} usIpa={result.usIpa} ukAudioUrl={result.ukAudioUrl} usAudioUrl={result.usAudioUrl}
        vietnameseMeaning={vietnameseMeaning} meaningLoading={meaningLoading} meaningError={meaningError}
        onRetryMeaning={() => { if (searchController.current) void loadMeaning(result.entry.word.toLowerCase(), requestRef.current, searchController.current.signal); }}
        vietnamesePronunciation={result.vietnamesePronunciation} stressNote={result.stressNote}
        pronunciationLoading={Boolean(settings.geminiApiKey) && translating && !result.vietnamesePronunciation} ttsSettings={settings.tts}
        onSave={handleSave} isSaved={isSaved} saving={saving} />}
      {translating && <p role="status" className="flex items-center gap-2 text-xs text-muted mt-3"><Loader2 size={14} className="animate-spin" />Adding Vietnamese notes. You can already read or save this word.</p>}
    </section>

    {!result && !loading && !error && <div className="desk-start">
      <section className="word-specimen">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold"><span>A word to explore</span><BookOpen size={22} aria-hidden="true" /></div>
        <h2 className="word-type specimen-word">serendipity</h2>
        <p className="text-sm mb-4">/ˌsɛɹənˈdɪpɪti/ <span className="ml-3 italic">noun</span></p>
        <p>The unexpected discovery of something good.</p>
        <button data-intent="ghost" onClick={() => void handleSearch('serendipity')} className="text-action specimen-action">Explore this word <ArrowUpRight size={17} /></button>
      </section>
      <section className="word-shelf">
        <h2>Your growing vocabulary</h2><p className="text-xs text-muted mb-3">Words you have made room for.</p>
        {words.length ? words.slice(-3).reverse().map(word => <button data-intent="ghost" className="shelf-word" key={word.id} onClick={() => void handleSearch(word.word)}><span className="min-w-0"><span className="block font-semibold truncate">{word.word}</span><span className="text-xs text-muted">{word.ukIpa || word.usIpa || 'Saved to your collection'}</span></span><ArrowUpRight size={17} /></button>) : <div className="py-5 text-sm leading-6 text-muted"><Library size={26} className="mb-3" /><p>Found a word you like?<br />Save it here. Come back to it later.</p></div>}
        <Link prefetch={false} href="/vocabulary/my-words" className="inline-flex gap-2 items-center mt-5 text-sm font-semibold text-accent">Open your collection <ArrowRight size={16} /></Link>
      </section>
    </div>}

    {!result && !loading && !error && (
      <section className="mt-8 gemstone-card p-5 sm:p-6 bg-gradient-to-r from-surface to-panel flex flex-col sm:flex-row items-center justify-between gap-5 border-2 border-line">
        <div className="flex items-center gap-4">
          <ChibiMascot size="sm" mood="idle" showBubble={false} />
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-pink/15 text-accent-pink text-[11px] font-bold font-manga">
              <Sparkles size={13} /> Cấp độ CEFR &amp; Lộ trình 8 tuần
            </div>
            <h2 className="font-manga text-base sm:text-lg font-bold text-ink">
              Kiểm tra trình độ Listening &amp; Speaking cùng Pami! 🌟
            </h2>
            <p className="text-xs text-secondary">
              Đo chính xác cấp độ A1 - C1 và nhận lộ trình luyện tập 1 tiếng mỗi ngày.
            </p>
          </div>
        </div>
        <Link
          href="/skills"
          prefetch={false}
          className="btn-candy text-xs sm:text-sm px-5 py-3 font-bold whitespace-nowrap shrink-0 shadow-sm"
        >
          Khám phá Skills Hub 🎯
        </Link>
      </section>
    )}

    <section className="desk-section">
      <div className="desk-section-heading"><h2>Put your English to work</h2><Link prefetch={false} href="/practice" className="text-sm text-muted hover:text-accent">All practice <ArrowUpRight size={15} className="inline" /></Link></div>
      <div className="activity-grid">{practice.map(({ href, title, detail, icon: Icon, color, art }) => <Link prefetch={false} key={href} href={href} className="activity-panel" style={{ background: color, '--card-fill': color } as React.CSSProperties}>
        <div className="activity-art" aria-hidden="true"><span className="word-type">{art}</span><Icon size={32} strokeWidth={1.3} /></div><h3>{title}</h3><p>{detail}</p>
      </Link>)}</div>
    </section>
  </div>;
}
