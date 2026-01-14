'use client';

import { useState } from 'react';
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
import { getWordScore, saveWordScore } from '@/services/wordPronunciation';
import { useEffect, useMemo } from 'react';

export default function MyWordsPage() {
  const router = useRouter();
  const { words, loading, removeWord } = useWords();
  const { settings } = useSettings();
  const { speak, playUrl, isPlaying, isLoading } = useTTS();
  const [expandedWord, setExpandedWord] = useState<string | null>(null);
  const [practiceWord, setPracticeWord] = useState<SavedWord | null>(null);
  const [wordScores, setWordScores] = useState<Record<string, number>>({});

  // Load pronunciation scores
  useEffect(() => {
    const scores: Record<string, number> = {};
    words.forEach(word => {
      const score = getWordScore(word.id);
      if (score) {
        scores[word.id] = score.score;
      }
    });
   setWordScores(scores);
  }, [words]);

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
      await removeWord(id);
      toast.success(`"${word}" removed from collection`);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedWord(expandedWord === id ? null : id);
  };

  const handlePractice = (word: SavedWord, e: React.MouseEvent) => {
    e.stopPropagation();
    setPracticeWord(word);
  };

  const handleSaveScore = (wordId: string, word: string, score: number) => {
    saveWordScore(wordId, word, score);
    setWordScores(prev => ({ ...prev, [wordId]: score }));
    toast.success(`Score saved: ${score}/100`);
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'bg-gray-700';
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
        <h1 className="text-3xl font-bold text-white mb-6">My Words</h1>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-800/50 rounded-2xl shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">My Words</h1>
        <span className="text-gray-400">
          {words.length} {words.length === 1 ? 'word' : 'words'}
        </span>
      </div>

      {words.length === 0 ? (
        <Card className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-500/10 rounded-full mb-4">
            <BookOpen className="text-violet-400" size={28} />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No words saved yet</h2>
          <p className="text-gray-400 mb-4">
            Search for words and save them to build your vocabulary
          </p>
          <Button onClick={() => window.location.href = '/'}>
            Start Searching
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {words.map((word) => (
            <Card key={word.id} className="overflow-hidden">
              {/* Word Header - Clickable */}
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleExpand(word.id)}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white capitalize">
                      {word.word}
                    </h2>
                    {/* Progress Bar - Right under word */}
                    <div className="mt-1 w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getScoreColor(wordScores[word.id])}`}
                        style={{ width: `${wordScores[word.id] || 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <SpeakerIcon
                      onClick={(e) => {
                        e?.stopPropagation();
                        handlePlayUK(word);
                      }}
                      isPlaying={isPlaying(`${word.id}-uk`)}
                      isLoading={isLoading(`${word.id}-uk`)}
                      size="sm"
                      variant="uk"
                    />
                    <SpeakerIcon
                      onClick={(e) => {
                        e?.stopPropagation();
                        handlePlayUS(word);
                      }}
                      isPlaying={isPlaying(`${word.id}-us`)}
                      isLoading={isLoading(`${word.id}-us`)}
                      size="sm"
                      variant="us"
                    />
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Practice Pronunciation Button */}
                  <button
                    onClick={(e) => handlePractice(word, e)}
                    className="p-2 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-lg transition-colors"
                    title="Practice pronunciation"
                  >
                    <Mic size={18} className="text-emerald-400" />
                  </button>
                  {/* Exercise Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/exercise/${word.id}`);
                    }}
                    className="p-2 bg-violet-500/20 hover:bg-violet-500/40 rounded-lg transition-colors"
                    title="Practice writing"
                  >
                    <PenLine size={18} className="text-violet-400" />
                  </button>
                  <span className="text-sm text-gray-400">
                    {word.meanings[0]?.partOfSpeech}
                  </span>
                  {expandedWord === word.id ? (
                    <ChevronUp size={20} className="text-gray-400" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-400" />
                  )}
                </div>
              </div>

              {/* Expanded Content */}
              {expandedWord === word.id && (
                <div className="mt-4 pt-4 border-t border-gray-700 space-y-4">
                  {/* IPA */}
                  <div className="flex gap-4 text-sm">
                    {word.ukIpa && (
                      <span className="text-gray-400">
                        <span className="text-blue-400">UK</span> {word.ukIpa}
                      </span>
                    )}
                    {word.usIpa && (
                      <span className="text-gray-400">
                        <span className="text-red-400">US</span> {word.usIpa}
                      </span>
                    )}
                  </div>

                  {/* Vietnamese Pronunciation */}
                  {word.vietnamesePronunciation ? (
                    <div className="bg-gradient-to-r from-violet-900/30 to-fuchsia-900/30 border border-violet-500/30 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-violet-400 font-medium text-sm">🇻🇳 Vietnamese Pronunciation</span>
                      </div>
                      <p className="text-lg text-violet-200 font-medium">
                        &quot;{word.vietnamesePronunciation}&quot;
                      </p>
                      {word.stressNote && (
                        <p className="text-sm text-gray-400 mt-1">
                          ({word.stressNote})
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-800/30 border border-gray-700/30 rounded-xl p-3">
                      <span className="text-gray-500 text-sm">🇻🇳 No Vietnamese pronunciation</span>
                    </div>
                  )}

                  {/* Meanings */}
                  {word.meanings.slice(0, 2).map((meaning, idx) => (
                    <div key={idx}>
                      <span className="text-violet-400 text-sm capitalize font-medium">
                        {meaning.partOfSpeech}
                      </span>
                      <p className="text-gray-200 text-sm mt-1">
                        {meaning.definitions[0]?.definition}
                      </p>
                    </div>
                  ))}

                  {/* Examples */}
                  <div className="space-y-2">
                    <p className="text-sm text-gray-400 font-medium">Examples:</p>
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
                        handleDelete(word.id, word.word);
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
