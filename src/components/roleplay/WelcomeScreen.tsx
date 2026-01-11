'use client';

import { Sparkles, AlertCircle, ExternalLink, Send, Loader2, Mic, MicOff } from 'lucide-react';
import { QUICK_PROMPTS } from './utils';

interface WelcomeScreenProps {
  apiKey: string | null;
  inputText: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  isListening: boolean;
  speechSupported: boolean;
  onToggleListening: () => void;
  onQuickPrompt: (prompt: string) => void;
  error: string | null;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

export default function WelcomeScreen({
  apiKey,
  inputText,
  onInputChange,
  onSend,
  isLoading,
  isListening,
  speechSupported,
  onToggleListening,
  onQuickPrompt,
  error,
  inputRef,
}: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 pb-32">
      {/* Greeting */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <Sparkles className="text-violet-400" size={24} />
          <span className="text-violet-400 font-medium">Role Play Practice</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          What would you like to practice?
        </h1>
        <p className="text-gray-400 max-w-md mx-auto">
          Type or speak a scenario with your target level (A2, B1, IELTS 6.0...)
        </p>
      </div>

      {/* API Key Warning */}
      {!apiKey && (
        <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl mb-6 max-w-lg">
          <AlertCircle className="text-yellow-500 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-yellow-200 font-medium">API Key Required</p>
            <p className="text-yellow-300/70 text-sm">
              Please set your Gemini API key in Settings.{' '}
              <a 
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-yellow-200 hover:underline inline-flex items-center gap-1"
              >
                Get free key <ExternalLink size={12} />
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Input Box */}
      <div className="w-full max-w-2xl">
        <div className="relative bg-gray-800/60 border border-gray-700 rounded-2xl overflow-hidden focus-within:border-violet-500 transition-colors">
          <textarea
            ref={inputRef}
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="e.g., Job interview at B2 level, Hotel booking IELTS 6.0..."
            rows={2}
            className="w-full px-4 py-4 bg-transparent text-white placeholder-gray-500 focus:outline-none resize-none"
          />
          <div className="flex items-center justify-between px-4 pb-3">
            <div className="flex items-center gap-2">
              <button 
                onClick={onToggleListening}
                disabled={!speechSupported}
                className={`p-2 rounded-lg transition-colors ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : speechSupported
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                      : 'text-gray-600 cursor-not-allowed'
                }`}
                title={isListening ? 'Listening... Click to stop' : 'Click to speak'}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
              {isListening && (
                <span className="text-red-400 text-sm animate-pulse">Listening...</span>
              )}
            </div>
            <button
              onClick={onSend}
              disabled={!inputText.trim() || isLoading || !apiKey}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 mt-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Quick Prompts */}
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onQuickPrompt(prompt)}
              className="px-4 py-2 bg-gray-800/50 hover:bg-violet-500/20 border border-gray-700 hover:border-violet-500/50 rounded-full text-sm text-gray-300 hover:text-white transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
