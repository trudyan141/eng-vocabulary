import { ArrowLeft, Volume2, Play, Pause, SkipForward, Square, VolumeX, Languages, ExternalLink, PenTool } from 'lucide-react';
import React, { useState } from 'react';

interface ReaderControlsProps {
  title: string;
  onBack?: () => void;
  isLoading: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  currentDisplayIndex: number;
  totalParagraphs: number;
  volume: number;
  isMuted: boolean;
  autoTranslate: boolean;
  link?: string;
  exerciseMode: boolean;
  onStartSpeaking: () => void;
  onPauseSpeaking: () => void;
  onResumeSpeaking: () => void;
  onStopSpeaking: () => void;
  onSkipParagraph: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleAutoTranslate: () => void;
  onToggleExerciseMode: () => void;
}

export default function ReaderControls({
  onBack,
  isLoading,
  isSpeaking,
  isPaused,
  currentDisplayIndex,
  totalParagraphs,
  volume,
  isMuted,
  autoTranslate,
  link,
  onStartSpeaking,
  onPauseSpeaking,
  onResumeSpeaking,
  onStopSpeaking,
  onSkipParagraph,
  onVolumeChange,
  onToggleMute,
  onToggleAutoTranslate,
  exerciseMode,
  onToggleExerciseMode
}: ReaderControlsProps) {
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  return (
    <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-line/50">
      <div className="max-w-3xl mx-auto py-3 px-4 flex items-center justify-between gap-2">
        {onBack && (
          <button
            onClick={onBack}
            aria-label="Back to reading"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-lg transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="font-medium hidden sm:inline">Back</span>
          </button>
        )}
        
        {/* TTS Controls */}
        {!isLoading && (
          <div className="flex items-center gap-1 sm:gap-2">
            {!isSpeaking ? (
              <button
                onClick={onStartSpeaking}
                className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 text-on-accent rounded-lg transition-colors"
                title="Read article aloud"
              >
                <Volume2 size={18} />
                <span className="text-sm hidden sm:inline">Listen</span>
              </button>
            ) : (
              <>
                {isPaused ? (
                  <button
                    onClick={onResumeSpeaking}
                    className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 text-on-accent rounded-lg transition-colors"
                    title="Resume"
                  >
                    <Play size={18} />
                  </button>
                ) : (
                  <button
                    onClick={onPauseSpeaking}
                    className="flex items-center gap-2 px-3 py-2 bg-yellow-600 hover:bg-yellow-500 text-ink rounded-lg transition-colors"
                    title="Pause"
                  >
                    <Pause size={18} />
                  </button>
                )}
                <button
                  onClick={onSkipParagraph}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-lg transition-colors"
                  title="Skip to next paragraph"
                >
                  <SkipForward size={18} />
                </button>
                <button
                  onClick={onStopSpeaking}
                  className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-500 text-on-accent rounded-lg transition-colors"
                  title="Stop"
                >
                  <Square size={18} fill="currentColor" />
                </button>
                <span className="text-xs text-muted hidden sm:inline ml-1">
                  {currentDisplayIndex + 1}/{totalParagraphs || '?'}
                </span>
              </>
            )}
            
            {/* Volume Control */}
            {(isSpeaking || isPaused) && (
              <div className="relative flex items-center gap-1">
                <button
                  aria-label="Audio volume controls"
                  aria-expanded={showVolumeSlider}
                  onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                  className="flex items-center gap-1 px-2.5 py-2 bg-hover hover:bg-gray-600 text-ink rounded-lg transition-colors"
                >
                  {isMuted || volume === 0 ? <VolumeX size={16} className="text-danger"/> : <Volume2 size={16} />}
                  <span className="text-xs hidden sm:inline">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
                </button>
                
                {showVolumeSlider && (
                  <div 
                    className="absolute left-0 top-full mt-1 z-10 bg-panel border border-line rounded-lg p-3 shadow-xl flex flex-col items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button aria-label={isMuted ? "Unmute audio" : "Mute audio"} onClick={onToggleMute} className="p-2 hover:bg-hover rounded-lg">
                      {isMuted ? <VolumeX size={20} className="text-danger" /> : <Volume2 size={20} className="text-accent" />}
                    </button>
                    <input
                      aria-label="Audio volume" type="range" min="0" max="100"
                      value={Math.round(volume * 100)}
                      onChange={(e) => {
                        const newVolume = parseInt(e.target.value) / 100;
                        onVolumeChange(newVolume);
                      }}
                      className="w-24 sm:w-32 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                      style={{background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${volume * 100}%, #4b5563 ${volume * 100}%, #4b5563 100%)`}}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* Auto-translate toggle */}
        <div className="flex items-center gap-1 bg-panel/50 px-2 py-1.5 rounded-lg">
          <Languages size={14} className="text-muted" />
          <span className="text-xs text-muted hidden sm:inline">VI</span>
          <button
            aria-label="Translate paragraphs automatically"
            aria-pressed={autoTranslate}
            onClick={onToggleAutoTranslate}
            className={`relative w-10 h-5 rounded-full transition-colors ${autoTranslate ? 'bg-blue-600' : 'bg-gray-600'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${autoTranslate ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
        
        {link && (
          <a aria-label="Open original article" href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-panel hover:bg-hover text-secondary hover:text-ink rounded-lg transition-colors">
            <ExternalLink size={16} />
            <span className="text-sm hidden sm:inline">Original</span>
          </a>
        )}
        
        {/* Exercise Mode Toggle */}
        <button
          aria-pressed={exerciseMode}
          onClick={onToggleExerciseMode}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            exerciseMode 
              ? 'bg-blue-600 text-on-accent'
              : 'bg-panel hover:bg-hover text-muted hover:text-ink'
          }`}
          title="Toggle Exercise Mode"
        >
          <PenTool size={18} />
          <span className="text-sm hidden sm:inline">Exercise</span>
        </button>
      </div>
    </div>
  );
}
