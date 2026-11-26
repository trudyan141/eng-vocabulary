'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import type { IeltsListeningPart } from '@/types/ielts';

interface ListeningPlayerProps {
  part: IeltsListeningPart;
  strictMode?: boolean;
  reviewMode?: boolean;
  seekRequestSeconds?: number | null;
}

const SPEED_OPTIONS = [0.85, 1.0, 1.15, 1.25];

function resolveVoiceForLine(speaker: string, accent?: IeltsListeningPart['accent'], explicit?: string): string {
  if (explicit) return explicit;
  const lower = speaker.toLowerCase();
  const isFemale = /woman|female|girl|tutor|receptionist|sarah|emma|claire|anna/.test(lower);
  if (accent === 'AU') return 'en-AU-WilliamNeural';
  if (accent === 'US') return isFemale ? 'en-US-EmmaMultilingualNeural' : 'en-US-AndrewMultilingualNeural';
  return isFemale ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
}

export default function ListeningPlayer({
  part,
  strictMode = false,
  reviewMode = false,
  seekRequestSeconds = null,
}: ListeningPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioSrc, setAudioSrc] = useState<string | null>(part.audioUrl ?? null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [showTranscript, setShowTranscript] = useState(reviewMode);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'youtube' | 'tts'>(
    part.youtubeVideoId && !part.audioUrl ? 'youtube' : 'tts'
  );
  const [ytMounted, setYtMounted] = useState(false);

  useEffect(() => {
    setAudioSrc(part.audioUrl ?? null);
    setPlaying(false);
    setHasPlayedOnce(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
    setShowTranscript(reviewMode);
    setSourceMode(part.youtubeVideoId && !part.audioUrl ? 'youtube' : 'tts');
    setYtMounted(false);
  }, [part.partNumber, part.audioUrl, part.youtubeVideoId, reviewMode]);

  useEffect(() => {
    const stopHandler = () => {
      audioRef.current?.pause();
      setPlaying(false);
    };
    window.addEventListener('learning-stop-audio', stopHandler);
    return () => window.removeEventListener('learning-stop-audio', stopHandler);
  }, []);

  useEffect(() => {
    if (seekRequestSeconds !== null && seekRequestSeconds >= 0 && audioRef.current) {
      audioRef.current.currentTime = seekRequestSeconds;
      void audioRef.current.play().catch(() => {});
      setPlaying(true);
    }
  }, [seekRequestSeconds]);

  const ensureAudioReady = async (): Promise<string | null> => {
    if (audioSrc) return audioSrc;
    setLoadingAudio(true);
    setErrorMsg(null);
    try {
      const segments = part.transcript.map((line) => ({
        text: line.text,
        voiceId: resolveVoiceForLine(line.speaker, part.accent, line.voice),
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
      const url = URL.createObjectURL(blob);
      setAudioSrc(url);
      return url;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi phát audio.');
      return null;
    } finally {
      setLoadingAudio(false);
    }
  };

  const togglePlay = async () => {
    if (strictMode && hasPlayedOnce && !playing) return;
    const src = await ensureAudioReady();
    if (!src || !audioRef.current) return;
    if (audioRef.current.src !== src) {
      audioRef.current.src = src;
    }
    audioRef.current.playbackRate = strictMode ? 1.0 : rate;
    if (playing) {
      if (strictMode) return; // CD-IELTS strict mode does not allow pausing mid-track
      audioRef.current.pause();
      setPlaying(false);
    } else {
      await audioRef.current.play().catch(() => {});
      setPlaying(true);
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
        onEnded={() => {
          setPlaying(false);
          setHasPlayedOnce(true);
        }}
      />

      <div className="ielts-audio-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {sourceMode === 'youtube' && part.youtubeVideoId ? (
            <>
              <button
                type="button"
                data-intent="primary"
                className="club-btn"
                onClick={() => setYtMounted((v) => !v)}
              >
                <Play size={16} />
                <span>{ytMounted ? 'Ẩn Băng Gốc YouTube' : `Nghe Băng Gốc Part ${part.partNumber} (YouTube)`}</span>
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${part.youtubeVideoId}&t=${part.youtubeStartSeconds ?? 0}s`}
                target="_blank"
                rel="noopener noreferrer"
                className="ielts-pill"
              >
                Mở trên YouTube ↗
              </a>
            </>
          ) : (
            <>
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
                    ? 'Đang phát'
                    : 'Nghe Part ' + part.partNumber}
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
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {part.youtubeVideoId && !part.audioUrl ? (
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`ielts-pill ${sourceMode === 'youtube' ? 'active' : ''}`}
                onClick={() => setSourceMode('youtube')}
              >
                Băng gốc YouTube
              </button>
              <button
                type="button"
                className={`ielts-pill ${sourceMode === 'tts' ? 'active' : ''}`}
                onClick={() => setSourceMode('tts')}
              >
                Giọng AI
              </button>
            </div>
          ) : null}

          {sourceMode === 'tts' && !strictMode ? (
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

      {sourceMode === 'youtube' && part.youtubeVideoId && ytMounted ? (
        <div
          style={{
            borderRadius: 14,
            overflow: 'hidden',
            border: '1.5px solid var(--line)',
            background: '#000',
          }}
        >
          <iframe
            width="100%"
            height="220"
            src={`https://www.youtube-nocookie.com/embed/${part.youtubeVideoId}?start=${part.youtubeStartSeconds ?? 0}&autoplay=1&rel=0`}
            title={`IELTS Listening Part ${part.partNumber}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ border: 0, display: 'block' }}
          />
        </div>
      ) : null}

      {errorMsg ? (
        <div className="ielts-warn-text">{errorMsg}</div>
      ) : null}

      {showTranscript ? (
        <div className="ielts-q-group" data-word-lookup-ignore={strictMode && !reviewMode ? 'true' : undefined}>
          <strong style={{ fontSize: 14 }}>Transcript hội thoại ({part.accent ?? 'UK'}):</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {part.transcript.map((line) => {
              const isActive =
                typeof line.startSeconds === 'number' &&
                typeof line.endSeconds === 'number' &&
                currentTime >= line.startSeconds &&
                currentTime <= line.endSeconds;
              return (
                <div
                  key={line.id}
                  className={`ielts-transcript-line ${isActive ? 'active' : ''} ${line.isAnswerCue ? 'cue' : ''}`}
                  onClick={() => {
                    if (!strictMode && typeof line.startSeconds === 'number' && audioRef.current) {
                      audioRef.current.currentTime = line.startSeconds;
                    }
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
