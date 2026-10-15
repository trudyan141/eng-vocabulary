'use client';

import PageHeader from '@/components/PageHeader';
import { useFlashcards } from '@/hooks/useFlashcards';
import { useSettings } from '@/hooks/useSettings';
import { useWords } from '@/hooks/useWords';
import Flashcard from '@/components/Flashcard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { BookOpen, RefreshCw } from 'lucide-react';

export default function FlashcardsPage() {
  const { words, loading: wordsLoading } = useWords();
  const { settings } = useSettings();
  const { 
    loading, 
    getCurrentWord, 
    getCurrentDifficulty,
    reviewCard, 
    reviewCount,
    totalCards,
    refresh 
  } = useFlashcards();

  const currentWord = getCurrentWord();
  const currentDifficulty = getCurrentDifficulty();

  if (loading || wordsLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Flashcards" description="Một chiếc thẻ, một lần nhớ lại. Tự chọn mức nhớ sau mỗi từ."/>
        <div className="h-80 bg-panel/50 rounded-2xl shimmer" />
      </div>
    );
  }

  if (words.length === 0 || totalCards === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Flashcards" description="Một chiếc thẻ, một lần nhớ lại. Tự chọn mức nhớ sau mỗi từ."/>
        <Card className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-full mb-4">
            <BookOpen className="text-accent" size={28} />
          </div>
          <h2 className="text-xl font-semibold text-ink mb-2">No words to review</h2>
          <p className="text-muted mb-4">
            Add words to your collection first to start reviewing flashcards
          </p>
          <Button onClick={() => window.location.href = '/'}>
            Search Words
          </Button>
        </Card>
      </div>
    );
  }

  if (!currentWord) {
    return (
      <div className="space-y-6">
        <PageHeader title="Flashcards" description="Một chiếc thẻ, một lần nhớ lại. Tự chọn mức nhớ sau mỗi từ."/>
        <Card className="text-center py-12">
          <p className="text-muted mb-4">Loading cards...</p>
          <Button onClick={refresh} icon={<RefreshCw size={18} />}>
            Refresh
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header - minimal */}
      <div className="flex items-center justify-between">
        <PageHeader title="Flashcards" description="Một chiếc thẻ, một lần nhớ lại. Tự chọn mức nhớ sau mỗi từ."/>
        {reviewCount > 0 && (
          <span className="text-xs text-muted">
            {reviewCount} reviewed
          </span>
        )}
      </div>

      {/* Flashcard - simplified props */}
      <Flashcard
        word={currentWord}
        difficulty={currentDifficulty}
        ttsSettings={settings.tts}
        onReview={reviewCard}
      />
    </div>
  );
}
