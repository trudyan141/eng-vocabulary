'use client';

import {kawaiiSound} from './manga/KawaiiSound';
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
    setFlipped(!flipped);void kawaiiSound.play('select');
  };

  const handleReview = (e: React.MouseEvent, rating: ReviewRating) => {
    e.stopPropagation();
    setFlipped(false);
    onReview(rating);
  };

  const ratingConfig = {
    0: { bg: 'bg-pink text-danger border-danger/30', label: 'Again', emoji: '😵' },
    1: { bg: 'bg-peach text-warning border-warning/30', label: 'Hard', emoji: '😓' },
    2: { bg: 'bg-mint text-success border-success/30', label: 'Good', emoji: '😊' },
    3: { bg: 'bg-panel text-accent border-accent/30', label: 'Easy', emoji: '🎯' },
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
        <span className="text-xs text-muted">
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
            inert={flipped}
            style={{ 
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <div className="h-full bg-peach border-2 border-[var(--hero-line)] rounded-[24px] p-6 flex flex-col items-center justify-center shadow-xl">
              <p className="text-muted text-sm mb-4">👆 Tap to reveal</p>
              <h2 className="text-4xl sm:text-5xl break-words font-bold text-ink mb-8">{word.word}</h2>
              
              {/* IPA */}
              <div className="flex gap-4 mb-6 text-sm">
                {word.ukIpa && (
                  <span className="text-muted">
                    <span className="text-accent">UK</span> {word.ukIpa}
                  </span>
                )}
                {word.usIpa && (
                  <span className="text-muted">
                    <span className="text-danger">US</span> {word.usIpa}
                  </span>
                )}
              </div>

              {/* Audio Buttons */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-accent">🇬🇧 UK</span>
                  <SpeakerIcon
                    onClick={(e) => handlePlayUK(e)}
                    isPlaying={isPlaying('uk')}
                    isLoading={isLoading('uk')}
                    size="lg"
                    variant="uk"
                  />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-danger">🇺🇸 US</span>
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
                  <span className="text-accent text-sm">🇻🇳 </span>
                  <span className="text-accent font-medium">
                    &quot;{word.vietnamesePronunciation}&quot;
                  </span>
                  <p className="text-xs text-muted mt-1">*Approximate only</p>
                </div>
              ) : (
                <div className="mt-4 text-center">
                  <span className="text-muted text-xs">🇻🇳 No Vietnamese pronunciation</span>
                </div>
              )}
            </div>
          </div>

          {/* Back Face */}
          <div 
            className="absolute inset-0 w-full h-full"
            inert={!flipped}
            style={{ 
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="h-full bg-surface border-2 border-line-strong rounded-[24px] p-5 shadow-xl overflow-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-ink">{word.word}</h3>
                <span className="text-xs text-accent">👆 Tap to flip back</span>
              </div>
              
              {/* Meanings */}
              <div className="space-y-3 mb-4">
                {word.meanings.slice(0, 2).map((meaning, idx) => (
                  <div key={idx} className="bg-panel/50 rounded-lg p-3">
                    <span className="text-accent text-xs font-medium uppercase">
                      {meaning.partOfSpeech}
                    </span>
                    <p className="text-ink text-sm mt-1">
                      {meaning.definitions[0]?.definition}
                    </p>
                  </div>
                ))}
              </div>

              {/* Examples */}
              {word.examples.length > 0 && (
                <div className="border-t border-line pt-3">
                  <p className="text-xs text-muted mb-2 font-medium">📝 Examples:</p>
                  <div className="space-y-2">
                    {word.examples.slice(0, 3).map((example) => (
                      <div 
                        key={example.id}
                        className="flex items-start gap-2 bg-panel/30 rounded-lg p-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SpeakerIcon
                          onClick={(e) => handlePlayExample(e as React.MouseEvent, example.id, example.text)}
                          isPlaying={isPlaying(example.id)}
                          isLoading={isLoading(example.id)}
                          size="sm"
                        />
                        <div>
                          <p className="text-ink text-xs">&quot;{example.text}&quot;</p>
                          {example.vietnameseTranslation && (
                            <p className="text-muted text-xs italic">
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

      <button data-intent="secondary" type="button" className="club-button secondary w-full" aria-pressed={flipped} onClick={handleFlip}>{flipped?'Xem mặt từ vựng':'Lật thẻ · xem nghĩa'}</button>
      {/* Review Buttons - Always visible */}
      <div className="grid grid-cols-4 gap-2">
        {ratings.map((rating) => (
          <button data-intent={rating===0?'danger':rating===1?'warning':rating===2?'success':'secondary'}
            key={rating}
            onClick={(e) => handleReview(e, rating)}
            className={`${ratingConfig[rating].bg} border-2 py-3 px-2 rounded-xl transition-all flex flex-col items-center shadow-lg hover:scale-105 active:scale-95`}
          >
            <span className="text-xl mb-1">{ratingConfig[rating].emoji}</span>
            <span className="font-medium text-sm">{ratingConfig[rating].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
