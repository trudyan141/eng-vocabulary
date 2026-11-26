'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw, RotateCw, Volume2 } from 'lucide-react';
import { readMp3KaraokeTimings, type Mp3KaraokeTiming } from '@/lib/mp3-lyrics';
import type { IeltsListeningPart } from '@/types/ielts';

interface ListeningPlayerProps {
  part: IeltsListeningPart;
  strictMode?: boolean;
  reviewMode?: boolean;
  autoPlay?: boolean;
  seekRequestSeconds?: number | null;
}

const SPEED_OPTIONS = [0.85, 1.0, 1.15, 1.25];

function resolveVoiceForLine(speaker: string, accent?: IeltsListeningPart['accent'], explicit?: string): string {
  if (explicit) return explicit;
  const lower = speaker.toLowerCase();
  const isFemale = /woman|female|girl|tutor|receptionist|sarah|emma|claire|anna|clerk|desk|agent|guide/.test(lower);
  if (accent === 'AU') return 'en-AU-WilliamNeural';
  if (accent === 'US') return isFemale ? 'en-US-EmmaMultilingualNeural' : 'en-US-AndrewMultilingualNeural';
  return isFemale ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
}

function buildLineRangesFromTimings(
  lines: IeltsListeningPart['transcript'],
  wordTimings: Array<Mp3KaraokeTiming | null> | null,
  totalDuration: number
): Array<{ start: number; end: number }> {
  if (wordTimings && wordTimings.length > 0) {
    const out: Array<{ start: number; end: number }> = [];
    let wordCursor = 0;
    for (const line of lines) {
      const words = line.text.trim().split(/\s+/).filter(Boolean);
      const count = words.length;
      const slice = wordTimings.slice(wordCursor, wordCursor + count).filter((t): t is Mp3KaraokeTiming => Boolean(t));
      wordCursor += count;
      if (slice.length > 0) {
        out.push({ start: slice[0].start, end: slice[slice.length - 1].end });
      } else {
        const prevEnd = out.length > 0 ? out[out.length - 1].end : 0;
        out.push({ start: prevEnd, end: prevEnd + 2 });
      }
    }
    return out;
  }

  // Proportional fallback weighted by text length if ID3 timings are unavailable
  const weights = lines.map((l) => Math.max(8, l.text.trim().length + 6));
  const sumW = weights.reduce((a, b) => a + b, 0);
  if (totalDuration > 0 && sumW > 0) {
    let cursor = 0;
    return weights.map((w) => {
      const dur = (w / sumW) * totalDuration;
      const range = { start: cursor, end: cursor + dur };
      cursor += dur;
      return range;
    });
  }

  return lines.map((l) => ({
    start: l.startSeconds ?? 0,
    end: l.endSeconds ?? (l.startSeconds ?? 0) + 5,
  }));
}

export default function ListeningPlayer({
  part,
  strictMode = false,
  reviewMode = false,
  autoPlay = false,
  seekRequestSeconds = null,
}: ListeningPlayerProps) {
  const partKey = `${part.partNumber}:${part.title}`;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSrcRef = useRef<string | null>(part.audioUrl ?? null);
  const blobUrlRef = useRef<string | null>(null);
  const pendingPromiseRef = useRef<Promise<string | null> | null>(null);

  const [audioSrc, setAudioSrc] = useState<string | null>(part.audioUrl ?? null);
  const [wordTimings, setWordTimings] = useState<Array<Mp3KaraokeTiming | null> | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [showTranscript, setShowTranscript] = useState(reviewMode);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(autoPlay);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lineRanges = useMemo(
    () => buildLineRangesFromTimings(part.transcript, wordTimings, duration),
    [part.transcript, wordTimings, duration]
  );
  const lineRangesRef = useRef(lineRanges);
  useEffect(() => {
    lineRangesRef.current = lineRanges;
  }, [lineRanges]);

  // Maps nominal metadata seconds (used on question.audioSeekSeconds) to the matching line's real start second
  const resolveRealSeconds = useCallback(
    (nominalSeconds: number, overrideRanges?: Array<{ start: number; end: number }>): number => {
      if (part.transcript.length === 0) return nominalSeconds;
      const ranges = overrideRanges ?? lineRangesRef.current;
      const idx = part.transcript.findIndex((line, i) => {
        const s = line.startSeconds ?? 0;
        const e = line.endSeconds ?? Number.MAX_SAFE_INTEGER;
        if (nominalSeconds >= s && nominalSeconds < e) return true;
        return i === part.transcript.length - 1 && nominalSeconds >= s;
      });
      if (idx !== -1 && ranges[idx]) {
        return Math.max(0, ranges[idx].start - 0.2);
      }
      return nominalSeconds;
    },
    [part.transcript]
  );

  const ensureAudioReady = useCallback(async (forceFresh = false): Promise<{ src: string; ranges: Array<{ start: number; end: number }> } | null> => {
    if (!forceFresh && audioSrcRef.current) {
      return { src: audioSrcRef.current, ranges: lineRangesRef.current };
    }
    if (!forceFresh && pendingPromiseRef.current) {
      const src = await pendingPromiseRef.current;
      return src ? { src, ranges: lineRangesRef.current } : null;
    }

    setLoadingAudio(true);
    setErrorMsg(null);
    let freshRanges = lineRangesRef.current;
    const task = (async () => {
      try {
        const segments = part.transcript.map((line, idx) => ({
          text: line.text,
          voiceId: resolveVoiceForLine(line.speaker, part.accent, line.voice),
          pauseAfterMs: idx < part.transcript.length - 1 ? 420 : 0,
        }));
        const payload =
          segments.length === 1
            ? { text: segments[0].text, voiceId: segments[0].voiceId, speed: 1.0, pitch: 1.0 }
            : { segments };
        const res = await fetch('/api/tts/edge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(errData?.error || 'Không thể tạo audio bài nghe.');
        }
        const blob = await res.blob();
        if (blob.size === 0) throw new Error('Audio trả về rỗng.');

        const timings = await readMp3KaraokeTimings(blob).catch(() => null);
        if (timings) {
          setWordTimings(timings);
          freshRanges = buildLineRangesFromTimings(part.transcript, timings, 0);
          lineRangesRef.current = freshRanges;
        }

        if (blobUrlRef.current) {
          URL.revokeObjectURL(blobUrlRef.current);
          blobUrlRef.current = null;
        }
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;
        audioSrcRef.current = url;
        setAudioSrc(url);
        return url;
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Lỗi phát audio.');
        return null;
      } finally {
        setLoadingAudio(false);
        pendingPromiseRef.current = null;
      }
    })();

    pendingPromiseRef.current = task;
    const src = await task;
    return src ? { src, ranges: freshRanges } : null;
  }, [part.accent, part.transcript]);

  // Reset & optional auto-play whenever user switches Listening part/drill
  useEffect(() => {
    let cancelled = false;
    pendingPromiseRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    audioSrcRef.current = part.audioUrl ?? null;
    setAudioSrc(part.audioUrl ?? null);
    setWordTimings(null);
    setPlaying(false);
    setHasPlayedOnce(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
    setShowTranscript(reviewMode);

    if (!reviewMode && autoPlayEnabled && part.transcript.length > 0) {
      void ensureAudioReady(!part.audioUrl).then((ready) => {
        if (cancelled || !ready || !audioRef.current) return;
        if (audioRef.current.src !== ready.src) {
          audioRef.current.src = ready.src;
        }
        audioRef.current.playbackRate = strictMode ? 1.0 : rate;
        void audioRef.current
          .play()
          .then(() => {
            if (!cancelled) setPlaying(true);
          })
          .catch(() => {
            // Browser blocked autoplay prior to user interaction; user can tap Play directly
            if (!cancelled) setPlaying(false);
          });
      });
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partKey, part.audioUrl, reviewMode]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const stopHandler = () => {
      audioRef.current?.pause();
      setPlaying(false);
    };
    window.addEventListener('learning-stop-audio', stopHandler);
    return () => window.removeEventListener('learning-stop-audio', stopHandler);
  }, []);

  useEffect(() => {
    if (seekRequestSeconds === null || seekRequestSeconds < 0) return;
    let cancelled = false;
    void ensureAudioReady().then((ready) => {
      if (cancelled || !ready || !audioRef.current) return;
      if (audioRef.current.src !== ready.src) {
        audioRef.current.src = ready.src;
      }
      const targetSec = resolveRealSeconds(seekRequestSeconds, ready.ranges);
      audioRef.current.playbackRate = strictMode ? 1.0 : rate;
      audioRef.current.currentTime = targetSec;
      setCurrentTime(targetSec);
      void audioRef.current
        .play()
        .then(() => {
          if (!cancelled) setPlaying(true);
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [seekRequestSeconds, ensureAudioReady, resolveRealSeconds, strictMode, rate]);

  const togglePlay = async () => {
    if (strictMode && hasPlayedOnce && !playing) return;
    if (playing && audioRef.current) {
      if (strictMode) return;
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    const ready = await ensureAudioReady();
    if (!ready || !audioRef.current) return;
    if (audioRef.current.src !== ready.src) {
      audioRef.current.src = ready.src;
    }
    audioRef.current.playbackRate = strictMode ? 1.0 : rate;
    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const seekBy = (delta: number) => {
    if (strictMode || !audioRef.current) return;
    const next = Math.max(0, Math.min(duration || 9999, audioRef.current.currentTime + delta));
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const formatSec = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <audio
        ref={audioRef}
        src={audioSrc ?? undefined}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onEnded={() => {
          setPlaying(false);
          setHasPlayedOnce(true);
        }}
      />

      <div className="ielts-audio-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            data-intent="primary"
            className="club-btn"
            disabled={loadingAudio || (strictMode && hasPlayedOnce && !playing)}
            onClick={() => void togglePlay()}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
            <span>
              {loadingAudio
                ? 'Đang tạo giọng đọc...'
                : strictMode && hasPlayedOnce
                ? 'Đã phát xong (1 lần)'
                : playing
                ? 'Tạm dừng'
                : `Nghe Part ${part.partNumber}`}
            </span>
          </button>

          {!strictMode ? (
            <>
              <button type="button" className="ielts-pill" onClick={() => seekBy(-5)} aria-label="Tua lại 5 giây">
                <RotateCcw size={13} style={{ display: 'inline', marginRight: 3 }} /> -5s
              </button>
              <button type="button" className="ielts-pill" onClick={() => seekBy(5)} aria-label="Tua tới 5 giây">
                +5s <RotateCw size={13} style={{ display: 'inline', marginLeft: 3 }} />
              </button>
            </>
          ) : null}

          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
            {formatSec(currentTime)} / {formatSec(duration)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="ielts-pill" style={{ cursor: 'default' }}>
            <Volume2 size={13} style={{ display: 'inline', marginRight: 4 }} />
            Giọng AI · {part.accent ?? 'UK'}
          </span>

          {!reviewMode && !strictMode ? (
            <button
              type="button"
              className={`ielts-pill ${autoPlayEnabled ? 'active' : ''}`}
              onClick={() => setAutoPlayEnabled((v) => !v)}
              aria-pressed={autoPlayEnabled}
            >
              Tự phát: {autoPlayEnabled ? 'Bật' : 'Tắt'}
            </button>
          ) : null}

          {!strictMode ? (
            <div style={{ display: 'flex', gap: 4 }}>
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`ielts-pill ${rate === sp ? 'active' : ''}`}
                  onClick={() => {
                    setRate(sp);
                    if (audioRef.current) audioRef.current.playbackRate = sp;
                  }}
                >
                  {sp}x
                </button>
              ))}
            </div>
          ) : null}

          {!strictMode || reviewMode ? (
            <button
              type="button"
              className={`ielts-pill ${showTranscript ? 'active' : ''}`}
              onClick={() => setShowTranscript((v) => !v)}
            >
              {showTranscript ? <EyeOff size={13} style={{ display: 'inline', marginRight: 4 }} /> : <Eye size={13} style={{ display: 'inline', marginRight: 4 }} />}
              {showTranscript ? 'Ẩn Transcript' : 'Hiện Transcript'}
            </button>
          ) : null}
        </div>
      </div>

      {errorMsg ? <div className="ielts-warn-text">{errorMsg}</div> : null}

      {showTranscript ? (
        <div className="ielts-q-group" data-word-lookup-ignore={strictMode && !reviewMode ? 'true' : undefined}>
          <strong style={{ fontSize: 14 }}>Transcript hội thoại ({part.accent ?? 'UK'}):</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {part.transcript.map((line, idx) => {
              const range = lineRanges[idx];
              const isActive =
                playing &&
                range &&
                currentTime >= Math.max(0, range.start - 0.15) &&
                currentTime <= range.end + 0.35;
              return (
                <div
                  key={line.id}
                  className={`ielts-transcript-line ${isActive ? 'active' : ''} ${line.isAnswerCue ? 'cue' : ''}`}
                  onClick={() => {
                    if (strictMode || !range) return;
                    void ensureAudioReady().then((ready) => {
                      if (!ready || !audioRef.current) return;
                      if (audioRef.current.src !== ready.src) {
                        audioRef.current.src = ready.src;
                      }
                      audioRef.current.currentTime = range.start;
                      setCurrentTime(range.start);
                      void audioRef.current.play().catch(() => {});
                    });
                  }}
                >
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: 'var(--accent)' }}>{line.speaker}:</strong> {line.text}
                  </div>
                  {line.translationVi ? (
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {line.translationVi}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
