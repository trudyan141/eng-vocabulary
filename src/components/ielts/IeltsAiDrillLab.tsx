'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { normalizeIeltsTextAnswer } from '@/lib/ielts/scoring';
import type { IeltsAiDrillProgress, SavedIeltsAiDrill } from '@/types/ielts';

interface IeltsAiDrillLabProps {
  drill: SavedIeltsAiDrill;
  progress?: IeltsAiDrillProgress | null;
  onProgressSave: (next: Omit<IeltsAiDrillProgress, 'updatedAt'>) => void;
}

export default function IeltsAiDrillLab({
  drill,
  progress,
  onProgressSave,
}: IeltsAiDrillLabProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => progress?.answers ?? {});
  const [submitted, setSubmitted] = useState<boolean>(() => Boolean(progress?.submitted));
  const [playingAudio, setPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const playDialogue = async () => {
    if (!drill.dialogueLines?.length || playingAudio) return;
    setPlayingAudio(true);
    try {
      const res = await fetch('/api/tts/edge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          segments: drill.dialogueLines.map((l) => ({
            text: l.text,
            voiceId: l.voiceId || 'en-GB-SoniaNeural',
          })),
        }),
      });
      if (!res.ok) {
        setPlayingAudio(false);
        return;
      }
      const blob = await res.blob();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setPlayingAudio(false);
      audio.onerror = () => setPlayingAudio(false);
      await audio.play();
    } catch {
      setPlayingAudio(false);
    }
  };

  const countCorrect = (ansMap: Record<string, string>) =>
    drill.questions.filter(
      (q) =>
        normalizeIeltsTextAnswer(ansMap[q.id] ?? '') ===
        normalizeIeltsTextAnswer(q.correctAnswer)
    ).length;

  const persistProgress = (
    nextAnswers: Record<string, string>,
    nextSubmitted: boolean,
    incrementAttempt: boolean,
    completedAtVal?: number
  ) => {
    const correctCount = nextSubmitted ? countCorrect(nextAnswers) : progress?.correctCount ?? 0;
    const prevAttempts = progress?.attemptsCount ?? 0;
    onProgressSave({
      drillId: drill.id,
      skill: drill.skill,
      answers: nextAnswers,
      submitted: nextSubmitted,
      correctCount,
      totalCount: drill.questions.length,
      attemptsCount: incrementAttempt ? prevAttempts + 1 : prevAttempts,
      completedAt: nextSubmitted ? (completedAtVal ?? progress?.completedAt) : progress?.completedAt,
    });
  };

  const handleAnswerChange = (qId: string, val: string) => {
    if (submitted) return;
    const nextAnswers = { ...answers, [qId]: val };
    setAnswers(nextAnswers);
    persistProgress(nextAnswers, false, false);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    persistProgress(answers, true, true, Date.now());
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    persistProgress({}, false, false);
  };

  const correctTotal = submitted ? countCorrect(answers) : 0;

  return (
    <div
      className="ielts-q-group"
      style={{ background: 'var(--surface)', border: '2px solid var(--accent)' }}
    >
      <div className="ielts-section-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="ielts-badge">{drill.isFallback ? 'Bài mẫu chuẩn' : 'AI đã tạo & lưu'}</span>
            <span className="ielts-badge">
              {drill.level === 'intermediate' ? 'Band 6.0–7.5' : 'Band 4.0–5.5'}
            </span>
            {submitted ? (
              <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                ✓ Đã hoàn thành · {correctTotal}/{drill.questions.length} câu đúng
              </span>
            ) : null}
          </div>
          <h3 style={{ margin: '6px 0 0', fontSize: 17, fontWeight: 900 }}>{drill.title}</h3>
        </div>

        <button type="button" className="ielts-pill" onClick={handleReset}>
          <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
          Làm lại bài này
        </button>
      </div>

      <div className="ielts-rule-card">
        <div className="ielts-rule-item">
          <span className="ielts-formula-chip">Mục tiêu kỹ năng</span>
          <span>{drill.targetTechniqueVi}</span>
        </div>
      </div>

      {drill.dialogueLines?.length ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ielts-pill active"
            disabled={playingAudio}
            onClick={() => void playDialogue()}
          >
            <Volume2 size={14} style={{ display: 'inline', marginRight: 4 }} />
            {playingAudio ? 'Đang phát hội thoại...' : 'Nghe đoạn hội thoại AI (Edge TTS)'}
          </button>
        </div>
      ) : null}

      {!drill.dialogueLines?.length || submitted ? (
        <div
          style={{
            background: 'var(--panel)',
            border: '1px solid var(--line)',
            borderRadius: 12,
            padding: '12px 14px',
            fontSize: 14,
            lineHeight: 1.65,
            whiteSpace: 'pre-line',
          }}
        >
          {drill.contextText}
        </div>
      ) : (
        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
          (Script ẩn khi đang nghe — bấm Kiểm tra đáp án để đối chiếu script bẫy Distractor)
        </div>
      )}

      {drill.questions.map((q, idx) => {
        const val = answers[q.id] ?? '';
        const isCorrect =
          submitted &&
          normalizeIeltsTextAnswer(val) === normalizeIeltsTextAnswer(q.correctAnswer);
        return (
          <div key={q.id} className={`ielts-q-card ${submitted ? (isCorrect ? 'correct' : 'incorrect') : ''}`}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>
              Câu {idx + 1}: {q.prompt}
            </div>
            {q.options && q.options.length > 0 ? (
              <div className="ielts-opt-list">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    className={`ielts-opt-item ${val === opt ? 'selected' : ''}`}
                    onClick={() => handleAnswerChange(q.id, opt)}
                  >
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            ) : (
              <input
                type="text"
                className="ielts-text-input"
                disabled={submitted}
                value={val}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                placeholder="Gõ đáp án ngắn gọn..."
              />
            )}
            {submitted ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    color: isCorrect ? 'var(--success)' : 'var(--danger)',
                    fontWeight: 700,
                  }}
                >
                  {isCorrect ? '✓ Chính xác!' : `✗ Đáp án chuẩn: "${q.correctAnswer}".`} {q.explanationVi}
                </div>
                {q.translationVi ? (
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                    <strong>Dịch nghĩa:</strong> {q.translationVi}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}

      {drill.sampleModel && submitted ? (
        <div className="ielts-rule-card">
          <strong style={{ fontSize: 13.5, color: 'var(--accent)' }}>Bài mẫu tham khảo Band 7.5+:</strong>
          <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>{drill.sampleModel}</div>
        </div>
      ) : null}

      {!submitted ? (
        <button
          type="button"
          data-intent="primary"
          className="club-btn"
          style={{ width: 'fit-content' }}
          onClick={handleSubmit}
        >
          <CheckCircle2 size={15} />
          <span>Kiểm tra đáp án &amp; Lưu tiến trình</span>
        </button>
      ) : null}
    </div>
  );
}
