'use client';

import { use, useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { 
  Clock, 
  Flag, 
  Send, 
  Volume2, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X, 
  CheckCircle2,
  RotateCcw,
  Radio,
  Loader2,
  Bot,
  ExternalLink,
  Video,
  Headphones,
  ZoomIn
} from 'lucide-react';
import '@/components/toeic/toeic.css';
import { ToeicPassageRenderer, ToeicSentenceWithBlank } from '@/components/toeic/ToeicPassageRenderer';
import { loadToeicTestById } from '@/data/toeic/loader';
import { getToeicDraft, saveToeicDraft, saveToeicAttempt } from '@/lib/toeic/storage';
import { calculateToeicScore } from '@/lib/toeic/scoring';
import { 
  toeicAudio, 
  buildToeicSpeechText, 
  buildToeicSpeechSegments,
  getOfficialAudioSeekInfo,
  getToeicVoice,
  type ToeicAudioSourceMode
} from '@/lib/toeic/audio-player';
import type { ToeicOptionKey, ToeicPart, ToeicDraft, ToeicAttempt, ToeicQuestion, ToeicQuestionGroup, ToeicTest } from '@/types/toeic';

const PART_TIMES_MINUTES: Record<ToeicPart, number> = {
  1: 6,
  2: 12,
  3: 20,
  4: 15,
  5: 15,
  6: 12,
  7: 50
};

export default function ToeicExamRoomPage({
  params
}: {
  params: Promise<{ testId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const testId = resolvedParams.testId;
  const [test, setTest] = useState<ToeicTest | null>(null);

  useEffect(() => {
    let active = true;
    void loadToeicTestById(testId).then(loaded => {
      if (active) setTest(loaded ?? null);
    });
    return () => { active = false; };
  }, [testId]);

  const mode = (searchParams.get('mode') as 'full' | 'part') || 'full';
  const queryPart = Number(searchParams.get('part')) as ToeicPart;
  const selectedPart = queryPart >= 1 && queryPart <= 7 ? queryPart : undefined;

  // Answers & flags
  const [answers, setAnswers] = useState<Record<number, ToeicOptionKey>>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [currentQNum, setCurrentQNum] = useState<number>(1);
  const [paletteModalOpen, setPaletteModalOpen] = useState<boolean>(false);
  const [submitModalOpen, setSubmitModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; alt: string } | null>(null);

  useEffect(() => {
    if (!zoomedImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImage]);

  // Time handling
  const defaultTotalSeconds = mode === 'full' ? 120 * 60 : (selectedPart ? PART_TIMES_MINUTES[selectedPart] * 60 : 30 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(defaultTotalSeconds);
  const autoSubmitRef = useRef<() => void>(() => {});

  // Audio handling
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('toeic_autoplay_audio');
      if (saved !== null) {
        return saved === 'true';
      }
    }
    return true; // Default auto-play enabled when transitioning questions
  });
  const [draftLoaded, setDraftLoaded] = useState(false);
  const lastPlayedGroupRef = useRef<string | null>(null);

  // Audio source mode: 'official' (ETS authentic tape) vs 'tts' (AI Edge Neural Voice)
  const [audioSourceMode, setAudioSourceMode] = useState<ToeicAudioSourceMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('toeic_audio_source_mode');
      if (saved === 'official' || saved === 'tts') return saved;
    }
    return 'official';
  });

  const [officialPlayKey, setOfficialPlayKey] = useState<number>(0);
  const [showVideoEmbed, setShowVideoEmbed] = useState<boolean>(false);
  const embedOrigin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => ''
  );
  const audioDurationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoplayCheckTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isYouTubeReadyRef = useRef<boolean>(false);
  const pendingPlayRef = useRef<{ timestamp: number; duration?: number } | null>(null);
  const officialClipRef = useRef<{ startTime: number; endTime: number } | null>(null);

  const sendYouTubeCommand = useCallback((func: 'playVideo' | 'pauseVideo' | 'seekTo' | 'unMute' | 'setVolume', args: unknown[] = []) => {
    if (typeof document === 'undefined') return;
    const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe.toeic-official-embed-frame');
    iframes.forEach(iframe => {
      iframe.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    });
  }, []);

  const handleIframeLoaded = useCallback(() => {
    // Notify YouTube iframe that parent is listening for player events
    if (typeof document === 'undefined') return;
    const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe.toeic-official-embed-frame');
    iframes.forEach(iframe => {
      iframe.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
    });
  }, []);

  // Listen to YouTube player state events so UI stays perfectly in sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleMsg = (e: MessageEvent) => {
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (!data) return;

        // Player ready event from YouTube API
        if (data.event === 'onReady' || data.event === 'initialDelivery') {
          isYouTubeReadyRef.current = true;
          if (pendingPlayRef.current) {
            const { timestamp } = pendingPlayRef.current;
            pendingPlayRef.current = null;
            sendYouTubeCommand('unMute', []);
            sendYouTubeCommand('setVolume', [100]);
            sendYouTubeCommand('seekTo', [timestamp, true]);
            sendYouTubeCommand('playVideo', []);
          }
        }

        if (data.event === 'infoDelivery' && data.info) {
          const state = data.info.playerState;
          const currentTime = typeof data.info.currentTime === 'number' ? data.info.currentTime : null;

          const armStopTimer = (delayMs: number) => {
            if (audioDurationTimerRef.current) {
              clearTimeout(audioDurationTimerRef.current);
            }
            audioDurationTimerRef.current = setTimeout(() => {
              officialClipRef.current = null;
              sendYouTubeCommand('pauseVideo', []);
              setAudioPlaying(false);
              setAudioPaused(false);
            }, Math.max(150, delayMs));
          };

          if (state === 1) {
            // YouTube is actively Playing (buffering/seeking finished)
            if (autoplayCheckTimerRef.current) {
              clearTimeout(autoplayCheckTimerRef.current);
              autoplayCheckTimerRef.current = null;
            }
            isYouTubeReadyRef.current = true;
            setAudioPlaying(true);
            setAudioPaused(false);
            setAudioLoading(false);

            const clip = officialClipRef.current;
            if (clip) {
              const effectiveStart = (currentTime !== null && currentTime >= clip.startTime - 2)
                ? currentTime
                : clip.startTime;
              const remaining = clip.endTime - effectiveStart;
              if (remaining <= 0.05) {
                officialClipRef.current = null;
                sendYouTubeCommand('pauseVideo', []);
                setAudioPlaying(false);
                setAudioPaused(false);
              } else {
                armStopTimer(remaining * 1000);
              }
            }
          } else if (state === 2) {
            // YouTube is Paused — clear stop timer so pause time never eats into playback
            if (audioDurationTimerRef.current) {
              clearTimeout(audioDurationTimerRef.current);
              audioDurationTimerRef.current = null;
            }
            // Only transition to paused if an audio session was actually playing
            setAudioPlaying(wasPlaying => {
              if (wasPlaying) {
                setAudioPaused(true);
              }
              return wasPlaying;
            });
            setAudioLoading(false);
          } else if (state === 0) {
            // YouTube Ended
            officialClipRef.current = null;
            if (audioDurationTimerRef.current) {
              clearTimeout(audioDurationTimerRef.current);
              audioDurationTimerRef.current = null;
            }
            setAudioPlaying(false);
            setAudioPaused(false);
            setAudioLoading(false);
          } else if (currentTime !== null && officialClipRef.current) {
            // Periodic currentTime update while playing
            const clip = officialClipRef.current;
            if (currentTime >= clip.endTime) {
              officialClipRef.current = null;
              if (audioDurationTimerRef.current) {
                clearTimeout(audioDurationTimerRef.current);
                audioDurationTimerRef.current = null;
              }
              sendYouTubeCommand('pauseVideo', []);
              setAudioPlaying(false);
              setAudioPaused(false);
            } else if (currentTime >= clip.startTime - 2 && audioDurationTimerRef.current) {
              // Keep timer accurately synced to real YouTube currentTime
              armStopTimer((clip.endTime - currentTime) * 1000);
            }
          }
        }
      } catch {
        // Ignore non-json messages
      }
    };
    window.addEventListener('message', handleMsg);
    return () => window.removeEventListener('message', handleMsg);
  }, [sendYouTubeCommand]);

  // Filter parts if in part mode
  const activeParts = useMemo(() => {
    if (!test) return [];
    if (mode === 'part' && selectedPart) {
      return test.parts.filter(p => p.partNumber === selectedPart);
    }
    return test.parts;
  }, [test, mode, selectedPart]);

  // Flattened question list for indexing & palette
  const allQuestions = useMemo(() => {
    const list: ToeicQuestion[] = [];
    for (const part of activeParts) {
      for (const group of part.groups) {
        for (const q of group.questions) {
          list.push(q);
        }
      }
    }
    return list;
  }, [activeParts]);

  // Map of questionNumber -> its group
  const questionGroupMap = useMemo(() => {
    const map = new Map<number, { group: ToeicQuestionGroup; partNumber: ToeicPart }>();
    for (const part of activeParts) {
      for (const group of part.groups) {
        for (const q of group.questions) {
          map.set(q.questionNumber, { group, partNumber: part.partNumber });
        }
      }
    }
    return map;
  }, [activeParts]);

  // Current active question, its index, and its parent group
  const currentQIndex = useMemo(() => {
    const idx = allQuestions.findIndex(q => q.questionNumber === currentQNum);
    return idx >= 0 ? idx : 0;
  }, [allQuestions, currentQNum]);

  const currentQuestion = allQuestions[currentQIndex] || allQuestions[0];
  const currentGroupInfo = currentQuestion ? questionGroupMap.get(currentQuestion.questionNumber) : undefined;
  const currentGroup = currentGroupInfo?.group;
  const currentPartNumber = currentGroupInfo?.partNumber || 1;

  const officialAudioInfo = useMemo(() => {
    if (!currentQuestion) return null;
    return getOfficialAudioSeekInfo(testId, currentPartNumber, currentQuestion.questionNumber);
  }, [testId, currentPartNumber, currentQuestion]);

  const startPlayingCurrentQuestion = useCallback((qNum: number, partNum: ToeicPart, q: ToeicQuestion, group?: ToeicQuestionGroup) => {
    if (audioDurationTimerRef.current) {
      clearTimeout(audioDurationTimerRef.current);
      audioDurationTimerRef.current = null;
    }
    if (autoplayCheckTimerRef.current) {
      clearTimeout(autoplayCheckTimerRef.current);
      autoplayCheckTimerRef.current = null;
    }

    toeicAudio.stop();

    if (audioSourceMode === 'official' && officialAudioInfo) {
      setAudioLoading(true);
      officialClipRef.current = officialAudioInfo.duration
        ? { startTime: officialAudioInfo.timestamp, endTime: officialAudioInfo.timestamp + officialAudioInfo.duration }
        : null;

      // Send seekTo and playVideo commands
      sendYouTubeCommand('unMute', []);
      sendYouTubeCommand('setVolume', [100]);
      sendYouTubeCommand('seekTo', [officialAudioInfo.timestamp, true]);
      sendYouTubeCommand('playVideo', []);

      if (!isYouTubeReadyRef.current) {
        pendingPlayRef.current = {
          timestamp: officialAudioInfo.timestamp,
          duration: officialAudioInfo.duration,
        };
        // Ping listening in case iframe loaded before listener mounted
        if (typeof document !== 'undefined') {
          const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe.toeic-official-embed-frame');
          iframes.forEach(iframe => {
            iframe.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
          });
        }
      }

      // Autoplay safety guard:
      // If browser blocks autoplay unmuted (no prior user gesture), YouTube will not reach state 1.
      // After 2.5s, if not playing, clear loading state so user sees a clean ready-to-play button.
      autoplayCheckTimerRef.current = setTimeout(() => {
        setAudioPlaying(currentPlaying => {
          if (!currentPlaying) {
            setAudioLoading(false);
            setAudioPaused(false);
            pendingPlayRef.current = null;
          }
          return currentPlaying;
        });
      }, 2500);
      return;
    }

    const segments = buildToeicSpeechSegments(partNum, q, group);
    const text = buildToeicSpeechText(partNum, q, group);
    if (!text.trim() && (!segments || segments.length === 0)) return;

    const voiceId = getToeicVoice(qNum, partNum);
    void toeicAudio.play(text, {
      voiceId,
      segments: partNum <= 4 ? segments : undefined,
      onLoading: () => {
        setAudioLoading(true);
      },
      onStart: () => {
        setAudioLoading(false);
        setAudioPlaying(true);
        setAudioPaused(false);
      },
      onEnd: () => {
        setAudioLoading(false);
        setAudioPlaying(false);
        setAudioPaused(false);
      },
      onError: (err) => {
        console.warn('Audio playback error:', err);
        setAudioLoading(false);
        setAudioPlaying(false);
        setAudioPaused(false);
      }
    });
  }, [audioSourceMode, officialAudioInfo, sendYouTubeCommand]);

  const handleSwitchAudioMode = (mode: ToeicAudioSourceMode) => {
    setAudioSourceMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('toeic_audio_source_mode', mode);
    }
    toeicAudio.stop();
    officialClipRef.current = null;
    sendYouTubeCommand('pauseVideo', []);
    setAudioPlaying(false);
    setAudioPaused(false);
    setAudioLoading(false);
    if (mode === 'official') {
      setOfficialPlayKey(k => k + 1);
    }
    if (currentQuestion && currentPartNumber <= 4) {
      setTimeout(() => {
        if (mode === 'official' && officialAudioInfo) {
          officialClipRef.current = officialAudioInfo.duration
            ? { startTime: officialAudioInfo.timestamp, endTime: officialAudioInfo.timestamp + officialAudioInfo.duration }
            : null;
          sendYouTubeCommand('unMute', []);
          sendYouTubeCommand('setVolume', [100]);
          sendYouTubeCommand('seekTo', [officialAudioInfo.timestamp, true]);
          sendYouTubeCommand('playVideo', []);
          setAudioPlaying(true);
          setAudioPaused(false);
        } else {
          startPlayingCurrentQuestion(currentQuestion.questionNumber, currentPartNumber, currentQuestion, currentGroup);
        }
      }, 120);
    }
  };

  const handleToggleAutoPlay = (enabled: boolean) => {
    setAutoPlayAudio(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem('toeic_autoplay_audio', String(enabled));
    }
    if (!enabled) {
      toeicAudio.stop();
      officialClipRef.current = null;
      setAudioPlaying(false);
      setAudioPaused(false);
      setAudioLoading(false);
    }
  };

  // Auto-play audio when navigating to new questions in Listening section (Parts 1 - 4)
  useEffect(() => {
    // Always clear duration timer when question changes
    if (audioDurationTimerRef.current) {
      clearTimeout(audioDurationTimerRef.current);
      audioDurationTimerRef.current = null;
    }

    // Always stop previous audio immediately on question navigation!
    toeicAudio.stop();
    officialClipRef.current = null;
    sendYouTubeCommand('pauseVideo', []);

    // If Reading section (> 4), stop audio immediately
    if (currentPartNumber > 4) {
      lastPlayedGroupRef.current = null;
      const stopTimer = setTimeout(() => {
        setAudioPlaying(false);
        setAudioPaused(false);
        setAudioLoading(false);
      }, 0);
      return () => clearTimeout(stopTimer);
    }

    if (!draftLoaded || !currentQuestion) {
      return;
    }

    // For Part 3 & 4 (dialogue/talk group of 3 questions)
    if (currentPartNumber === 3 || currentPartNumber === 4) {
      const groupId = currentGroup?.id || `group-part-${currentPartNumber}-${currentQNum}`;
      // If we are already playing or have played this exact group, don't restart while user navigates inside it
      if (lastPlayedGroupRef.current === groupId) {
        return;
      }
      lastPlayedGroupRef.current = groupId;
    } else {
      // For Part 1 & Part 2, each question has its own audio
      lastPlayedGroupRef.current = null;
    }

    if (!autoPlayAudio) {
      // If auto-play is OFF, seek to the new question's segment so it is primed, but keep paused
      if (audioSourceMode === 'official' && officialAudioInfo) {
        sendYouTubeCommand('seekTo', [officialAudioInfo.timestamp, true]);
        sendYouTubeCommand('pauseVideo', []);
      }
      const resetTimer = setTimeout(() => {
        setAudioPlaying(false);
        setAudioPaused(false);
      }, 0);
      return () => clearTimeout(resetTimer);
    }

    // If auto-play is ON, start playing the new question segment
    const speechTimer = setTimeout(() => {
      startPlayingCurrentQuestion(currentQuestion.questionNumber, currentPartNumber, currentQuestion, currentGroup);
    }, 100);

    return () => {
      clearTimeout(speechTimer);
      toeicAudio.stop();
      sendYouTubeCommand('pauseVideo', []);
    };
  }, [currentQNum, currentPartNumber, currentQuestion, currentGroup, autoPlayAudio, draftLoaded, startPlayingCurrentQuestion, audioSourceMode, officialAudioInfo, sendYouTubeCommand]);

  useEffect(() => {
    return () => {
      if (audioDurationTimerRef.current) {
        clearTimeout(audioDurationTimerRef.current);
        audioDurationTimerRef.current = null;
      }
      toeicAudio.stop();
      sendYouTubeCommand('pauseVideo', []);
    };
  }, [sendYouTubeCommand]);

  const togglePlayAudio = useCallback(() => {
    if (!currentQuestion) return;

    if (audioSourceMode === 'official' && officialAudioInfo) {
      if (audioPlaying) {
        if (audioPaused) {
          sendYouTubeCommand('unMute', []);
          sendYouTubeCommand('setVolume', [100]);
          sendYouTubeCommand('playVideo', []);
          setAudioPaused(false);
        } else {
          if (audioDurationTimerRef.current) {
            clearTimeout(audioDurationTimerRef.current);
            audioDurationTimerRef.current = null;
          }
          sendYouTubeCommand('pauseVideo', []);
          setAudioPaused(true);
        }
      } else {
        // Direct user gesture click on Play!
        if (autoplayCheckTimerRef.current) {
          clearTimeout(autoplayCheckTimerRef.current);
          autoplayCheckTimerRef.current = null;
        }
        officialClipRef.current = officialAudioInfo.duration
          ? { startTime: officialAudioInfo.timestamp, endTime: officialAudioInfo.timestamp + officialAudioInfo.duration }
          : null;
        sendYouTubeCommand('unMute', []);
        sendYouTubeCommand('setVolume', [100]);
        sendYouTubeCommand('seekTo', [officialAudioInfo.timestamp, true]);
        sendYouTubeCommand('playVideo', []);
        setAudioPlaying(true);
        setAudioPaused(false);
        setAudioLoading(false);
      }
      return;
    }

    // AI TTS Mode
    if (audioPlaying) {
      if (audioPaused) {
        toeicAudio.resume();
        setAudioPaused(false);
      } else {
        toeicAudio.pause();
        setAudioPaused(true);
      }
    } else {
      startPlayingCurrentQuestion(currentQuestion.questionNumber, currentPartNumber, currentQuestion, currentGroup);
    }
  }, [audioPlaying, audioPaused, currentQuestion, currentPartNumber, currentGroup, audioSourceMode, officialAudioInfo, sendYouTubeCommand, startPlayingCurrentQuestion]);

  const replayAudio = useCallback(() => {
    if (!currentQuestion) return;
    if (audioDurationTimerRef.current) {
      clearTimeout(audioDurationTimerRef.current);
      audioDurationTimerRef.current = null;
    }
    if (autoplayCheckTimerRef.current) {
      clearTimeout(autoplayCheckTimerRef.current);
      autoplayCheckTimerRef.current = null;
    }
    toeicAudio.stop();
    setAudioPlaying(false);
    setAudioPaused(false);

    if (audioSourceMode === 'official' && officialAudioInfo) {
      officialClipRef.current = officialAudioInfo.duration
        ? { startTime: officialAudioInfo.timestamp, endTime: officialAudioInfo.timestamp + officialAudioInfo.duration }
        : null;
      sendYouTubeCommand('unMute', []);
      sendYouTubeCommand('setVolume', [100]);
      sendYouTubeCommand('seekTo', [officialAudioInfo.timestamp, true]);
      sendYouTubeCommand('playVideo', []);
      setAudioPlaying(true);
      setAudioPaused(false);
      return;
    }

    startPlayingCurrentQuestion(currentQuestion.questionNumber, currentPartNumber, currentQuestion, currentGroup);
  }, [currentQuestion, currentPartNumber, currentGroup, audioSourceMode, officialAudioInfo, sendYouTubeCommand, startPlayingCurrentQuestion]);

  // Load existing draft on start
  useEffect(() => {
    const timer = setTimeout(() => {
      const draft = getToeicDraft(testId);
      if (draft && draft.mode === mode && draft.selectedPart === selectedPart) {
        setAnswers(draft.answers || {});
        setFlags(new Set(draft.flags || []));
        if (draft.remainingSeconds > 0) {
          setRemainingSeconds(draft.remainingSeconds);
        }
        if (draft.currentQuestionNumber) {
          setCurrentQNum(draft.currentQuestionNumber);
        }
      } else if (allQuestions.length > 0) {
        setCurrentQNum(allQuestions[0].questionNumber);
      }
      setDraftLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [testId, mode, selectedPart, allQuestions]);

  const doSubmit = async () => {
    if (!test || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const scoreResult = calculateToeicScore(test, answers, selectedPart);
      const attempt: ToeicAttempt = {
        id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        testId: test.id,
        testTitle: test.title,
        mode,
        selectedPart,
        startedAt: Date.now() - (defaultTotalSeconds - remainingSeconds) * 1000,
        completedAt: Date.now(),
        timeSpentSeconds: defaultTotalSeconds - remainingSeconds,
        answers,
        flags: Array.from(flags),
        score: scoreResult.score,
        partStats: scoreResult.partStats
      };

      await saveToeicAttempt(attempt);
      router.replace(`/toeic/${testId}/result/${attempt.id}`);
    } catch (err) {
      console.error('[toeic] Submit error:', err);
      setIsSubmitting(false);
    }
  };

  const handleAutoSubmit = () => {
    void doSubmit();
  };

  useEffect(() => {
    autoSubmitRef.current = handleAutoSubmit;
  });

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          autoSubmitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Periodic draft saving
  useEffect(() => {
    const saveTimer = setTimeout(() => {
      const draftData: ToeicDraft = {
        testId,
        mode,
        selectedPart,
        startedAt: Date.now(),
        lastSavedAt: Date.now(),
        remainingSeconds,
        answers,
        flags: Array.from(flags),
        currentQuestionNumber: currentQNum
      };
      saveToeicDraft(draftData);
    }, 1500);

    return () => clearTimeout(saveTimer);
  }, [testId, mode, selectedPart, remainingSeconds, answers, flags, currentQNum]);

  const handleSelectOption = (qNum: number, option: ToeicOptionKey) => {
    setAnswers(prev => ({ ...prev, [qNum]: option }));
  };

  const handleToggleFlag = (qNum: number) => {
    setFlags(prev => {
      const next = new Set(prev);
      if (next.has(qNum)) next.delete(qNum);
      else next.add(qNum);
      return next;
    });
  };

  const goToNextQuestion = () => {
    // If in a multi-question group (Part 3, 4, 6, 7), jump across the whole group
    if (currentGroup && currentGroup.questions.length > 1) {
      const lastInGroup = currentGroup.questions[currentGroup.questions.length - 1].questionNumber;
      const nextQ = allQuestions.find(q => q.questionNumber > lastInGroup);
      if (nextQ) {
        setCurrentQNum(nextQ.questionNumber);
        return;
      }
    }

    if (currentQIndex < allQuestions.length - 1) {
      setCurrentQNum(allQuestions[currentQIndex + 1].questionNumber);
    }
  };

  const goToPrevQuestion = () => {
    if (currentGroup && currentGroup.questions.length > 1) {
      const firstInGroup = currentGroup.questions[0].questionNumber;
      const prevQuestions = allQuestions.filter(q => q.questionNumber < firstInGroup);
      if (prevQuestions.length > 0) {
        const targetQ = prevQuestions[prevQuestions.length - 1];
        const prevGroup = questionGroupMap.get(targetQ.questionNumber)?.group;
        if (prevGroup && prevGroup.questions.length > 1) {
          setCurrentQNum(prevGroup.questions[0].questionNumber);
        } else {
          setCurrentQNum(targetQ.questionNumber);
        }
        return;
      }
    }

    if (currentQIndex > 0) {
      setCurrentQNum(allQuestions[currentQIndex - 1].questionNumber);
    }
  };

  const jumpToPart = (partNum: ToeicPart) => {
    const targetPart = activeParts.find(p => p.partNumber === partNum);
    if (targetPart && targetPart.groups[0]?.questions[0]) {
      setCurrentQNum(targetPart.groups[0].questions[0].questionNumber);
    }
  };

  const jumpToQuestion = (qNum: number) => {
    setCurrentQNum(qNum);
    setPaletteModalOpen(false);
  };

  if (!test || !currentQuestion) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Đang tải bài thi...</div>;
  }

  // Format countdown
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  const timeDisplay = hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const answeredCount = Object.keys(answers).length;
  const totalCount = allQuestions.length;

  // Navigation controls rendered directly inside question containers
  const renderNavigationControls = () => {
    const inGroup = currentGroup && currentGroup.questions.length > 1;
    const isFirst = inGroup
      ? currentGroup.questions[0].questionNumber === allQuestions[0].questionNumber
      : currentQIndex === 0;
    const isLast = inGroup
      ? currentGroup.questions[currentGroup.questions.length - 1].questionNumber === allQuestions[allQuestions.length - 1].questionNumber
      : currentQIndex === allQuestions.length - 1;

    return (
      <div className="toeic-card-controls">
        <button
          type="button"
          className="club-btn"
          data-intent="secondary"
          onClick={goToPrevQuestion}
          disabled={isFirst}
          style={{ padding: '8px 16px', fontSize: 13 }}
        >
          <ChevronLeft size={16} />
          <span>{inGroup ? 'Đoạn trước' : 'Câu trước'}</span>
        </button>

        <div className="toeic-card-controls-center">
          <button
            type="button"
            className="club-btn"
            data-intent="ghost"
            onClick={() => setPaletteModalOpen(true)}
            style={{ padding: '8px 14px', fontSize: 13, fontWeight: 700 }}
          >
            <Menu size={16} />
            <span>Phiếu tô ({answeredCount}/{totalCount})</span>
          </button>
        </div>

        {isLast ? (
          <button
            type="button"
            className="club-btn"
            data-intent="primary"
            onClick={() => setSubmitModalOpen(true)}
            style={{ padding: '8px 18px', fontSize: 13 }}
          >
            <span>Nộp bài thi</span>
            <CheckCircle2 size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="club-btn"
            data-intent="primary"
            onClick={goToNextQuestion}
            style={{ padding: '8px 18px', fontSize: 13 }}
          >
            <span>{inGroup ? 'Đoạn tiếp theo' : 'Câu tiếp theo'}</span>
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    );
  };

  // Helper to clean option text (stripping redundant "(A)", "A.", etc.)
  const getCleanOptionText = (text: string | undefined, label: string) => {
    if (!text) return `Lựa chọn (${label})`;
    const cleaned = text.replace(/^(\([A-D]\)|[A-D][.)])\s*/i, '').trim();
    return cleaned || `Lựa chọn (${label})`;
  };

  // Render question card helper
  const renderSingleQuestion = (q: ToeicQuestion, inGroup: boolean = false) => {
    const isFlagged = flags.has(q.questionNumber);
    const selectedAnswer = answers[q.questionNumber];
    const isPart1 = q.part === 1 || currentPartNumber === 1;
    const isPart2 = q.part === 2 || currentPartNumber === 2;

    return (
      <div key={q.id} className="toeic-q-card" style={inGroup ? { background: 'var(--paper)', border: '1px solid var(--outline)' } : undefined}>
        <div className="toeic-q-header">
          <span className="toeic-q-num">Câu {q.questionNumber}</span>
          <button
            type="button"
            className={`toeic-flag-toggle ${isFlagged ? 'flagged' : ''}`}
            onClick={() => handleToggleFlag(q.questionNumber)}
          >
            <Flag size={13} />
            <span>{isFlagged ? 'Đã đánh dấu' : 'Xem lại sau'}</span>
          </button>
        </div>

        {/* TOEIC Official Format: Part 1 Direction Hint */}
        {isPart1 && (
          <div className="toeic-part-direction-hint">
            <Headphones size={15} />
            <span>Lắng nghe 4 câu mô tả (A, B, C, D) trong audio và chọn câu đúng nhất cho hình ảnh</span>
          </div>
        )}

        {/* TOEIC Official Format: Part 2 Direction Hint (Neither question nor options are printed) */}
        {isPart2 && (
          <div className="toeic-part-direction-hint">
            <Headphones size={15} />
            <span>Lắng nghe câu hỏi và 3 câu phản hồi (A, B, C) trong audio để chọn đáp án thích hợp</span>
          </div>
        )}

        {/* Question Text - Part 1 & Part 2 NEVER display question text during exam */}
        {!isPart1 && !isPart2 && q.questionText && (
          <p className="toeic-q-text">
            {q.part === 5 ? (
              <ToeicSentenceWithBlank text={q.questionText} />
            ) : (
              q.questionText
            )}
          </p>
        )}

        {/* Image for Part 1 or graphic question */}
        {q.imageUrl && (
          <div className="toeic-q-image-container">
            <button
              type="button"
              className="toeic-q-image-btn"
              onClick={() => setZoomedImage({ url: q.imageUrl!, alt: `Hình ảnh câu ${q.questionNumber}` })}
              aria-label={`Phóng to hình ảnh câu ${q.questionNumber}`}
            >
              <Image
                src={q.imageUrl}
                alt={`Hình ảnh câu ${q.questionNumber}`}
                width={560}
                height={360}
                sizes="(max-width: 640px) 100vw, 560px"
                className="toeic-q-image"
                priority
              />
              <span className="toeic-zoom-hint">
                <ZoomIn size={13} />
                <span>Chạm ảnh để phóng to</span>
              </span>
            </button>
          </div>
        )}

        {/* Options */}
        <div className="toeic-options-list">
          {q.options.map(opt => {
            const isSelected = selectedAnswer === opt.label;
            const cleanText = getCleanOptionText(opt.text, opt.label);
            return (
              <button
                key={opt.label}
                type="button"
                className={`toeic-option-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectOption(q.questionNumber, opt.label)}
              >
                <span className="toeic-option-circle">
                  {opt.label}
                </span>
                <span style={{ flex: 1, fontWeight: (isPart1 || isPart2) ? 600 : undefined }}>
                  {isPart1 || isPart2 ? `(${opt.label})` : cleanText}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="toeic-exam-wrapper">
      {/* Top Header */}
      <header className="toeic-exam-topbar">
        <div className="toeic-exam-title-wrap">
          <button
            type="button"
            className="club-btn"
            data-intent="ghost"
            onClick={() => {
              if (confirm('Bạn có muốn tạm dừng và lưu bài làm?')) {
                router.push(`/toeic/${testId}`);
              }
            }}
            style={{ padding: '6px 10px', fontSize: 13 }}
          >
            <ChevronLeft size={16} />
            <span>Thoát</span>
          </button>
          <h2 className="toeic-exam-title">{test.title}</h2>
        </div>

        {/* Countdown Timer */}
        <div className={`toeic-timer-badge ${remainingSeconds < 900 ? 'warning' : ''}`}>
          <Clock size={15} />
          <span>{timeDisplay}</span>
        </div>

        {/* Submit Button */}
        <div className="toeic-exam-actions">
          <button
            type="button"
            className="club-btn"
            data-intent="primary"
            onClick={() => setSubmitModalOpen(true)}
            style={{ padding: '8px 16px', fontSize: 14 }}
          >
            <Send size={14} />
            <span>Nộp bài</span>
          </button>
        </div>
      </header>

      {/* Part Quick Switcher Strip (Part 1 - 7) */}
      {activeParts.length > 1 && (
        <nav className="toeic-part-strip" aria-label="Chuyển đổi Part thi">
          {activeParts.map(part => {
            const isActive = currentPartNumber === part.partNumber;
            return (
              <button
                key={part.partNumber}
                type="button"
                className={`toeic-part-strip-btn ${isActive ? 'active' : ''}`}
                onClick={() => jumpToPart(part.partNumber)}
              >
                Part {part.partNumber}
              </button>
            );
          })}
        </nav>
      )}

      {/* Main Question Display Area */}
      <main className="toeic-exam-body">
        {/* Scenario 1: Part 6 & Part 7 Split-Screen (Passage on Left, 2-5 Questions on Right) */}
        {(currentPartNumber === 6 || currentPartNumber === 7) && currentGroup?.passageText ? (
          <div className="toeic-split-view">
            {/* Left: Passage */}
            <div className="toeic-passage-panel">
              <h3 className="toeic-passage-title">
                {currentGroup.title || `Part ${currentPartNumber} Reading Passage`}
              </h3>
              <div className="toeic-passage-text">
                <ToeicPassageRenderer
                  passageText={currentGroup.passageText}
                  part={currentPartNumber}
                  activeQuestionNumber={currentQuestion?.questionNumber}
                />
              </div>
              {currentGroup.passageImages && currentGroup.passageImages.length > 0 && (
                <div className="toeic-passage-images">
                  {currentGroup.passageImages.map((imgUrl, imgIdx) => (
                    <div key={imgUrl} className="toeic-q-image-container">
                      <button
                        type="button"
                        className="toeic-q-image-btn"
                        onClick={() => setZoomedImage({ url: imgUrl, alt: `Hình minh họa ${currentGroup.title || `Part ${currentPartNumber}`} (${imgIdx + 1})` })}
                        aria-label={`Phóng to hình minh họa Part ${currentPartNumber}`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`Hình minh họa ${currentGroup.title || `Part ${currentPartNumber}`}`}
                          width={640}
                          height={440}
                          sizes="(max-width: 768px) 100vw, 600px"
                          className="toeic-q-image"
                        />
                        <span className="toeic-zoom-hint">
                          <ZoomIn size={13} />
                          <span>Chạm ảnh để phóng to</span>
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Group questions */}
            <div className="toeic-questions-panel">
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', paddingBottom: 6 }}>
                Trả lời các câu hỏi sau cho bài đọc bên trái:
              </div>
              {currentGroup.questions.map(q => renderSingleQuestion(q, true))}
              {renderNavigationControls()}
            </div>
          </div>
        ) : currentGroup && currentGroup.questions.length > 1 ? (
          /* Scenario 2: Part 3 & Part 4 (Dialogue / Talk Group - Audio Header + ALL questions in group displayed together) */
          <div className="toeic-group-q-container">
            <div className="toeic-group-header-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="toeic-part-number">Part {currentPartNumber}</span>
                  <h3 style={{ fontSize: 17, fontWeight: 800, margin: '4px 0 0', color: 'var(--ink)' }}>
                    {(() => {
                      const baseTitle = currentGroup.title || (currentPartNumber === 3 ? 'Đoạn hội thoại' : 'Bài nói');
                      return /\(Câu\s+\d+/.test(baseTitle)
                        ? baseTitle
                        : `${baseTitle} (Câu ${currentGroup.questions[0].questionNumber} - ${currentGroup.questions[currentGroup.questions.length - 1].questionNumber})`;
                    })()}
                  </h3>
                </div>

                {officialAudioInfo ? (
                  <div className="toeic-audio-mode-switch">
                    <button
                      type="button"
                      className={`toeic-mode-btn ${audioSourceMode === 'official' ? 'active' : ''}`}
                      onClick={() => handleSwitchAudioMode('official')}
                      title="Nghe bằng băng thi phòng thi ETS gốc"
                    >
                      <Radio size={13} />
                      <span>Băng gốc ETS</span>
                    </button>
                    <button
                      type="button"
                      className={`toeic-mode-btn ${audioSourceMode === 'tts' ? 'active' : ''}`}
                      onClick={() => handleSwitchAudioMode('tts')}
                      title="Nghe bằng giọng đọc AI (Edge TTS)"
                    >
                      <Bot size={13} />
                      <span>Giọng đọc AI</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className="toeic-audio-badge-mock"
                    title={
                      testId.startsWith('ets-2024-test-')
                        ? 'Đề gốc ETS TOEIC 2024 (tạm dùng giọng đọc AI Edge Neural TTS trong lúc chờ bổ sung băng gốc)'
                        : 'Bài thi sử dụng giọng đọc AI Edge Neural TTS'
                    }
                  >
                    {testId.startsWith('ets-2024-test-')
                      ? '🤖 Đề gốc ETS · Giọng AI (chờ audio gốc)'
                      : '🤖 Đề mô phỏng AI (Edge TTS)'}
                  </span>
                )}
              </div>

              <div className="toeic-audio-primary-row" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className={`toeic-q-audio-btn ${audioPlaying && !audioPaused ? 'playing' : audioPaused ? 'paused' : ''} ${audioLoading ? 'loading' : ''}`}
                  onClick={togglePlayAudio}
                  disabled={audioLoading}
                >
                  {audioLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Đang tải audio...</span>
                    </>
                  ) : audioPlaying && !audioPaused ? (
                    <>
                      <Pause size={15} />
                      <span>Tạm dừng {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc ETS' : 'giọng AI'}</span>
                    </>
                  ) : audioPaused ? (
                    <>
                      <Play size={15} />
                      <span>Tiếp tục nghe {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc' : 'giọng AI'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 size={15} />
                      <span>Phát {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc ETS' : 'đoạn hội thoại'} (Câu {currentGroup.questions[0].questionNumber} - {currentGroup.questions[currentGroup.questions.length - 1].questionNumber})</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="club-btn"
                  data-intent="secondary"
                  onClick={replayAudio}
                  title="Nghe lại đoạn này từ đầu"
                  style={{ padding: '8px 14px', fontSize: 13, minHeight: 38 }}
                >
                  <RotateCcw size={14} />
                  <span>Nghe lại</span>
                </button>
                <label className="toeic-autoplay-toggle">
                  <input
                    type="checkbox"
                    checked={autoPlayAudio}
                    onChange={e => handleToggleAutoPlay(e.target.checked)}
                  />
                  <span>Tự phát audio khi chuyển đoạn</span>
                </label>
              </div>

              {officialAudioInfo && (
                <div className="toeic-audio-secondary-row">
                  <span className="toeic-audio-timing-hint">
                    Băng phòng thi ETS ({Math.floor(officialAudioInfo.timestamp / 60)}:{String(officialAudioInfo.timestamp % 60).padStart(2, '0')})
                  </span>
                  <div className="toeic-audio-sub-actions">
                    <a
                      href={`https://www.youtube.com/watch?v=${officialAudioInfo.videoId}&t=${officialAudioInfo.timestamp}s`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="club-btn"
                      data-intent="ghost"
                      style={{ padding: '6px 12px', fontSize: 12, textDecoration: 'none', whiteSpace: 'nowrap' }}
                      title="Mở video gốc trên YouTube"
                    >
                      <ExternalLink size={13} />
                      <span>Mở YouTube ↗</span>
                    </a>
                    <button
                      type="button"
                      className="club-btn"
                      data-intent="ghost"
                      onClick={() => setShowVideoEmbed(v => !v)}
                      style={{ padding: '6px 12px', fontSize: 12, whiteSpace: 'nowrap' }}
                      title="Bật/tắt video YouTube nhúng"
                    >
                      <Video size={13} />
                      <span>{showVideoEmbed ? 'Ẩn video' : 'Hiện video'}</span>
                    </button>
                  </div>
                </div>
              )}

              {officialAudioInfo && (audioSourceMode === 'official' || showVideoEmbed) && (
                <div
                  className={`toeic-official-player-box ${showVideoEmbed ? 'visible' : 'visually-hidden'}`}
                  style={{ marginTop: 12 }}
                >
                  <iframe
                    key={`official-frame-group-${officialAudioInfo.videoId}`}
                    className="toeic-official-embed-frame"
                    src={`https://www.youtube-nocookie.com/embed/${officialAudioInfo.videoId}?enablejsapi=1${embedOrigin ? `&origin=${encodeURIComponent(embedOrigin)}` : ''}&rel=0`}
                    title="ETS Official Audio Tape"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    onLoad={handleIframeLoaded}
                  />
                </div>
              )}
            </div>

            {/* Shared graphic / chart for Part 3 & Part 4 graphic questions (Q62-70, Q95-100) */}
            {currentGroup.passageImages && currentGroup.passageImages.length > 0 && (
              <div className="toeic-group-graphics">
                {currentGroup.passageImages.map((imgUrl, imgIdx) => (
                  <div key={imgUrl} className="toeic-q-image-container">
                    <button
                      type="button"
                      className="toeic-q-image-btn"
                      onClick={() => setZoomedImage({ url: imgUrl, alt: `Biểu đồ / Hình minh họa (${currentGroup.title || `Part ${currentPartNumber}`}${currentGroup.passageImages!.length > 1 ? ` - ${imgIdx + 1}` : ''})` })}
                      aria-label={`Phóng to biểu đồ ${currentGroup.title || `Part ${currentPartNumber}`}`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`Biểu đồ câu ${currentGroup.questions[0].questionNumber}-${currentGroup.questions[currentGroup.questions.length - 1].questionNumber}`}
                        width={600}
                        height={420}
                        sizes="(max-width: 640px) 100vw, 600px"
                        className="toeic-q-image"
                        priority
                      />
                      <span className="toeic-zoom-hint">
                        <ZoomIn size={13} />
                        <span>Chạm biểu đồ để phóng to</span>
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Render ALL questions in this conversation/talk together */}
            <div className="toeic-group-questions-list">
              {currentGroup.questions.map(q => renderSingleQuestion(q, true))}
            </div>

            {renderNavigationControls()}
          </div>
        ) : (
          /* Scenario 3: Single Question View (Part 1, 2, 5) - Exactly 1 Question at a time! */
          <div className="toeic-single-q-container">
            <div className="toeic-single-q-meta">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="toeic-part-number">Part {currentPartNumber}</span>
                <span className="toeic-q-badge-lg">
                  Câu {currentQuestion.questionNumber} / {allQuestions.length}
                </span>
              </div>
              <button
                type="button"
                className={`toeic-flag-toggle ${flags.has(currentQuestion.questionNumber) ? 'flagged' : ''}`}
                onClick={() => handleToggleFlag(currentQuestion.questionNumber)}
              >
                <Flag size={14} />
                <span>{flags.has(currentQuestion.questionNumber) ? 'Đã đánh dấu' : 'Xem lại sau'}</span>
              </button>
            </div>

            {/* Listening Audio Banner for Part 1 & Part 2 */}
            {currentPartNumber <= 2 && (
              <div className="toeic-q-audio-banner">
                <div className="toeic-audio-primary-row">
                  <button
                    type="button"
                    className={`toeic-q-audio-btn ${audioPlaying && !audioPaused ? 'playing' : audioPaused ? 'paused' : ''} ${audioLoading ? 'loading' : ''}`}
                    onClick={togglePlayAudio}
                    disabled={audioLoading}
                  >
                    {audioLoading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Đang tải audio...</span>
                      </>
                    ) : audioPlaying && !audioPaused ? (
                      <>
                        <Pause size={15} />
                        <span>Tạm dừng {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc ETS' : 'giọng AI'}</span>
                      </>
                    ) : audioPaused ? (
                      <>
                        <Play size={15} />
                        <span>Tiếp tục nghe {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc' : 'giọng AI'}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 size={15} />
                        <span>Phát {audioSourceMode === 'official' && officialAudioInfo ? 'băng gốc ETS' : 'giọng AI'} Câu {currentQuestion.questionNumber}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="club-btn"
                    data-intent="secondary"
                    onClick={replayAudio}
                    title="Nghe lại câu này từ đầu"
                    style={{ padding: '8px 14px', fontSize: 13, minHeight: 38 }}
                  >
                    <RotateCcw size={14} />
                    <span>Nghe lại</span>
                  </button>

                  {officialAudioInfo ? (
                    <div className="toeic-audio-mode-switch">
                      <button
                        type="button"
                        className={`toeic-mode-btn ${audioSourceMode === 'official' ? 'active' : ''}`}
                        onClick={() => handleSwitchAudioMode('official')}
                        title="Nghe bằng băng thi phòng thi ETS gốc"
                      >
                        <Radio size={13} />
                        <span>Băng gốc ETS</span>
                      </button>
                      <button
                        type="button"
                        className={`toeic-mode-btn ${audioSourceMode === 'tts' ? 'active' : ''}`}
                        onClick={() => handleSwitchAudioMode('tts')}
                        title="Nghe bằng giọng đọc AI (Edge TTS)"
                      >
                        <Bot size={13} />
                        <span>Giọng đọc AI</span>
                      </button>
                    </div>
                  ) : (
                    <span
                      className="toeic-audio-badge-mock"
                      title={
                        testId.startsWith('ets-2024-test-')
                          ? 'Đề gốc ETS TOEIC 2024 (tạm dùng giọng đọc AI Edge Neural TTS trong lúc chờ bổ sung băng gốc)'
                          : 'Bài thi sử dụng giọng đọc AI Edge Neural TTS'
                      }
                    >
                      {testId.startsWith('ets-2024-test-')
                        ? '🤖 Đề gốc ETS · Giọng AI (chờ audio gốc)'
                        : '🤖 Giọng đọc AI (Edge TTS)'}
                    </span>
                  )}

                  <label className="toeic-autoplay-toggle">
                    <input
                      type="checkbox"
                      checked={autoPlayAudio}
                      onChange={e => handleToggleAutoPlay(e.target.checked)}
                    />
                    <span>Tự phát khi chuyển câu</span>
                  </label>
                </div>

                {officialAudioInfo && (
                  <div className="toeic-audio-secondary-row">
                    <span className="toeic-audio-timing-hint">
                      Băng phòng thi ETS ({Math.floor(officialAudioInfo.timestamp / 60)}:{String(officialAudioInfo.timestamp % 60).padStart(2, '0')})
                    </span>
                    <div className="toeic-audio-sub-actions">
                      <a
                        href={`https://www.youtube.com/watch?v=${officialAudioInfo.videoId}&t=${officialAudioInfo.timestamp}s`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="club-btn"
                        data-intent="ghost"
                        style={{ padding: '6px 12px', fontSize: 12, textDecoration: 'none', whiteSpace: 'nowrap' }}
                        title="Mở video gốc trên YouTube"
                      >
                        <ExternalLink size={13} />
                        <span>Mở YouTube ↗</span>
                      </a>
                      <button
                        type="button"
                        className="club-btn"
                        data-intent="ghost"
                        onClick={() => setShowVideoEmbed(v => !v)}
                        style={{ padding: '6px 12px', fontSize: 12, whiteSpace: 'nowrap' }}
                        title="Bật/tắt video YouTube nhúng"
                      >
                        <Video size={13} />
                        <span>{showVideoEmbed ? 'Ẩn video' : 'Hiện video'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {officialAudioInfo && (audioSourceMode === 'official' || showVideoEmbed) && (
                  <div
                    className={`toeic-official-player-box ${showVideoEmbed ? 'visible' : 'visually-hidden'}`}
                    style={{ marginTop: 12 }}
                  >
                    <iframe
                      key={`official-frame-single-${officialAudioInfo.videoId}`}
                      className="toeic-official-embed-frame"
                      src={`https://www.youtube-nocookie.com/embed/${officialAudioInfo.videoId}?enablejsapi=1${embedOrigin ? `&origin=${encodeURIComponent(embedOrigin)}` : ''}&rel=0`}
                      title="ETS Official Audio Tape"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      onLoad={handleIframeLoaded}
                    />
                  </div>
                )}
              </div>
            )}

            {/* TOEIC Official Format: Part 1 Direction Hint */}
            {currentPartNumber === 1 && (
              <div className="toeic-part-direction-hint" style={{ marginBottom: 12 }}>
                <Headphones size={15} />
                <span>Lắng nghe 4 câu mô tả (A, B, C, D) trong audio và chọn câu đúng nhất cho hình ảnh</span>
              </div>
            )}

            {/* TOEIC Official Format: Part 2 Direction Hint (Neither question nor options are printed) */}
            {currentPartNumber === 2 && (
              <div className="toeic-part-direction-hint" style={{ marginBottom: 12 }}>
                <Headphones size={15} />
                <span>Lắng nghe câu hỏi và 3 câu phản hồi (A, B, C) trong audio để chọn đáp án thích hợp</span>
              </div>
            )}

            {/* Question Text - Part 1 & Part 2 NEVER display question text during exam */}
            {currentPartNumber !== 1 && currentPartNumber !== 2 && currentQuestion.questionText && (
              <p className="toeic-q-text">{currentQuestion.questionText}</p>
            )}

            {/* Photo for Part 1 */}
            {currentQuestion.imageUrl && (
              <div className="toeic-q-image-container">
                <button
                  type="button"
                  className="toeic-q-image-btn"
                  onClick={() => setZoomedImage({ url: currentQuestion.imageUrl!, alt: `Hình ảnh câu ${currentQuestion.questionNumber}` })}
                  aria-label={`Phóng to hình ảnh câu ${currentQuestion.questionNumber}`}
                >
                  <Image
                    src={currentQuestion.imageUrl}
                    alt={`Hình ảnh câu ${currentQuestion.questionNumber}`}
                    width={560}
                    height={360}
                    sizes="(max-width: 640px) 100vw, 560px"
                    className="toeic-q-image"
                    priority
                  />
                  <span className="toeic-zoom-hint">
                    <ZoomIn size={13} />
                    <span>Chạm ảnh để phóng to</span>
                  </span>
                </button>
              </div>
            )}

            {/* Options */}
            <div className="toeic-options-list">
              {currentQuestion.options.map(opt => {
                const isSelected = answers[currentQuestion.questionNumber] === opt.label;
                const isPart1Or2 = currentPartNumber === 1 || currentPartNumber === 2 || currentQuestion.part === 1 || currentQuestion.part === 2;
                const cleanText = getCleanOptionText(opt.text, opt.label);

                return (
                  <button
                    key={opt.label}
                    type="button"
                    className={`toeic-option-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(currentQuestion.questionNumber, opt.label)}
                  >
                    <span className="toeic-option-circle">
                      {opt.label}
                    </span>
                    <span style={{ flex: 1, fontWeight: isPart1Or2 ? 600 : undefined }}>
                      {isPart1Or2 ? `(${opt.label})` : cleanText}
                    </span>
                  </button>
                );
              })}
            </div>
            {renderNavigationControls()}
          </div>
        )}
      </main>

      {/* Palette Modal (Answer Sheet) */}
      {paletteModalOpen && (
        <div className="toeic-modal-overlay" onClick={() => setPaletteModalOpen(false)}>
          <div className="toeic-palette-modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '2px solid var(--outline)' }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
                Phiếu trả lời ({answeredCount}/{totalCount} câu)
              </h3>
              <button
                type="button"
                className="club-btn"
                data-intent="ghost"
                onClick={() => setPaletteModalOpen(false)}
                style={{ padding: 6 }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="toeic-palette-legend">
              <span className="toeic-legend-item">
                <span className="toeic-legend-dot" /> Chưa làm
              </span>
              <span className="toeic-legend-item">
                <span className="toeic-legend-dot answered" /> Đã chọn
              </span>
              <span className="toeic-legend-item">
                <span className="toeic-legend-dot flagged" /> Đánh dấu
              </span>
            </div>

            <div className="toeic-palette-grid">
              {allQuestions.map(q => {
                const isAnswered = !!answers[q.questionNumber];
                const isFlagged = flags.has(q.questionNumber);
                const isCurrent = currentQNum === q.questionNumber;

                let cls = 'toeic-palette-q-btn';
                if (isAnswered) cls += ' answered';
                if (isFlagged) cls += ' flagged';
                if (isCurrent) cls += ' current';

                return (
                  <button
                    key={q.questionNumber}
                    type="button"
                    className={cls}
                    onClick={() => jumpToQuestion(q.questionNumber)}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {submitModalOpen && (
        <div className="toeic-modal-overlay">
          <div className="toeic-modal-box">
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 12px', color: 'var(--ink)' }}>
              Xác nhận nộp bài thi
            </h3>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.5 }}>
              Bạn đã trả lời <strong>{answeredCount}</strong> / <strong>{totalCount}</strong> câu hỏi.
              {totalCount - answeredCount > 0 && (
                <span style={{ color: '#E53E3E', display: 'block', marginTop: 4, fontWeight: 600 }}>
                  (Còn {totalCount - answeredCount} câu chưa làm)
                </span>
              )}
            </p>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="club-btn"
                data-intent="secondary"
                onClick={() => setSubmitModalOpen(false)}
                disabled={isSubmitting}
              >
                Làm tiếp
              </button>
              <button
                type="button"
                className="club-btn"
                data-intent="primary"
                onClick={() => void doSubmit()}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Đang chấm điểm...' : 'Xác nhận nộp bài'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox for Mobile & Detail Inspection */}
      {zoomedImage && (
        <div
          className="toeic-image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt}
          onClick={() => setZoomedImage(null)}
        >
          <div className="toeic-image-lightbox-card" onClick={e => e.stopPropagation()}>
            <div className="toeic-image-lightbox-header">
              <span>{zoomedImage.alt} · Chụm 2 ngón hoặc thu phóng để xem chi tiết</span>
              <button
                type="button"
                className="club-btn"
                data-intent="secondary"
                onClick={() => setZoomedImage(null)}
                aria-label="Đóng ảnh phóng to"
                style={{ padding: '6px 10px', minHeight: 34 }}
              >
                <X size={16} />
                <span>Đóng</span>
              </button>
            </div>
            <div className="toeic-image-lightbox-stage">
              <Image
                src={zoomedImage.url}
                alt={zoomedImage.alt}
                width={1000}
                height={700}
                sizes="96vw"
                className="toeic-image-lightbox-img"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
