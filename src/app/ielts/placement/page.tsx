'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { IELTS_PLACEMENT_BANK } from '@/data/ielts/placement-bank';
import { IELTS_ROADMAP_STAGES } from '@/data/ielts/roadmap';
import {
  getIeltsRoadmapProgress,
  mapPlacementScoreToStage,
  pickRandomPlacementSet,
  saveIeltsRoadmapProgress,
} from '@/lib/ielts/roadmap-storage';
import type { IeltsPlacementQuestion, IeltsPlacementTestSet, IeltsRoadmapProgress } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsPlacementTestPage() {
  const [progress, setProgress] = useState<IeltsRoadmapProgress>(() => ({
    startingStage: null,
    dailyMinutes: 60,
    targetBand: 6.5,
    completedTaskIds: [],
    updatedAt: 0,
  }));
  const [activeSet, setActiveSet] = useState<IeltsPlacementTestSet>(IELTS_PLACEMENT_BANK[0]);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [submitted, setSubmitted] = useState(false);
  const [playingQId, setPlayingQId] = useState<string | null>(null);
  const [audioErr, setAudioErr] = useState<string | null>(null);

  useEffect(() => {
    const saved = getIeltsRoadmapProgress();
    setProgress(saved);
    const randomSet = pickRandomPlacementSet(IELTS_PLACEMENT_BANK, saved.lastPlacementSetId);
    setActiveSet(randomSet);
  }, []);

  const answeredCount = activeSet.questions.filter((q) => Boolean(answers[q.id])).length;

  const handleSwapSet = () => {
    const nextSet = pickRandomPlacementSet(IELTS_PLACEMENT_BANK, activeSet.id);
    setActiveSet(nextSet);
    setAnswers({});
    setSubmitted(false);
    setAudioErr(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayQuestionAudio = async (q: IeltsPlacementQuestion) => {
    if (!q.audioDialogue?.length || playingQId === q.id) return;
    setPlayingQId(q.id);
    setAudioErr(null);
    try {
      const res = await fetch('/api/tts/edge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          segments: q.audioDialogue.map((d) => ({ text: d.text, voiceId: d.voiceId })),
        }),
      });
      if (!res.ok) throw new Error('Chưa phát được audio.');
      const blob = await res.blob();
      const audio = new Audio(URL.createObjectURL(blob));
      audio.onended = () => setPlayingQId(null);
      await audio.play();
    } catch {
      setAudioErr('Không thể phát audio lúc này.');
      setPlayingQId(null);
    }
  };

  const handleSubmit = async () => {
    let correct = 0;
    for (const q of activeSet.questions) {
      if (answers[q.id] === q.correctKey) correct += 1;
    }
    const assignedStage = mapPlacementScoreToStage(correct, activeSet.questions.length);
    setSubmitted(true);

    const nextProgress: IeltsRoadmapProgress = {
      ...progress,
      startingStage: assignedStage,
      lastPlacementSetId: activeSet.id,
      lastPlacementScore: {
        correct,
        total: activeSet.questions.length,
        assignedStage,
        takenAt: Date.now(),
      },
      updatedAt: Date.now(),
    };
    setProgress(nextProgress);
    await saveIeltsRoadmapProgress(nextProgress);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const correctTotal = submitted
    ? activeSet.questions.filter((q) => answers[q.id] === q.correctKey).length
    : 0;
  const assignedStageObj = submitted
    ? IELTS_ROADMAP_STAGES.find(
        (s) => s.id === mapPlacementScoreToStage(correctTotal, activeSet.questions.length)
      )
    : null;

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/ielts/roadmap" data-intent="secondary" className="club-btn">
            <ArrowLeft size={16} />
            <span>Quay lại Lộ trình</span>
          </Link>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
              Kiểm Tra Xếp Lớp Tiếng Anh &amp; IELTS (5 Phút · 12 Câu)
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              {activeSet.title} · Ngữ pháp + Từ vựng + Đọc hiểu TFNG + Nghe hội thoại thực tế
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" data-intent="secondary" className="club-btn" onClick={handleSwapSet}>
            <Shuffle size={15} />
            <span>Đổi đề khác (Random)</span>
          </button>
          {!submitted ? (
            <button
              type="button"
              data-intent="primary"
              className="club-btn"
              onClick={() => void handleSubmit()}
            >
              <CheckCircle2 size={16} />
              <span>Nộp &amp; Xếp Chặng ({answeredCount}/{activeSet.questions.length})</span>
            </button>
          ) : null}
        </div>
      </div>

      {submitted && assignedStageObj ? (
        <section className="ielts-resume-banner" aria-label="Kết quả xếp lớp">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="ielts-badge">
                Kết quả: {correctTotal}/{activeSet.questions.length} câu đúng
              </span>
              <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                Đề xuất: {assignedStageObj.badge} ({assignedStageObj.bandRange})
              </span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, marginTop: 6 }}>
              {assignedStageObj.title}
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              Hệ thống đã tự động gán chặng xuất phát vào Lộ trình của bạn. Xem giải thích &amp; script nghe bên dưới hoặc bấm sang Lộ trình ngay.
            </div>
          </div>
          <Link href="/ielts/roadmap" data-intent="primary" className="club-btn">
            <span>Vào Lộ Trình Đã Xếp Lớp</span>
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <section className="ielts-mock-hub-card" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <span className="ielts-badge">
                <Sparkles size={12} /> Chủ đề bộ đề
              </span>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                {activeSet.focusLabel} · Chọn đáp án đúng nhất cho từng câu (câu Listening bấm nút Nghe để nghe hội thoại).
              </div>
            </div>
            <span className="ielts-badge">
              Đã chọn: {answeredCount}/{activeSet.questions.length} câu
            </span>
          </div>
          {audioErr ? <div className="ielts-warn-text">{audioErr}</div> : null}
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {activeSet.questions.map((q, idx) => {
          const userPick = answers[q.id];
          const isCorrect = submitted && userPick === q.correctKey;
          return (
            <div
              key={q.id}
              className={`ielts-q-card ${submitted ? (isCorrect ? 'correct' : 'incorrect') : ''}`}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span className="ielts-q-num">{idx + 1}</span>
                <div style={{ flex: 1 }}>
                  <span className="ielts-badge" style={{ marginBottom: 6 }}>
                    {q.category.toUpperCase()}
                  </span>

                  {q.passageSnippet ? (
                    <div
                      style={{
                        fontSize: 13,
                        background: 'var(--panel)',
                        padding: '8px 12px',
                        borderRadius: 8,
                        marginBottom: 8,
                        fontStyle: 'italic',
                        borderLeft: '3px solid var(--accent)',
                      }}
                    >
                      “{q.passageSnippet}”
                    </div>
                  ) : null}

                  {q.audioDialogue?.length ? (
                    <div style={{ marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button
                        type="button"
                        data-intent="secondary"
                        className="club-btn"
                        style={{ width: 'fit-content', minHeight: 36, padding: '6px 14px', fontSize: 13 }}
                        onClick={() => void handlePlayQuestionAudio(q)}
                      >
                        {playingQId === q.id ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={15} />}
                        <span>{playingQId === q.id ? 'Đang phát hội thoại...' : 'Nghe đoạn hội thoại (Audio)'}</span>
                      </button>
                      {submitted ? (
                        <div style={{ fontSize: 12, background: 'var(--panel)', padding: 8, borderRadius: 8 }}>
                          <strong>Transcript:</strong>{' '}
                          {q.audioDialogue.map((l) => `${l.speaker}: "${l.text}"`).join(' ')}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.45 }}>{q.prompt}</div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    q.options.length === 3
                      ? 'repeat(auto-fit, minmax(160px, 1fr))'
                      : 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 8,
                }}
              >
                {q.options.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={submitted}
                    className={`ielts-opt-item ${userPick === opt.key ? 'selected' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                  >
                    <strong>{opt.key}.</strong>
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>

              {submitted ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 4 }}>
                  <div
                    style={{
                      fontSize: 13,
                      color: isCorrect ? 'var(--success)' : 'var(--danger)',
                      fontWeight: 600,
                    }}
                  >
                    {isCorrect ? '✓ Chính xác!' : `✗ Đáp án đúng: ${q.correctKey}.`} {q.explanationVi}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                    <strong>Dịch nghĩa:</strong> {q.translationVi}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </section>

      {!submitted ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
          <button
            type="button"
            data-intent="primary"
            className="club-btn"
            onClick={() => void handleSubmit()}
          >
            <CheckCircle2 size={16} />
            <span>Nộp bài &amp; Xem kết quả xếp chặng ({answeredCount}/{activeSet.questions.length})</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
