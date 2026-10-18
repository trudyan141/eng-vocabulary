import IconAction from '@/components/ui/IconAction';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import React, { useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X, Zap, BookOpen, Check, BookmarkPlus, Volume2 } from 'lucide-react';
import type { DictionaryEntry } from '@/types';
import { extractPhonetics } from '@/services/dictionary';

interface WordTooltipProps {
  word: string;
  position: { x: number; y: number; placement?: 'top' | 'bottom' };
  showFullDetails: boolean;
  loadingQuick: boolean;
  quickTranslation: string | null;
  loadingWord: boolean;
  lookupError?: string | null;
  wordMeaning?: string | null;
  loadingMeaning?: boolean;
  meaningError?: boolean;
  onRetryMeaning?: () => void;
  wordData: DictionaryEntry | null;
  vietnamesePron: { vietnamesePronunciation?: string; stressNote?: string } | null;
  isSaved: boolean;
  saving: boolean;
  definitionTranslations: Map<string, string>;
  onClose: () => void;
  onQuickLookup: () => void;
  onWordLookup: () => void;
  onSave: () => void;
  onPlayWord: () => void;
}

export default function WordTooltip({
  word,
  position,
  showFullDetails,
  loadingQuick,
  quickTranslation,
  loadingWord,
  lookupError,
  wordMeaning,
  loadingMeaning,
  meaningError,
  onRetryMeaning,
  wordData,
  vietnamesePron,
  isSaved,
  saving,
  definitionTranslations,
  onClose,
  onQuickLookup,
  onWordLookup,
  onSave,
  onPlayWord
}: WordTooltipProps) {
  const tooltipRef = useRef<HTMLDialogElement>(null);
  useDialogFocus(tooltipRef, onClose);

  useLayoutEffect(() => {
    const dialog = tooltipRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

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

  useLayoutEffect(() => {
    const node = tooltipRef.current;
    if (!node) return;
    const place = () => {
      const viewport = window.visualViewport;
      const zoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
      const left = (viewport?.offsetLeft ?? 0) / zoom, top = (viewport?.offsetTop ?? 0) / zoom;
      const width = (viewport?.width ?? window.innerWidth) / zoom, height = (viewport?.height ?? window.innerHeight) / zoom;
      node.style.maxWidth = `${Math.max(44, width - 24)}px`;
      node.style.maxHeight = `${Math.max(44, height - 24)}px`;
      const measured = node.getBoundingClientRect();
      const rect = { width: measured.width / zoom, height: measured.height / zoom };
      const x = Math.max(left + 12, Math.min(position.x / zoom - rect.width / 2, left + width - rect.width - 12));
      const desiredY = showFullDetails ? top + (height - rect.height) / 2
        : position.placement === 'bottom' ? position.y / zoom : position.y / zoom - rect.height;
      const y = Math.max(top + 12, Math.min(desiredY, top + height - rect.height - 12));
      node.style.setProperty('--tooltip-left', `${x}px`);
      node.style.setProperty('--tooltip-top', `${y}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    const rootObserver = new MutationObserver(place);
    rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    window.visualViewport?.addEventListener('scroll', place);
    return () => {
      observer.disconnect();
      rootObserver.disconnect();
      window.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('scroll', place);
    };
  }, [position, showFullDetails]);

  return createPortal(
    <dialog
      ref={tooltipRef}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}
      aria-modal="true" aria-label={`Study ${word}`}
      className="word-tooltip"
      style={{ '--tooltip-width': showFullDetails ? 'min(28rem, calc(100vw - 24px))' : 'min(20rem, calc(100vw - 24px))' } as React.CSSProperties}
    >
      {!showFullDetails ? (
        <div className="flex flex-col gap-2 p-2 bg-surface/95 backdrop-blur-xl border border-blue-500/20 rounded-xl shadow-2xl">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-line">
            <span className="text-sm font-bold text-ink max-w-[150px] truncate">{word}</span>
            <IconAction onClick={onClose} label="Close word details"><X size={20} /></IconAction>
          </div>
          {quickTranslation && (
            <div className="px-2 py-1 mb-1">
              <p role="status" className="text-success font-medium text-lg break-words">{quickTranslation}</p>
            </div>
          )}
          <div className="flex gap-2">
            <button data-intent="secondary" onClick={onQuickLookup} disabled={loadingQuick} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-on-accent rounded-lg text-xs font-semibold">
              {loadingQuick ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} fill="currentColor" />} Fast
            </button>
            <button data-intent="primary" onClick={onWordLookup} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-lg text-xs font-semibold">
               <BookOpen size={14} /> Study
            </button>
          </div>
        </div>
      ) : (
         <div className="bg-surface/95 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-2xl shadow-blue-500/20 w-full overflow-hidden">
           <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600/20 to-teal-600/20 border-b border-blue-500/20">
             <div className="min-w-0">
               <h3 className="text-xl font-bold text-ink break-words">{word}</h3>
               {wordData && (() => {
                 const ipa = extractPhonetics(wordData);
                 return ipa.ukIpa || ipa.usIpa
                   ? <p className="text-sm text-muted break-words">{ipa.ukIpa}{ipa.usIpa && ipa.usIpa !== ipa.ukIpa ? ` · ${ipa.usIpa}` : ''}</p>
                   : <button type="button" data-intent="secondary" disabled={loadingWord} onClick={onWordLookup} className="min-h-11 text-sm text-accent underline">Chưa có IPA · Thử lại</button>;
               })()}
             </div>
             <div className="flex items-center gap-2">
               <button data-intent="primary" onClick={onSave} disabled={loadingWord || !wordData || saving || isSaved} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-60 ${isSaved ? 'bg-emerald-500/20 text-success border border-emerald-500/30' : 'bg-blue-600 hover:bg-blue-500 text-on-accent'}`}>
                 {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />} {isSaved ? 'Saved' : 'Save'}
               </button>
               <IconAction onClick={onClose} label="Close word details"><X size={20} /></IconAction>
             </div>
           </div>
           <section aria-label="Nghĩa tiếng Việt" aria-live="polite" className="px-4 py-3 border-b border-line">
             <p className="text-xs font-bold text-muted mb-1">Nghĩa tiếng Việt</p>
             {wordMeaning ? <p className="text-success text-lg font-bold break-words">{wordMeaning}</p>
               : loadingMeaning ? <p className="text-sm text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" />Đang dịch nghĩa từ…</p>
               : meaningError ? <div>
                 <p className="text-sm text-muted">Chưa dịch được nghĩa của từ này.</p>
                 <button data-intent="secondary" onClick={onRetryMeaning} className="min-h-11 text-accent font-semibold underline">Thử dịch lại</button>
               </div> : <p className="text-sm text-muted">Chưa có nghĩa tiếng Việt.</p>}
           </section>
           <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar">
             {loadingWord ? (
               <div className="flex items-center justify-center py-8"><Loader2 className="animate-spin text-accent" size={24} /></div>
             ) : wordData ? (
               <div className="space-y-4">
                 {(() => {
                   const phonetics = extractPhonetics(wordData);
                   return (phonetics.ukIpa || phonetics.usIpa || vietnamesePron?.vietnamesePronunciation) && (
                     <div className="space-y-2">
                       <div className="flex flex-wrap gap-2">
                         {phonetics.ukIpa && (
                           <div className="flex items-center gap-2 bg-blue-500/10 rounded-lg px-2 py-1 border border-blue-500/20">
                             <span className="text-accent font-mono text-sm">🇬🇧 {phonetics.ukIpa}</span>
                             {phonetics.ukIpa && (
                               <IconAction label="Play British pronunciation" tone="audio" onClick={onPlayWord}><Volume2 size={18} /></IconAction>
                             )}
                           </div>
                         )}
                         {phonetics.usIpa && (
                           <div className="flex items-center gap-2 bg-blue-500/10 rounded-lg px-2 py-1 border border-blue-500/20">
                             <span className="text-accent font-mono text-sm">🇺🇸 {phonetics.usIpa}</span>
                             {phonetics.usIpa && (
                               <IconAction label="Play American pronunciation" tone="audio" onClick={onPlayWord}><Volume2 size={18} /></IconAction>
                             )}
                           </div>
                         )}
                       </div>
                       {vietnamesePron?.vietnamesePronunciation && (
                         <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-3">
                           <div className="text-xs font-bold text-teal mb-1">🇻🇳 Pronunciation</div>
                           <div className="text-teal font-mono text-lg">{vietnamesePron.vietnamesePronunciation}</div>
                           {vietnamesePron.stressNote && <div className="text-teal/70 text-xs mt-1 italic">({vietnamesePron.stressNote})</div>}
                         </div>
                       )}
                     </div>
                   );
                 })()}
                 {wordData.meanings.slice(0, 2).map((m, i) => (
                   <div key={i} className="space-y-2">
                     <div className="inline-block text-xs uppercase text-accent font-bold bg-blue-500/20 px-2 py-1 rounded">{m.partOfSpeech}</div>
                     <ul className="space-y-2">
                       {m.definitions.slice(0, 2).map((d, j) => (
                         <li key={j} className="text-sm text-ink pl-3 border-l-2 border-blue-500/30">
                           <p>{d.definition}</p>
                           {definitionTranslations.get(d.definition) && <p className="text-success mt-1 font-medium">→ {definitionTranslations.get(d.definition)}</p>}
                         </li>
                       ))}
                     </ul>
                   </div>
                 ))}
                 {wordData.license?.name && wordData.sourceUrls?.[0] && (
                   <a href={wordData.sourceUrls[0]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-xs text-accent underline">
                     Nguồn: {wordData.license.name}
                   </a>
                 )}
               </div>
             ) : (
               <div className="space-y-3 text-center">
                 <p role="alert" className="text-muted">{lookupError || 'Chưa tải được dữ liệu từ điển.'}</p>
                 <button data-intent="secondary" onClick={onWordLookup} className="min-h-11 rounded-xl border border-line bg-accent-soft px-4 text-accent font-semibold">Thử lại</button>
               </div>
             )}
           </div>
         </div>
      )}
    </dialog>,
    document.body
  );
}
