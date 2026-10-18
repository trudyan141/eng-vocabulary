import React from 'react';
import './vocabulary-list.css';
import { BookOpen } from 'lucide-react';

interface VocabularyListProps {
  vocabulary: { word: string; meaning: string; partOfSpeech?: string }[];
  onWordClick: (word: string, e: React.MouseEvent) => void;
}

export default function VocabularyList({ vocabulary, onWordClick }: VocabularyListProps) {
  if (!vocabulary || vocabulary.length === 0) return null;

  return (
    <div className="article-vocabulary">
      <h3 className="article-vocabulary-heading">
        <BookOpen size={18} aria-hidden="true" />
        <span>Vocabulary Review</span>
      </h3>
      
      <div className="article-vocabulary-words">
        {vocabulary.map((vocab, index) => (
          <button type="button" data-intent="ghost"
            key={index}
            onClick={(e) => onWordClick(vocab.word, e)}
            className="article-vocabulary-word"
            title={vocab.meaning} // Fallback tooltip
          >
            {vocab.word}
          </button>
        ))}
      </div>
    </div>
  );
}
