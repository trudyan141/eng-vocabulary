'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, RotateCcw, Shuffle } from 'lucide-react';
import IeltsCheatSheetModal from '@/components/ielts/IeltsCheatSheetModal';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import SpeakerIcon from '@/components/ui/SpeakerIcon';
import { IELTS_PLACEMENT_BANK } from '@/data/ielts/placement-bank';
import { IELTS_GRAMMAR_LESSONS, IELTS_ROADMAP_STAGES } from '@/data/ielts/roadmap';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import { DEFAULT_EDGE_VOICE } from '@/lib/edge-voices';
import {
  getIeltsRoadmapProgress,
  recordGrammarQuizAnswer,
  resetGrammarLessonAnswers,
  selectStartingStage,
  toggleRoadmapTask,
} from '@/lib/ielts/roadmap-storage';
import type { IeltsRoadmapProgress, IeltsRoadmapStageId } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

const IeltsCoreVocabStudio = dynamic(
  () => import('@/components/ielts/IeltsCoreVocabStudio'),
  {
    loading: () => (
      <div
        className="shimmer"
        style={{ height: 340, borderRadius: 20, border: '1.5px solid var(--line)' }}
        aria-label="Đang tải kho 300 từ vựng..."
      />
    ),
  }
);

const LEVEL_CHOICES: { stage: IeltsRoadmapStageId; label: string; desc: string }[] = [
  { stage: 'stage0', label: 'Mất gốc từ con số 0 (Band 0–3.5)', desc: 'Chưa vững ngữ pháp/phát âm, mới tiếp xúc IELTS' },
  { stage: 'stage1', label: 'Pre-IELTS (Band 3.5–5.0)', desc: 'Hiểu tiếng Anh cơ bản, chưa biết cấu trúc đề IELTS' },
  { stage: 'stage2', label: 'Core IELTS (Band 5.0–6.5)', desc: 'Đã hiểu format, muốn luyện chiến thuật & tăng điểm' },
  { stage: 'stage3', label: 'Luyện đề nâng Band (Band 6.5–7.5+)', desc: 'Ôn thi thật Full Mock 4 kỹ năng & chữa lỗi sâu' },
];

export default function IeltsBeginnerRoadmapPage() {
  const [progress, setProgress] = useState<IeltsRoadmapProgress>(() => ({
    startingStage: null,
    dailyMinutes: 60,
    targetBand: 6.5,
    completedTaskIds: [],
    completedGrammarLessonIds: [],
    grammarQuizAnswers: {},
    updatedAt: 0,
  }));
  const [activeTab, setActiveTab] = useState<'roadmap' | 'grammar' | 'vocab'>('roadmap');
  const [grammarIdx, setGrammarIdx] = useState(0);

  const { settings } = useSettings();
  const { speak, isPlaying, isLoading } = useTTS();

  const naturalTts = useMemo(
    () => ({
      ...settings.tts,
      provider: 'edge' as const,
      selectedVoice: settings.tts.selectedVoice || DEFAULT_EDGE_VOICE,
    }),
    [settings.tts]
  );

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (!cancelled) setProgress(getIeltsRoadmapProgress());
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const totalTasks = IELTS_ROADMAP_STAGES.reduce((acc, s) => acc + s.tasks.length, 0);
  const completedCount = progress.completedTaskIds.length;
  const pct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const completedLessons = progress.completedGrammarLessonIds ?? [];
  const grammarQuizAnswers = progress.grammarQuizAnswers ?? {};

  const handleManualLevelSelect = async (stage: IeltsRoadmapStageId) => {
    const next = await selectStartingStage(stage);
    setProgress(next);
  };

  const currentLesson = IELTS_GRAMMAR_LESSONS[grammarIdx];
  const lessonAllCorrect = currentLesson.quizzes.every(
    (qz, idx) => grammarQuizAnswers[`${currentLesson.id}:${idx}`] === qz.correctKey
  );
  const lessonCompleted = completedLessons.includes(currentLesson.id) || lessonAllCorrect;

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/ielts" data-intent="secondary" className="club-btn">
            <ArrowLeft size={16} />
            <span>Trang IELTS</span>
          </Link>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
              Lộ Trình Học IELTS Từ Con Số 0
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Chuẩn 4 Chặng British Council / IDP · 6 Ngữ pháp gốc · 300 Từ vựng IELTS + 3 chế độ ôn
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <IeltsFormatGuide guideKey="mock" buttonLabel="Thuật ngữ & Format IELTS" />
          <IeltsCheatSheetModal buttonLabel="Bí kíp Ngữ pháp & Viết" />
        </div>
      </div>

      {/* Prominent Workspace Tabs */}
      <div className="ielts-pill-row" role="tablist" aria-label="Chuyển khu vực học Lộ trình">
        <button
          type="button"
          className={`ielts-pill ${activeTab === 'roadmap' ? 'active' : ''}`}
          onClick={() => setActiveTab('roadmap')}
        >
          1. Lộ trình 4 Chặng ({completedCount}/{totalTasks})
        </button>
        <button
          type="button"
          className={`ielts-pill ${activeTab === 'grammar' ? 'active' : ''}`}
          onClick={() => setActiveTab('grammar')}
        >
          2. 6 Bài Ngữ Pháp Sinh Tồn ({completedLessons.length}/{IELTS_GRAMMAR_LESSONS.length} xong)
        </button>
        <button
          type="button"
          className={`ielts-pill ${activeTab === 'vocab' ? 'active' : ''}`}
          onClick={() => setActiveTab('vocab')}
        >
          3. Kho 300 Từ Vựng Gốc &amp; Ôn Kiểm Tra
        </button>
      </div>

      {activeTab === 'roadmap' ? (
        <>
          <section className="ielts-mock-hub-card">
            <div className="ielts-section-head">
              <div>
                <span className="ielts-badge">
                  <Compass size={12} /> Bước 1 · Định Vị Trình Độ
                </span>
                <h2 className="ielts-section-title" style={{ marginTop: 6 }}>
                  Chọn trình độ hiện tại hoặc sang trang Test nhanh 12 câu
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  Bài Test xếp lớp mở ở trang riêng giúp bạn tập trung 100%, rút ngẫu nhiên 1 bộ đề từ ngân hàng {IELTS_PLACEMENT_BANK.length} bộ ({IELTS_PLACEMENT_BANK.length * 12} câu).
                </p>
              </div>
              <Link href="/ielts/placement" data-intent="primary" className="club-btn">
                <Shuffle size={16} />
                <span>Làm Test Xếp Lớp 5 Phút</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="ielts-picker-grid">
              {LEVEL_CHOICES.map((c) => {
                const selected = progress.startingStage === c.stage;
                return (
                  <button
                    key={c.stage}
                    type="button"
                    className={`ielts-picker-card ${selected ? 'active' : ''}`}
                    onClick={() => void handleManualLevelSelect(c.stage)}
                  >
                    <strong style={{ fontSize: 14 }}>{c.label}</strong>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.desc}</span>
                  </button>
                );
              })}
            </div>

            {progress.lastPlacementScore ? (
              <div className="ielts-resume-banner">
                <div>
                  <strong>
                    Kết quả Test xếp lớp gần nhất: {progress.lastPlacementScore.correct}/{progress.lastPlacementScore.total} câu đúng
                  </strong>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                    Chặng được đề xuất:{' '}
                    <strong>
                      {IELTS_ROADMAP_STAGES.find((s) => s.id === progress.lastPlacementScore?.assignedStage)?.badge}
                    </strong>
                  </div>
                </div>
                <span className="ielts-badge">
                  Tiến độ lộ trình: {completedCount}/{totalTasks} bài ({pct}%)
                </span>
              </div>
            ) : null}
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="ielts-section-head">
              <h2 className="ielts-section-title">
                4 Chặng Lộ Trình IELTS ({completedCount}/{totalTasks} nhiệm vụ hoàn thành · {pct}%)
              </h2>
            </div>

            {IELTS_ROADMAP_STAGES.map((stage) => {
              const isRecommended = progress.startingStage === stage.id;
              return (
                <div
                  key={stage.id}
                  className="ielts-mock-hub-card"
                  style={{ borderColor: isRecommended ? 'var(--accent)' : 'var(--line)' }}
                >
                  <div className="ielts-section-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="ielts-badge">{stage.badge}</span>
                        <span className="ielts-badge">{stage.bandRange}</span>
                        <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>
                          {stage.durationHint}
                        </span>
                        {isRecommended ? (
                          <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                            ★ Điểm xuất phát phù hợp với bạn
                          </span>
                        ) : null}
                      </div>
                      <h3 style={{ margin: '6px 0 0', fontSize: 18, fontWeight: 900 }}>{stage.title}</h3>
                    </div>
                  </div>

                  {stage.warningNote ? (
                    <div
                      style={{
                        background: 'var(--accent-soft)',
                        borderRadius: 12,
                        padding: '10px 14px',
                        fontSize: 13,
                        lineHeight: 1.5,
                      }}
                    >
                      💡 {stage.warningNote}
                    </div>
                  ) : null}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {stage.tasks.map((task) => {
                      const done = progress.completedTaskIds.includes(task.id);
                      return (
                        <div
                          key={task.id}
                          className="ielts-history-row"
                          style={{ background: done ? 'var(--panel)' : 'var(--surface)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1 }}>
                            <button
                              type="button"
                              className={`ielts-pill ${done ? 'active' : ''}`}
                              onClick={() => void toggleRoadmapTask(task.id).then(setProgress)}
                              aria-pressed={done}
                              aria-label={`Đánh dấu hoàn thành ${task.title}`}
                            >
                              {done ? '✓ Xong' : 'Chưa xong'}
                            </button>
                            <div>
                              <div style={{ fontWeight: 800, fontSize: 14 }}>{task.title}</div>
                              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, lineHeight: 1.45 }}>
                                {task.descriptionVi}
                              </div>
                            </div>
                          </div>

                          {task.tabTarget ? (
                            <button
                              type="button"
                              data-intent="primary"
                              className="club-btn"
                              onClick={() => {
                                setActiveTab(task.tabTarget!);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            >
                              <span>{task.ctaLabel || 'Mở học ngay →'}</span>
                            </button>
                          ) : task.href ? (
                            <Link href={task.href} data-intent="secondary" className="club-btn">
                              <span>{task.ctaLabel || 'Học ngay'}</span>
                            </Link>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        </>
      ) : null}

      {activeTab === 'grammar' ? (
        <section className="ielts-mock-hub-card">
          <div className="ielts-section-head">
            <div>
              <span className="ielts-badge">
                Chặng 0 · Đã hoàn thành {completedLessons.length}/{IELTS_GRAMMAR_LESSONS.length} bài
              </span>
              <h2 className="ielts-section-title" style={{ marginTop: 6 }}>
                6 Bài Ngữ Pháp Sinh Tồn Cho Người Mới (Tiếng Việt Dễ Hiểu)
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                Làm đúng hết 3 câu thực hành trong từng bài để hệ thống tự động lưu dấu đã hoàn thành bài học đó.
              </p>
            </div>
          </div>

          <div className="ielts-pill-row">
            {IELTS_GRAMMAR_LESSONS.map((lesson, i) => {
              const isDone = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className={`ielts-pill ${grammarIdx === i ? 'active' : ''}`}
                  onClick={() => setGrammarIdx(i)}
                >
                  {isDone ? '✓ ' : ''}
                  Bài {i + 1}: {lesson.title.replace(/^Bài \d+:\s*/, '').split('(')[0].trim()}
                </button>
              );
            })}
          </div>

          <div className="ielts-q-group">
            <div className="ielts-section-head">
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900 }}>{currentLesson.title}</h3>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>{currentLesson.summaryVi}</p>
              </div>
              {lessonCompleted ? (
                <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                  ✓ Đã hoàn thành bài này
                </span>
              ) : null}
            </div>

            {/* Highlighted Formulas + Line-by-line Rules */}
            <div className="ielts-rule-card">
              <strong style={{ fontSize: 13.5, color: 'var(--accent)' }}>
                Công thức cần nhớ:
              </strong>
              <div className="ielts-formula-row">
                {currentLesson.formulas.map((f) => (
                  <span key={f} className="ielts-formula-chip">
                    {f}
                  </span>
                ))}
              </div>

              <strong style={{ fontSize: 13.5, color: 'var(--foreground)', marginTop: 4 }}>
                Quy tắc cốt lõi (tách từng ý):
              </strong>
              <ul className="ielts-rule-list">
                {currentLesson.rulePointsVi.map((pt) => (
                  <li key={pt.label} className="ielts-rule-item">
                    <span className="ielts-rule-tag">{pt.label}</span>
                    <span>{pt.detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {currentLesson.examples.map((ex, i) => (
                <div key={i} className="ielts-q-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: 'var(--accent)', fontSize: 14 }}>EN: {ex.en}</strong>
                    <SpeakerIcon
                      size="sm"
                      onClick={() => void speak(ex.en, naturalTts, `g-ex-${currentLesson.id}-${i}`)}
                      isPlaying={isPlaying(`g-ex-${currentLesson.id}-${i}`)}
                      isLoading={isLoading(`g-ex-${currentLesson.id}-${i}`)}
                    />
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 13 }}>VI: {ex.vi}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="ielts-section-head">
                <strong style={{ fontSize: 14 }}>
                  Thực hành nhanh ({currentLesson.quizzes.length} câu — Làm đúng hết 3/3 để lưu hoàn thành):
                </strong>
                <button
                  type="button"
                  className="ielts-pill"
                  onClick={() => void resetGrammarLessonAnswers(currentLesson.id).then(setProgress)}
                >
                  <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Làm lại 3 câu
                </button>
              </div>

              {lessonAllCorrect ? (
                <div className="ielts-resume-banner" style={{ borderColor: 'var(--success)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--success)' }}>
                    <CheckCircle2 size={18} />
                    <span>
                      Tuyệt vời! Bạn đã làm đúng cả {currentLesson.quizzes.length}/{currentLesson.quizzes.length} câu — Tiến trình {currentLesson.title.split(':')[0]} đã được lưu tự động.
                    </span>
                  </div>
                </div>
              ) : null}

              {currentLesson.quizzes.map((qz, qIdx) => {
                const key = `${currentLesson.id}:${qIdx}`;
                const picked = grammarQuizAnswers[key];
                const isOk = picked === qz.correctKey;
                return (
                  <div key={key} className={`ielts-q-card ${picked ? (isOk ? 'correct' : 'incorrect') : ''}`}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      Câu {qIdx + 1}: {qz.question}
                    </div>
                    <div className="ielts-opt-list">
                      {qz.options.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`ielts-opt-item ${picked === opt.key ? 'selected' : ''}`}
                          onClick={() =>
                            void recordGrammarQuizAnswer({
                              lessonId: currentLesson.id,
                              quizIdx: qIdx,
                              answerKey: opt.key,
                              lessonQuizzes: currentLesson.quizzes,
                              totalGrammarLessons: IELTS_GRAMMAR_LESSONS.length,
                            }).then(setProgress)
                          }
                        >
                          <strong>{opt.key}.</strong>
                          <span>{opt.text}</span>
                        </button>
                      ))}
                    </div>
                    {picked ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: isOk ? 'var(--success)' : 'var(--danger)',
                          }}
                        >
                          {isOk ? '✓ Chính xác!' : `✗ Đáp án đúng: ${qz.correctKey}.`} {qz.explanationVi}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
                          <strong>Dịch nghĩa:</strong> {qz.translationVi}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === 'vocab' ? <IeltsCoreVocabStudio /> : null}
    </div>
  );
}
