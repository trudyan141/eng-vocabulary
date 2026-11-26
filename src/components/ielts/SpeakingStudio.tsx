'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock, Loader2, Mic, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import type {
  IeltsSpeakingAssessment,
  IeltsSpeakingPart1Topic,
  IeltsSpeakingPart2CueCard,
  IeltsSpeakingPart3,
} from '@/types/ielts';

interface SpeakingStudioProps {
  part1: IeltsSpeakingPart1Topic[];
  part2: IeltsSpeakingPart2CueCard;
  part3: IeltsSpeakingPart3;
  strictMode?: boolean;
  onAssessmentComplete?: (assessment: IeltsSpeakingAssessment) => void;
  onTranscriptUpdate?: (part: 'part1' | 'part2' | 'part3', text: string) => void;
  hideAssessButton?: boolean;
}

export default function SpeakingStudio({
  part1,
  part2,
  part3,
  strictMode = false,
  onAssessmentComplete,
  onTranscriptUpdate,
  hideAssessButton = false,
}: SpeakingStudioProps) {
  const { settings } = useSettings();
  const [activePart, setActivePart] = useState<'part1' | 'part2' | 'part3'>('part2');
  const [part1TopicIdx, setPart1TopicIdx] = useState(0);
  const [prepSeconds, setPrepSeconds] = useState<number>(60);
  const [prepRunning, setPrepRunning] = useState(false);
  const [scratchpad, setScratchpad] = useState('');
  const [notesByPart, setNotesByPart] = useState<Record<'part1' | 'part2' | 'part3', string>>({
    part1: '',
    part2: '',
    part3: '',
  });
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<{ mimeType: string; data: string } | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [assessment, setAssessment] = useState<IeltsSpeakingAssessment | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingPrompt, setPlayingPrompt] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!prepRunning || prepSeconds <= 0) return;
    const id = window.setInterval(() => {
      setPrepSeconds((s) => {
        if (s <= 1) {
          setPrepRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [prepRunning, prepSeconds]);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      setRecordSeconds((s) => {
        if (activePart === 'part2' && s >= 120) {
          recorderRef.current?.stop();
          setRecording(false);
          return 120;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording, activePart]);

  const activePart1Topic = part1[part1TopicIdx] ?? part1[0];
  const currentPromptText =
    activePart === 'part1'
      ? (activePart1Topic?.questions ?? []).join(' ')
      : activePart === 'part2'
      ? `${part2.cueCardTitle} You should say: ${part2.bullets.join('; ')}.`
      : part3.questions.join(' ');

  const currentSample =
    activePart === 'part1'
      ? activePart1Topic?.sampleAnswers?.[0]?.answerBand8 ?? ''
      : activePart === 'part2'
      ? part2.sampleBand8
      : part3.sampleBand8;

  const speakPrompt = async (text: string) => {
    if (!text.trim() || playingPrompt) return;
    setPlayingPrompt(true);
    try {
      const res = await fetch('/api/tts/edge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceId: 'en-GB-RyanNeural',
          speed: 1.0,
          pitch: 1.0,
        }),
      });
      if (!res.ok) throw new Error('Không phát được giọng giám khảo.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (!ttsAudioRef.current) ttsAudioRef.current = new Audio();
      ttsAudioRef.current.src = url;
      ttsAudioRef.current.onended = () => setPlayingPrompt(false);
      await ttsAudioRef.current.play();
    } catch {
      setPlayingPrompt(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Trình duyệt không hỗ trợ micro. Bạn có thể gõ nội dung trả lời vào ô bên dưới để chấm.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const rec = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioUrl(URL.createObjectURL(blob));
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = String(reader.result || '');
          const base64 = result.includes(',') ? result.split(',')[1] : '';
          if (base64) setAudioBase64({ mimeType, data: base64 });
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecordSeconds(0);
      setRecording(true);
    } catch {
      setErrorMsg('Chưa cấp quyền micro. Bạn vẫn có thể nhập câu trả lời bằng chữ để AI chấm.');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const handleAssess = async () => {
    const transcript = notesByPart[activePart] ?? '';
    if (!audioBase64 && !transcript.trim()) {
      setErrorMsg('Hãy thu âm hoặc nhập câu trả lời trước khi chấm điểm.');
      return;
    }
    setAssessing(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (settings.geminiApiKey) headers['x-gemini-api-key'] = settings.geminiApiKey;
      if (settings.geminiSkillsModel) headers['x-gemini-model'] = settings.geminiSkillsModel;

      const res = await fetch('/api/ielts/speaking/assess', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          part: activePart === 'part1' ? 1 : activePart === 'part2' ? 2 : 3,
          prompt: currentPromptText,
          transcript,
          sampleBand8: currentSample,
          audio: audioBase64 ?? undefined,
        }),
      });
      const data = (await res.json()) as IeltsSpeakingAssessment & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Lỗi chấm Speaking.');
      setAssessment(data);
      onAssessmentComplete?.(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể chấm Speaking.');
    } finally {
      setAssessing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ielts-pill-row" role="tablist" aria-label="Chọn Part Speaking">
        <button
          type="button"
          className={`ielts-pill ${activePart === 'part1' ? 'active' : ''}`}
          onClick={() => setActivePart('part1')}
        >
          Part 1: Interview
        </button>
        <button
          type="button"
          className={`ielts-pill ${activePart === 'part2' ? 'active' : ''}`}
          onClick={() => setActivePart('part2')}
        >
          Part 2: Cue Card (1p + 2p)
        </button>
        <button
          type="button"
          className={`ielts-pill ${activePart === 'part3' ? 'active' : ''}`}
          onClick={() => setActivePart('part3')}
        >
          Part 3: Discussion
        </button>
      </div>

      <div className="ielts-split-shell">
        <div className="ielts-pane">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="ielts-badge">
              {activePart === 'part1'
                ? activePart1Topic?.topic
                : activePart === 'part2'
                ? `${part2.category} · ${part2.topic}`
                : part3.topic}
            </span>
            <button
              type="button"
              className="ielts-pill"
              disabled={playingPrompt}
              onClick={() => void speakPrompt(currentPromptText)}
            >
              <Volume2 size={14} style={{ display: 'inline', marginRight: 4 }} />
              {playingPrompt ? 'Đang đọc...' : 'Nghe Giám khảo hỏi'}
            </button>
          </div>

          {activePart === 'part1' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {part1.length > 1 ? (
                <select
                  className="ielts-select"
                  value={part1TopicIdx}
                  aria-label="Chọn chủ đề Part 1"
                  onChange={(e) => setPart1TopicIdx(Number(e.target.value))}
                >
                  {part1.map((t, i) => (
                    <option key={t.id} value={i}>
                      Chủ đề {i + 1}: {t.topic}
                    </option>
                  ))}
                </select>
              ) : null}
              <ul className="ielts-guide-list" style={{ fontSize: 15, color: 'var(--foreground)' }}>
                {(activePart1Topic?.questions ?? []).map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {activePart === 'part2' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="ielts-q-group">
                <strong style={{ fontSize: 16 }}>{part2.cueCardTitle}</strong>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>You should say:</span>
                <ul className="ielts-guide-list" style={{ color: 'var(--foreground)' }}>
                  {part2.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`ielts-pill ${prepRunning ? 'active' : ''}`}
                  onClick={() => setPrepRunning((v) => !v)}
                >
                  <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
                  1-Min Prep: {String(Math.floor(prepSeconds / 60)).padStart(2, '0')}:
                  {String(prepSeconds % 60).padStart(2, '0')}
                </button>
                <button
                  type="button"
                  className="ielts-pill"
                  onClick={() => {
                    setPrepSeconds(60);
                    setPrepRunning(false);
                  }}
                >
                  Đặt lại 1:00
                </button>
              </div>

              <textarea
                rows={4}
                className="ielts-text-input"
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="Scratchpad Note: Ghi nhanh từ khóa trong 1 phút chuẩn bị..."
                style={{ fontSize: 13, fontWeight: 500 }}
              />

              {!strictMode && part2.prepIdeasVi ? (
                <div className="ielts-q-group">
                  <strong style={{ fontSize: 13 }}>Gợi ý ý tưởng nhanh:</strong>
                  <ul className="ielts-guide-list">
                    {part2.prepIdeasVi.map((idea) => (
                      <li key={idea}>{idea}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}

          {activePart === 'part3' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <ul className="ielts-guide-list" style={{ fontSize: 15, color: 'var(--foreground)' }}>
                {part3.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              {!strictMode && part3.peelHintsVi ? (
                <div className="ielts-q-group">
                  <strong style={{ fontSize: 13 }}>Khung trả lời PEEL (Band 7.5+):</strong>
                  <ul className="ielts-guide-list">
                    {part3.peelHintsVi.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="ielts-pane">
          <div className="ielts-pane-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {!recording ? (
                <button
                  type="button"
                  data-intent="primary"
                  className="club-btn"
                  onClick={() => void startRecording()}
                >
                  <Mic size={16} />
                  <span>Bắt đầu thu âm</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-intent="secondary"
                  className="club-btn"
                  onClick={stopRecording}
                >
                  <Square size={16} />
                  <span>
                    Dừng ({String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:
                    {String(recordSeconds % 60).padStart(2, '0')})
                  </span>
                </button>
              )}
            </div>
            {audioUrl ? <audio controls src={audioUrl} style={{ height: 34, maxWidth: '100%' }} /> : null}
          </div>

          <textarea
            rows={7}
            className="ielts-text-input"
            value={notesByPart[activePart]}
            onChange={(e) => {
              const next = e.target.value;
              setNotesByPart((prev) => ({ ...prev, [activePart]: next }));
              onTranscriptUpdate?.(activePart, next);
            }}
            placeholder="Nội dung câu trả lời (hoặc ghi chú transcript để chấm kết hợp cùng bản thu)..."
            style={{ fontWeight: 500, lineHeight: 1.6 }}
          />

          {errorMsg ? <div className="ielts-warn-text">{errorMsg}</div> : null}

          {!hideAssessButton ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                data-intent="primary"
                className="club-btn"
                disabled={assessing}
                onClick={() => void handleAssess()}
              >
                {assessing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span>{assessing ? 'Đang chấm 4 tiêu chí...' : 'Chấm điểm Speaking AI'}</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {assessment ? (
        <div className="ielts-mock-hub-card">
          <div className="ielts-section-head">
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                {assessment.isFallback
                  ? 'Chế độ Đối chiếu Bài mẫu Speaking Band 8.0+'
                  : `Kết quả Speaking ${activePart.toUpperCase()}: Band ${assessment.overallBand.toFixed(1)}`}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>{assessment.summaryVi}</p>
            </div>
            {currentSample ? (
              <button type="button" className="ielts-pill" onClick={() => void speakPrompt(currentSample)}>
                <Play size={13} style={{ display: 'inline', marginRight: 4 }} />
                Nghe Bài mẫu Band 8.0+
              </button>
            ) : null}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {Object.values(assessment.criteria).map((c) => (
              <div key={c.name} className="ielts-band-card">
                <span className="ielts-band-card-label">{c.name}</span>
                <span className="ielts-band-card-value">{c.band > 0 ? c.band.toFixed(1) : '—'}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{c.commentVi}</span>
              </div>
            ))}
          </div>

          {assessment.upgradedResponse ? (
            <div className="ielts-q-group">
              <strong style={{ fontSize: 14 }}>Nâng cấp câu trả lời của bạn (Band 7.5–8.5+):</strong>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{assessment.upgradedResponse}</p>
            </div>
          ) : null}

          <div className="ielts-q-group">
            <strong style={{ fontSize: 14 }}>Bài mẫu tham khảo Band 8.0+:</strong>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{assessment.sampleBand8}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
