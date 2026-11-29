'use client';

import { use, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Clock, 
  RotateCcw, 
  ArrowLeft, 
  Flag, 
  BookmarkPlus, 
  Lightbulb, 
  ChevronRight,
  Headphones,
  BookOpen,
  Volume2,
  Square,
  Loader2,
  Radio,
  Bot,
  ExternalLink,
  ZoomIn,
  X,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import '@/components/toeic/toeic.css';
import { ToeicPassageRenderer, ToeicSentenceWithBlank } from '@/components/toeic/ToeicPassageRenderer';
import { useSettings } from '@/hooks/useSettings';
import { fetchJSON } from '@/lib/http';
import { loadToeicTestById } from '@/data/toeic/loader';
import { getToeicAttempt, ensureToeicCloudSynced } from '@/lib/toeic/storage';
import { saveWord } from '@/services/storage';
import {
  toeicAudio,
  buildToeicSpeechText,
  buildToeicSpeechSegments,
  getOfficialAudioSeekInfo,
  getToeicVoice,
  ETS_OFFICIAL_TEST_VIDEOS
} from '@/lib/toeic/audio-player';
import type { ToeicAttempt, ToeicQuestion, ToeicPart, ToeicQuestionGroup, ToeicTest } from '@/types/toeic';

export default function ToeicResultPage({
  params
}: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const resolvedParams = use(params);
  const { testId, attemptId } = resolvedParams;
  const [test, setTest] = useState<ToeicTest | null>(null);
  const [testLoading, setTestLoading] = useState(true);

  const [attempt, setAttempt] = useState<ToeicAttempt | null>(null);
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'flagged'>('all');
  const [savingWord, setSavingWord] = useState<string | null>(null);
  const { settings } = useSettings();
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem('toeic_ai_explanations_v1');
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; alt: string } | null>(null);
  const [playingReviewAudio, setPlayingReviewAudio] = useState<{
    qNum: number;
    mode: 'official' | 'tts';
    loading: boolean;
  } | null>(null);
  const [officialPlayerActivated, setOfficialPlayerActivated] = useState(false);
  const [embedOrigin, setEmbedOrigin] = useState<string>('');
  const officialVideoId = ETS_OFFICIAL_TEST_VIDEOS[testId]?.videoId ?? null;
  const isYouTubeReadyRef = useRef<boolean>(false);
  const pendingReviewPlayRef = useRef<{ timestamp: number } | null>(null);
  const officialClipRef = useRef<{ startTime: number; endTime: number } | null>(null);
  const officialStopTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setEmbedOrigin(window.location.origin);
    }
  }, []);

  const sendYouTubeCommand = useCallback((func: 'playVideo' | 'pauseVideo' | 'seekTo' | 'unMute' | 'setVolume', args: unknown[] = []) => {
    if (typeof document === 'undefined') return;
    const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe.toeic-official-embed-frame');
    iframes.forEach(iframe => {
      iframe.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    });
  }, []);

  const handleIframeLoaded = useCallback(() => {
    if (typeof document === 'undefined') return;
    const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe.toeic-official-embed-frame');
    iframes.forEach(iframe => {
      iframe.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleMsg = (e: MessageEvent) => {
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (!data) return;

        if (data.event === 'onReady' || data.event === 'initialDelivery') {
          isYouTubeReadyRef.current = true;
          if (pendingReviewPlayRef.current) {
            const { timestamp } = pendingReviewPlayRef.current;
            pendingReviewPlayRef.current = null;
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
            if (officialStopTimerRef.current) {
              clearTimeout(officialStopTimerRef.current);
            }
            officialStopTimerRef.current = setTimeout(() => {
              officialClipRef.current = null;
              sendYouTubeCommand('pauseVideo', []);
              setPlayingReviewAudio(prev => (prev?.mode === 'official' ? null : prev));
            }, Math.max(150, delayMs));
          };

          if (state === 1) {
            isYouTubeReadyRef.current = true;
            setPlayingReviewAudio(prev => (prev?.mode === 'official' ? { ...prev, loading: false } : prev));
            const clip = officialClipRef.current;
            if (clip) {
              const effectiveStart = (currentTime !== null && currentTime >= clip.startTime - 2)
                ? currentTime
                : clip.startTime;
              const remaining = clip.endTime - effectiveStart;
              if (remaining <= 0.05) {
                officialClipRef.current = null;
                sendYouTubeCommand('pauseVideo', []);
                setPlayingReviewAudio(prev => (prev?.mode === 'official' ? null : prev));
              } else {
                armStopTimer(remaining * 1000);
              }
            }
          } else if (state === 2) {
            if (officialStopTimerRef.current) {
              clearTimeout(officialStopTimerRef.current);
              officialStopTimerRef.current = null;
            }
          } else if (state === 0) {
            officialClipRef.current = null;
            if (officialStopTimerRef.current) {
              clearTimeout(officialStopTimerRef.current);
              officialStopTimerRef.current = null;
            }
            setPlayingReviewAudio(prev => (prev?.mode === 'official' ? null : prev));
          } else if (currentTime !== null && officialClipRef.current) {
            const clip = officialClipRef.current;
            if (currentTime >= clip.endTime) {
              officialClipRef.current = null;
              if (officialStopTimerRef.current) {
                clearTimeout(officialStopTimerRef.current);
                officialStopTimerRef.current = null;
              }
              sendYouTubeCommand('pauseVideo', []);
              setPlayingReviewAudio(prev => (prev?.mode === 'official' ? null : prev));
            } else if (currentTime >= clip.startTime - 2 && officialStopTimerRef.current) {
              armStopTimer((clip.endTime - currentTime) * 1000);
            }
          }
        }
      } catch {
        // Ignore non-json messages
      }
    };
    window.addEventListener('message', handleMsg);
    return () => {
      window.removeEventListener('message', handleMsg);
      if (officialStopTimerRef.current) clearTimeout(officialStopTimerRef.current);
      toeicAudio.stop();
      sendYouTubeCommand('pauseVideo', []);
    };
  }, [sendYouTubeCommand]);

  useEffect(() => {
    let active = true;
    void loadToeicTestById(testId).then(loaded => {
      if (!active) return;
      setTest(loaded ?? null);
      setTestLoading(false);
    });
    return () => { active = false; };
  }, [testId]);

  useEffect(() => {
    const loadAttempt = () => {
      const loaded = getToeicAttempt(attemptId);
      if (loaded) {
        setAttempt(loaded);
        return true;
      }
      return false;
    };
    const timer = setTimeout(() => {
      const foundLocally = loadAttempt();
      // Only run immediate remote sync if attempt isn't found locally yet;
      // otherwise CloudProvider handles background sync without duplicate requests.
      if (!foundLocally) {
        void ensureToeicCloudSynced().then(loadAttempt);
      }
    }, 0);
    window.addEventListener('cloud-remote-change', loadAttempt);
    window.addEventListener('storage', loadAttempt);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('cloud-remote-change', loadAttempt);
      window.removeEventListener('storage', loadAttempt);
    };
  }, [attemptId]);

  // Flatten all questions & map questionNumber -> group
  const { allQuestions, questionGroupMap } = useMemo(() => {
    if (!test) return { allQuestions: [] as ToeicQuestion[], questionGroupMap: new Map<number, ToeicQuestionGroup>() };
    const list: ToeicQuestion[] = [];
    const map = new Map<number, ToeicQuestionGroup>();
    for (const part of test.parts) {
      if (attempt?.selectedPart && part.partNumber !== attempt.selectedPart) continue;
      for (const group of part.groups) {
        for (const q of group.questions) {
          list.push(q);
          map.set(q.questionNumber, group);
        }
      }
    }
    return { allQuestions: list, questionGroupMap: map };
  }, [test, attempt]);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    if (!attempt) return allQuestions;
    return allQuestions.filter(q => {
      const userAnswer = attempt.answers[q.questionNumber];
      const isCorrect = userAnswer === q.correctAnswer;
      const isFlagged = attempt.flags.includes(q.questionNumber);

      if (filter === 'incorrect') return !isCorrect;
      if (filter === 'flagged') return isFlagged;
      return true;
    });
  }, [allQuestions, attempt, filter]);

  const stopAllReviewAudio = useCallback(() => {
    if (officialStopTimerRef.current) {
      clearTimeout(officialStopTimerRef.current);
      officialStopTimerRef.current = null;
    }
    officialClipRef.current = null;
    pendingReviewPlayRef.current = null;
    toeicAudio.stop();
    sendYouTubeCommand('pauseVideo', []);
    setPlayingReviewAudio(null);
  }, [sendYouTubeCommand]);

  const handleToggleReviewAudio = useCallback((q: ToeicQuestion, mode: 'official' | 'tts') => {
    const isSamePlaying = playingReviewAudio?.qNum === q.questionNumber && playingReviewAudio?.mode === mode;
    stopAllReviewAudio();
    if (isSamePlaying) return;

    if (mode === 'official') {
      const info = getOfficialAudioSeekInfo(testId, q.part, q.questionNumber);
      if (!info) return;
      setOfficialPlayerActivated(true);
      officialClipRef.current = info.duration
        ? { startTime: info.timestamp, endTime: info.timestamp + info.duration }
        : null;
      setPlayingReviewAudio({ qNum: q.questionNumber, mode: 'official', loading: !isYouTubeReadyRef.current });
      if (isYouTubeReadyRef.current) {
        sendYouTubeCommand('unMute', []);
        sendYouTubeCommand('setVolume', [100]);
        sendYouTubeCommand('seekTo', [info.timestamp, true]);
        sendYouTubeCommand('playVideo', []);
      } else {
        pendingReviewPlayRef.current = { timestamp: info.timestamp };
        handleIframeLoaded();
      }
      return;
    }

    const group = questionGroupMap.get(q.questionNumber);
    const segments = buildToeicSpeechSegments(q.part, q, group);
    const text = buildToeicSpeechText(q.part, q, group);
    if (!text.trim() && segments.length === 0) return;

    const voiceId = getToeicVoice(q.questionNumber, q.part);
    setPlayingReviewAudio({ qNum: q.questionNumber, mode: 'tts', loading: true });
    void toeicAudio.play(text, {
      voiceId,
      segments: q.part <= 4 ? segments : undefined,
      onLoading: () => setPlayingReviewAudio({ qNum: q.questionNumber, mode: 'tts', loading: true }),
      onStart: () => setPlayingReviewAudio({ qNum: q.questionNumber, mode: 'tts', loading: false }),
      onEnd: () => setPlayingReviewAudio(prev => (prev?.qNum === q.questionNumber && prev?.mode === 'tts' ? null : prev)),
      onError: () => {
        setPlayingReviewAudio(prev => (prev?.qNum === q.questionNumber && prev?.mode === 'tts' ? null : prev));
        toast.error('Không thể phát audio câu này.');
      },
    });
  }, [playingReviewAudio, stopAllReviewAudio, testId, sendYouTubeCommand, handleIframeLoaded, questionGroupMap]);

  if (testLoading) {
    return (
      <div className="toeic-page" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
        Đang tải kết quả bài thi...
      </div>
    );
  }

  if (!test || !attempt) {
    return (
      <div className="toeic-page" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Không tìm thấy kết quả bài thi</h2>
        <p style={{ color: 'var(--muted)', margin: '12px 0 24px' }}>Dữ liệu lượt thi này có thể đã được dọn dẹp hoặc không tồn tại.</p>
        <Link href="/toeic" className="club-btn" data-intent="primary">
          Về trang chủ TOEIC
        </Link>
      </div>
    );
  }

  const { score, partStats } = attempt;
  const correctCount = allQuestions.filter(q => attempt.answers[q.questionNumber] === q.correctAnswer).length;
  const incorrectOnlyCount = allQuestions.filter(q => {
    const ans = attempt.answers[q.questionNumber];
    return Boolean(ans) && ans !== q.correctAnswer;
  }).length;
  const unansweredCount = allQuestions.filter(q => !attempt.answers[q.questionNumber]).length;
  const incorrectCount = allQuestions.length - correctCount;
  const flaggedCount = attempt.flags.length;

  const jumpToReviewQuestion = (qNum: number) => {
    const ans = attempt.answers[qNum];
    const qObj = allQuestions.find(q => q.questionNumber === qNum);
    const isCorrect = qObj ? ans === qObj.correctAnswer : false;
    const isFlagged = attempt.flags.includes(qNum);

    if ((filter === 'incorrect' && isCorrect) || (filter === 'flagged' && !isFlagged)) {
      setFilter('all');
    }

    setTimeout(() => {
      const el = document.getElementById(`review-q-${qNum}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSaveWordToVocabulary = async (text: string, meaning: string) => {
    setSavingWord(text);
    try {
      const wordId = `toeic-${Date.now()}-${text.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      await saveWord({
        id: wordId,
        word: text,
        vietnameseMeaning: meaning,
        meanings: [
          {
            partOfSpeech: 'noun / phrase',
            synonyms: [],
            antonyms: [],
            definitions: [
              {
                definition: `Thuật ngữ TOEIC: ${meaning}`,
                example: `Ghi chú từ bài thi: ${test.title}`,
                synonyms: [],
                antonyms: []
              }
            ]
          }
        ],
        examples: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      toast.success(`Đã lưu "${text}" vào Sổ từ vựng!`);
    } catch {
      toast.error('Chưa lưu được từ vựng. Thử lại sau.');
    } finally {
      setSavingWord(null);
    }
  };

  const handleExplainWithAI = async (q: ToeicQuestion, reviewGroup?: ToeicQuestionGroup, userAnswer?: string) => {
    if (explainingId) return;
    setExplainingId(q.id);
    try {
      const { response, data } = await fetchJSON<{ success: boolean; explanation?: string; error?: string }>(
        '/api/toeic/explain',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-gemini-key': settings.geminiApiKey || '',
            'x-gemini-model': settings.geminiSkillsModel || ''
          },
          body: JSON.stringify({
            part: q.part,
            questionNumber: q.questionNumber,
            questionText: q.questionText,
            options: q.options,
            correctAnswer: q.correctAnswer,
            userAnswer,
            transcript: q.transcript || reviewGroup?.transcript,
            passageText: reviewGroup?.passageText
          })
        },
        32000
      );
      if (!response.ok || !data.success || !data.explanation) {
        throw new Error(data.error || 'Chưa tạo được giải thích AI.');
      }
      setAiExplanations(prev => {
        const next = { ...prev, [q.id]: data.explanation! };
        try {
          localStorage.setItem('toeic_ai_explanations_v1', JSON.stringify(next));
        } catch {
          // ignore quota error
        }
        return next;
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa tạo được giải thích AI. Kiểm tra Gemini key trong Cài đặt.');
    } finally {
      setExplainingId(null);
    }
  };

  return (
    <div className="toeic-page">
      {/* Top back button */}
      <Link href="/toeic" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 14, fontWeight: 700, marginBottom: 20 }}>
        <ArrowLeft size={16} />
        <span>Quay lại kho đề thi</span>
      </Link>

      {/* Main Score Certificate Card */}
      <div className="toeic-result-card">
        <div style={{ display: 'inline-block', marginBottom: 12 }}>
          <Image
            src="/brand/pami-avatar.webp"
            alt="Pami Chibi Mascot"
            width={64}
            height={64}
            priority
          />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px', color: 'var(--ink)' }}>
          {attempt.testTitle}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
          {attempt.mode === 'full' ? 'Bản ghi kết quả thi thử TOEIC chuẩn ETS' : `Luyện tập chuyên sâu Part ${attempt.selectedPart}`}
        </p>

        {attempt.mode === 'part' ? (
          <div>
            <div style={{ display: 'inline-block', margin: '6px 0 12px' }}>
              <span className="toeic-tag-badge mock" style={{ fontSize: 13, padding: '4px 12px' }}>
                🎯 Luyện tập Part {attempt.selectedPart} (Không tính điểm thi thật)
              </span>
            </div>
            <div className="toeic-score-big" style={{ color: 'var(--accent)' }}>
              {partStats[attempt.selectedPart || 1]?.correct || 0}
              <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--muted)' }}>
                /{partStats[attempt.selectedPart || 1]?.total || 0}
              </span>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', margin: '4px 0 16px' }}>
              Độ chính xác: {partStats[attempt.selectedPart || 1]?.percentage || 0}% • Thời gian: {Math.round(attempt.timeSpentSeconds / 60)} phút
            </p>
          </div>
        ) : (
          <div>
            {/* Big Scaled Score */}
            <div className="toeic-score-big">
              {score.totalScaled}
              <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--muted)' }}>/990</span>
            </div>

            {/* Sub scores (Listening & Reading) */}
            <div className="toeic-subscore-wrap">
              <div className="toeic-subscore-box">
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Headphones size={15} /> Listening
                </span>
                <div className="toeic-subscore-num">{score.listeningScaled} <span style={{ fontSize: 14, color: 'var(--muted)' }}>/495</span></div>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Đúng {score.listeningRaw}/100 câu</span>
              </div>

              <div className="toeic-subscore-box">
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <BookOpen size={15} /> Reading
                </span>
                <div className="toeic-subscore-num">{score.readingScaled} <span style={{ fontSize: 14, color: 'var(--muted)' }}>/495</span></div>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Đúng {score.readingRaw}/100 câu</span>
              </div>

              <div className="toeic-subscore-box">
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={15} /> Thời gian
                </span>
                <div className="toeic-subscore-num">{Math.round(attempt.timeSpentSeconds / 60)} <span style={{ fontSize: 14, color: 'var(--muted)' }}>phút</span></div>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Tốc độ làm bài</span>
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Link
            href={`/toeic/${testId}`}
            className="club-btn"
            data-intent="secondary"
            style={{ padding: '12px 24px', fontSize: 14, minHeight: 44 }}
          >
            <RotateCcw size={16} />
            <span>Làm lại đề này</span>
          </Link>
          <Link
            href="/toeic"
            className="club-btn"
            data-intent="primary"
            style={{ padding: '12px 24px', fontSize: 14, minHeight: 44 }}
          >
            <span>Chọn đề thi khác</span>
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>

      {/* Part-by-part Breakdown */}
      <div style={{ background: 'var(--surface)', border: '2px solid var(--outline)', borderRadius: 18, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: 'var(--ink)' }}>
          Phân tích độ chính xác theo từng Part
        </h3>

        <div className="toeic-part-breakdown-grid">
          {([1, 2, 3, 4, 5, 6, 7] as ToeicPart[]).map(p => {
            const stat = partStats[p];
            if (!stat || stat.total === 0) return null;

            return (
              <div key={p} style={{ padding: '12px 16px', background: 'var(--paper)', borderRadius: 12, border: '1px solid var(--outline)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>Part {p}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: stat.percentage >= 70 ? 'var(--success)' : 'var(--accent)' }}>
                    {stat.correct}/{stat.total} ({stat.percentage}%)
                  </span>
                </div>
                <div style={{ height: 8, background: 'var(--outline)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: stat.percentage >= 70 ? 'var(--success)' : 'var(--accent)',
                    width: `${stat.percentage}%`,
                    borderRadius: 4
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Answer Sheet Overview (Phiếu làm bài tổng kết) */}
      <div className="toeic-answer-sheet-card">
        <div className="toeic-answer-sheet-header">
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
              Phiếu làm bài ({correctCount}/{allQuestions.length} câu đúng)
            </h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>
              Bấm vào từng câu để nhảy nhanh đến lời giải chi tiết bên dưới.
            </p>
          </div>
          <div className="toeic-answer-sheet-legend">
            <span className="toeic-legend-item">
              <span className="toeic-answer-sheet-dot correct" /> Đúng ({correctCount})
            </span>
            <span className="toeic-legend-item">
              <span className="toeic-answer-sheet-dot incorrect" /> Sai ({incorrectOnlyCount})
            </span>
            <span className="toeic-legend-item">
              <span className="toeic-answer-sheet-dot unanswered" /> Bỏ trống ({unansweredCount})
            </span>
          </div>
        </div>

        <div className="toeic-answer-sheet-parts">
          {([1, 2, 3, 4, 5, 6, 7] as ToeicPart[]).map(partNum => {
            const partQuestions = allQuestions.filter(q => q.part === partNum);
            if (partQuestions.length === 0) return null;
            const partCorrect = partQuestions.filter(q => attempt.answers[q.questionNumber] === q.correctAnswer).length;

            return (
              <div key={partNum}>
                <div className="toeic-answer-sheet-part-head">
                  <span>Part {partNum}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                    {partCorrect}/{partQuestions.length} đúng
                  </span>
                </div>
                <div className="toeic-answer-sheet-grid">
                  {partQuestions.map(q => {
                    const userAnswer = attempt.answers[q.questionNumber];
                    const isCorrect = userAnswer === q.correctAnswer;
                    const isUnanswered = !userAnswer;
                    const statusClass = isCorrect ? 'correct' : (isUnanswered ? 'unanswered' : 'incorrect');

                    return (
                      <button
                        key={q.id}
                        type="button"
                        className={`toeic-answer-sheet-cell ${statusClass}`}
                        onClick={() => jumpToReviewQuestion(q.questionNumber)}
                        title={
                          isCorrect
                            ? `Câu ${q.questionNumber}: Chọn đúng ${q.correctAnswer}`
                            : isUnanswered
                            ? `Câu ${q.questionNumber}: Bỏ trống • Đáp án đúng: ${q.correctAnswer}`
                            : `Câu ${q.questionNumber}: Chọn ${userAnswer} • Đáp án đúng: ${q.correctAnswer}`
                        }
                      >
                        <span className="toeic-sheet-qnum">
                          <span>Câu {q.questionNumber}</span>
                          {attempt.flags.includes(q.questionNumber) && <Flag size={11} color="#EA580C" />}
                        </span>
                        <span className="toeic-sheet-choices">
                          {isCorrect ? (
                            <span className="toeic-sheet-ans right">✓ {q.correctAnswer}</span>
                          ) : isUnanswered ? (
                            <>
                              <span className="toeic-sheet-ans empty">—</span>
                              <span className="toeic-sheet-ans right">✓ {q.correctAnswer}</span>
                            </>
                          ) : (
                            <>
                              <span className="toeic-sheet-ans wrong">✗ {userAnswer}</span>
                              <span className="toeic-sheet-ans right">✓ {q.correctAnswer}</span>
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Answer Review Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
            Xem lại chi tiết đáp án & Lời giải
          </h3>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`club-btn ${filter === 'all' ? 'active' : ''}`}
              data-intent={filter === 'all' ? 'primary' : 'secondary'}
              onClick={() => setFilter('all')}
              style={{ fontSize: 13, padding: '6px 14px' }}
            >
              Tất cả ({allQuestions.length})
            </button>
            <button
              type="button"
              className={`club-btn ${filter === 'incorrect' ? 'active' : ''}`}
              data-intent={filter === 'incorrect' ? 'primary' : 'secondary'}
              onClick={() => setFilter('incorrect')}
              style={{ fontSize: 13, padding: '6px 14px' }}
            >
              Câu sai ({incorrectCount})
            </button>
            {flaggedCount > 0 && (
              <button
                type="button"
                className={`club-btn ${filter === 'flagged' ? 'active' : ''}`}
                data-intent={filter === 'flagged' ? 'primary' : 'secondary'}
                onClick={() => setFilter('flagged')}
                style={{ fontSize: 13, padding: '6px 14px' }}
              >
                Đã đánh dấu ({flaggedCount})
              </button>
            )}
          </div>
        </div>

        {/* Questions list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredQuestions.map(q => {
            const userAnswer = attempt.answers[q.questionNumber];
            const isCorrect = userAnswer === q.correctAnswer;
            const isFlagged = attempt.flags.includes(q.questionNumber);
            const reviewGroup = questionGroupMap.get(q.questionNumber);
            const staticExplanation = q.explanation?.trim() || '';
            const hasUsefulStaticExplanation = Boolean(
              staticExplanation && !/^Đáp án chuẩn ETS\b/i.test(staticExplanation)
            );
            const correctOptionText = q.options
              .find(option => option.label === q.correctAnswer)
              ?.text?.replace(/^\([A-D]\)\s*/i, '')
              .trim();

            return (
              <div key={q.id} id={`review-q-${q.questionNumber}`} className="toeic-review-item">
                <div className="toeic-review-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>
                      Câu {q.questionNumber} (Part {q.part})
                    </span>
                    <span className={`toeic-review-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
                      {isCorrect ? '✓ Đúng' : `✗ Sai (Chọn ${userAnswer || 'Chưa chọn'} • Đúng: ${q.correctAnswer})`}
                    </span>
                  </div>

                  {isFlagged && (
                    <span style={{ fontSize: 12, color: '#EA580C', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                      <Flag size={13} /> Đã đánh dấu
                    </span>
                  )}
                </div>

                {/* Inline Listening Replay Bar (for Part 1 - 4) */}
                {q.part <= 4 && (() => {
                  const officialInfo = getOfficialAudioSeekInfo(testId, q.part, q.questionNumber);
                  const isOfficialActive = playingReviewAudio?.qNum === q.questionNumber && playingReviewAudio?.mode === 'official';
                  const isTtsActive = playingReviewAudio?.qNum === q.questionNumber && playingReviewAudio?.mode === 'tts';

                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      {officialInfo && (
                        <button
                          type="button"
                          className="club-btn"
                          data-intent={isOfficialActive ? 'primary' : 'secondary'}
                          onClick={() => handleToggleReviewAudio(q, 'official')}
                          style={{ padding: '6px 12px', fontSize: 12.5, minHeight: 34 }}
                        >
                          {isOfficialActive && playingReviewAudio?.loading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : isOfficialActive ? (
                            <Square size={13} />
                          ) : (
                            <Radio size={14} />
                          )}
                          <span>{isOfficialActive ? 'Dừng băng gốc ETS' : 'Nghe lại băng gốc ETS'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="club-btn"
                        data-intent={isTtsActive ? 'primary' : 'secondary'}
                        onClick={() => handleToggleReviewAudio(q, 'tts')}
                        style={{ padding: '6px 12px', fontSize: 12.5, minHeight: 34 }}
                      >
                        {isTtsActive && playingReviewAudio?.loading ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isTtsActive ? (
                          <Square size={13} />
                        ) : officialInfo ? (
                          <Bot size={14} />
                        ) : (
                          <Volume2 size={14} />
                        )}
                        <span>
                          {isTtsActive
                            ? 'Dừng giọng AI'
                            : officialInfo
                            ? 'Nghe giọng AI'
                            : 'Nghe lại bài nghe (Giọng AI)'}
                        </span>
                      </button>

                      {officialInfo && (
                        <a
                          href={`https://www.youtube.com/watch?v=${officialInfo.videoId}&t=${officialInfo.timestamp}s`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="club-btn"
                          data-intent="ghost"
                          style={{ padding: '6px 10px', fontSize: 12, minHeight: 34, textDecoration: 'none' }}
                          title="Mở đoạn này trên YouTube"
                        >
                          <ExternalLink size={13} />
                          <span>YouTube ({Math.floor(officialInfo.timestamp / 60)}:{String(officialInfo.timestamp % 60).padStart(2, '0')})</span>
                        </a>
                      )}
                    </div>
                  );
                })()}

                {/* Question text */}
                {q.questionText && (
                  <p style={{ fontSize: 15, fontWeight: 700, margin: 0, color: 'var(--ink)', lineHeight: 1.55 }}>
                    {q.part === 2 ? (
                      `🎙️ Câu hỏi băng đọc: "${q.questionText}"`
                    ) : q.part === 5 ? (
                      <ToeicSentenceWithBlank text={q.questionText} />
                    ) : (
                      q.questionText
                    )}
                  </p>
                )}

                {/* Collapsible reading passage for Part 6 & Part 7 review */}
                {(q.part === 6 || q.part === 7) && reviewGroup?.passageText && (
                  <details className="toeic-review-passage-details">
                    <summary className="toeic-review-passage-summary">
                      <BookOpen size={15} />
                      <span>Xem đoạn văn bài đọc ({reviewGroup.title || `Part ${q.part}`})</span>
                    </summary>
                    <div className="toeic-review-passage-body">
                      <ToeicPassageRenderer
                        passageText={reviewGroup.passageText}
                        part={q.part}
                        activeQuestionNumber={q.questionNumber}
                      />
                    </div>
                  </details>
                )}

                {/* Image (Part 1 photo or Part 3/4/7 graphic) */}
                {q.imageUrl && (
                  <div className="toeic-q-image-container">
                    <button
                      type="button"
                      className="toeic-q-image-btn"
                      onClick={() => setZoomedImage({ url: q.imageUrl!, alt: `Ảnh câu ${q.questionNumber}` })}
                      aria-label={`Phóng to ảnh câu ${q.questionNumber}`}
                    >
                      <Image
                        src={q.imageUrl}
                        alt={`Ảnh câu ${q.questionNumber}`}
                        width={480}
                        height={320}
                        sizes="(max-width: 640px) 100vw, 480px"
                        className="toeic-q-image"
                      />
                      <span className="toeic-zoom-hint">
                        <ZoomIn size={13} />
                        <span>Chạm ảnh để phóng to</span>
                      </span>
                    </button>
                  </div>
                )}

                {reviewGroup?.passageImages && reviewGroup.passageImages.length > 0 && (
                  <div className="toeic-group-graphics">
                    {reviewGroup.passageImages.map((imgUrl, imgIdx) => (
                      <div key={imgUrl} className="toeic-q-image-container">
                        <button
                          type="button"
                          className="toeic-q-image-btn"
                          onClick={() => setZoomedImage({ url: imgUrl, alt: `Biểu đồ câu ${q.questionNumber}${reviewGroup.passageImages!.length > 1 ? ` (${imgIdx + 1})` : ''}` })}
                          aria-label={`Phóng to biểu đồ câu ${q.questionNumber}`}
                        >
                          <Image
                            src={imgUrl}
                            alt={`Biểu đồ minh họa câu ${q.questionNumber}`}
                            width={520}
                            height={360}
                            sizes="(max-width: 640px) 100vw, 520px"
                            className="toeic-q-image"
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

                {/* Options display with color codes */}
                <div className="toeic-options-list">
                  {q.options.map(opt => {
                    const isUserChoice = userAnswer === opt.label;
                    const isRightAnswer = q.correctAnswer === opt.label;

                    let borderCol = 'var(--outline)';
                    let bgCol = 'var(--paper)';

                    if (isRightAnswer) {
                      borderCol = 'var(--success)';
                      bgCol = 'rgba(20, 118, 87, 0.08)';
                    } else if (isUserChoice && !isRightAnswer) {
                      borderCol = '#E53E3E';
                      bgCol = 'rgba(229, 62, 62, 0.08)';
                    }

                    const cleanText = opt.text ? opt.text.replace(/^(\([A-D]\)|[A-D][.)])\s*/i, '').trim() : '';

                    return (
                      <div
                        key={opt.label}
                        className="toeic-option-item"
                        style={{ borderColor: borderCol, background: bgCol, cursor: 'default' }}
                      >
                        <span className="toeic-option-circle" style={{
                          background: isRightAnswer ? 'var(--success)' : (isUserChoice ? '#E53E3E' : 'var(--surface)'),
                          borderColor: isRightAnswer ? 'var(--success)' : (isUserChoice ? '#E53E3E' : 'var(--outline)'),
                          color: (isRightAnswer || isUserChoice) ? '#fff' : 'var(--muted)'
                        }}>
                          {opt.label}
                        </span>
                        <span style={{ flex: 1, fontWeight: (isRightAnswer || isUserChoice) ? 700 : 500 }}>
                          {cleanText || `Lựa chọn (${opt.label})`}
                          {isRightAnswer && ' ✓ (Đáp án chuẩn)'}
                          {isUserChoice && !isRightAnswer && ' ✗ (Bạn đã chọn)'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Audio transcript */}
                {q.transcript && (
                  <div style={{ background: 'var(--paper)', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--outline)', fontSize: 14 }}>
                    <strong style={{ display: 'block', marginBottom: 4, color: 'var(--ink)' }}>
                      🎙️ Lời thoại Audio (Transcript):
                    </strong>
                    <p style={{ margin: 0, whiteSpace: 'pre-line', color: 'var(--muted)', lineHeight: 1.65 }}>
                      {q.transcript
                        .replace(/\\n/g, '\n')
                        .replace(/\r\n/g, '\n')
                        .replace(/([^\n])\s+(\([A-D]\)\s+)/g, '$1\n$2')
                        .replace(/([^\n])\s+((?:Man|Woman|Speaker\s*\d+|Nam|Nữ)(?:\s*\d+)?\s*:)/gi, '$1\n$2')}
                    </p>
                  </div>
                )}

                {/* Vietnamese Translation */}
                {q.vietnameseTranslation && (
                  <div className="toeic-translation-text">
                    <strong style={{ display: 'block', marginBottom: 4, fontStyle: 'normal', color: 'var(--ink)' }}>
                      Bản dịch tiếng Việt:
                    </strong>
                    {q.vietnameseTranslation
                      .replace(/\\n/g, '\n')
                      .replace(/\r\n/g, '\n')
                      .replace(/([^\n])\s+(\([A-D]\)\s+)/g, '$1\n$2')
                      .replace(/([^\n])\s+((?:Man|Woman|Speaker\s*\d+|Nam|Nữ)(?:\s*\d+)?\s*:)/gi, '$1\n$2')}
                  </div>
                )}

                {/* Explain the answer and keep vocabulary saving available where it was before. */}
                <div className="toeic-explanation-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                      <strong style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Lightbulb size={16} /> Vì sao đáp án này đúng?
                      </strong>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="club-btn"
                          data-intent="ghost"
                          onClick={() => void handleExplainWithAI(q, reviewGroup, userAnswer)}
                          disabled={explainingId !== null}
                          style={{ fontSize: 12, padding: '4px 8px', color: 'var(--accent)' }}
                        >
                          {explainingId === q.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Sparkles size={14} />
                          )}
                          <span>{aiExplanations[q.id] ? 'Tạo lại lời giải' : 'Giải thích bằng Gemini'}</span>
                        </button>
                        {q.explanation && (
                          <button
                            type="button"
                            className="club-btn"
                            data-intent="ghost"
                            onClick={() => {
                              const keyword = q.tags?.[1] || q.options.find(o => o.label === q.correctAnswer)?.text?.split(' ')[1] || 'TOEIC Vocabulary';
                              void handleSaveWordToVocabulary(keyword, q.vietnameseTranslation?.slice(0, 50) || 'Từ vựng đề thi TOEIC');
                            }}
                            disabled={savingWord !== null}
                            style={{ fontSize: 12, padding: '4px 8px', color: 'var(--accent)' }}
                          >
                            <BookmarkPlus size={14} />
                            <span>Lưu từ mới vào Sổ</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="toeic-explanation-text">
                      {aiExplanations[q.id] || (hasUsefulStaticExplanation
                        ? staticExplanation
                        : `Đáp án đúng là (${q.correctAnswer})${correctOptionText ? ` ${correctOptionText}` : ''}. Chọn “Giải thích bằng Gemini” để xem căn cứ và cách loại trừ đáp án nhiễu.`)}
                    </p>
                  </div>
              </div>
            );
          })}
        </div>
      </div>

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

      {officialVideoId && officialPlayerActivated && (
        <div className="toeic-official-player-box visually-hidden" aria-hidden="true">
          <iframe
            key={`review-official-frame-${officialVideoId}`}
            className="toeic-official-embed-frame"
            src={`https://www.youtube-nocookie.com/embed/${officialVideoId}?enablejsapi=1${embedOrigin ? `&origin=${encodeURIComponent(embedOrigin)}` : ''}&rel=0`}
            title="ETS Official Audio Review"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={handleIframeLoaded}
          />
        </div>
      )}
    </div>
  );
}
