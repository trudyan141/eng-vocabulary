'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import IeltsDrillSelector, { type IeltsPickerCategory, type IeltsPickerItem } from '@/components/ielts/IeltsDrillSelector';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import ListeningPlayer from '@/components/ielts/ListeningPlayer';
import QuestionRenderer from '@/components/ielts/QuestionRenderer';
import { IELTS_LISTENING_DRILLS } from '@/data/ielts/drills';
import { recordMistakesFromSection } from '@/lib/ielts/mistakes';
import { gradeObjectiveSection } from '@/lib/ielts/scoring';
import { saveIeltsAttempt } from '@/lib/ielts/storage';
import type { IeltsAnswerValue } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsListeningPracticePage() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, IeltsAnswerValue>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [seekSeconds, setSeekSeconds] = useState<number | null>(null);

  const part = IELTS_LISTENING_DRILLS[selectedIdx];
  const allQuestions = part.groups.flatMap((g) => g.questions);
  const result = submitted ? gradeObjectiveSection(allQuestions, answers) : null;

  const handleSelectPart = (idx: number) => {
    setSelectedIdx(idx);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
    setSeekSeconds(null);
  };

  const handleSubmit = async () => {
    const summary = gradeObjectiveSection(allQuestions, answers);
    setSubmitted(true);
    await recordMistakesFromSection({
      skill: 'listening',
      sourceId: `drill-listening-${selectedIdx}-${part.partNumber}`,
      sourceTitle: part.title,
      questions: allQuestions,
      answers,
    });
    await saveIeltsAttempt({
      id: `ielts-listening-drill-${Date.now()}`,
      testId: `drill-listening-${part.partNumber}`,
      testTitle: `Listening Drill: ${part.title}`,
      kind: 'skill_drill',
      scope: 'listening',
      mode: 'practice',
      startedAt: Date.now() - 60000,
      completedAt: Date.now(),
      durationSeconds: 60,
      listeningAnswers: answers,
      scores: {
        listeningRaw: summary.correct,
        listeningTotal: summary.total,
      },
      listeningTypeStats: summary.byType,
    });
  };

  const pickerCategories: IeltsPickerCategory[] = useMemo(
    () => [
      { key: 'all', label: 'Tất cả' },
      { key: 'part1', label: 'Part 1 (Đời sống)' },
      { key: 'part2', label: 'Part 2 (Bản đồ/Hướng dẫn)' },
      { key: 'part3', label: 'Part 3 (Thảo luận)' },
      { key: 'part4', label: 'Part 4 (Bài giảng)' },
    ],
    []
  );

  const pickerItems: IeltsPickerItem[] = useMemo(
    () =>
      IELTS_LISTENING_DRILLS.map((item, idx) => ({
        id: String(idx),
        title: item.title.replace(/^Part \d+( \([^)]+\))?:\s*/i, ''),
        subtitle: item.context,
        category: `part${item.partNumber}`,
        badge: `Part ${item.partNumber} · ${item.accent ?? 'UK'}`,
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
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>IELTS Listening</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              {part.context}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <IeltsFormatGuide guideKey="listening" />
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
              <span>Làm lại Part này</span>
            </button>
          )}
        </div>
      </div>

      <IeltsDrillSelector
        label="Bài nghe"
        categories={pickerCategories}
        items={pickerItems}
        selectedId={String(selectedIdx)}
        onSelect={(id) => handleSelectPart(Number(id))}
      />

      <ListeningPlayer
        part={part}
        strictMode={false}
        reviewMode={submitted}
        autoPlay={!submitted}
        seekRequestSeconds={seekSeconds}
      />

      {result ? (
        <div className="ielts-resume-banner">
          <div>
            <strong style={{ fontSize: 16 }}>
              Kết quả: {result.correct}/{result.total} câu đúng ({result.percentage}%)
            </strong>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              Transcript song ngữ đã mở ở trên. Bấm “Nghe đoạn này” ở từng câu để nghe lại bẫy Distractor.
            </div>
          </div>
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {part.groups.map((group) => (
          <QuestionRenderer
            key={group.id}
            group={group}
            answers={answers}
            flags={flags}
            flagPrefix="listening"
            reviewMode={submitted}
            onChangeAnswer={(qNum, val) => setAnswers((prev) => ({ ...prev, [qNum]: val }))}
            onToggleFlag={(flagKey) => setFlags((prev) => ({ ...prev, [flagKey]: !prev[flagKey] }))}
            onSeekAudio={(sec) => setSeekSeconds(sec + Math.random() * 0.001)}
          />
        ))}
      </div>
    </div>
  );
}
