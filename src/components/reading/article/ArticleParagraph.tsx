'use client';

import { forwardRef } from 'react';
import { PlayCircle, PauseCircle, Loader2 } from 'lucide-react';

interface ArticleParagraphProps {
  paragraph: string;
  paragraphIndex: number;
  isCurrentParagraph: boolean;
  isPaused: boolean;
  autoTranslate: boolean;
  currentTranslation: string | null;
  translationLoading: boolean;
  highlightedWords: string[];
  onParagraphClick: (index: number) => void;
  onWordClick: (word: string, rect: DOMRect) => void;
}

const ArticleParagraph = forwardRef<HTMLDivElement, ArticleParagraphProps>(({
  paragraph,
  paragraphIndex,
  isCurrentParagraph,
  isPaused,
  autoTranslate,
  currentTranslation,
  translationLoading,
  highlightedWords,
  onParagraphClick,
  onWordClick,
}, ref) => {
  // Handle different heading levels
  if (paragraph.startsWith('## ')) {
    return (
      <div ref={ref} className="flex items-start gap-2 group mt-6 mb-2">
        <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`}
          onClick={() => onParagraphClick(paragraphIndex)} 
          className="article-paragraph-play"
        >
          {isCurrentParagraph && !isPaused ? <PauseCircle size={20} /> : <PlayCircle size={20} />}
        </button>
        <h2 className={`flex-1 min-w-0 text-xl md:text-2xl font-bold text-accent break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
          {paragraph.replace('## ', '')}
        </h2>
      </div>
    );
  }

  if (paragraph.startsWith('### ')) {
    return (
      <div ref={ref} className="flex items-start gap-2 group mt-4 mb-2">
        <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`}
          onClick={() => onParagraphClick(paragraphIndex)} 
          className="article-paragraph-play"
        >
          {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
        </button>
        <h3 className={`flex-1 min-w-0 text-lg md:text-xl font-semibold text-accent break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
          {paragraph.replace('### ', '')}
        </h3>
      </div>
    );
  }

  if (paragraph.startsWith('#### ')) {
    return (
      <div ref={ref} className="flex items-start gap-2 group mt-3 mb-1">
        <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`}
          onClick={() => onParagraphClick(paragraphIndex)} 
          className="article-paragraph-play"
        >
          {isCurrentParagraph && !isPaused ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
        </button>
        <h4 className={`flex-1 min-w-0 text-base md:text-lg font-semibold text-ink break-words ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 rounded' : ''}`}>
          {paragraph.replace('#### ', '')}
        </h4>
      </div>
    );
  }

  // Standard paragraph with bold support and word highlighting
  const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);

  return (
    <div ref={ref} className="flex items-start gap-2 group">
      <button data-intent="ghost" type="button" aria-label={`${isCurrentParagraph && !isPaused ? 'Tạm dừng' : 'Nghe'} đoạn ${paragraphIndex + 1}`}
        onClick={() => onParagraphClick(paragraphIndex)} 
        className="article-paragraph-play"
      >
        {isCurrentParagraph && !isPaused ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-secondary text-base md:text-lg leading-relaxed break-words select-none ${isCurrentParagraph ? 'bg-accent-soft -mx-2 px-2 py-1 rounded text-ink' : ''}`}>
          {parts.map((part, i) => {
            const isBold = part.startsWith('**') && part.endsWith('**');
            const textContent = isBold ? part.slice(2, -2) : part;
            const words = textContent.split(/(\s+)/);
            return (
              <span key={i} className={isBold ? "text-ink font-semibold" : ""}>
                {words.map((word, wIdx) => {
                  if (word.match(/^\s+$/)) return <span key={wIdx}>{word}</span>;
                  return (
                    <span 
                      key={wIdx}
                      className={`cursor-pointer hover:bg-blue-500/20 hover:text-accent active:bg-blue-500/40 rounded px-0.5 -mx-0.5 transition-colors ${
                        highlightedWords.some(hw => hw.toLowerCase() === word.toLowerCase().replace(/[.,!?;:()"']/g, '')) 
                          ? 'text-warning font-bold'
                          : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        onWordClick(word.replace(/[.,!?;:()"']/g, ''), rect);
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </p>
        {isCurrentParagraph && autoTranslate && (
          <div className="text-accent text-base italic mt-2 -mx-2 px-2 py-2 bg-accent-soft rounded border-l-2 border-blue-500">
            {translationLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 size={14} className="animate-spin"/> Translating...
              </span>
            ) : (
              currentTranslation && <span>🇻🇳 {currentTranslation}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

ArticleParagraph.displayName = 'ArticleParagraph';

export default ArticleParagraph;
