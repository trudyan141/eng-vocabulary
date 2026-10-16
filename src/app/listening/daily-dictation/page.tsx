'use client';

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { YouTubePlayer, YouTubeEvent } from 'react-youtube';
import { ArrowLeft, History, Play, CheckCircle } from 'lucide-react';
import { DictationHistoryItem, DictationSession, TranscriptSegment, estimateLevel, calculateTotalDuration } from '@/types/dictation';
import HistorySidebar from '@/components/listening/dictation/HistorySidebar';
import DictationPlayer from '@/components/listening/dictation/DictationPlayer';
import DictationInput from '@/components/listening/dictation/DictationInput';
import NewSessionView from '@/components/listening/dictation/NewSessionView';
import SiteFooter from '@/components/SiteFooter';
import { useCancellableTimer } from '@/hooks/useCancellableTimer';
import { useSettings } from '@/hooks/useSettings';

type TabType = 'dictation' | 'transcript';

const STORAGE_KEY = 'dictation_history';
const SESSION_KEY = 'dictation_sessions';

// LocalStorage helpers
function loadHistory(): DictationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: DictationHistoryItem[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function loadSession(id: string): DictationSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(`${SESSION_KEY}_${id}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveSession(session: DictationSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${SESSION_KEY}_${session.id}`, JSON.stringify(session));
}

function deleteSessionData(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(`${SESSION_KEY}_${id}`);
  const history = loadHistory().filter(h => h.id !== id);
  saveHistory(history);
}

// Helper to decode HTML entities client-side
function decodeHtmlEntities(text: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}

// Compare words - returns first error index for masked display
function compareWords(userInput: string, correctText: string): { 
  correct: boolean; 
  firstErrorIndex: number;
  comparison: Array<{word: string, userWord?: string, status: 'correct' | 'incorrect' | 'missing'}> 
} {
  // Decode entities in correctText just in case (e.g. from cached data)
  const cleanCorrectText = typeof document !== 'undefined' ? decodeHtmlEntities(correctText) : correctText;
  
  const userWords = userInput.trim().toLowerCase().split(/\s+/).filter(w => w.length > 0);
  const correctWords = cleanCorrectText.trim().split(/\s+/).filter(w => w.length > 0);
  
  let firstErrorIndex = -1;
  
  const comparison = correctWords.map((correctWord, idx) => {
    const userWord = userWords[idx];
    const normalizedCorrect = correctWord.toLowerCase().replace(/[^\w]/g, '');
    const normalizedUser = userWord?.replace(/[^\w]/g, '') || '';
    
    if (!userWord) {
      if (firstErrorIndex === -1) firstErrorIndex = idx;
      return { word: correctWord, status: 'missing' as const };
    }
    
    const isCorrect = normalizedUser === normalizedCorrect;
    if (!isCorrect && firstErrorIndex === -1) {
      firstErrorIndex = idx;
    }
    
    return { 
      word: correctWord,
      userWord: userWord,
      status: isCorrect ? 'correct' as const : 'incorrect' as const 
    };
  });
  
  const correct = firstErrorIndex === -1 && userWords.length === correctWords.length;
  return { correct, firstErrorIndex, comparison };
}

export default function DailyDictationPage() {
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('dictation');
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [completedSegments, setCompletedSegments] = useState<Set<number>>(new Set());
  
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<DictationHistoryItem[]>([]);
  
  // Dictation state
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [checkResult, setCheckResult] = useState<{ correct: boolean; firstErrorIndex: number; comparison: Array<{word: string, userWord?: string, status: 'correct' | 'incorrect' | 'missing'}> } | null>(null);
  
  // Player state
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { schedule: scheduleStop, cancel: cancelStop } = useCancellableTimer();
  const { schedule: scheduleAdvance, cancel: cancelAdvance } = useCancellableTimer();

  // Settings for API key
  const { settings } = useSettings();

  // Load history on mount
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // Current progress
  const progress = useMemo(() => {
    if (segments.length === 0) return 0;
    return Math.round((completedSegments.size / segments.length) * 100);
  }, [completedSegments, segments.length]);

  const currentLevel = useMemo(() => estimateLevel(segments), [segments]);
  const currentDuration = useMemo(() => calculateTotalDuration(segments), [segments]);

  // Update session when segment is completed
  const markSegmentComplete = useCallback((segmentId: number) => {
    setCompletedSegments(prev => {
      const newSet = new Set(prev);
      newSet.add(segmentId);
      return newSet;
    });

    if (currentSessionId) {
      const session = loadSession(currentSessionId);
      if (session) {
        const newCompleted = [...new Set([...session.completedSegments, segmentId])];
        const newProgress = Math.round((newCompleted.length / session.segments.length) * 100);
        session.completedSegments = newCompleted;
        session.progress = newProgress;
        saveSession(session);

        const historyList = loadHistory().map(h => 
          h.id === currentSessionId 
            ? { ...h, completedSegments: newCompleted.length, progress: newProgress }
            : h
        );
        saveHistory(historyList);
        setHistory(historyList);
      }
    }
  }, [currentSessionId]);

  const loadVideo = async (url: string) => {
    // If we're already loading or this is the same video session, just return if only switching
    // But here we are loading a NEW url or refreshing
    if (!url.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const headers: HeadersInit = {};
      if (settings.supadataApiKey) {
        headers['x-supadata-api-key'] = settings.supadataApiKey;
      }
      
      const res = await fetch(`/api/youtube/transcript?url=${encodeURIComponent(url)}`, {
        headers,
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load transcript');
      }
      
      cancelStop();
      cancelAdvance();
      const sessionId = `dict_${data.videoId}_${Date.now()}`;
      const level = estimateLevel(data.segments);
      const duration = calculateTotalDuration(data.segments);
      
      const session: DictationSession = {
        id: sessionId,
        videoId: data.videoId,
        title: data.title,
        url,
        segments: data.segments,
        totalDuration: duration,
        level,
        createdAt: new Date().toISOString(),
        completedSegments: [],
        progress: 0,
      };
      saveSession(session);
      
      const historyItem: DictationHistoryItem = {
        id: sessionId,
        videoId: data.videoId,
        title: data.title,
        url,
        level,
        duration,
        totalSegments: data.segments.length,
        completedSegments: 0,
        progress: 0,
        createdAt: new Date().toISOString(),
      };
      
      // Update history immediately
      const newHistory = [historyItem, ...loadHistory()];
      saveHistory(newHistory);
      setHistory(newHistory);
      
      setVideoId(data.videoId);
      setVideoTitle(data.title);
      setSegments(data.segments);
      setCurrentIndex(0);
      setUserInput('');
      setShowResult(false);
      setCheckResult(null);
      setCurrentSessionId(sessionId);
      setCompletedSegments(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load video');
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (item: DictationHistoryItem) => {
    const session = loadSession(item.id);
    if (session) {
      setVideoId(session.videoId);
      setVideoTitle(session.title);
      setSegments(session.segments);
      setCurrentIndex(0);
      setUserInput('');
      setShowResult(false);
      setCheckResult(null);
      setCurrentSessionId(session.id);
      setCompletedSegments(new Set(session.completedSegments));
      // setUrl(session.url); // url in NewSessionView state, not here
      setSidebarOpen(false);
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteSessionData(id);
    setHistory(loadHistory());
    if (currentSessionId === id) {
      handleNewSession();
    }
  };

  const handleToggleComplete = (e: React.MouseEvent, item: DictationHistoryItem) => {
    e.stopPropagation();
    const isComplete = item.progress === 100;
    const historyList = loadHistory().map(h => 
      h.id === item.id ? { ...h, progress: isComplete ? 0 : 100 } : h
    );
    saveHistory(historyList);
    setHistory(historyList);
  };

  const handleNewSession = () => {
    setVideoId(null);
    setVideoTitle('');
    setSegments([]);
    setCurrentSessionId(null);
    setCompletedSegments(new Set());
    setUserInput('');
    setShowResult(false);
    setCheckResult(null);
    setSidebarOpen(false);
  };

  const onPlayerReady = (event: YouTubeEvent) => {
    playerRef.current = event.target;
  };

  const playCurrentSegment = useCallback(() => {
    if (!playerRef.current || segments.length === 0) return;
    
    const segment = segments[currentIndex];
    playerRef.current.seekTo(segment.start, true);
    playerRef.current.playVideo();
    setIsPlaying(true);
    
    scheduleStop(() => {
      playerRef.current?.pauseVideo();
      setIsPlaying(false);
    }, segment.duration * 1000);
  }, [currentIndex, segments, scheduleStop]);

  const togglePlay = useCallback(() => {
    if (!playerRef.current) return;
    
    if (isPlaying) {
      cancelStop();
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playCurrentSegment();
    }
  }, [isPlaying, playCurrentSegment, cancelStop]);

  const goToSegment = useCallback((index: number) => {
    cancelStop();
    cancelAdvance();
    setCurrentIndex(index);
    setUserInput('');
    setShowResult(false);
    setCheckResult(null);
    
    if (playerRef.current && segments[index]) {
      const segment = segments[index];
      playerRef.current.seekTo(segment.start, true);
      playerRef.current.playVideo();
      setIsPlaying(true);
      
      // Pause after segment ends
      scheduleStop(() => {
        playerRef.current?.pauseVideo();
        setIsPlaying(false);
      }, segment.duration * 1000);
    }
  }, [segments, scheduleStop, cancelStop, cancelAdvance]);

  const skipSegment = useCallback(() => {
    if (currentIndex < segments.length - 1) {
      goToSegment(currentIndex + 1);
    }
  }, [currentIndex, segments.length, goToSegment]);

  const prevSegment = useCallback(() => {
    if (currentIndex > 0) {
      goToSegment(currentIndex - 1);
    }
  }, [currentIndex, goToSegment]);

  const nextSegment = useCallback(() => {
    if (currentIndex < segments.length - 1) {
      goToSegment(currentIndex + 1);
    }
  }, [currentIndex, segments.length, goToSegment]);

  // Check answer on button click
  const handleCheck = () => {
    if (!segments[currentIndex] || !userInput.trim()) return;
    
    const result = compareWords(userInput, segments[currentIndex].text);
    setCheckResult(result);
    setShowResult(true);
    
    if (result.correct) {
      markSegmentComplete(segments[currentIndex].id);
      // Auto advance after 1.5s
      scheduleAdvance(() => {
        if (currentIndex < segments.length - 1) {
          nextSegment();
        }
      }, 1500);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowLeft') {
        prevSegment();
      } else if (e.code === 'ArrowRight') {
        nextSegment();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, prevSegment, nextSegment]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1':
      case 'A2':
      case 'Beginner': 
        return 'bg-green-600';
      case 'B1':
      case 'B2':
      case 'Intermediate': 
        return 'bg-yellow-600';
      case 'C1':
      case 'C2':
      case 'Advanced': 
        return 'bg-red-600';
      default: 
        return 'bg-gray-600';
    }
  };

  return (
    <div className="study-shell">
      <HistorySidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        history={history}
        currentSessionId={currentSessionId}
        onNewSession={handleNewSession}
        onLoadSession={loadFromHistory}
        onDeleteSession={handleDelete}
        onToggleComplete={handleToggleComplete}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col h-full relative overflow-y-auto">

        
        {videoId && segments.length > 0 ? (
          /* Active Session */
          <div className="flex-1 flex flex-col p-4">
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <button data-intent="secondary"
                onClick={handleNewSession}
                className="p-2 text-muted hover:text-ink transition-colors"
                title="Back to New Session"
              >
                <ArrowLeft size={24} />
              </button>
              <button data-intent="secondary"
                onClick={() => setSidebarOpen(true)}
                className="p-2 text-muted hover:text-ink transition-colors lg:hidden"
              >
                <History size={24} />
              </button>
              <div className="flex-1">
                <h1 className="text-lg font-semibold text-ink truncate">{videoTitle}</h1>
                <div className="flex items-center gap-2 text-sm">
                  <span className={`px-2 py-0.5 rounded text-ink text-xs ${getLevelColor(currentLevel)}`}>
                    {currentLevel}
                  </span>
                  <span className="text-muted">{currentDuration} min</span>
                  <span className="text-muted">•</span>
                  <span className={progress === 100 ? 'text-success' : 'text-accent'}>
                    {progress}%
                  </span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-surface p-1 rounded-lg w-fit">
              <button data-intent="primary"
                onClick={() => setActiveTab('dictation')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === 'dictation' ? 'bg-blue-600 text-on-accent' : 'text-muted hover:text-ink'
                }`}
              >
                Dictation
              </button>
              <button data-intent="primary"
                onClick={() => setActiveTab('transcript')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === 'transcript' ? 'bg-blue-600 text-on-accent' : 'text-muted hover:text-ink'
                }`}
              >
                Full Transcript
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 grid lg:grid-cols-2 gap-6">
              {/* Video Player */}
              <DictationPlayer
                videoId={videoId}
                segments={segments}
                currentIndex={currentIndex}
                onPrev={prevSegment}
                onNext={nextSegment}
                onPlayerReady={onPlayerReady}
                playerRef={playerRef}
              />

              {/* Right Panel */}
              <div className="bg-surface rounded-xl border border-line p-6 h-fit">
                {activeTab === 'dictation' ? (
                  <DictationInput
                    userInput={userInput}
                    onChange={(val) => { setUserInput(val); setShowResult(false); }}
                    onCheck={handleCheck}
                    onSkip={skipSegment}
                    onTogglePlay={togglePlay}
                    isPlaying={isPlaying}
                    showResult={showResult}
                    checkResult={checkResult}
                    isLastSegment={currentIndex === segments.length - 1}
                  />
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {segments.map((segment, idx) => (
                      <button data-intent="primary"
                        key={segment.id}
                        onClick={() => goToSegment(idx)}
                        className={`w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3 ${
                          idx === currentIndex ? 'bg-blue-600/20 border border-blue-500' : 'bg-panel hover:bg-hover border border-transparent'
                        }`}
                      >
                        <div className={`w-8 h-8 flex items-center justify-center rounded-full flex-shrink-0 ${
                          completedSegments.has(segment.id) ? 'bg-green-600' : idx === currentIndex ? 'bg-blue-600' : 'bg-hover'
                        }`}>
                          {completedSegments.has(segment.id) ? <CheckCircle size={14} className="text-ink" /> : <Play size={14} className="text-ink" />}
                        </div>
                        <span className={`text-sm ${idx === currentIndex ? 'text-ink' : 'text-secondary'}`}>{segment.text}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 text-center text-muted text-sm">
              Press <kbd className="px-2 py-1 bg-panel rounded">Space</kbd> to Play/Pause ·
              Press <kbd className="px-2 py-1 bg-panel rounded">←</kbd> <kbd className="px-2 py-1 bg-panel rounded">→</kbd> to navigate
            </div>
          </div>
        ) : (
          /* New Session View */
          <div className="flex-1 flex flex-col">
            <NewSessionView
              onLoadVideo={loadVideo}
              onOpenSidebar={() => setSidebarOpen(true)}
              isLoading={isLoading}
              error={error}
              hasApiKey={!!settings.supadataApiKey}
            />
          </div>
        )}
        <div className="mt-auto w-full pb-24">
          <SiteFooter />
        </div>
      </div>
    </div>
  );
}
