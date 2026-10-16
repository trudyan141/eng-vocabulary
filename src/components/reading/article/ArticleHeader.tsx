'use client';

import { Clock, PlayCircle, PauseCircle, Loader2 } from 'lucide-react';

interface ArticleHeaderProps {
  title: string;
  source?: string;
  author?: string;
  pubDate?: string;
  isSpeaking: boolean;
  isPaused: boolean;
  currentDisplayIndex: number;
  autoTranslate: boolean;
  currentTranslation: string | null;
  translationLoading: boolean;
  onTitleClick: () => void;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('vi-VN', { 
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dateStr; }
}

export default function ArticleHeader({
  title,
  source,
  author,
  pubDate,
  isSpeaking,
  isPaused,
  currentDisplayIndex,
  autoTranslate,
  currentTranslation,
  translationLoading,
  onTitleClick,
}: ArticleHeaderProps) {
  const isTitleActive = isSpeaking && currentDisplayIndex === 0;

  return (
    <div className="p-6 space-y-4">
      {/* Metadata */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {source && (
          <span className="px-3 py-1 bg-blue-500/20 text-accent rounded-full font-medium">
            {source}
          </span>
        )}
        {author && <span className="text-muted">by {author}</span>}
        {pubDate && (
          <span className="flex items-center gap-1 text-muted">
            <Clock size={14} /> {formatDate(pubDate)}
          </span>
        )}
      </div>
      
      {/* Title with TTS control */}
      <div className="flex items-start gap-2 group mb-4">
        <button data-intent="ghost" data-tone="audio" aria-label={isTitleActive && !isPaused ? 'Tạm dừng đọc tiêu đề' : 'Nghe tiêu đề'}
          onClick={onTitleClick} 
          className="icon-action flex-shrink-0 mt-1"
        >
          {isTitleActive && !isPaused ? <PauseCircle size={24} /> : <PlayCircle size={24} />}
        </button>
        <div className="flex-1 min-w-0">
          <h1 className={`text-2xl md:text-3xl font-bold text-ink leading-tight break-words transition-colors ${isTitleActive ? 'bg-accent-soft -mx-2 px-2 py-1 rounded' : ''}`}>
            {title}
          </h1>
          {isTitleActive && autoTranslate && (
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
    </div>
  );
}
