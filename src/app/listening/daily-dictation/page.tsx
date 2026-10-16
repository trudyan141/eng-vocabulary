'use client';

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { YouTubePlayer, YouTubeEvent } from 'react-youtube';
import { Play, CheckCircle } from 'lucide-react';
import { DictationHistoryItem, DictationSession, TranscriptSegment, estimateLevel, calculateTotalDuration } from '@/types/dictation';
import HistorySidebar from '@/components/listening/dictation/HistorySidebar';
import DictationPlayer from '@/components/listening/dictation/DictationPlayer';
import DictationInput from '@/components/listening/dictation/DictationInput';
import NewSessionView from '@/components/listening/dictation/NewSessionView';
import PracticeWorkspace from '@/components/practice/PracticeWorkspace';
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
  const videoRequest = useRef<AbortController | null>(null);
  const loadingVideo = useRef(false);
  useEffect(() => () => videoRequest.current?.abort(), []);
  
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
    const refresh=()=>setHistory(loadHistory());
    refresh();
    window.addEventListener('storage',refresh);
    return()=>window.removeEventListener('storage',refresh);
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
    if (!url.trim() || loadingVideo.current) return;
    loadingVideo.current = true;
    const controller = new AbortController();
    videoRequest.current = controller;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const headers: HeadersInit = {};
      if (settings.supadataApiKey) {
        headers['x-supadata-api-key'] = settings.supadataApiKey;
      }
      
      const res = await fetch(`/api/youtube/transcript?url=${encodeURIComponent(url)}`, {
        headers,
        signal: controller.signal,
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      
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
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Failed to load video');
    } finally {
      if (videoRequest.current === controller) { loadingVideo.current = false; setIsLoading(false); }
    }
  };

  const loadFromHistory = (item: DictationHistoryItem) => {
    videoRequest.current?.abort(); loadingVideo.current = false; setIsLoading(false);
    cancelStop(); cancelAdvance();
    playerRef.current?.pauseVideo(); setIsPlaying(false);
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
    if (!window.confirm('Xóa bài Dictation này?')) return;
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
    videoRequest.current?.abort(); loadingVideo.current = false; setIsLoading(false);
    cancelStop(); cancelAdvance();
    playerRef.current?.pauseVideo(); setIsPlaying(false);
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
      if (sidebarOpen || e.target instanceof HTMLElement && e.target.closest('input,textarea,select,button,a,summary,[contenteditable]')) return;
      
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
  }, [togglePlay, prevSegment, nextSegment, sidebarOpen]);

  return (
    <PracticeWorkspace name="Dictation" backHref="/listening" active={!!videoId&&segments.length>0} historyOpen={sidebarOpen} onHistoryOpen={()=>setSidebarOpen(true)} onHistoryClose={()=>setSidebarOpen(false)} onNew={handleNewSession}
      history={<HistorySidebar history={history} currentSessionId={currentSessionId} onLoadSession={loadFromHistory} onDeleteSession={handleDelete} onToggleComplete={handleToggleComplete}/>}
    >
      {videoId&&segments.length>0?<div className="dictation-session">
        <header className="dictation-heading"><h1>{videoTitle}</h1><div className="dictation-meta"><span>{currentLevel}</span><span>{currentDuration} phút</span><span>{progress}% · {completedSegments.size}/{segments.length} đoạn</span></div></header>
        <div className="practice-mode-tabs" role="group" aria-label="Dictation view">
          <button type="button" data-intent="ghost" aria-pressed={activeTab==='dictation'} onClick={()=>setActiveTab('dictation')}>Dictation</button>
          <button type="button" data-intent="ghost" aria-pressed={activeTab==='transcript'} onClick={()=>setActiveTab('transcript')}>Full Transcript</button>
        </div>
        <div className="dictation-columns">
          <DictationPlayer videoId={videoId} segments={segments} currentIndex={currentIndex} onPrev={prevSegment} onNext={nextSegment} onPlayerReady={onPlayerReady} playerRef={playerRef}/>
          <div className="dictation-answer-panel">{activeTab==='dictation'?<DictationInput userInput={userInput} onChange={val=>{setUserInput(val);setShowResult(false)}} onCheck={handleCheck} onSkip={skipSegment} onTogglePlay={togglePlay} isPlaying={isPlaying} showResult={showResult} checkResult={checkResult} isLastSegment={currentIndex===segments.length-1}/>:<div className="dictation-transcript">{segments.map((segment,idx)=><button type="button" data-intent="ghost" key={segment.id} aria-label={`Nghe đoạn ${idx+1}`} aria-current={idx===currentIndex?'true':undefined} onClick={()=>goToSegment(idx)}>{completedSegments.has(segment.id)?<CheckCircle size={18}/>:<Play size={18}/>}<span>{segment.text}</span></button>)}</div>}</div>
        </div>
        <p className="dictation-shortcuts">Space để nghe / tạm dừng · ← → để chuyển đoạn khi không nhập câu trả lời.</p>
      </div>:<NewSessionView onLoadVideo={loadVideo} isLoading={isLoading} error={error} hasApiKey={!!settings.supadataApiKey}/>}
    </PracticeWorkspace>
  );
}
