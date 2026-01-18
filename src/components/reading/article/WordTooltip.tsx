import React, { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X, Zap, BookOpen, Check, BookmarkPlus, Volume2 } from 'lucide-react';
import type { DictionaryEntry, ExampleSentence } from '@/types';
import { extractPhonetics } from '@/services/dictionary';

interface WordTooltipProps {
  word: string;
  position: { x: number; y: number; placement?: 'top' | 'bottom' };
  showFullDetails: boolean;
  loadingQuick: boolean;
  quickTranslation: string | null;
  loadingWord: boolean;
  wordData: DictionaryEntry | null;
  vietnamesePron: { vietnamesePronunciation?: string; stressNote?: string } | null;
  isSaved: boolean;
  saving: boolean;
  definitionTranslations: Map<string, string>;
  onClose: () => void;
  onQuickLookup: () => void;
  onWordLookup: () => void;
  onSave: () => void;
  onPlayAudio: (url: string) => void;
}

export default function WordTooltip({
  word,
  position,
  showFullDetails,
  loadingQuick,
  quickTranslation,
  loadingWord,
  wordData,
  vietnamesePron,
  isSaved,
  saving,
  definitionTranslations,
  onClose,
  onQuickLookup,
  onWordLookup,
  onSave,
  onPlayAudio
}: WordTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  if (typeof window === 'undefined') return null;

  return createPortal(
    <div
      ref={tooltipRef}
      style={{
        position: 'fixed',
        left: (window.innerWidth < 768 && showFullDetails) ? '50%' : `${position.x}px`,
        top: (window.innerWidth < 768 && showFullDetails) ? '50%' : `${position.y}px`,
        transform: (window.innerWidth < 768 && showFullDetails) 
          ? 'translate(-50%, -50%)' 
          : position.placement === 'bottom' 
            ? 'translate(-50%, 0)' 
            : 'translate(-50%, -100%)',
        zIndex: 9999,
        width: (window.innerWidth < 768 && showFullDetails) ? '95vw' : 'auto',
        maxWidth: '100vw'
      }}
    >
      {!showFullDetails ? (
        <div className="flex flex-col gap-2 p-2 bg-gray-900/95 backdrop-blur-xl border border-violet-500/20 rounded-xl shadow-2xl">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-gray-800">
            <span className="text-sm font-bold text-white max-w-[150px] truncate">{word}</span>
            <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={14} /></button>
          </div>
          {quickTranslation && (
            <div className="px-2 py-1 mb-1">
              <p className="text-emerald-400 font-medium text-lg">{quickTranslation}</p>
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={onQuickLookup} disabled={loadingQuick} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold">
              {loadingQuick ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} fill="currentColor" />} Nhanh
            </button>
            <button onClick={onWordLookup} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-semibold">
               <BookOpen size={14} /> Study
            </button>
          </div>
        </div>
      ) : (
         <div className="bg-gray-900/95 backdrop-blur-xl border-2 border-violet-500/30 rounded-2xl shadow-2xl shadow-violet-500/20 max-w-md w-[90vw] overflow-hidden">
           <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border-b border-violet-500/20">
             <h3 className="text-xl font-bold text-white">{word}</h3>
             <div className="flex items-center gap-2">
               <button onClick={onSave} disabled={saving || isSaved} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${isSaved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-violet-600 hover:bg-violet-500 text-white'}`}>
                 {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />} {isSaved ? 'Saved' : 'Save'}
               </button>
               <button onClick={onClose} className="text-gray-400 hover:text-white p-1.5"><X size={20} /></button>
             </div>
           </div>
           <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar">
             {loadingWord ? (
               <div className="flex items-center justify-center py-8"><Loader2 className="animate-spin text-violet-400" size={24} /></div>
             ) : wordData ? (
               <div className="space-y-4">
                 {(() => {
                   const phonetics = extractPhonetics(wordData);
                   return (phonetics.ukIpa || phonetics.usIpa || vietnamesePron?.vietnamesePronunciation) && (
                     <div className="space-y-2">
                       <div className="flex gap-2">
                         {phonetics.ukIpa && (
                           <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-2 py-1 border border-violet-500/20">
                             <span className="text-violet-300 font-mono text-sm">🇬🇧 {phonetics.ukIpa}</span>
                             {phonetics.ukAudioUrl && (
                               <button onClick={() => onPlayAudio(phonetics.ukAudioUrl!)} className="text-violet-400"><Volume2 size={14} /></button>
                             )}
                           </div>
                         )}
                         {phonetics.usIpa && (
                           <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-2 py-1 border border-violet-500/20">
                             <span className="text-violet-300 font-mono text-sm">🇺🇸 {phonetics.usIpa}</span>
                             {phonetics.usAudioUrl && (
                               <button onClick={() => onPlayAudio(phonetics.usAudioUrl!)} className="text-violet-400"><Volume2 size={14} /></button>
                             )}
                           </div>
                         )}
                       </div>
                       {vietnamesePron?.vietnamesePronunciation && (
                         <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-lg p-3">
                           <div className="text-xs font-bold text-fuchsia-400 mb-1">🇻🇳 Pronunciation</div>
                           <div className="text-fuchsia-200 font-mono text-lg">{vietnamesePron.vietnamesePronunciation}</div>
                           {vietnamesePron.stressNote && <div className="text-fuchsia-300/70 text-xs mt-1 italic">({vietnamesePron.stressNote})</div>}
                         </div>
                       )}
                     </div>
                   );
                 })()}
                 {wordData.meanings.slice(0, 2).map((m, i) => (
                   <div key={i} className="space-y-2">
                     <div className="inline-block text-xs uppercase text-violet-400 font-bold bg-violet-500/20 px-2 py-1 rounded">{m.partOfSpeech}</div>
                     <ul className="space-y-2">
                       {m.definitions.slice(0, 2).map((d, j) => (
                         <li key={j} className="text-sm text-gray-200 pl-3 border-l-2 border-violet-500/30">
                           <p>{d.definition}</p>
                           {definitionTranslations.get(d.definition) && <p className="text-emerald-400 mt-1 font-medium">→ {definitionTranslations.get(d.definition)}</p>}
                         </li>
                       ))}
                     </ul>
                   </div>
                 ))}
               </div>
             ) : <p className="text-gray-400 text-center">Word not found</p>}
           </div>
         </div>
      )}
    </div>,
    document.body
  );
}
