'use client';

import { useState } from 'react';
import { SavedWord, ReviewRating, TTSSettings } from '@/types';
import SpeakerIcon from './ui/SpeakerIcon';
import { useTTS } from '@/hooks/useTTS';

interface FlashcardProps {
  word: SavedWord;
  difficulty: number; // Current difficulty weight 0-100
  ttsSettings: TTSSettings;
  onReview: (rating: ReviewRating) => void;
}

export default function Flashcard({
  word,
  difficulty,
  ttsSettings,
  onReview,
}: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);
  const { speak, playUrl, isPlaying, isLoading } = useTTS();

  const handlePlayUK = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (word.ukAudioUrl) {
      await playUrl(word.ukAudioUrl, 'uk');
    } else {
      await speak(word.word, ttsSettings, 'uk');
    }
  };

  const handlePlayUS = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (word.usAudioUrl) {
      await playUrl(word.usAudioUrl, 'us');
    } else {
      await speak(word.word, ttsSettings, 'us');
    }
  };

  const handlePlayExample = async (e: React.MouseEvent, exampleId: string, text: string) => {
    e.stopPropagation();
    await speak(text, ttsSettings, exampleId);
  };

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  const handleReview = (e: React.MouseEvent, rating: ReviewRating) => {
    e.stopPropagation();
    setFlipped(false);
    // Short delay for flip animation, then trigger review
    setTimeout(() => onReview(rating), 300);
  };

  const ratingConfig = {
    0: { bg: 'bg-red-600 hover:bg-red-500', label: 'Again', emoji: '😵' },
    1: { bg: 'bg-orange-600 hover:bg-orange-500', label: 'Hard', emoji: '😓' },
    2: { bg: 'bg-emerald-600 hover:bg-emerald-500', label: 'Good', emoji: '😊' },
    3: { bg: 'bg-blue-600 hover:bg-blue-500', label: 'Easy', emoji: '🎯' },
  };

  const ratings: ReviewRating[] = [0, 1, 2, 3];

  // Difficulty indicator color
  const getDifficultyColor = () => {
    if (difficulty >= 70) return 'bg-red-500';
    if (difficulty >= 40) return 'bg-orange-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Small difficulty indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className={`w-2 h-2 rounded-full ${getDifficultyColor()}`} />
        <span className="text-xs text-gray-500">
          {difficulty >= 70 ? 'Hard word' : difficulty >= 40 ? 'Learning' : 'Easy word'}
        </span>
      </div>

      {/* 3D Flashcard Container */}
      <div 
        className="perspective-1000 cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={handleFlip}
      >
        <div 
          className="relative w-full transition-transform duration-500"
          style={{ 
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: '320px',
          }}
        >
          {/* Front Face */}
          <div 
            className="absolute inset-0 w-full h-full"
            style={{ 
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <div className="h-full bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 flex flex-col items-center justify-center shadow-xl">
              <p className="text-gray-400 text-sm mb-4">👆 Tap to reveal</p>
              <h2 className="text-5xl font-bold text-white mb-8">{word.word}</h2>
              
              {/* IPA */}
              <div className="flex gap-4 mb-6 text-sm">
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

              {/* Audio Buttons */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-blue-400">🇬🇧 UK</span>
                  <SpeakerIcon
                    onClick={(e) => handlePlayUK(e)}
                    isPlaying={isPlaying('uk')}
                    isLoading={isLoading('uk')}
                    size="lg"
                    variant="uk"
                  />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-red-400">🇺🇸 US</span>
                  <SpeakerIcon
                    onClick={(e) => handlePlayUS(e)}
                    isPlaying={isPlaying('us')}
                    isLoading={isLoading('us')}
                    size="lg"
                    variant="us"
                  />
                </div>
              </div>

              {/* Vietnamese Pronunciation */}
              {word.vietnamesePronunciation ? (
                <div className="mt-4 text-center">
                  <span className="text-violet-400 text-sm">🇻🇳 </span>
                  <span className="text-violet-200 font-medium">
                    &quot;{word.vietnamesePronunciation}&quot;
                  </span>
                  <p className="text-xs text-gray-500 mt-1">*Approximate only</p>
                </div>
              ) : (
                <div className="mt-4 text-center">
                  <span className="text-gray-500 text-xs">🇻🇳 No Vietnamese pronunciation</span>
                </div>
              )}
            </div>
          </div>

          {/* Back Face */}
          <div 
            className="absolute inset-0 w-full h-full"
            style={{ 
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="h-full bg-gradient-to-br from-violet-900/30 to-gray-900/80 backdrop-blur-sm border border-violet-500/30 rounded-2xl p-5 shadow-xl overflow-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">{word.word}</h3>
                <span className="text-xs text-violet-400">👆 Tap to flip back</span>
              </div>
              
              {/* Meanings */}
              <div className="space-y-3 mb-4">
                {word.meanings.slice(0, 2).map((meaning, idx) => (
                  <div key={idx} className="bg-gray-800/50 rounded-lg p-3">
                    <span className="text-violet-400 text-xs font-medium uppercase">
                      {meaning.partOfSpeech}
                    </span>
                    <p className="text-gray-200 text-sm mt-1">
                      {meaning.definitions[0]?.definition}
                    </p>
                  </div>
                ))}
              </div>

              {/* Examples */}
              {word.examples.length > 0 && (
                <div className="border-t border-gray-700 pt-3">
                  <p className="text-xs text-gray-400 mb-2 font-medium">📝 Examples:</p>
                  <div className="space-y-2">
                    {word.examples.slice(0, 3).map((example) => (
                      <div 
                        key={example.id}
                        className="flex items-start gap-2 bg-gray-800/30 rounded-lg p-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SpeakerIcon
                          onClick={(e) => handlePlayExample(e as React.MouseEvent, example.id, example.text)}
                          isPlaying={isPlaying(example.id)}
                          isLoading={isLoading(example.id)}
                          size="sm"
                        />
                        <div>
                          <p className="text-gray-200 text-xs">&quot;{example.text}&quot;</p>
                          {example.vietnameseTranslation && (
                            <p className="text-gray-400 text-xs italic">
                              → {example.vietnameseTranslation}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Review Buttons - Always visible */}
      <div className="grid grid-cols-4 gap-2">
        {ratings.map((rating) => (
          <button
            key={rating}
            onClick={(e) => handleReview(e, rating)}
            className={`${ratingConfig[rating].bg} text-white py-3 px-2 rounded-xl transition-all flex flex-col items-center shadow-lg hover:scale-105 active:scale-95`}
          >
            <span className="text-xl mb-1">{ratingConfig[rating].emoji}</span>
            <span className="font-medium text-sm">{ratingConfig[rating].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
