'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import IeltsDrillSelector, { type IeltsPickerCategory, type IeltsPickerItem } from '@/components/ielts/IeltsDrillSelector';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import SpeakingStudio from '@/components/ielts/SpeakingStudio';
import {
  IELTS_SPEAKING_PART1_DRILLS,
  IELTS_SPEAKING_PART2_DRILLS,
  IELTS_SPEAKING_PART3_DRILLS,
} from '@/data/ielts/drills';
import { saveIeltsAttempt } from '@/lib/ielts/storage';
import type { IeltsSpeakingAssessment } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

export default function IeltsSpeakingPracticePage() {
  const [selectedSetIdx, setSelectedSetIdx] = useState(0);
  const cueCard = IELTS_SPEAKING_PART2_DRILLS[selectedSetIdx];
  const part3 =
    IELTS_SPEAKING_PART3_DRILLS.find((item) => item.linkedCueCardId === cueCard.id) ??
    IELTS_SPEAKING_PART3_DRILLS[selectedSetIdx] ??
    IELTS_SPEAKING_PART3_DRILLS[0];

  const pickerCategories: IeltsPickerCategory[] = useMemo(
    () => [
      { key: 'all', label: 'Tất cả' },
      { key: 'Experience', label: 'Experience' },
      { key: 'Person', label: 'Person' },
      { key: 'Place', label: 'Place' },
      { key: 'Object/Event', label: 'Object / Event' },
    ],
    []
  );

  const pickerItems: IeltsPickerItem[] = useMemo(
    () =>
      IELTS_SPEAKING_PART2_DRILLS.map((item, idx) => ({
        id: String(idx),
        title: item.topic,
        subtitle: item.cueCardTitle,
        category: item.category,
        badge: item.category,
      })),
    []
  );

  const handleAssessmentComplete = async (assessment: IeltsSpeakingAssessment) => {
    await saveIeltsAttempt({
      id: `ielts-speaking-drill-${Date.now()}`,
      testId: cueCard.id,
      testTitle: `Speaking: ${cueCard.topic}`,
      kind: 'skill_drill',
      scope: 'speaking',
      mode: 'practice',
      startedAt: Date.now() - 60000,
      completedAt: Date.now(),
      durationSeconds: 60,
      scores: {
        speakingBand: assessment.overallBand > 0 ? assessment.overallBand : undefined,
      },
      speakingAssessment: assessment,
    });
  };

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/ielts" data-intent="secondary" className="club-btn">
            <ArrowLeft size={16} />
            <span>Trang IELTS</span>
          </Link>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>IELTS Speaking Studio</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              {IELTS_SPEAKING_PART1_DRILLS.length} chủ đề Part 1 · {IELTS_SPEAKING_PART2_DRILLS.length} Cue Cards Part 2 &amp; Part 3 (2025–2026)
            </p>
          </div>
        </div>
        <IeltsFormatGuide guideKey="speaking" />
      </div>

      <IeltsDrillSelector
        label="Chủ đề Cue Card"
        categories={pickerCategories}
        items={pickerItems}
        selectedId={String(selectedSetIdx)}
        onSelect={(id) => setSelectedSetIdx(Number(id))}
      />

      <SpeakingStudio
        key={cueCard.id}
        part1={IELTS_SPEAKING_PART1_DRILLS}
        part2={cueCard}
        part3={part3}
        strictMode={false}
        onAssessmentComplete={(res) => void handleAssessmentComplete(res)}
      />
    </div>
  );
}
