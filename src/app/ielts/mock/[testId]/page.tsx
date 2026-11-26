'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import { IELTS_MOCK_CATALOG } from '@/data/ielts/catalog';
import { getIeltsDraft, saveIeltsDraft } from '@/lib/ielts/storage';
import type { IeltsDraft, IeltsExamMode, IeltsExamScope } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/toeic/toeic.css';

const DEFAULT_SECONDS = {
  listening: 32 * 60,
  reading: 60 * 60,
  writing: 60 * 60,
  speaking: 14 * 60,
};

export default function IeltsMockSetupPage() {
  const params = useParams<{ testId: string }>();
  const router = useRouter();
  const testId = params?.testId || '';
  const meta = IELTS_MOCK_CATALOG.find((m) => m.id === testId);

  const [scope, setScope] = useState<IeltsExamScope>('full');
  const [mode, setMode] = useState<IeltsExamMode>('strict');
  const [existingDraft, setExistingDraft] = useState<IeltsDraft | null>(null);

  useEffect(() => {
    if (!testId) return;
    setExistingDraft(getIeltsDraft(`mock:${testId}`));
  }, [testId]);

  if (!meta) {
    return (
      <div className="ielts-shell">
        <div className="ielts-band-card">
          <strong>Không tìm thấy đề thi IELTS này.</strong>
          <Link href="/ielts/mock" data-intent="primary" className="club-btn" style={{ width: 'fit-content', marginTop: 10 }}>
            Quay lại Kho Đề
          </Link>
        </div>
      </div>
    );
  }

  const handleStartNew = () => {
    const firstSection = scope === 'full' ? 'listening' : scope;
    const draft: IeltsDraft = {
      draftId: `mock:${meta.id}`,
      testId: meta.id,
      testTitle: meta.title,
      kind: 'mock',
      scope,
      mode,
      currentSection: firstSection,
      remainingSecondsBySection: { ...DEFAULT_SECONDS },
      listeningAnswers: {},
      readingAnswers: {},
      writingResponses: { task1: '', task2: '' },
      speakingNotes: '',
      speakingTranscripts: {},
      flags: {},
      highlights: [],
      lastSavedAt: Date.now(),
    };
    saveIeltsDraft(draft);
    router.push(`/ielts/mock/${meta.id}/exam`);
  };

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <Link href="/ielts/mock" data-intent="secondary" className="club-btn">
          <ArrowLeft size={16} />
          <span>Kho Đề Thi Thử</span>
        </Link>
        <IeltsFormatGuide guideKey="mock" buttonLabel="Xem Format 4 Kỹ Năng" />
      </div>

      <section className="ielts-hero">
        <div className="ielts-hero-copy">
          <span className="ielts-badge">{meta.badgeLabel}</span>
          <h1 className="ielts-hero-title">{meta.title}</h1>
          <p className="ielts-hero-desc">{meta.description}</p>
        </div>
      </section>

      {existingDraft ? (
        <section className="ielts-resume-banner">
          <div>
            <strong style={{ fontSize: 15 }}>Bạn có bài làm dở chưa nộp</strong>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              Phần đang làm: {existingDraft.currentSection.toUpperCase()} · Đã trả lời{' '}
              {Object.keys(existingDraft.listeningAnswers).length} câu Listening,{' '}
              {Object.keys(existingDraft.readingAnswers).length} câu Reading.
            </div>
          </div>
          <Link href={`/ielts/mock/${meta.id}/exam`} data-intent="primary" className="club-btn">
            <Play size={16} />
            <span>Tiếp tục bài làm dở</span>
          </Link>
        </section>
      ) : null}

      <section className="ielts-mock-hub-card">
        <h2 className="ielts-section-title">1. Chọn Phạm Vi Thi</h2>
        <div className="ielts-pill-row">
          <button
            type="button"
            className={`ielts-pill ${scope === 'full' ? 'active' : ''}`}
            onClick={() => setScope('full')}
          >
            Full Mock (Đủ 4 kỹ năng y như thi thật: L → R → W → S · ~165p)
          </button>
          <button
            type="button"
            className={`ielts-pill ${scope === 'listening' ? 'active' : ''}`}
            onClick={() => setScope('listening')}
          >
            Chỉ Listening (40 câu · 32p)
          </button>
          <button
            type="button"
            className={`ielts-pill ${scope === 'reading' ? 'active' : ''}`}
            onClick={() => setScope('reading')}
          >
            Chỉ Reading (40 câu · 60p)
          </button>
          <button
            type="button"
            className={`ielts-pill ${scope === 'writing' ? 'active' : ''}`}
            onClick={() => setScope('writing')}
          >
            Chỉ Writing (2 Tasks · 60p)
          </button>
          <button
            type="button"
            className={`ielts-pill ${scope === 'speaking' ? 'active' : ''}`}
            onClick={() => setScope('speaking')}
          >
            Chỉ Speaking (3 Parts · 14p)
          </button>
        </div>

        <h2 className="ielts-section-title" style={{ marginTop: 8 }}>
          2. Chọn Mức Độ Giả Lập
        </h2>
        <div className="ielts-pill-row">
          <button
            type="button"
            className={`ielts-pill ${mode === 'strict' ? 'active' : ''}`}
            onClick={() => setMode('strict')}
          >
            Strict CD-IELTS (Audio chạy 1 lần, tắt Spellcheck &amp; Tra từ)
          </button>
          <button
            type="button"
            className={`ielts-pill ${mode === 'practice' ? 'active' : ''}`}
            onClick={() => setMode('practice')}
          >
            Practice Mode (Cho phép tua audio &amp; bật gợi ý)
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="button" data-intent="primary" className="club-btn" onClick={handleStartNew}>
            <Play size={16} />
            <span>Bắt đầu vào phòng thi</span>
          </button>
        </div>
      </section>
    </div>
  );
}
