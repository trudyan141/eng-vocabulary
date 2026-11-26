'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import IeltsCheatSheetModal from '@/components/ielts/IeltsCheatSheetModal';
import IeltsDrillSelector, { type IeltsPickerCategory, type IeltsPickerItem } from '@/components/ielts/IeltsDrillSelector';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import WritingWorkspace from '@/components/ielts/WritingWorkspace';
import { IELTS_WRITING_DRILLS } from '@/data/ielts/drills';
import { saveIeltsAttempt } from '@/lib/ielts/storage';
import type { IeltsWritingAssessment } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsWritingPracticePage() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [essays, setEssays] = useState<Record<string, string>>({});

  const task = IELTS_WRITING_DRILLS[selectedIdx];
  const essayText = essays[task.id] ?? '';

  const handleAssessmentComplete = async (assessment: IeltsWritingAssessment) => {
    await saveIeltsAttempt({
      id: `ielts-writing-drill-${Date.now()}`,
      testId: task.id,
      testTitle: `Writing: ${task.title}`,
      kind: 'skill_drill',
      scope: 'writing',
      mode: 'practice',
      startedAt: Date.now() - 60000,
      completedAt: Date.now(),
      durationSeconds: 60,
      writingResponses: {
        task1: task.taskNumber === 1 ? essayText : '',
        task2: task.taskNumber === 2 ? essayText : '',
      },
      scores: {
        writingBand: assessment.overallBand > 0 ? assessment.overallBand : undefined,
      },
      writingAssessments: task.taskNumber === 1 ? { task1: assessment } : { task2: assessment },
    });
  };

  const pickerCategories: IeltsPickerCategory[] = useMemo(
    () => [
      { key: 'all', label: 'Tất cả' },
      { key: 'task1', label: 'Task 1 (Biểu đồ / Map / Process)' },
      { key: 'task2', label: 'Task 2 (Academic Essay)' },
    ],
    []
  );

  const pickerItems: IeltsPickerItem[] = useMemo(
    () =>
      IELTS_WRITING_DRILLS.map((item, idx) => ({
        id: String(idx),
        title: item.title.replace(/^Task \d+ \([^)]+\):\s*/i, ''),
        subtitle: item.category,
        category: `task${item.taskNumber}`,
        badge: `Task ${item.taskNumber} · ${item.minWords}+ từ`,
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
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>IELTS Academic Writing</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Task 1 (SVG Charts) &amp; Task 2 (Essays) · Live Word Count · Chấm 4 tiêu chí
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <IeltsCheatSheetModal buttonLabel="Công thức & Từ nối" defaultTabId={task.taskNumber === 1 ? 'cs-task1-charts' : 'cs-task2-essays'} />
          <IeltsFormatGuide guideKey="writing" />
        </div>
      </div>

      <IeltsDrillSelector
        label="Đề Writing"
        categories={pickerCategories}
        items={pickerItems}
        selectedId={String(selectedIdx)}
        onSelect={(id) => setSelectedIdx(Number(id))}
      />

      <WritingWorkspace
        task={task}
        value={essayText}
        strictMode={false}
        onChange={(next) => setEssays((prev) => ({ ...prev, [task.id]: next }))}
        onAssessmentComplete={(res) => void handleAssessmentComplete(res)}
      />
    </div>
  );
}
