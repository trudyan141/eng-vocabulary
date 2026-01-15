'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese } from '@/services/translation';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';
import { getWordSuggestionsDebounced, WordSuggestion } from '@/services/autocomplete';
import { getWordByText } from '@/services/storage';
import { useWords } from '@/hooks/useWords';
import { useSettings } from '@/hooks/useSettings';
import WordResult from '@/components/WordResult';
import { Loader2, Sparkles, Search, Zap } from 'lucide-react';
import { toast } from 'sonner';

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
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<WordSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const { addWord, isWordSaved } = useWords();
  const { settings } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Autocomplete effect
  useEffect(() => {
    if (query.length >= 2) {
      getWordSuggestionsDebounced(query, (newSuggestions) => {
        setSuggestions(newSuggestions);
        setShowSuggestions(newSuggestions.length > 0);
      });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const handleSelectSuggestion = (word: string) => {
    setQuery(word);
    setShowSuggestions(false);
  };

  const handleSearch = useCallback(async () => {
    const word = query.trim().toLowerCase();
    if (!word) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 1. First check if word exists in our saved words (local DB)
      const savedWord = await getWordByText(word);
      
      if (savedWord) {
        // Word found in local DB - use cached data
        const cachedPronunciation = getCachedPronunciation(word);
        
        setResult({
          entry: {
            word: savedWord.word,
            phonetics: [],
            meanings: savedWord.meanings,
          },
          examples: savedWord.examples,
          definitionTranslations: new Map(),
          ukIpa: savedWord.ukIpa,
          usIpa: savedWord.usIpa,
          ukAudioUrl: savedWord.ukAudioUrl,
          usAudioUrl: savedWord.usAudioUrl,
          vietnamesePronunciation: cachedPronunciation?.vietnamesePronunciation,
          stressNote: cachedPronunciation?.stressNote,
        });
        setIsSaved(true);
        setLoading(false);
        return;
      }

      // 2. If not in DB, lookup from dictionary API
      const lookupResult = await lookupWord(word);
      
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
      let cachedPronunciation = getCachedPronunciation(word);
      
      setResult({
        entry,
        examples,
        definitionTranslations: new Map(),
        vietnamesePronunciation: cachedPronunciation?.vietnamesePronunciation,
        stressNote: cachedPronunciation?.stressNote,
        ...phonetics,
      });

      const saved = await isWordSaved(word);
      setIsSaved(saved);

      // 3. Translate and get pronunciation in background
      setTranslating(true);
      try {
        const definitionTranslations = new Map<string, string>();
        
        // Translate definitions
        for (const meaning of entry.meanings.slice(0, 3)) {
          const firstDef = meaning.definitions[0]?.definition;
          if (firstDef) {
            const translation = await translateToVietnamese(firstDef);
            if (translation) {
              definitionTranslations.set(firstDef, translation);
            }
          }
        }
        
        // Translate examples
        const translatedExamples = await Promise.all(
          examples.map(async (ex) => {
            const translation = await translateToVietnamese(ex.text);
            return { ...ex, vietnameseTranslation: translation };
          })
        );

        // Get Vietnamese pronunciation from Gemini if not cached
        let pronunciationResult = cachedPronunciation;
        console.log('Gemini API Key from settings:', settings.geminiApiKey ? 'exists' : 'missing');
        if (!pronunciationResult && settings.geminiApiKey) {
          console.log('Calling getVietnamesePronunciation...');
          try {
            pronunciationResult = await getVietnamesePronunciation(
              word,
              phonetics.ukIpa || phonetics.usIpa,
              settings.geminiApiKey
            );
            console.log('Pronunciation result:', pronunciationResult);
            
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
        setTranslating(false);
      }
    } catch (err) {
      setError('Failed to lookup word. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query, isWordSaved, settings.geminiApiKey]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSave = async () => {
    if (!result) return;

    setSaving(true);
    try {
      const wordToSave: SavedWord = {
        id: `word-${Date.now()}`,
        word: result.entry.word.toLowerCase(),
        ukIpa: result.ukIpa,
        usIpa: result.usIpa,
        ukAudioUrl: result.ukAudioUrl,
        usAudioUrl: result.usAudioUrl,
        vietnamesePronunciation: result.vietnamesePronunciation,
        stressNote: result.stressNote,
        meanings: result.entry.meanings,
        examples: result.examples,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const success = await addWord(wordToSave);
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

  return (
    <div className="min-h-screen relative">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-950/20 via-gray-950 to-gray-950" />

      <div className="relative space-y-8 pt-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          {/* Logo */}
          <div className="flex justify-center">
            <img 
              src="/logo.png" 
              alt="matgoc-voca" 
              className="w-40 h-40 md:w-52 md:h-52 object-cover rounded-full border-4 border-violet-500/30 shadow-2xl shadow-violet-500/20"
            />
          </div>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm">
            <Zap className="w-4 h-4 text-violet-400" />
            <span className="text-xs text-violet-300 font-medium">AI-Powered Vocabulary</span>
          </div>
          
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Master English with OpenAI Human-like Voices, AI Speaking Coach & Smart Flashcards
          </p>
        </div>

        {/* Search Input */}
        <div className="max-w-2xl mx-auto px-4">
          <div className="relative group">
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-2xl opacity-30 blur-lg group-hover:opacity-50 transition-opacity duration-500" />
            
            <div className="relative flex items-center gap-2 p-2 pl-4 bg-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Type a word to explore..."
                className="flex-1 bg-transparent text-white text-lg placeholder-gray-500 py-3 border-none outline-none focus:outline-none focus:ring-0 focus:border-transparent"
                style={{ boxShadow: 'none', outline: 'none', border: 'none' }}
              />
              
              <button
                onClick={handleSearch}
                disabled={loading || !query.trim()}
                className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-violet-500/25"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search size={20} />
                )}
              </button>
            </div>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-2xl overflow-hidden">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={`${suggestion.word}-${index}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSuggestion(suggestion.word);
                    }}
                    className="w-full px-4 py-3 text-left text-gray-200 hover:bg-violet-600/30 hover:text-white transition-colors flex items-center gap-3 border-b border-gray-800/50 last:border-b-0"
                  >
                    <Search size={16} className="text-gray-500" />
                    <span>{suggestion.word}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Translation Status */}
        {translating && (
          <div className="flex items-center justify-center gap-2 text-sm text-violet-400">
            <Loader2 className="animate-spin" size={16} />
            <span>Translating to Vietnamese...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="max-w-2xl mx-auto px-4">
            <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl backdrop-blur-sm">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="px-4">
            <WordResult
              entry={result.entry}
              examples={result.examples}
              definitionTranslations={result.definitionTranslations}
              ukIpa={result.ukIpa}
              usIpa={result.usIpa}
              ukAudioUrl={result.ukAudioUrl}
              usAudioUrl={result.usAudioUrl}
              vietnamesePronunciation={result.vietnamesePronunciation}
              stressNote={result.stressNote}
              pronunciationLoading={translating && !result.vietnamesePronunciation}
              ttsSettings={settings.tts}
              onSave={handleSave}
              isSaved={isSaved}
              saving={saving}
            />
          </div>
        )}

        {/* Empty State */}
        {!loading && !result && !error && (
          <div className="text-center py-12 space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-full backdrop-blur-sm border border-violet-500/20">
              <Sparkles className="text-violet-400" size={32} />
            </div>
            
            <div className="space-y-2">
              <p className="text-gray-300 font-medium">
                Start exploring English vocabulary
              </p>
              <p className="text-gray-500 text-sm">
                Search for words with pronunciation and Vietnamese translation
              </p>
            </div>
            
            {/* Quick search suggestions */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              {['beautiful', 'incredible', 'serendipity', 'eloquent'].map((word) => (
                <button
                  key={word}
                  onClick={() => {
                    setQuery(word);
                    setTimeout(handleSearch, 100);
                  }}
                  className="px-5 py-2.5 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/50 hover:border-violet-500/30 rounded-xl text-sm text-gray-300 hover:text-white transition-all duration-300 backdrop-blur-sm"
                >
                  {word}
                </button>
              ))}
            </div>

            {/* Tip about Gemini API */}
            {!settings.geminiApiKey && (
              <p className="text-xs text-gray-500 mt-4">
                💡 Add Gemini API key in Settings for Vietnamese pronunciation
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
