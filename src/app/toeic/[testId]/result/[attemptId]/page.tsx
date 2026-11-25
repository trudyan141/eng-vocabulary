'use client';

import { use, useState, useEffect, useMemo } from 'react';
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
  BookOpen
} from 'lucide-react';
import { toast } from 'sonner';
import '@/components/toeic/toeic.css';
import { getToeicTestById } from '@/data/toeic';
import { getToeicAttempt } from '@/lib/toeic/storage';
import { saveWord } from '@/services/storage';
import type { ToeicAttempt, ToeicQuestion, ToeicPart } from '@/types/toeic';

export default function ToeicResultPage({
  params
}: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const resolvedParams = use(params);
  const { testId, attemptId } = resolvedParams;
  const test = getToeicTestById(testId);

  const [attempt, setAttempt] = useState<ToeicAttempt | null>(null);
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'flagged'>('all');
  const [savingWord, setSavingWord] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const loaded = getToeicAttempt(attemptId);
      if (loaded) {
        setAttempt(loaded);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [attemptId]);

  // Flatten all questions
  const allQuestions = useMemo(() => {
    if (!test) return [];
    const list: ToeicQuestion[] = [];
    for (const part of test.parts) {
      if (attempt?.selectedPart && part.partNumber !== attempt.selectedPart) continue;
      for (const group of part.groups) {
        for (const q of group.questions) {
          list.push(q);
        }
      }
    }
    return list;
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
  const incorrectCount = allQuestions.filter(q => attempt.answers[q.questionNumber] !== q.correctAnswer).length;
  const flaggedCount = attempt.flags.length;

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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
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

            return (
              <div key={q.id} className="toeic-review-item">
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

                {/* Question text */}
                {q.questionText && (
                  <p style={{ fontSize: 15, fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
                    {q.part === 2 ? `🎙️ Câu hỏi băng đọc: "${q.questionText}"` : q.questionText}
                  </p>
                )}

                {/* Image */}
                {q.imageUrl && (
                  <Image
                    src={q.imageUrl}
                    alt={`Ảnh câu ${q.questionNumber}`}
                    width={480}
                    height={320}
                    className="toeic-q-image"
                    unoptimized
                  />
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
                    <p style={{ margin: 0, whiteSpace: 'pre-wrap', color: 'var(--muted)', lineHeight: 1.6 }}>
                      {q.transcript}
                    </p>
                  </div>
                )}

                {/* Vietnamese Translation */}
                {q.vietnameseTranslation && (
                  <div className="toeic-translation-text">
                    <strong>Bản dịch tiếng Việt:</strong> {q.vietnameseTranslation}
                  </div>
                )}

                {/* In-depth explanation & Save Word */}
                {q.explanation && (
                  <div className="toeic-explanation-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Lightbulb size={16} /> Giải thích chi tiết & Bẫy đề thi:
                      </strong>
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
                    </div>
                    <p style={{ margin: 0 }}>{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
