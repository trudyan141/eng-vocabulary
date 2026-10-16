import React from 'react';
import { BookOpen } from 'lucide-react';

interface VocabularyListProps {
  vocabulary: { word: string; meaning: string; partOfSpeech?: string }[];
  onWordClick: (word: string, e: React.MouseEvent) => void;
}

export default function VocabularyList({ vocabulary, onWordClick }: VocabularyListProps) {
  if (!vocabulary || vocabulary.length === 0) return null;

  return (
    <div className="bg-surface/60 backdrop-blur-sm border border-line/50 rounded-2xl overflow-hidden p-6 mt-6">
      <h3 className="text-xl font-bold text-ink mb-4 flex items-center gap-2">
        <BookOpen size={20} className="text-warning" />
        Vocabulary Review
      </h3>
      
      {/* Revised UI: List of clickable yellow words */}
      <div className="flex flex-wrap gap-3">
        {vocabulary.map((vocab, index) => (
          <button data-intent="secondary"
            key={index}
            onClick={(e) => onWordClick(vocab.word, e)}
            className="text-warning hover:text-warning font-bold text-lg hover:underline transition-colors px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg cursor-pointer"
            title={vocab.meaning} // Fallback tooltip
          >
            {vocab.word}
          </button>
        ))}
      </div>
    </div>
  );
}
