'use client';
import { memo } from 'react';

interface WordItemProps {
  word: string;
  itemKey: string;
  isBold: boolean;
  isHighlighted: boolean;
  isHidden: boolean;
  userValue: string;
  showResults: boolean;
  exerciseMode: boolean;
  onInputChange: (key: string, value: string) => void;
  onWordClick: (word: string, e: React.MouseEvent) => void;
}

const WordItem = memo(({
  word,
  itemKey,
  isBold,
  isHighlighted,
  isHidden,
  userValue,
  showResults,
  exerciseMode,
  onInputChange,
  onWordClick
}: WordItemProps) => {
  const cleanWord = word.replace(/[.,!?;:()"']/g, '');
  
  // Actually, splitting by \s+ keeps punctuation attached. e.g "hello,"
  // Let's extract prefix/suffix punctuation
  const match = word.match(/^([^\w]*)([\w'-]+)([^\w]*)$/);
  
  if (isHidden && match) {
    const [, prefix, coreWord, suffix] = match;
    
    let statusClass = 'border-gray-500 text-secondary';
    if (showResults) {
      if (userValue.toLowerCase().trim() === coreWord.toLowerCase()) {
         statusClass = 'border-green-500 text-success bg-green-500/10 font-medium';
      } else {
         statusClass = 'border-red-500 text-danger bg-red-500/10';
      }
    }

    return (
      <span className="inline-flex items-baseline mx-0.5">
        {prefix}
        <span className="relative inline-block">
           <input 
             type="text"
             aria-label={`Missing word ${itemKey}`}
             value={userValue}
             onChange={(e) => onInputChange(itemKey, e.target.value)}
             className={`bg-transparent border-b-2 outline-none text-center px-1 py-0 min-w-[30px] transition-colors ${statusClass}`}
             style={{ width: `${Math.max(coreWord.length, 3) * 10}px` }}
             autoComplete="off"
             autoCorrect="off"
             spellCheck="false"
           />
           {showResults && userValue.toLowerCase().trim() !== coreWord.toLowerCase() && (
             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-panel border border-line text-success text-xs rounded shadow-lg whitespace-nowrap z-10 pointer-events-none">
               {coreWord}
             </div>
           )}
        </span>
        {suffix}
      </span>
    );
  }

  return (
    <span 
      className={`cursor-pointer hover:bg-blue-500/20 hover:text-accent active:bg-blue-500/40 rounded px-0.5 -mx-0.5 transition-colors ${
        isHighlighted ? 'text-warning font-bold' : (isBold ? 'text-ink font-semibold' : '')
      }`}
      onClick={(e) => {
        if (exerciseMode) return; 
        onWordClick(cleanWord, e);
      }}
    >
      {word}
    </span>
  );
});

WordItem.displayName = 'WordItem';

export default WordItem;
