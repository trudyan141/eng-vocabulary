'use client';

import { RefreshCw, Send, Loader2, Mic, MicOff, AlertCircle, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { roleplayTextList } from '@/lib/roleplay-response';

interface ChatInputProps {
  inputText: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  isListening: boolean;
  speechSupported: boolean;
  onToggleListening: () => void;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  suggestions?: string[];
  isWaitingForUser?: boolean;
  isRegenerating?: boolean;
  onSuggestionClick?: (suggestion: string) => void;
  onRegenerateSuggestions?: () => void;
  error?: string | null;
  silenceCountdown?: number | null;
}

export default function ChatInput({
  inputText,
  onInputChange,
  onSend,
  isLoading,
  isListening,
  speechSupported,
  onToggleListening,
  placeholder = 'Type your response...',
  inputRef,
  suggestions = [],
  isWaitingForUser = false,
  isRegenerating = false,
  onSuggestionClick,
  onRegenerateSuggestions,
  error,
  silenceCountdown,
}: ChatInputProps) {
  const safeSuggestions = roleplayTextList(suggestions);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Auto-resize textarea
  useEffect(() => {
    if (inputRef?.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 180) + 'px';
      
      // Auto-scroll to bottom of textarea
      inputRef.current.scrollTop = inputRef.current.scrollHeight;
    }
  }, [inputText, inputRef]);
  return (
    <div className="space-y-3">
      {error && (
        <div className="flex items-center gap-2 p-2 bg-red-500/10 border border-red-500/30 rounded-lg text-danger text-xs">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {/* Suggestions toggle button */}
      {isWaitingForUser && safeSuggestions.length > 0 && (
        <div className="space-y-2">
          <button data-intent="secondary"
            onClick={() => setShowSuggestions(!showSuggestions)}
            className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors"
          >
            <Lightbulb size={14} className={showSuggestions ? 'text-warning' : ''} />
            <span>{showSuggestions ? 'Hide hints' : 'Need a hint?'}</span>
            {showSuggestions ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          
          {/* Suggestions content */}
          {showSuggestions && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted">💡 Suggested replies:</p>
                {onRegenerateSuggestions && (
                  <button data-intent="secondary"
                    onClick={onRegenerateSuggestions}
                    disabled={isRegenerating}
                    className="flex items-center gap-1 text-xs text-muted hover:text-accent transition-colors disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={isRegenerating ? 'animate-spin' : ''} />
                    More
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {safeSuggestions.map((suggestion, idx) => (
                  <button data-intent="secondary"
                    key={idx}
                    onClick={() => onSuggestionClick?.(suggestion)}
                    className="px-3 py-1.5 bg-panel/50 hover:bg-blue-500/20 border border-line hover:border-blue-500/50 rounded-full text-sm text-secondary hover:text-ink transition-all text-left"
                  >
                    {suggestion.length > 60 ? suggestion.slice(0, 60) + '...' : suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2 items-center">
        <div className="relative flex-shrink-0">
          <button data-intent="secondary"
            data-recording={isListening}
            onClick={onToggleListening}
            disabled={!speechSupported}
            className={`px-3 py-3 rounded-xl transition-colors ${
              isListening 
                ? 'bg-red-500 text-on-accent animate-pulse'
                : speechSupported
                  ? 'bg-panel text-muted hover:text-ink hover:bg-hover'
                  : 'bg-panel text-subtle cursor-not-allowed'
            }`}
            title={isListening ? 'Listening...' : 'Click to speak'}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          
          {/* Countdown indicator */}
          {silenceCountdown !== null && silenceCountdown !== undefined && silenceCountdown > 0 && (
            <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-orange-500 text-on-accent text-xs font-bold rounded-full animate-pulse min-w-[20px] text-center">
              {silenceCountdown}
            </span>
          )}
        </div>
        
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            aria-label="Your speaking response"
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder={
              silenceCountdown !== null && silenceCountdown !== undefined && silenceCountdown > 0
                ? `Sending in ${silenceCountdown}s...`
                : isListening 
                  ? 'Listening...' 
                  : placeholder
            }
            rows={1}
            className={`w-full px-4 py-3 bg-panel/50 border rounded-xl text-ink placeholder-subtle focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none min-h-[48px] max-h-[180px] ${
              silenceCountdown !== null && silenceCountdown !== undefined && silenceCountdown > 0 
                ? 'border-orange-500/50' 
                : 'border-line'
            }`}
          />
        </div>
        
        <button data-intent="primary"
          onClick={onSend}
          aria-label="Send response"
          disabled={!inputText.trim() || isLoading}
          className="px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-hover text-on-accent rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <Send size={20} />
          )}
        </button>
      </div>
    </div>
  );
}
