'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
} from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  FileText,
  ImagePlus,
  Languages,
  Link2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Settings2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Button from '@/components/ui/Button';
import IconAction from '@/components/ui/IconAction';
import Popup from '@/components/ui/Popup';
import Switch from '@/components/ui/Switch';
import { openMicrophoneRecording, type RawRecording } from '@/lib/microphone-recording';
import { getSettings, getWordByText, saveFlashcard, saveWord } from '@/services/storage';
import { newWordId } from '@/lib/cloud/word-identity';
import { EDGE_VOICES } from '@/lib/edge-voices';
import { parseReadAloudFile } from '@/lib/read-aloud/document-parser.client';
import {
  checkSidecarHealth,
  runReadAloudAssessment,
} from '@/lib/read-aloud/engine-adapter.client';
import {
  buildWordContextSnippet,
  CRITERIA_LABELS,
  resolveCriterionDetails,
  scoreBandFeedback,
  scoreTier,
} from '@/lib/read-aloud/scoring';
import {
  countWords,
  mergeBrokenLinesInText,
  READ_ALOUD_SAMPLES,
  splitParagraphs,
} from '@/lib/read-aloud/samples';
import type {
  AnalyzedParagraph,
  LinkingSpot,
  ParagraphWordToken,
  ReadAloudAttempt,
  ReadAloudCriteriaKey,
  ReadAloudEngineId,
  ReadAloudPassage,
  ReadAloudPreferences,
  ReadAloudSourceType,
  SidecarConnectionState,
  WordIssue,
} from '@/lib/read-aloud/types';
import {
  DEFAULT_READ_ALOUD_PREFS,
  deleteReadAloudPassage,
  getReadAloudPassage,
  listReadAloudAttempts,
  listReadAloudPassages,
  loadReadAloudAudio,
  loadReadAloudPreferences,
  saveReadAloudAttempt,
  saveReadAloudPassage,
  saveReadAloudPreferences,
} from '@/services/readAloudStorage';
import './read-aloud.css';

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fileToBase64(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = typeof reader.result === 'string' ? reader.result : '';
      const idx = str.indexOf(',');
      resolve(idx >= 0 ? str.slice(idx + 1) : str);
    };
    reader.onerror = () => reject(new Error('Không đọc được tệp.'));
    reader.readAsDataURL(file);
  });
}

export default function ReadAloudWorkspace({
  initialPassageId,
}: {
  initialPassageId?: string;
}) {
  const [view, setView] = useState<'setup' | 'practice'>('setup');
  const [prefs, setPrefs] = useState<ReadAloudPreferences>(DEFAULT_READ_ALOUD_PREFS);
  const [passages, setPassages] = useState<ReadAloudPassage[]>([]);
  const [libraryQuery, setLibraryQuery] = useState('');

  // Setup state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftText, setDraftText] = useState('');
  const [draftSource, setDraftSource] = useState<ReadAloudSourceType>('paste');
  const [importBusy, setImportBusy] = useState(false);
  const [setupError, setSetupError] = useState('');

  // Active passage & analysis
  const [activePassage, setActivePassage] = useState<ReadAloudPassage | null>(null);
  const [analyzed, setAnalyzed] = useState<AnalyzedParagraph[]>([]);
  const [attempts, setAttempts] = useState<ReadAloudAttempt[]>([]);
  const [selectedAttempt, setSelectedAttempt] = useState<ReadAloudAttempt | null>(null);

  // Practice controls
  const [scopeMode, setScopeMode] = useState<'paragraph' | 'full'>('paragraph');
  const [activeParagraphIdx, setActiveParagraphIdx] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [linkingInputOpen, setLinkingInputOpen] = useState(false);
  const [linkingPhrase, setLinkingPhrase] = useState('');
  const [linkingQuestion, setLinkingQuestion] = useState('');
  const [linkingBusy, setLinkingBusy] = useState(false);
  const [linkingFeedback, setLinkingFeedback] = useState('');

  // Translations per paragraph
  const [translations, setTranslations] = useState<Record<number, string>>({});
  const [translatingIdx, setTranslatingIdx] = useState<number | null>(null);

  // TTS & Karaoke
  const [ttsPlayingKey, setTtsPlayingKey] = useState<string | null>(null);
  const [karaokeWordIdx, setKaraokeWordIdx] = useState<{
    pIdx: number;
    wIdx: number;
  } | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  // Sidecar Engine C health
  const [sidecarState, setSidecarState] = useState<SidecarConnectionState>({
    status: 'offline',
    url: '',
    reason: 'Đang kiểm tra…',
  });

  // Recording state
  const [recPhase, setRecPhase] = useState<
    'idle' | 'recording' | 'paused' | 'recorded' | 'grading'
  >('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recError, setRecError] = useState('');
  const [gradingStatus, setGradingStatus] = useState('');
  const [lastAudioBlob, setLastAudioBlob] = useState<Blob | null>(null);
  const [lastAudioUrl, setLastAudioUrl] = useState<string | null>(null);
  const [lastDurationMs, setLastDurationMs] = useState(0);
  const recordingRef = useRef<RawRecording | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);

  // Selected word popover / detail
  const [selectedWord, setSelectedWord] = useState<{
    pIdx: number;
    wIdx: number;
    text: string;
    clean: string;
    ipa?: string;
    issue?: WordIssue;
  } | null>(null);
  const [savedWordFeedback, setSavedWordFeedback] = useState('');
  const [focusedWordKey, setFocusedWordKey] = useState<string | null>(null);
  const wordBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const focusWordInPassage = useCallback((pIdx: number, wIdx: number) => {
    const key = `${pIdx}-${wIdx}`;
    setFocusedWordKey(key);
    const el = wordBtnRefs.current.get(key);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const getGeminiHeaders = useCallback(async () => {
    const s = await getSettings();
    const headers: Record<string, string> = {};
    if (s.geminiApiKey) headers['x-gemini-api-key'] = s.geminiApiKey;
    if (s.geminiSkillsModel) headers['x-gemini-model'] = s.geminiSkillsModel;
    return headers;
  }, []);

  const refreshSidecar = useCallback(async (url: string, token: string) => {
    const state = await checkSidecarHealth(url, token);
    setSidecarState(state);
    return state;
  }, []);

  const refreshLibrary = useCallback(async () => {
    const list = await listReadAloudPassages();
    setPassages(list);
  }, []);

  const openPassage = useCallback(async (passage: ReadAloudPassage) => {
    setActivePassage(passage);
    setView('practice');
    setActiveParagraphIdx(0);
    setSelectedAttempt(null);
    setSelectedWord(null);
    setTranslations({});
    setRecError('');
    setLastAudioBlob(null);
    setRecPhase('idle');

    const hist = await listReadAloudAttempts(passage.id);
    setAttempts(hist);
    if (hist.length) {
      setSelectedAttempt(hist[0]);
      if (hist[0].audioRefKey) {
        const blob = await loadReadAloudAudio(hist[0].audioRefKey).catch(() => null);
        if (blob) {
          setLastAudioBlob(blob);
        }
      }
    }

    try {
      const res = await fetch('/api/speaking/read-aloud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze-text', paragraphs: passage.paragraphs }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnalyzed(data.analyzed || []);
        if (
          Array.isArray(data.linkingSpots) &&
          passage.autoLinkingSpots.length === 0 &&
          data.linkingSpots.length > 0
        ) {
          const updated = { ...passage, autoLinkingSpots: data.linkingSpots };
          setActivePassage(updated);
          await saveReadAloudPassage(updated).catch(() => {});
        }
      }
    } catch {
      // Fallback tokenization if offline
      setAnalyzed(
        passage.paragraphs.map((text, index) => ({
          index,
          text,
          tokens: text
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((t, wIdx) => ({
              index: wIdx,
              text: t,
              clean: t.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, ''),
            })),
        })),
      );
    }
  }, []);

  useEffect(() => {
    const loaded = loadReadAloudPreferences();
    setPrefs(loaded);
    if (loaded.engine === 'C' || loaded.sidecarUrl.trim()) {
      void refreshSidecar(loaded.sidecarUrl, loaded.sidecarToken);
    } else {
      setSidecarState({
        status: 'offline',
        url: '',
        reason: 'Bấm vào Engine C hoặc Cài đặt để kiểm tra kết nối máy Mac.',
      });
    }
    void refreshLibrary().then(async () => {
      if (initialPassageId) {
        const found = await getReadAloudPassage(initialPassageId).catch(() => null);
        if (found) await openPassage(found);
      }
    });
  }, [initialPassageId, openPassage, refreshLibrary, refreshSidecar]);

  useEffect(() => {
    if (!lastAudioBlob) {
      setLastAudioUrl(null);
      return;
    }
    const url = URL.createObjectURL(lastAudioBlob);
    setLastAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [lastAudioBlob]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (timerRef.current) clearInterval(timerRef.current);
      ttsAudioRef.current?.pause();
    };
  }, []);

  const updatePrefs = (patch: Partial<ReadAloudPreferences>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveReadAloudPreferences(next);
  };

  // Document & Image import handlers
  const handleDocumentUpload = async (file: File) => {
    setSetupError('');
    setImportBusy(true);
    try {
      const parsed = await parseReadAloudFile(file);
      if (!draftTitle.trim()) setDraftTitle(parsed.title);
      setDraftText(parsed.text);
      setDraftSource(parsed.sourceType);
      if (parsed.truncated) {
        setSetupError('Tệp dài hơn 12.000 ký tự nên đã lấy phần đầu để luyện tập mượt mà.');
      }
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Không đọc được tệp.');
    } finally {
      setImportBusy(false);
    }
  };

  const handleImageOcr = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setSetupError('Ảnh vượt quá 5 MB. Hãy chọn ảnh nhỏ hơn.');
      return;
    }
    setSetupError('');
    setImportBusy(true);
    try {
      const base64 = await fileToBase64(file);
      const headers = await getGeminiHeaders();
      const res = await fetch('/api/speaking/read-aloud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          action: 'ocr-image',
          imageBase64: base64,
          mimeType: file.type || 'image/png',
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Không trích xuất được chữ từ ảnh.');
      if (!draftTitle.trim() && data.title) setDraftTitle(data.title);
      setDraftText(data.text || '');
      setDraftSource('image');
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Lỗi OCR ảnh.');
    } finally {
      setImportBusy(false);
    }
  };

  const handleTextareaPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleImageOcr(file);
          return;
        }
      }
    }
  };

  const handleCreateAndStart = async () => {
    const paragraphs = splitParagraphs(draftText);
    if (!paragraphs.length) {
      setSetupError('Hãy dán hoặc tải lên ít nhất 1 đoạn văn bản tiếng Anh.');
      return;
    }
    setSetupError('');
    setImportBusy(true);
    try {
      let autoLinkingSpots: LinkingSpot[] = [];
      try {
        const res = await fetch('/api/speaking/read-aloud', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'analyze-text', paragraphs }),
        });
        if (res.ok) {
          const data = await res.json();
          autoLinkingSpots = data.linkingSpots || [];
        }
      } catch {}

      const now = Date.now();
      const passage: ReadAloudPassage = {
        id: crypto.randomUUID(),
        title:
          draftTitle.trim() ||
          paragraphs[0].split(/\s+/).slice(0, 6).join(' ') ||
          'Bài đọc mới',
        sourceType: draftSource,
        paragraphs,
        autoLinkingSpots,
        customLinkingSpots: [],
        bestOverallScore: null,
        bestByCriterion: {},
        attemptCount: 0,
        lastPracticedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await saveReadAloudPassage(passage);
      await refreshLibrary();
      setDraftTitle('');
      setDraftText('');
      await openPassage(passage);
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Chưa lưu được bài đọc.');
    } finally {
      setImportBusy(false);
    }
  };

  // Edge TTS playback with karaoke
  const playTts = async (text: string, key: string, paragraphIndex?: number) => {
    if (ttsPlayingKey === key) {
      ttsAudioRef.current?.pause();
      setTtsPlayingKey(null);
      setKaraokeWordIdx(null);
      return;
    }
    ttsAudioRef.current?.pause();
    setTtsPlayingKey(key);
    setKaraokeWordIdx(null);
    try {
      const res = await fetch('/api/speaking/read-aloud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'tts',
          text,
          voiceId: prefs.ttsVoiceId,
          speed: prefs.ttsSpeed,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không phát được giọng mẫu.');

      const audio = new Audio(`data:audio/mpeg;base64,${data.audioBase64}`);
      ttsAudioRef.current = audio;
      const boundaries: { text: string; start: number; end: number }[] =
        data.wordBoundaries || [];

      audio.ontimeupdate = () => {
        if (paragraphIndex === undefined || !boundaries.length) return;
        const currentMs = audio.currentTime * 1000;
        const idx = boundaries.findIndex((b) => currentMs >= b.start && currentMs <= b.end + 80);
        if (idx >= 0) {
          setKaraokeWordIdx({ pIdx: paragraphIndex, wIdx: idx });
        }
      };
      audio.onended = () => {
        setTtsPlayingKey(null);
        setKaraokeWordIdx(null);
      };
      audio.onerror = () => {
        setTtsPlayingKey(null);
        setKaraokeWordIdx(null);
      };
      await audio.play();
    } catch {
      setTtsPlayingKey(null);
      setKaraokeWordIdx(null);
    }
  };

  // Inline Vietnamese translation per paragraph
  const toggleTranslateParagraph = async (pIdx: number, text: string) => {
    if (translations[pIdx]) {
      const copy = { ...translations };
      delete copy[pIdx];
      setTranslations(copy);
      return;
    }
    setTranslatingIdx(pIdx);
    try {
      const headers = await getGeminiHeaders();
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ text, from: 'en', to: 'vi' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Chưa dịch được.');
      setTranslations((prev) => ({ ...prev, [pIdx]: data.translated || '' }));
    } catch (err) {
      setTranslations((prev) => ({
        ...prev,
        [pIdx]: err instanceof Error ? err.message : 'Chưa dịch được.',
      }));
    } finally {
      setTranslatingIdx(null);
    }
  };

  // Propose custom linking spot
  const handleCheckLinking = async () => {
    if (!activePassage || !linkingPhrase.trim()) return;
    setLinkingBusy(true);
    setLinkingFeedback('');
    try {
      const headers = await getGeminiHeaders();
      const res = await fetch('/api/speaking/read-aloud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          action: 'check-linking',
          paragraphs: activePassage.paragraphs,
          paragraphIndex: scopeMode === 'paragraph' ? activeParagraphIdx : undefined,
          phrase: linkingPhrase.trim(),
          question: linkingQuestion.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không kiểm tra được.');
      setLinkingFeedback(data.explanationVi || '');
      if (data.isValid && data.spot) {
        const exists = activePassage.customLinkingSpots.some((s) => s.id === data.spot.id);
        if (!exists) {
          const updated: ReadAloudPassage = {
            ...activePassage,
            customLinkingSpots: [...activePassage.customLinkingSpots, data.spot],
            updatedAt: Date.now(),
          };
          setActivePassage(updated);
          await saveReadAloudPassage(updated);
        }
        setLinkingPhrase('');
        setLinkingQuestion('');
      }
    } catch (err) {
      setLinkingFeedback(err instanceof Error ? err.message : 'Lỗi kiểm tra nối âm.');
    } finally {
      setLinkingBusy(false);
    }
  };

  // Draw live waveform
  const drawWaveform = useCallback((samples: Float32Array) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bars = 48;
    const step = Math.max(1, Math.floor(samples.length / bars));
    const barW = w / bars;
    ctx.fillStyle = getComputedStyle(canvas).color || '#7041C4';

    for (let i = 0; i < bars; i++) {
      let peak = 0;
      for (let j = 0; j < step; j++) {
        const v = Math.abs(samples[i * step + j] || 0);
        if (v > peak) peak = v;
      }
      const barH = Math.max(4, Math.min(h - 6, peak * h * 1.8));
      const y = (h - barH) / 2;
      ctx.fillRect(i * barW + 1, y, Math.max(2, barW - 3), barH);
    }
  }, []);

  const startRecording = async (targetParagraphIdx?: number) => {
    if (typeof targetParagraphIdx === 'number') {
      setScopeMode('paragraph');
      setActiveParagraphIdx(targetParagraphIdx);
    }
    setRecError('');
    setSelectedWord(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const rec = await openMicrophoneRecording(controller.signal, {
        maxDurationMs: 600_000, // 10 minutes
        processing: prefs.micProcessing,
        channelCount: 1,
        onLevel: (_rms, waveform) => drawWaveform(waveform),
      });
      recordingRef.current = rec;
      setElapsedMs(0);
      setRecPhase('recording');
      timerRef.current = setInterval(() => {
        setElapsedMs((prev) => prev + 250);
      }, 250);
    } catch (err) {
      setRecError(err instanceof Error ? err.message : 'Không mở được micro.');
      setRecPhase('idle');
    }
  };

  const togglePauseRecording = () => {
    if (!recordingRef.current) return;
    if (recPhase === 'recording') {
      recordingRef.current.pause?.();
      if (timerRef.current) clearInterval(timerRef.current);
      setRecPhase('paused');
    } else if (recPhase === 'paused') {
      recordingRef.current.resume?.();
      timerRef.current = setInterval(() => {
        setElapsedMs((prev) => prev + 250);
      }, 250);
      setRecPhase('recording');
    }
  };

  const cancelRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    recordingRef.current?.cancel();
    recordingRef.current = null;
    setRecPhase('idle');
    setElapsedMs(0);
  };

  const gradeAudio = async (
    blob: Blob,
    durationMs: number,
    engineOverride?: ReadAloudEngineId,
  ) => {
    if (!activePassage) return;
    const engineToUse = engineOverride || prefs.engine;
    setRecPhase('grading');
    setRecError('');
    setGradingStatus('Đang chuẩn bị chấm điểm…');

    try {
      const targetParagraphs =
        scopeMode === 'paragraph'
          ? [activePassage.paragraphs[activeParagraphIdx]]
          : activePassage.paragraphs;
      const paragraphOffset = scopeMode === 'paragraph' ? activeParagraphIdx : 0;
      const targetAnalyzed =
        scopeMode === 'paragraph'
          ? analyzed.filter((a) => a.index === activeParagraphIdx)
          : analyzed;
      const allSpots = [
        ...activePassage.autoLinkingSpots,
        ...activePassage.customLinkingSpots,
      ];

      const headers = await getGeminiHeaders();
      const result = await runReadAloudAssessment({
        engine: engineToUse,
        audioBlob: blob,
        durationMsHint: durationMs,
        paragraphs: targetParagraphs,
        paragraphOffset,
        analyzedParagraphs: targetAnalyzed,
        linkingSpots: allSpots,
        linkingEnabled: prefs.linkingEnabled,
        geminiHeaders: headers,
        sidecarState,
        sidecarToken: prefs.sidecarToken,
        onStatus: setGradingStatus,
      });

      const attempt: ReadAloudAttempt = {
        id: crypto.randomUUID(),
        passageId: activePassage.id,
        scopeMode,
        paragraphIndex: scopeMode === 'paragraph' ? activeParagraphIdx : null,
        engineUsed: result.engineUsed,
        linkingEnabled: result.linkingEnabled,
        overallScore: result.overallScore,
        criteriaScores: result.criteriaScores,
        criteriaFeedback: result.criteriaFeedback,
        strength: result.strength,
        priorities: result.priorities,
        wordIssues: result.wordIssues,
        linkingEvaluations: result.linkingEvaluations,
        wordTimings: result.wordTimings,
        vadTelemetry: result.vadTelemetry,
        blindTranscript: result.blindTranscript,
        audioAvailableLocal: true,
        createdAt: result.createdAt,
      };

      const saved = await saveReadAloudAttempt(activePassage, attempt, blob);
      setActivePassage(saved.passage);
      setAttempts((prev) => [saved.attempt, ...prev]);
      setSelectedAttempt(saved.attempt);
      setRecPhase('recorded');
      await refreshLibrary();
    } catch (err) {
      setRecError(err instanceof Error ? err.message : 'Chưa chấm được, thử lại.');
      setRecPhase('recorded');
    } finally {
      setGradingStatus('');
    }
  };

  const stopAndGrade = async () => {
    if (!recordingRef.current) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const { audio, report, warning } = await recordingRef.current.stop();
    recordingRef.current = null;
    if (warning) setRecError(warning);
    if (!audio) {
      setRecPhase('idle');
      return;
    }
    setLastAudioBlob(audio);
    setLastDurationMs(report.durationMs);
    await gradeAudio(audio, report.durationMs);
  };

  const playOwnWordSlice = (pIdx: number, wIdx: number) => {
    const audioEl = playbackAudioRef.current;
    if (!audioEl || !lastAudioUrl) return;
    const timing = selectedAttempt?.wordTimings?.find(
      (t) => t.paragraphIndex === pIdx && t.wordIndex === wIdx,
    );
    if (timing) {
      audioEl.currentTime = Math.max(0, timing.startMs / 1000 - 0.1);
      void audioEl.play();
      const durationMs = Math.max(400, timing.endMs - timing.startMs + 250);
      setTimeout(() => {
        audioEl.pause();
      }, durationMs);
    } else {
      audioEl.currentTime = 0;
      void audioEl.play();
    }
  };

  const handleSaveWordToBank = async (wordClean: string, ipa?: string, tipVi?: string) => {
    if (!wordClean) return;
    setSavedWordFeedback('');
    try {
      const existing = await getWordByText(wordClean);
      if (existing) {
        setSavedWordFeedback(`"${wordClean}" đã có trong Sổ từ.`);
        return;
      }
      const id = await newWordId(wordClean);
      const now = Date.now();
      await saveWord({
        id,
        word: wordClean,
        usIpa: ipa,
        meanings: [
          {
            partOfSpeech: 'note',
            synonyms: [],
            antonyms: [],
            definitions: [
              {
                definition: tipVi || `Saved from Read Aloud (${activePassage?.title || ''})`,
                synonyms: [],
                antonyms: [],
              },
            ],
          },
        ],
        examples: [],
        createdAt: now,
        updatedAt: now,
      });
      await saveFlashcard({
        wordId: id,
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        dueDate: now,
      });
      setSavedWordFeedback(`Đã lưu "${wordClean}" vào Sổ từ.`);
    } catch {
      setSavedWordFeedback('Chưa lưu được từ vào Sổ từ.');
    }
  };

  const filteredPassages = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    if (!q) return passages;
    return passages.filter((p) => p.title.toLowerCase().includes(q));
  }, [libraryQuery, passages]);

  const allLinkingSpots = useMemo(
    () =>
      activePassage
        ? [...activePassage.autoLinkingSpots, ...activePassage.customLinkingSpots]
        : [],
    [activePassage],
  );

  const isActivelyRecording = recPhase === 'recording' || recPhase === 'paused';
  const showLinkingMarks =
    prefs.linkingEnabled && !(isActivelyRecording && prefs.hideHintsWhileRecording);

  const draftStats = useMemo(() => {
    const paras = splitParagraphs(draftText);
    const words = countWords(draftText);
    const mins = Math.max(1, Math.round(words / 110));
    return { paras: paras.length, words, mins };
  }, [draftText]);

  return (
    <div className="page-enter ra-shell">
      <div className="ra-topbar">
        <div className="ra-action-group">
          {view === 'practice' ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={16} />}
              onClick={() => {
                cancelRecording();
                setView('setup');
              }}
            >
              Thư viện bài đọc
            </Button>
          ) : (
            <Link href="/speaking" className="text-sm font-bold text-secondary hover:underline">
              ← Speaking
            </Link>
          )}
        </div>

        <div className="ra-action-group">
          <Button
            variant="secondary"
            size="sm"
            icon={<Settings2 size={16} />}
            onClick={() => setSettingsOpen(true)}
          >
            Cài đặt giọng & Engine
          </Button>
        </div>
      </div>

      {view === 'setup' ? (
        <>
          <PageHeader
            title="Read Aloud"
            description="Mang bài đọc hoặc ảnh chụp vào, luyện đọc liền mạch và nhận phân tích phát âm, nối âm, ngữ điệu."
          />

          <section className="ra-card" aria-label="Nhập bài đọc mới">
            <input
              type="text"
              className="ra-input-title"
              placeholder="Tiêu đề bài đọc (tùy chọn)"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
            />

            <textarea
              className="ra-textarea"
              placeholder="Dán bài đọc tiếng Anh vào đây (giữ nguyên các đoạn xuống dòng), hoặc dán ảnh chụp (Cmd/Ctrl + V)…"
              value={draftText}
              onChange={(e) => {
                setDraftText(e.target.value);
                setDraftSource('paste');
              }}
              onPaste={handleTextareaPaste}
            />

            <div className="ra-meta-row">
              <span>
                {draftStats.paras} đoạn · {draftStats.words} từ · ~{draftStats.mins} phút đọc
              </span>
              <div className="ra-action-group">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.pdf,.docx"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleDocumentUpload(f);
                    e.target.value = '';
                  }}
                />
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImageOcr(f);
                    e.target.value = '';
                  }}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<FileText size={16} />}
                  loading={importBusy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Tải .txt / .pdf / .docx
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<ImagePlus size={16} />}
                  loading={importBusy}
                  onClick={() => imageInputRef.current?.click()}
                >
                  Ảnh chụp (OCR)
                </Button>
                {draftText.includes('\n') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDraftText(mergeBrokenLinesInText(draftText))}
                  >
                    Gộp dòng gãy
                  </Button>
                )}
              </div>
            </div>

            {setupError && (
              <p className="ra-error-msg" role="alert">
                {setupError}
              </p>
            )}

            <div className="ra-action-group">
              <Button
                variant="primary"
                loading={importBusy}
                disabled={!draftText.trim()}
                onClick={() => void handleCreateAndStart()}
              >
                Lưu & Bắt đầu luyện
              </Button>
            </div>
          </section>

          <section className="ra-card" aria-label="Bài đọc mẫu">
            <h2 className="text-base font-bold">Bài đọc mẫu để thử nhanh</h2>
            <div className="ra-sample-grid">
              {READ_ALOUD_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="ra-sample-btn"
                  onClick={() => {
                    setDraftTitle(s.title);
                    setDraftText(s.paragraphs.join('\n\n'));
                    setDraftSource('sample');
                  }}
                >
                  <span className="ra-sample-title">{s.title}</span>
                  <span className="ra-sample-level">{s.levelLabel}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="ra-card" aria-label="Thư viện bài đọc của bạn">
            <div className="ra-topbar">
              <h2 className="text-base font-bold">
                Thư viện bài đọc ({passages.length})
              </h2>
              {passages.length > 0 && (
                <input
                  type="search"
                  className="ra-linking-input"
                  placeholder="Tìm bài đọc…"
                  value={libraryQuery}
                  onChange={(e) => setLibraryQuery(e.target.value)}
                />
              )}
            </div>

            {filteredPassages.length === 0 ? (
              <p className="ra-status-msg">
                Chưa có bài đọc nào. Hãy dán bài, tải file hoặc chọn một bài mẫu ở trên.
              </p>
            ) : (
              <div className="ra-library-list">
                {filteredPassages.map((p) => (
                  <div key={p.id} className="ra-library-row">
                    <div className="ra-library-info">
                      <span className="ra-library-title">{p.title}</span>
                      <div className="ra-library-meta">
                        <span>{p.sourceType.toUpperCase()}</span>
                        <span>· {p.paragraphs.length} đoạn</span>
                        <span>· {p.attemptCount} lần đọc</span>
                        {p.bestOverallScore !== null && (
                          <span>· Kỷ lục: {p.bestOverallScore}/100</span>
                        )}
                      </div>
                    </div>
                    <div className="ra-action-group">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void openPassage(p)}
                      >
                        Mở luyện
                      </Button>
                      <IconAction
                        label={`Xóa ${p.title}`}
                        onClick={() => {
                          void deleteReadAloudPassage(p.id).then(refreshLibrary);
                        }}
                      >
                        <Trash2 size={18} />
                      </IconAction>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : activePassage ? (
        <>
          <PageHeader
            title={activePassage.title}
            description={`${activePassage.paragraphs.length} đoạn · ${countWords(activePassage.paragraphs.join(' '))} từ${activePassage.bestOverallScore !== null ? ` · Kỷ lục: ${activePassage.bestOverallScore}/100` : ''}`}
          />

          <div className="ra-toolbar">
            <div className="ra-engine-pills" role="group" aria-label="Chọn Engine chấm điểm">
              <button
                type="button"
                className="ra-engine-pill"
                aria-pressed={prefs.engine === 'A'}
                onClick={() => updatePrefs({ engine: 'A' })}
              >
                Engine A · Web + Gemini
              </button>
              <button
                type="button"
                className="ra-engine-pill"
                aria-pressed={prefs.engine === 'B'}
                onClick={() => updatePrefs({ engine: 'B' })}
              >
                Engine B · ONNX GOP
              </button>
              <button
                type="button"
                className="ra-engine-pill"
                aria-pressed={prefs.engine === 'C'}
                onClick={() => {
                  updatePrefs({ engine: 'C' });
                  void refreshSidecar(prefs.sidecarUrl, prefs.sidecarToken);
                }}
              >
                <span
                  className={`ra-dot ${
                    sidecarState.status === 'offline' ? 'ra-dot-offline' : 'ra-dot-online'
                  }`}
                  aria-hidden="true"
                />
                {sidecarState.status === 'local'
                  ? 'Engine C · Máy Mac (Local)'
                  : sidecarState.status === 'remote'
                    ? 'Engine C · Máy Mac (Online)'
                    : 'Engine C · Chưa kết nối'}
              </button>
            </div>

            <div className="ra-action-group">
              <Switch
                checked={prefs.linkingEnabled}
                onCheckedChange={(checked) => updatePrefs({ linkingEnabled: checked })}
                label="Bật chế độ nối âm"
              >
                <span className="text-sm font-bold">Chế độ Nối âm</span>
              </Switch>

              <Button
                variant="secondary"
                size="sm"
                icon={<Link2 size={16} />}
                onClick={() => setLinkingInputOpen((v) => !v)}
              >
                Đề xuất nối âm
              </Button>
            </div>
          </div>

          <div className="ra-tabs" role="group" aria-label="Phạm vi đọc">
            <button
              type="button"
              className="ra-tab"
              aria-pressed={scopeMode === 'paragraph'}
              onClick={() => setScopeMode('paragraph')}
            >
              Đọc từng đoạn
            </button>
            <button
              type="button"
              className="ra-tab"
              aria-pressed={scopeMode === 'full'}
              onClick={() => setScopeMode('full')}
            >
              Đọc liền 1 mạch cả bài
            </button>
          </div>

          {linkingInputOpen && (
            <div className="ra-card">
              <h3 className="text-sm font-bold">
                Đề xuất cụm từ nối âm để AI kiểm tra & lưu vào bài đọc
              </h3>
              <div className="ra-linking-form">
                <input
                  type="text"
                  className="ra-linking-input"
                  placeholder="Ví dụ: pick it up, an apple, next week…"
                  value={linkingPhrase}
                  onChange={(e) => setLinkingPhrase(e.target.value)}
                />
                <input
                  type="text"
                  className="ra-linking-input"
                  placeholder="Câu hỏi ngắn (tùy chọn)"
                  value={linkingQuestion}
                  onChange={(e) => setLinkingQuestion(e.target.value)}
                />
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Sparkles size={16} />}
                  loading={linkingBusy}
                  disabled={!linkingPhrase.trim()}
                  onClick={() => void handleCheckLinking()}
                >
                  Kiểm tra với AI
                </Button>
              </div>
              {linkingFeedback && <p className="ra-status-msg">{linkingFeedback}</p>}
            </div>
          )}

          {activePassage.paragraphs.map((pText, pIdx) => {
            const pAnalyzed = analyzed.find((a) => a.index === pIdx);
            const words: ParagraphWordToken[] = pAnalyzed?.tokens || pText.split(/\s+/).map((t, wIdx) => ({ index: wIdx, text: t, clean: t.toLowerCase() }));
            const pSpots = allLinkingSpots.filter((s) => s.paragraphIndex === pIdx);
            const isSelectedPara = scopeMode === 'full' || activeParagraphIdx === pIdx;

            return (
              <article
                key={pIdx}
                className="ra-paragraph-card"
                aria-label={`Đoạn ${pIdx + 1}`}
              >
                <div className="ra-paragraph-header">
                  <span className="ra-paragraph-label">
                    Đoạn {pIdx + 1}
                    {scopeMode === 'paragraph' && activeParagraphIdx === pIdx ? ' · Đang chọn' : ''}
                  </span>
                  <div className="ra-action-group">
                    <IconAction
                      label={`Nghe mẫu đoạn ${pIdx + 1}`}
                      onClick={() => void playTts(pText, `para-${pIdx}`, pIdx)}
                    >
                      <Volume2 size={18} />
                    </IconAction>
                    <IconAction
                      label={`Dịch tiếng Việt đoạn ${pIdx + 1}`}
                      onClick={() => void toggleTranslateParagraph(pIdx, pText)}
                    >
                      <Languages size={18} />
                    </IconAction>
                    {scopeMode === 'paragraph' && (
                      <Button
                        variant={isSelectedPara ? 'primary' : 'secondary'}
                        size="sm"
                        icon={<Mic size={15} />}
                        disabled={isActivelyRecording}
                        onClick={() => void startRecording(pIdx)}
                      >
                        Thu âm đoạn {pIdx + 1}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="ra-reader-text">
                  {words.map((token, wIdx) => {
                    const issue = selectedAttempt?.wordIssues.find(
                      (i) => i.paragraphIndex === pIdx && i.wordIndex === wIdx,
                    );
                    const isKaraoke =
                      karaokeWordIdx?.pIdx === pIdx && karaokeWordIdx?.wIdx === wIdx;
                    const spotStartingHere = showLinkingMarks
                      ? pSpots.find((s) => s.wordStartIndex === wIdx)
                      : undefined;
                    const spotEval = spotStartingHere
                      ? selectedAttempt?.linkingEvaluations.find(
                          (ev) => ev.spotId === spotStartingHere.id,
                        )
                      : undefined;

                    const issueClass =
                      issue?.severity === 'major' || issue?.severity === 'omitted'
                        ? 'ra-word-major'
                        : issue?.severity === 'minor'
                          ? 'ra-word-minor'
                          : '';
                    const isFocused = focusedWordKey === `${pIdx}-${wIdx}`;

                    return (
                      <span key={wIdx}>
                        <button
                          ref={(node) => {
                            const key = `${pIdx}-${wIdx}`;
                            if (node) wordBtnRefs.current.set(key, node);
                            else wordBtnRefs.current.delete(key);
                          }}
                          type="button"
                          className={`ra-word-btn ${issueClass} ${isKaraoke ? 'ra-word-karaoke' : ''} ${isFocused ? 'ra-word-focused' : ''}`}
                          onClick={() => {
                            setSavedWordFeedback('');
                            setSelectedWord({
                              pIdx,
                              wIdx,
                              text: token.text,
                              clean: token.clean,
                              ipa: issue?.ipa || token.ipa,
                              issue,
                            });
                          }}
                        >
                          {token.text}
                        </button>
                        {spotStartingHere ? (
                          <span
                            className={`ra-link-arc ${
                              spotEval?.status === 'natural'
                                ? 'ra-link-natural'
                                : spotEval?.status === 'separated' || spotEval?.status === 'missed'
                                  ? 'ra-link-separated'
                                  : ''
                            }`}
                            title={spotStartingHere.pronunciationGuide}
                          >
                            ‿
                          </span>
                        ) : (
                          ' '
                        )}
                      </span>
                    );
                  })}
                </div>

                {(translatingIdx === pIdx || translations[pIdx]) && (
                  <p className="ra-translation-inline">
                    {translatingIdx === pIdx ? 'Đang dịch…' : translations[pIdx]}
                  </p>
                )}
              </article>
            );
          })}

          {selectedWord && (
            <section className="ra-issue-card" aria-label="Chi tiết từ đã chọn">
              <div className="ra-topbar">
                <div>
                  <strong className="text-base">{selectedWord.text}</strong>{' '}
                  {selectedWord.ipa && (
                    <span className="text-sm text-secondary">{selectedWord.ipa}</span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedWord(null)}
                >
                  Đóng
                </Button>
              </div>

              {selectedWord.issue ? (
                <p className="text-sm">{selectedWord.issue.tipVi}</p>
              ) : (
                <p className="ra-status-msg">
                  Bấm Nghe mẫu hoặc Lưu từ khó vào Sổ từ để ôn tập thêm.
                </p>
              )}

              {selectedWord.issue?.gopPhonemes && selectedWord.issue.gopPhonemes.length > 0 && (
                <div className="ra-gop-row">
                  {selectedWord.issue.gopPhonemes.map((g, idx) => (
                    <span key={idx} className="ra-gop-chip">
                      /{g.phoneme}/ {g.score}%
                    </span>
                  ))}
                </div>
              )}

              <div className="ra-action-group">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Volume2 size={15} />}
                  onClick={() => void playTts(selectedWord.clean || selectedWord.text, `word-${selectedWord.wIdx}`)}
                >
                  Nghe mẫu từ này
                </Button>
                {lastAudioUrl && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Play size={15} />}
                    onClick={() => playOwnWordSlice(selectedWord.pIdx, selectedWord.wIdx)}
                  >
                    Nghe giọng mình
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<BookmarkPlus size={15} />}
                  onClick={() =>
                    void handleSaveWordToBank(
                      selectedWord.clean,
                      selectedWord.ipa,
                      selectedWord.issue?.tipVi,
                    )
                  }
                >
                  Lưu vào Sổ từ
                </Button>
              </div>
              {savedWordFeedback && (
                <p className="ra-status-msg">
                  <Check size={14} className="inline mr-1" />
                  {savedWordFeedback}
                </p>
              )}
            </section>
          )}

          <section className="ra-recorder-bar" aria-label="Bộ thu âm giọng đọc">
            {isActivelyRecording && (
              <canvas
                ref={canvasRef}
                width={600}
                height={48}
                className="ra-waveform-canvas"
                aria-hidden="true"
              />
            )}

            <div className="ra-recorder-controls">
              <div className="ra-action-group">
                {recPhase === 'idle' || recPhase === 'recorded' ? (
                  <Button
                    variant="primary"
                    data-recording="idle"
                    icon={<Mic size={18} />}
                    onClick={() => void startRecording()}
                  >
                    {scopeMode === 'full'
                      ? 'Bắt đầu đọc cả bài'
                      : `Bắt đầu đọc Đoạn ${activeParagraphIdx + 1}`}
                  </Button>
                ) : isActivelyRecording ? (
                  <>
                    <Button
                      variant="danger"
                      data-recording="active"
                      icon={<Square size={16} />}
                      onClick={() => void stopAndGrade()}
                    >
                      Xong & Chấm điểm
                    </Button>
                    <Button
                      variant="secondary"
                      icon={recPhase === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                      onClick={togglePauseRecording}
                    >
                      {recPhase === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
                    </Button>
                    <Button variant="ghost" onClick={cancelRecording}>
                      Hủy
                    </Button>
                  </>
                ) : (
                  <Button variant="primary" loading>
                    {gradingStatus || 'Đang chấm điểm…'}
                  </Button>
                )}
              </div>

              {(isActivelyRecording || elapsedMs > 0) && (
                <span className="ra-timer" aria-live="off">
                  {formatMs(elapsedMs)}
                </span>
              )}
            </div>

            {lastAudioUrl && !isActivelyRecording && (
              <div className="ra-action-group">
                <audio
                  ref={playbackAudioRef}
                  controls
                  src={lastAudioUrl}
                  className="max-w-full"
                />
                {lastAudioBlob && recPhase !== 'grading' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<RefreshCw size={15} />}
                    onClick={() => {
                      const nextEngine: ReadAloudEngineId =
                        prefs.engine === 'A' ? 'B' : prefs.engine === 'B' ? 'C' : 'A';
                      updatePrefs({ engine: nextEngine });
                      void gradeAudio(lastAudioBlob, lastDurationMs, nextEngine);
                    }}
                  >
                    Chấm lại bằng Engine khác
                  </Button>
                )}
              </div>
            )}

            {recError && (
              <p className="ra-error-msg" role="alert">
                {recError}
              </p>
            )}
          </section>

          {selectedAttempt && !isActivelyRecording && (() => {
            const overallTier = scoreTier(selectedAttempt.overallScore);
            return (
            <section className="ra-card" aria-label="Kết quả chấm điểm">
              <div className="ra-score-hero">
                <div>
                  <div className="ra-score-row">
                    <div className="ra-score-number" data-tone={overallTier.tone}>
                      {selectedAttempt.overallScore}/100
                    </div>
                    <span className="ra-score-badge" data-tone={overallTier.tone}>
                      {overallTier.labelVi}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-secondary">
                    {scoreBandFeedback(selectedAttempt.overallScore).label} · Engine{' '}
                    {selectedAttempt.engineUsed}
                    {selectedAttempt.vadTelemetry
                      ? ` · ${selectedAttempt.vadTelemetry.estimatedWpm} WPM`
                      : ''}
                  </p>
                </div>
                <p className="text-sm max-w-md">{selectedAttempt.strength}</p>
              </div>

              {selectedAttempt.priorities.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold mb-1">Ưu tiên sửa trước:</h3>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {selectedAttempt.priorities.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="ra-criteria-grid">
                {(Object.keys(CRITERIA_LABELS) as ReadAloudCriteriaKey[]).map((key) => {
                  const val = selectedAttempt.criteriaScores[key];
                  if (val === null) return null;
                  const meta = CRITERIA_LABELS[key];
                  const best = activePassage.bestByCriterion[key];
                  const tier = scoreTier(val);
                  const { feedback, relatedIssues, relatedLinking, practiceSpots } =
                    resolveCriterionDetails(selectedAttempt, key, activePassage.paragraphs);
                  return (
                    <div key={key} className="ra-criterion-item" data-tone={tier.tone}>
                      <div className="ra-criterion-top">
                        <span>{meta.title}</span>
                        <span className="ra-criterion-score" data-tone={tier.tone}>
                          {val}/100
                          {best !== undefined ? ` (Best ${best})` : ''}
                        </span>
                      </div>
                      <div className="ra-bar-track">
                        <div
                          className="ra-bar-fill"
                          data-tone={tier.tone}
                          style={{ ['--ra-fill' as string]: `${val}%` }}
                        />
                      </div>
                      <div className="ra-criterion-details">
                        <p className="ra-criterion-issue">
                          <strong>Chỗ thiếu / lỗi:</strong> {feedback.issueVi}
                        </p>
                        <p className="ra-criterion-fix">
                          <strong>Cách khắc phục:</strong> {feedback.howToFixVi}
                        </p>
                      </div>
                      {key === 'pacingFluency' && selectedAttempt.vadTelemetry && (
                        <div className="ra-issue-chips">
                          <span className="ra-telemetry-chip">
                            {selectedAttempt.vadTelemetry.estimatedWpm} WPM
                          </span>
                          {selectedAttempt.vadTelemetry.longPauseCount > 0 && (
                            <span className="ra-telemetry-chip">
                              {selectedAttempt.vadTelemetry.longPauseCount} lần ngắt dài
                            </span>
                          )}
                        </div>
                      )}
                      {relatedIssues.length > 0 && (
                        <div className="ra-snippet-list" aria-label={`Vị trí cần sửa ở ${meta.title}`}>
                          {relatedIssues.slice(0, 6).map((issue, idx) => {
                            const snippet = buildWordContextSnippet(
                              activePassage.paragraphs,
                              issue.paragraphIndex,
                              issue.wordIndex,
                            );
                            const issueTone =
                              issue.severity === 'major' || issue.severity === 'omitted'
                                ? 'danger'
                                : 'warning';
                            return (
                              <button
                                key={`${issue.paragraphIndex}-${issue.wordIndex}-${idx}`}
                                type="button"
                                className="ra-snippet-btn"
                                data-tone={issueTone}
                                title={issue.tipVi}
                                onClick={() => {
                                  setSavedWordFeedback('');
                                  focusWordInPassage(issue.paragraphIndex, issue.wordIndex);
                                  setSelectedWord({
                                    pIdx: issue.paragraphIndex,
                                    wIdx: issue.wordIndex,
                                    text: issue.expected,
                                    clean: issue.expected.toLowerCase().replace(/[^a-z0-9'-]/g, ''),
                                    ipa: issue.ipa,
                                    issue,
                                  });
                                }}
                              >
                                <span className="ra-snippet-loc">
                                  Đoạn {issue.paragraphIndex + 1}
                                </span>
                                <span className="ra-snippet-context">
                                  {snippet ? (
                                    <>
                                      {snippet.before ? `…${snippet.before} ` : ''}
                                      <mark className="ra-inline-hl" data-tone={issueTone}>
                                        {snippet.target}
                                      </mark>
                                      {snippet.after ? ` ${snippet.after}…` : ''}
                                    </>
                                  ) : (
                                    <mark className="ra-inline-hl" data-tone={issueTone}>
                                      {issue.expected}
                                    </mark>
                                  )}
                                  {issue.heard && issue.heard !== issue.expected
                                    ? ` · nghe: "${issue.heard}"`
                                    : ''}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {relatedLinking.length > 0 && (
                        <div className="ra-snippet-list" aria-label="Cụm nối âm cần luyện">
                          {relatedLinking.slice(0, 6).map((ev) => (
                            <div key={ev.spotId} className="ra-snippet-btn" data-tone="warning">
                              <span className="ra-snippet-loc">
                                Đoạn {ev.paragraphIndex + 1}
                              </span>
                              <span className="ra-snippet-context">
                                <mark className="ra-inline-hl" data-tone="warning">
                                  {ev.phrase}
                                </mark>
                                {ev.tipVi ? ` · ${ev.tipVi}` : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {relatedIssues.length === 0 &&
                        relatedLinking.length === 0 &&
                        practiceSpots.length > 0 && (
                          <div className="ra-snippet-list" aria-label={`Từ cần luyện ở ${meta.title}`}>
                            {practiceSpots.map((spot, idx) => {
                              const snippet = buildWordContextSnippet(
                                activePassage.paragraphs,
                                spot.paragraphIndex,
                                spot.wordIndex,
                              );
                              const cleanWord = spot.word.toLowerCase().replace(/[^a-z0-9'-]/g, '');
                              const tokenIpa = analyzed.find((a) => a.index === spot.paragraphIndex)?.tokens[spot.wordIndex]?.ipa;
                              return (
                                <button
                                  key={`${spot.paragraphIndex}-${spot.wordIndex}-${idx}`}
                                  type="button"
                                  className="ra-snippet-btn"
                                  data-tone={tier.tone === 'danger' ? 'danger' : 'warning'}
                                  title={spot.note}
                                  onClick={() => {
                                    setSavedWordFeedback('');
                                    focusWordInPassage(spot.paragraphIndex, spot.wordIndex);
                                    setSelectedWord({
                                      pIdx: spot.paragraphIndex,
                                      wIdx: spot.wordIndex,
                                      text: spot.word,
                                      clean: cleanWord,
                                      ipa: tokenIpa,
                                    });
                                  }}
                                >
                                  <span className="ra-snippet-loc">
                                    Đoạn {spot.paragraphIndex + 1}
                                  </span>
                                  <span className="ra-snippet-context">
                                    {snippet ? (
                                      <>
                                        {snippet.before ? `…${snippet.before} ` : ''}
                                        <mark className="ra-inline-hl" data-tone="warning">
                                          {snippet.target}
                                        </mark>
                                        {snippet.after ? ` ${snippet.after}…` : ''}
                                      </>
                                    ) : (
                                      <mark className="ra-inline-hl" data-tone="warning">
                                        {spot.word}
                                      </mark>
                                    )}
                                    {` · ${spot.note}`}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            </section>
            );
          })()}

          {attempts.length > 0 && !isActivelyRecording && (
            <section className="ra-card" aria-label="Lịch sử các lần đọc">
              <h2 className="text-base font-bold">Lịch sử luyện tập ({attempts.length})</h2>
              <div className="ra-library-list">
                {attempts.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="ra-sample-btn"
                    onClick={async () => {
                      setSelectedAttempt(a);
                      if (a.audioRefKey) {
                        const blob = await loadReadAloudAudio(a.audioRefKey).catch(() => null);
                        setLastAudioBlob(blob);
                      } else {
                        setLastAudioBlob(null);
                      }
                    }}
                  >
                    <span className="ra-sample-title">
                      {a.overallScore}/100 · Engine {a.engineUsed} ·{' '}
                      {a.scopeMode === 'full'
                        ? 'Cả bài'
                        : `Đoạn ${(a.paragraphIndex ?? 0) + 1}`}{' '}
                      · {a.linkingEnabled ? 'Có nối âm' : 'Không nối âm'}
                    </span>
                    <span className="ra-sample-level">
                      {new Date(a.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      ) : null}

      <Popup
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Cài đặt Read Aloud"
      >
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-bold">
            Giọng đọc mẫu (Edge TTS)
            <select
              className="ra-sidecar-input"
              value={prefs.ttsVoiceId}
              onChange={(e) => updatePrefs({ ttsVoiceId: e.target.value })}
            >
              {EDGE_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.language})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold">
            Tốc độ giọng mẫu
            <select
              className="ra-sidecar-input"
              value={prefs.ttsSpeed}
              onChange={(e) => updatePrefs({ ttsSpeed: Number(e.target.value) })}
            >
              <option value={0.75}>0.75x (Chậm dễ nghe)</option>
              <option value={1.0}>1.0x (Chuẩn)</option>
              <option value={1.15}>1.15x (Nhanh tự nhiên)</option>
            </select>
          </label>

          <Switch
            checked={prefs.micProcessing === 'standard'}
            onCheckedChange={(checked) =>
              updatePrefs({ micProcessing: checked ? 'standard' : 'unprocessed' })
            }
            label="Bật lọc ồn micro"
          >
            <span className="text-sm font-bold">Bật lọc ồn micro (khi phòng ồn)</span>
          </Switch>

          <Switch
            checked={prefs.hideHintsWhileRecording}
            onCheckedChange={(checked) =>
              updatePrefs({ hideHintsWhileRecording: checked })
            }
            label="Ẩn ký hiệu nối âm khi đang thu"
          >
            <span className="text-sm font-bold">Ẩn dấu nối âm khi đang thu âm</span>
          </Switch>

          <hr className="border-line" />

          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold">Engine C (Python Sidecar trên Mac / Tunnel)</span>
            <label className="flex flex-col gap-1 text-xs font-semibold text-secondary">
              <span>URL Engine C (chỉ dán URL Tunnel khi dùng từ xa)</span>
              <input
                type="url"
                name="ra-sidecar-url"
                autoComplete="off"
                spellCheck={false}
                data-1p-ignore
                data-lpignore="true"
                data-form-type="other"
                className="ra-sidecar-input"
                placeholder="https://speech-mac.domain.com hoặc Tailscale Funnel URL"
                value={prefs.sidecarUrl}
                onChange={(e) => updatePrefs({ sidecarUrl: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-secondary">
              <span>Token bảo mật (X-Sidecar-Token, tuỳ chọn)</span>
              <input
                type="text"
                name="ra-sidecar-token"
                autoComplete="off"
                spellCheck={false}
                data-1p-ignore
                data-lpignore="true"
                data-form-type="other"
                className="ra-sidecar-input ra-sidecar-input-secret"
                placeholder="X-Sidecar-Token (bảo mật)"
                value={prefs.sidecarToken}
                onChange={(e) => updatePrefs({ sidecarToken: e.target.value })}
              />
            </label>
            <div className="ra-action-group">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void refreshSidecar(prefs.sidecarUrl, prefs.sidecarToken)}
              >
                Kiểm tra kết nối Engine C
              </Button>
              <span className="ra-status-msg">
                {sidecarState.status === 'local'
                  ? `Local sẵn sàng (${sidecarState.latencyMs}ms)`
                  : sidecarState.status === 'remote'
                    ? `Online (${sidecarState.latencyMs}ms)`
                    : sidecarState.reason}
              </span>
            </div>
          </div>
        </div>
      </Popup>
    </div>
  );
}
