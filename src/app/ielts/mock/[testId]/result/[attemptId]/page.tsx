'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Award, RotateCcw } from 'lucide-react';
import ListeningPlayer from '@/components/ielts/ListeningPlayer';
import QuestionRenderer from '@/components/ielts/QuestionRenderer';
import ReadingWorkspace from '@/components/ielts/ReadingWorkspace';
import { loadIeltsMockTest } from '@/data/ielts/loader';
import { gradeObjectiveQuestion } from '@/lib/ielts/scoring';
import { getIeltsAttempt } from '@/lib/ielts/storage';
import type { IeltsAttempt, IeltsMockTest } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsMockResultPage() {
  const params = useParams<{ testId: string; attemptId: string }>();
  const testId = params?.testId || '';
  const attemptId = params?.attemptId || '';

  const [attempt, setAttempt] = useState<IeltsAttempt | null>(null);
  const [test, setTest] = useState<IeltsMockTest | null>(null);
  const [reviewTab, setReviewTab] = useState<'listening' | 'reading' | 'writing' | 'speaking'>('reading');
  const [readingIdx, setReadingIdx] = useState(0);
  const [listeningIdx, setListeningIdx] = useState(0);
  const [seekSec, setSeekSec] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const loadedAttempt = getIeltsAttempt(attemptId);
      setAttempt(loadedAttempt);
      if (loadedAttempt && loadedAttempt.scope !== 'full') {
        setReviewTab(loadedAttempt.scope);
      }
    });
    if (testId) {
      void loadIeltsMockTest(testId).then((loaded) => {
        if (!cancelled) setTest(loaded);
      });
    }
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [attemptId, testId]);

  if (!attempt || !test) {
    return (
      <div className="ielts-shell">
        <div className="ielts-band-card">
          <strong>Đang tải bảng điểm IELTS...</strong>
          <Link href="/ielts" data-intent="secondary" className="club-btn" style={{ width: 'fit-content', marginTop: 10 }}>
            Quay lại Trang IELTS
          </Link>
        </div>
      </div>
    );
  }

  const allListeningQ = test.listening.flatMap((p) => p.groups.flatMap((g) => g.questions));
  const allReadingQ = test.reading.flatMap((p) => p.groups.flatMap((g) => g.questions));

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <Link href="/ielts" data-intent="secondary" className="club-btn">
          <ArrowLeft size={16} />
          <span>Trang IELTS</span>
        </Link>
        <Link href={`/ielts/mock/${test.id}`} data-intent="primary" className="club-btn">
          <RotateCcw size={16} />
          <span>Làm lại đề này</span>
        </Link>
      </div>

      <section className="ielts-hero">
        <div className="ielts-hero-copy">
          <span className="ielts-badge">
            <Award size={13} /> Chứng Chỉ Kết Quả Thi Thử IELTS
          </span>
          <h1 className="ielts-hero-title">{attempt.testTitle}</h1>
          <p className="ielts-hero-desc">
            Hoàn thành lúc {new Date(attempt.completedAt).toLocaleString('vi-VN')} · Thời gian làm bài:{' '}
            {Math.max(1, Math.round(attempt.durationSeconds / 60))} phút
          </p>
        </div>

        <div className="ielts-band-card overall" style={{ minWidth: 160, alignItems: 'center' }}>
          <span className="ielts-band-card-label">OVERALL BAND</span>
          <span className="ielts-band-card-value" style={{ fontSize: 38 }}>
            {attempt.scores.overallBand ? attempt.scores.overallBand.toFixed(1) : '—'}
          </span>
        </div>
      </section>

      <section className="ielts-band-strip">
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Listening</span>
          <span className="ielts-band-card-value">
            {attempt.scores.listeningBand ? attempt.scores.listeningBand.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">
            {attempt.scores.listeningRaw ?? 0}/{attempt.scores.listeningTotal ?? 40} câu
          </span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Reading</span>
          <span className="ielts-band-card-value">
            {attempt.scores.readingBand ? attempt.scores.readingBand.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">
            {attempt.scores.readingRaw ?? 0}/{attempt.scores.readingTotal ?? 40} câu
          </span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Writing</span>
          <span className="ielts-band-card-value">
            {attempt.scores.writingBand ? attempt.scores.writingBand.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">Task 1 &amp; Task 2</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Speaking</span>
          <span className="ielts-band-card-value">
            {attempt.scores.speakingBand ? attempt.scores.speakingBand.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">Parts 1–3</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Chế độ thi</span>
          <span className="ielts-band-card-value" style={{ fontSize: 18 }}>
            {attempt.mode === 'strict' ? 'Strict' : 'Practice'}
          </span>
          <span className="ielts-band-card-sub">Phạm vi: {attempt.scope.toUpperCase()}</span>
        </div>
      </section>

      {(attempt.readingTypeStats?.length || attempt.listeningTypeStats?.length) ? (
        <section className="ielts-q-group">
          <h2 className="ielts-section-title">Phân Tích Độ Chính Xác Theo Dạng Câu Hỏi</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {[...(attempt.readingTypeStats ?? []), ...(attempt.listeningTypeStats ?? [])].map((st, i) => (
              <div key={`${st.type}-${i}`} className="ielts-q-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                  <span>{st.type.toUpperCase()}</span>
                  <span>
                    {st.correct}/{st.total} ({st.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="ielts-pill-row">
          <button
            type="button"
            className={`ielts-pill ${reviewTab === 'reading' ? 'active' : ''}`}
            onClick={() => setReviewTab('reading')}
          >
            Xem lại Reading (40 câu)
          </button>
          <button
            type="button"
            className={`ielts-pill ${reviewTab === 'listening' ? 'active' : ''}`}
            onClick={() => setReviewTab('listening')}
          >
            Xem lại Listening (40 câu)
          </button>
          <button
            type="button"
            className={`ielts-pill ${reviewTab === 'writing' ? 'active' : ''}`}
            onClick={() => setReviewTab('writing')}
          >
            Bài viết &amp; Bài mẫu Writing
          </button>
          <button
            type="button"
            className={`ielts-pill ${reviewTab === 'speaking' ? 'active' : ''}`}
            onClick={() => setReviewTab('speaking')}
          >
            Speaking &amp; Bài mẫu
          </button>
        </div>

        {reviewTab === 'reading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {allReadingQ.map((q) => {
                const ok = gradeObjectiveQuestion(q, attempt.readingAnswers?.[q.questionNumber]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className="ielts-pill"
                    style={{
                      borderColor: ok ? 'var(--success)' : 'var(--danger)',
                      color: ok ? 'var(--success)' : 'var(--danger)',
                    }}
                    onClick={() => {
                      const pIdx = q.questionNumber <= 13 ? 0 : q.questionNumber <= 26 ? 1 : 2;
                      setReadingIdx(pIdx);
                      setTimeout(() => {
                        document.getElementById(`ielts-q-${q.questionNumber}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 80);
                    }}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>

            <div className="ielts-pill-row">
              {test.reading.map((p, idx) => (
                <button
                  key={p.passageNumber}
                  type="button"
                  className={`ielts-pill ${readingIdx === idx ? 'active' : ''}`}
                  onClick={() => setReadingIdx(idx)}
                >
                  Passage {p.passageNumber}
                </button>
              ))}
            </div>

            <ReadingWorkspace
              passage={test.reading[readingIdx]}
              answers={attempt.readingAnswers ?? {}}
              highlights={attempt.highlights ?? []}
              reviewMode={true}
              onChangeAnswer={() => {}}
              onAddHighlight={() => {}}
              onRemoveHighlight={() => {}}
              onClearHighlights={() => {}}
            />
          </div>
        )}

        {reviewTab === 'listening' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {allListeningQ.map((q) => {
                const ok = gradeObjectiveQuestion(q, attempt.listeningAnswers?.[q.questionNumber]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className="ielts-pill"
                    style={{
                      borderColor: ok ? 'var(--success)' : 'var(--danger)',
                      color: ok ? 'var(--success)' : 'var(--danger)',
                    }}
                    onClick={() => {
                      const pIdx = Math.min(3, Math.floor((q.questionNumber - 1) / 10));
                      setListeningIdx(pIdx);
                      setTimeout(() => {
                        document.getElementById(`ielts-q-${q.questionNumber}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 80);
                    }}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>

            <div className="ielts-pill-row">
              {test.listening.map((p, idx) => (
                <button
                  key={p.partNumber}
                  type="button"
                  className={`ielts-pill ${listeningIdx === idx ? 'active' : ''}`}
                  onClick={() => setListeningIdx(idx)}
                >
                  Part {p.partNumber}
                </button>
              ))}
            </div>

            <ListeningPlayer
              part={test.listening[listeningIdx]}
              strictMode={false}
              reviewMode={true}
              seekRequestSeconds={seekSec}
            />

            {test.listening[listeningIdx].groups.map((group) => (
              <QuestionRenderer
                key={group.id}
                group={group}
                answers={attempt.listeningAnswers ?? {}}
                reviewMode={true}
                onChangeAnswer={() => {}}
                onSeekAudio={(sec) => setSeekSec(sec + Math.random() * 0.001)}
              />
            ))}
          </div>
        )}

        {reviewTab === 'writing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ielts-q-group">
              <strong style={{ fontSize: 15 }}>Bài viết Task 1 của bạn</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 14 }}>
                {attempt.writingResponses?.task1 || '(Chưa nhập bài viết Task 1)'}
              </p>
              {attempt.writingAssessments?.task1?.summaryVi ? (
                <div className="ielts-review-box">
                  <strong>Nhận xét Task 1 (Band {attempt.writingAssessments.task1.overallBand || '—'}):</strong>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{attempt.writingAssessments.task1.summaryVi}</p>
                </div>
              ) : null}
              <strong style={{ fontSize: 14, marginTop: 8 }}>Bài mẫu Task 1 (Band 8.0+):</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 13, color: 'var(--muted)' }}>
                {test.writing.task1.modelEssayBand8}
              </p>
            </div>
            <div className="ielts-q-group">
              <strong style={{ fontSize: 15 }}>Bài viết Task 2 của bạn</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 14 }}>
                {attempt.writingResponses?.task2 || '(Chưa nhập bài viết Task 2)'}
              </p>
              {attempt.writingAssessments?.task2?.summaryVi ? (
                <div className="ielts-review-box">
                  <strong>Nhận xét Task 2 (Band {attempt.writingAssessments.task2.overallBand || '—'}):</strong>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{attempt.writingAssessments.task2.summaryVi}</p>
                </div>
              ) : null}
              <strong style={{ fontSize: 14, marginTop: 8 }}>Bài mẫu Task 2 (Band 8.0+):</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 13, color: 'var(--muted)' }}>
                {test.writing.task2.modelEssayBand8}
              </p>
            </div>
          </div>
        )}

        {reviewTab === 'speaking' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ielts-q-group">
              <strong style={{ fontSize: 15 }}>Đề Cue Card Part 2: {test.speaking.part2.cueCardTitle}</strong>
              <ul className="ielts-guide-list" style={{ margin: '4px 0' }}>
                {test.speaking.part2.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <strong style={{ fontSize: 14 }}>Ghi chú / Transcript bạn đã nói:</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 14 }}>
                {[attempt.speakingTranscripts?.part1, attempt.speakingTranscripts?.part2, attempt.speakingTranscripts?.part3]
                  .filter(Boolean)
                  .join('\n') || '(Chưa nhập transcript Speaking)'}
              </p>
              {attempt.speakingAssessment?.summaryVi ? (
                <div className="ielts-review-box">
                  <strong>Nhận xét Giám khảo AI (Band {attempt.speakingAssessment.overallBand || '—'}):</strong>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{attempt.speakingAssessment.summaryVi}</p>
                  {attempt.speakingAssessment.upgradedResponse ? (
                    <p style={{ margin: 0, fontSize: 13 }}>
                      <strong>Bản nâng cấp Band 7.5+:</strong> {attempt.speakingAssessment.upgradedResponse}
                    </p>
                  ) : null}
                </div>
              ) : null}
              <strong style={{ fontSize: 14, marginTop: 8 }}>Bài mẫu Part 2 (Band 8.0+):</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 13, color: 'var(--muted)' }}>
                {test.speaking.part2.sampleBand8}
              </p>
            </div>
            <div className="ielts-q-group">
              <strong style={{ fontSize: 15 }}>Câu hỏi thảo luận Part 3: {test.speaking.part3.topic}</strong>
              <ul className="ielts-guide-list">
                {test.speaking.part3.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <strong style={{ fontSize: 14 }}>Bài mẫu Part 3 (Band 8.0+):</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 13, color: 'var(--muted)' }}>
                {test.speaking.part3.sampleBand8}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
