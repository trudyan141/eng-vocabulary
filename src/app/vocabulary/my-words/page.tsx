'use client';

import PageHeader from '@/components/PageHeader';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SavedWord } from '@/types';
import { useWords } from '@/hooks/useWords';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import Card from '@/components/ui/Card';
import SpeakerIcon from '@/components/ui/SpeakerIcon';
import Button from '@/components/ui/Button';
import ExampleSentenceCard from '@/components/ExampleSentence';
import { Trash2, ChevronDown, ChevronUp, BookOpen, PenLine, Mic } from 'lucide-react';
import { toast } from 'sonner';
import IPAPracticeModal from '@/components/speaking/IPAPracticeModal';
import { IpaSound } from '@/data/ipa-data';
import { getWordScores, saveWordScore } from '@/services/wordPronunciation';
import { useMemo } from 'react';
import { translateWordToVietnamese } from '@/services/translation';
import { getVietnamesePronunciation, getCachedPronunciation } from '@/services/pronunciation';
import { enrichWordVietnamese } from '@/services/storage';
import { loadWordPhonetics } from '@/services/word-phonetics';

export default function MyWordsPage() {
  const router = useRouter();
  const { words, loading, removeWord, refresh } = useWords();
  const { settings } = useSettings();
  const { speak, playUrl, isPlaying, isLoading } = useTTS();
  const [filter,setFilter]=useState(''),[page,setPage]=useState(0);
  const filteredWords=useMemo(()=>words.filter(w=>w.word.toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase())),[words,filter]);
  const pageCount=Math.max(1,Math.ceil(filteredWords.length/40)),currentPage=Math.min(page,pageCount-1),visibleWords=filteredWords.slice(currentPage*40,currentPage*40+40);
  const [expandedWord, setExpandedWord] = useState<string | null>(null);
  const [practiceWord, setPracticeWord] = useState<SavedWord | null>(null);
  const [wordScores, setWordScores] = useState<Record<string, number>>({});

  const [updatingWord, setUpdatingWord] = useState<string | null>(null);
  const [updateErrors, setUpdateErrors] = useState<Record<string, string>>({});
  const updateAbort = useRef<AbortController | null>(null);
  useEffect(() => () => updateAbort.current?.abort(), []);

  const updateIPA = async (word: SavedWord) => {
    if (updateAbort.current) return;
    const controller = new AbortController(); updateAbort.current = controller;
    setUpdatingWord(word.id); setUpdateErrors(errors => ({...errors, [word.id]:''}));
    try {
      const phonetics = await loadWordPhonetics(word.word, settings, controller.signal, word);
      if (controller.signal.aborted) return;
      if (!await enrichWordVietnamese(word.id, phonetics)) throw new Error('Từ này đã được xóa khỏi sổ từ.');
      await refresh();
    } catch (error) {
      if (!controller.signal.aborted) setUpdateErrors(errors => ({...errors,[word.id]:error instanceof Error ? error.message : 'Chưa tải được IPA.'}));
    } finally {
      if (!controller.signal.aborted) setUpdatingWord(null);
      if (updateAbort.current === controller) updateAbort.current = null;
    }
  };

  const updateVietnamese = async (word: SavedWord) => {
    if (updateAbort.current) return;
    const controller = new AbortController(); updateAbort.current = controller;
    setUpdatingWord(word.id); setUpdateErrors(errors => ({...errors, [word.id]:''}));
    try {
      const [meaning, pronunciation] = await Promise.allSettled([
        word.vietnameseMeaning?.trim() ? Promise.resolve(word.vietnameseMeaning) : translateWordToVietnamese(word.word, controller.signal, settings),
        word.vietnamesePronunciation?.trim() ? Promise.resolve({vietnamesePronunciation:word.vietnamesePronunciation, stressNote:word.stressNote}) :
          Promise.resolve(getCachedPronunciation(word.word)).then(cached => cached || getVietnamesePronunciation(word.word, word.ukIpa || word.usIpa, settings.geminiApiKey, controller.signal)),
      ]);
      if (controller.signal.aborted) return;
      const details = {
        vietnameseMeaning: meaning.status === 'fulfilled' ? meaning.value : undefined,
        ...(pronunciation.status === 'fulfilled' ? pronunciation.value : undefined),
      };
      if (!details.vietnameseMeaning && !details.vietnamesePronunciation) throw new Error('Chưa tải được thông tin. Kiểm tra Gemini trong Cài đặt rồi thử lại.');
      const persisted = await enrichWordVietnamese(word.id, details);
      if (!persisted) throw new Error('Từ này đã được xóa khỏi sổ từ.');
      await refresh();
      if (!details.vietnameseMeaning?.trim() || !details.vietnamesePronunciation?.trim()) {
        setUpdateErrors(errors => ({...errors, [word.id]:'Đã lưu phần tải được. Vẫn còn thông tin thiếu; bạn có thể cập nhật lại.'}));
      } else toast.success('Đã cập nhật nghĩa và phát âm tiếng Việt');
    } catch (error) {
      if (!controller.signal.aborted) setUpdateErrors(errors => ({...errors, [word.id]:error instanceof Error ? error.message : 'Chưa cập nhật được. Hãy thử lại.'}));
    } finally {
      if (!controller.signal.aborted) setUpdatingWord(null);
      if (updateAbort.current === controller) updateAbort.current = null;
    }
  };

  const persistedScores = useMemo(() => {
    const scores = getWordScores();
    return Object.fromEntries(words.flatMap(word => scores[word.id] ? [[word.id, scores[word.id].score]] : []));
  }, [words]);
  const displayScores = { ...persistedScores, ...wordScores };

  const handlePlayUK = async (word: SavedWord) => {
    if (word.ukAudioUrl) {
      await playUrl(word.ukAudioUrl, `${word.id}-uk`);
    } else {
      await speak(word.word, settings.tts, `${word.id}-uk`);
    }
  };

  const handlePlayUS = async (word: SavedWord) => {
    if (word.usAudioUrl) {
      await playUrl(word.usAudioUrl, `${word.id}-us`);
    } else {
      await speak(word.word, settings.tts, `${word.id}-us`);
    }
  };

  const handlePlayExample = async (wordId: string, exampleId: string, text: string) => {
    await speak(text, settings.tts, `${wordId}-${exampleId}`);
  };

  const handleDelete = async (id: string, word: string) => {
    if (confirm(`Delete "${word}" from your collection?`)) {
      try {
        await removeWord(id);
        toast.success(`"${word}" removed from collection`);
      } catch {
        toast.error('Could not remove word. Your collection has not changed. Please try again.');
      }
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedWord(expandedWord === id ? null : id);
  };

  const handlePractice = (word: SavedWord, e: React.MouseEvent) => {
    e.stopPropagation();
    setPracticeWord(word);
  };

  const handleSaveScore = async (wordId: string, word: string, score: number) => {
    try{await saveWordScore(wordId, word, score)}catch{toast.error('Chưa lưu được lần luyện. Thử lại.');return}
    setWordScores(prev => ({ ...prev, [wordId]: score }));
    toast.success(`Score saved: ${score}/100`);
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'bg-hover';
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Convert SavedWord to IpaSound format for modal
  const wordAsIpaSound = useMemo((): IpaSound | null => {
    if (!practiceWord) return null;
    
    return {
      id: practiceWord.id,
      symbol: practiceWord.word,
      name: practiceWord.word,
      description: practiceWord.meanings[0]?.definitions[0]?.definition || '',
      youtubeUrl: '', // Not used for word practice
      examples: [{
        word: practiceWord.word,
        transcription: practiceWord.ukIpa || practiceWord.usIpa || '',
      }],
    };
  }, [practiceWord]);

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="My Words" description="Sổ từ nhỏ của bạn. Nghe, xem ví dụ và mang từ vào bài luyện."/>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-panel/50 rounded-2xl shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader title="My Words" description="Những từ bạn muốn nhớ, mỗi ngày một chút."/>
        <span className="text-muted">
          {words.length} {words.length === 1 ? 'word' : 'words'}
        </span>
      </div>

      {words.length>0?<div className="club-form-row"><label htmlFor="word-filter">Tìm trong sổ từ</label><input id="word-filter" type="search" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}} placeholder="Từ bạn muốn ôn…"/><p className="club-small">{filteredWords.length} từ phù hợp · tối đa 40 từ mỗi trang để cuộn mượt hơn</p></div>:null}
      {words.length === 0 ? (
        <Card className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-full mb-4">
            <BookOpen className="text-accent" size={28} />
          </div>
          <h2 className="text-xl font-semibold text-ink mb-2">No words saved yet</h2>
          <p className="text-muted mb-4">
            Search for words and save them to build your vocabulary
          </p>
          <Button onClick={() => window.location.href = '/'}>
            Start Searching
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {visibleWords.map((word) => (
            <Card key={word.id} className="overflow-hidden">
              {/* Word Header - Clickable */}
              <div 
                className="flex flex-wrap items-center justify-between gap-4 cursor-pointer"
                onClick={() => toggleExpand(word.id)}
              >
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <div>
                    <h2 className="text-xl font-semibold text-ink capitalize">
                      {word.word}
                    </h2>
                    {/* Progress Bar - Right under word */}
                    <div className="mt-1 w-full bg-panel rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getScoreColor(displayScores[word.id])}`}
                        style={{ width: `${displayScores[word.id] || 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="saved-word-accents">
                    <div className="saved-word-accent" data-accent="uk">
                    <SpeakerIcon
                      onClick={(e) => {
                        e?.stopPropagation();
                        void handlePlayUK(word); // useTTS handles playback failure.
                      }}
                      isPlaying={isPlaying(`${word.id}-uk`)}
                      isLoading={isLoading(`${word.id}-uk`)}
                      size="sm"
                      variant="uk"
                    />
                      <span><b>UK</b>{word.ukIpa && <span>{word.ukIpa}</span>}</span>
                    </div>
                    <div className="saved-word-accent" data-accent="us">
                    <SpeakerIcon
                      onClick={(e) => {
                        e?.stopPropagation();
                        void handlePlayUS(word); // useTTS handles playback failure.
                      }}
                      isPlaying={isPlaying(`${word.id}-us`)}
                      isLoading={isLoading(`${word.id}-us`)}
                      size="sm"
                      variant="us"
                    />
                      <span><b>US</b>{word.usIpa && <span>{word.usIpa}</span>}</span>
                    </div>
                  </div>
                  {(!word.ukIpa || !word.usIpa) && <div className="saved-word-ipa-update" onClick={e => e.stopPropagation()}>
                    <button data-intent="ghost" disabled={!!updatingWord} onClick={() => void updateIPA(word)}>{updatingWord === word.id ? 'Đang tải IPA…' : 'Tải IPA'}</button>
                    {updateErrors[word.id] && <small role="alert">{updateErrors[word.id]}</small>}
                  </div>}
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Practice Pronunciation Button */}
                  <button data-intent="secondary"
                    onClick={(e) => handlePractice(word, e)}
                    className="inline-flex size-11 items-center justify-center bg-panel hover:bg-hover border-2 border-line-strong rounded-2xl transition-colors"
                    title="Practice pronunciation"
                  >
                    <Mic size={18} className="text-success" />
                  </button>
                  {/* Exercise Button */}
                  <button data-intent="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/exercise/${word.id}`);
                    }}
                    className="inline-flex size-11 items-center justify-center bg-surface hover:bg-hover border-2 border-line-strong rounded-2xl transition-colors"
                    title="Practice writing"
                  >
                    <PenLine size={18} className="text-accent" />
                  </button>
                  <span className="text-sm text-muted">
                    {word.meanings[0]?.partOfSpeech}
                  </span>
                  {expandedWord === word.id ? (
                    <ChevronUp size={20} className="text-muted" />
                  ) : (
                    <ChevronDown size={20} className="text-muted" />
                  )}
                </div>
              </div>

              {/* Expanded Content */}
              {expandedWord === word.id && (
                <div className="mt-4 pt-4 border-t border-line space-y-4">
                  <div className="space-y-2" aria-live="polite">
                    {word.vietnameseMeaning?.trim() && <p className="text-ink"><span className="block text-xs text-muted">Nghĩa tiếng Việt</span>{word.vietnameseMeaning}</p>}
                    {(!word.vietnameseMeaning?.trim() || !word.vietnamesePronunciation?.trim()) && <button data-intent="ghost" type="button" className="text-action" disabled={updatingWord !== null} aria-busy={updatingWord === word.id} onClick={() => void updateVietnamese(word)}>{updatingWord === word.id ? 'Đang cập nhật…' : 'Cập nhật tiếng Việt'}</button>}
                    {updateErrors[word.id] && <p role="alert" className="text-sm text-muted">{updateErrors[word.id]}</p>}
                  </div>
                  {/* Vietnamese Pronunciation */}
                  {word.vietnamesePronunciation ? (
                    <div className="word-pronunciation">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-accent font-medium text-sm">🇻🇳 Vietnamese Pronunciation</span>
                      </div>
                      <p className="text-lg text-accent font-medium">
                        &quot;{word.vietnamesePronunciation}&quot;
                      </p>
                      {word.stressNote && (
                        <p className="text-sm text-muted mt-1">
                          ({word.stressNote})
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted text-sm">Chưa có cách đọc tiếng Việt.</p>
                  )}

                  {/* Meanings */}
                  {word.meanings.slice(0, 2).map((meaning, idx) => (
                    <div key={idx}>
                      <span className="text-accent text-sm capitalize font-medium">
                        {meaning.partOfSpeech}
                      </span>
                      <p className="text-ink text-sm mt-1">
                        {meaning.definitions[0]?.definition}
                      </p>
                    </div>
                  ))}

                  {/* Examples */}
                  <div className="space-y-2">
                    <p className="text-sm text-muted font-medium">Examples:</p>
                    {word.examples.slice(0, 5).map((example) => (
                      <ExampleSentenceCard
                        key={example.id}
                        example={example}
                        onPlay={() => handlePlayExample(word.id, example.id, example.text)}
                        isPlaying={isPlaying(`${word.id}-${example.id}`)}
                        isLoading={isLoading(`${word.id}-${example.id}`)}
                      />
                    ))}
                  </div>

                  {/* Delete Button */}
                  <div className="flex justify-end pt-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDelete(word.id, word.word); // The handler reports write failure.
                      }}
                      icon={<Trash2 size={16} />}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {words.length>0?<nav className="club-inline justify-between" aria-label="Trang từ vựng"><button data-intent="secondary" className="club-button secondary" disabled={currentPage===0} onClick={()=>{setPage(currentPage-1);setExpandedWord(null)}}>Trang trước</button><span role="status">Trang {currentPage+1} / {pageCount}</span><button data-intent="secondary" className="club-button secondary" disabled={currentPage+1>=pageCount} onClick={()=>{setPage(currentPage+1);setExpandedWord(null)}}>Trang tiếp</button></nav>:null}
      {words.length>0&&!filteredWords.length?<p className="club-empty">Chưa tìm thấy từ này trong sổ. Thử một từ ngắn hơn nhé.</p>:null}
      {/* Pronunciation Practice Modal */}
      {practiceWord && wordAsIpaSound && (
        <IPAPracticeModal
          sound={wordAsIpaSound}
          targetWord={practiceWord.word}
          isOpen={!!practiceWord}
          onClose={() => setPracticeWord(null)}
          onSaveScore={(score) => handleSaveScore(practiceWord.id, practiceWord.word, score)}
          currentScore={wordScores[practiceWord.id]}
        />
      )}
    </div>
  );
}
