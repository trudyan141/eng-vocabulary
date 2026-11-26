'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import IeltsDrillSelector, { type IeltsPickerCategory, type IeltsPickerItem } from '@/components/ielts/IeltsDrillSelector';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import ReadingWorkspace from '@/components/ielts/ReadingWorkspace';
import { IELTS_READING_DRILLS } from '@/data/ielts/drills';
import { gradeObjectiveSection } from '@/lib/ielts/scoring';
import { saveIeltsAttempt } from '@/lib/ielts/storage';
import type { IeltsAnswerValue, IeltsHighlight } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsReadingPracticePage() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, IeltsAnswerValue>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [highlights, setHighlights] = useState<IeltsHighlight[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const passage = IELTS_READING_DRILLS[selectedIdx];
  const allQuestions = passage.groups.flatMap((g) => g.questions);
  const result = submitted ? gradeObjectiveSection(allQuestions, answers) : null;

  const handleSelectPassage = (idx: number) => {
    setSelectedIdx(idx);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
  };

  const handleSubmit = async () => {
    const summary = gradeObjectiveSection(allQuestions, answers);
    setSubmitted(true);
    await saveIeltsAttempt({
      id: `ielts-reading-drill-${Date.now()}`,
      testId: `drill-reading-${passage.passageNumber}`,
      testTitle: `Reading Drill: ${passage.title}`,
      kind: 'skill_drill',
      scope: 'reading',
      mode: 'practice',
      startedAt: Date.now() - 60000,
      completedAt: Date.now(),
      durationSeconds: 60,
      readingAnswers: answers,
      highlights,
      scores: {
        readingRaw: summary.correct,
        readingTotal: summary.total,
      },
      readingTypeStats: summary.byType,
    });
  };

  const pickerCategories: IeltsPickerCategory[] = useMemo(
    () => [
      { key: 'all', label: 'Tất cả' },
      { key: 'p1', label: 'Passage 1 (Cơ bản)' },
      { key: 'p2', label: 'Passage 2 (Trung bình)' },
      { key: 'p3', label: 'Passage 3 (Nâng cao)' },
    ],
    []
  );

  const pickerItems: IeltsPickerItem[] = useMemo(
    () =>
      IELTS_READING_DRILLS.map((item, idx) => ({
        id: String(idx),
        title: item.title,
        subtitle: item.subtitle || item.topic,
        category: `p${item.passageNumber}`,
        badge: `Passage ${item.passageNumber} · ${item.groups.flatMap((g) => g.questions).length} câu`,
      })),
    []
  );

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/ielts" data-intent="secondary" className="club-btn">
            <ArrowLeft size={16} />
            <span>Trang IELTS</span>
          </Link>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>IELTS Academic Reading</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Split-Screen · Highlight + Sticky Note · Locate Evidence
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <IeltsFormatGuide guideKey="reading" />
          {!submitted ? (
            <button type="button" data-intent="primary" className="club-btn" onClick={() => void handleSubmit()}>
              <CheckCircle2 size={16} />
              <span>Kiểm tra đáp án</span>
            </button>
          ) : (
            <button
              type="button"
              data-intent="primary"
              className="club-btn"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
            >
              <RotateCcw size={16} />
              <span>Làm lại bài này</span>
            </button>
          )}
        </div>
      </div>

      <IeltsDrillSelector
        label="Bài đọc"
        categories={pickerCategories}
        items={pickerItems}
        selectedId={String(selectedIdx)}
        onSelect={(id) => handleSelectPassage(Number(id))}
      />

      {result ? (
        <div className="ielts-resume-banner">
          <div>
            <strong style={{ fontSize: 16 }}>
              Kết quả: {result.correct}/{result.total} câu đúng ({result.percentage}%)
            </strong>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              Bấm nút “📍 Dẫn chứng” dưới từng câu hỏi để cuộn tới câu chứa đáp án, hoặc quét chọn từ vựng để tra &amp; lưu.
            </div>
          </div>
        </div>
      ) : null}

      <ReadingWorkspace
        passage={passage}
        answers={answers}
        flags={flags}
        highlights={highlights}
        strictMode={false}
        reviewMode={submitted}
        onChangeAnswer={(qNum, val) => setAnswers((prev) => ({ ...prev, [qNum]: val }))}
        onToggleFlag={(flagKey) => setFlags((prev) => ({ ...prev, [flagKey]: !prev[flagKey] }))}
        onAddHighlight={(h) => setHighlights((prev) => [...prev, h])}
        onRemoveHighlight={(id) => setHighlights((prev) => prev.filter((x) => x.id !== id))}
        onClearHighlights={() =>
          setHighlights((prev) => prev.filter((x) => x.passageId !== `passage-${passage.passageNumber}`))
        }
      />
    </div>
  );
}
