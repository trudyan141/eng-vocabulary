'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  RotateCcw, 
  Play, 
  AlertCircle,
  FileText
} from 'lucide-react';
import '@/components/toeic/toeic.css';
import { loadToeicTestById } from '@/data/toeic/loader';
import { getToeicDraft, clearToeicDraft } from '@/lib/toeic/storage';
import type { ToeicDraft, ToeicPart, ToeicTest } from '@/types/toeic';

export default function ToeicTestDetailPage({
  params
}: {
  params: Promise<{ testId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const testId = resolvedParams.testId;
  const [test, setTest] = useState<ToeicTest | null>(null);
  const [testLoading, setTestLoading] = useState(true);

  const [draft, setDraft] = useState<ToeicDraft | null>(null);
  const [selectedMode, setSelectedMode] = useState<'full' | 'part'>('full');
  const [selectedPart, setSelectedPart] = useState<ToeicPart>(1);

  useEffect(() => {
    let active = true;
    void loadToeicTestById(testId).then(loaded => {
      if (!active) return;
      setTest(loaded ?? null);
      setTestLoading(false);
    });
    const timer = setTimeout(() => {
      const existing = getToeicDraft(testId);
      setDraft(existing);
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [testId]);

  if (testLoading) {
    return (
      <div className="toeic-page" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
        Đang tải thông tin đề thi...
      </div>
    );
  }

  if (!test) {
    return (
      <div className="toeic-page" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Không tìm thấy đề thi</h2>
        <p style={{ color: 'var(--muted)', margin: '12px 0 24px' }}>Mã đề thi không tồn tại hoặc đang cập nhật.</p>
        <Link href="/toeic" className="club-btn" data-intent="primary">
          Quay lại danh mục đề
        </Link>
      </div>
    );
  }

  const handleStartExam = () => {
    if (selectedMode === 'full') {
      router.push(`/toeic/${testId}/exam?mode=full`);
    } else {
      router.push(`/toeic/${testId}/exam?mode=part&part=${selectedPart}`);
    }
  };

  const handleResetDraft = () => {
    if (confirm('Bạn có chắc chắn muốn xóa bài làm dở và thi lại từ đầu?')) {
      clearToeicDraft(testId);
      setDraft(null);
    }
  };

  const answeredCount = draft ? Object.keys(draft.answers).length : 0;
  const remainingMins = draft ? Math.max(1, Math.round(draft.remainingSeconds / 60)) : 120;

  return (
    <div className="toeic-page">
      {/* Back button */}
      <Link href="/toeic" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 14, fontWeight: 700, marginBottom: 20 }}>
        <ArrowLeft size={16} />
        <span>Quay lại kho đề thi</span>
      </Link>

      {/* Test Title Header */}
      <div className="toeic-hero" style={{ marginBottom: 20 }}>
        <div>
          <span className="toeic-card-badge" style={{ marginBottom: 8 }}>{test.series}</span>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '6px 0 8px' }}>{test.title}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
            Đề thi mô phỏng chuẩn ETS với đầy đủ 200 câu hỏi, âm thanh phát thanh viên chuẩn quốc tế, bản dịch tiếng Việt và giải thích bẫy.
          </p>
        </div>
      </div>

      {/* In-progress Draft Banner if exists */}
      {draft && answeredCount > 0 && (
        <div className="toeic-draft-banner">
          <div className="toeic-draft-info">
            <AlertCircle size={24} color="#D97706" style={{ flexShrink: 0 }} />
            <div>
              <p className="toeic-draft-title">
                Bạn đang có bài làm dở
              </p>
              <p className="toeic-draft-subtitle">
                Đã trả lời {answeredCount}/200 câu • Thời gian còn lại: ~{remainingMins} phút
              </p>
            </div>
          </div>

          <div className="toeic-draft-actions">
            <button
              type="button"
              className="club-btn"
              data-intent="ghost"
              onClick={handleResetDraft}
              style={{ fontSize: 13, color: '#B45309' }}
            >
              <RotateCcw size={14} />
              <span>Làm lại từ đầu</span>
            </button>
            <Link
              href={`/toeic/${testId}/exam?mode=${draft.mode}${draft.selectedPart ? `&part=${draft.selectedPart}` : ''}`}
              className="club-btn"
              data-intent="primary"
              style={{ padding: '8px 18px', fontSize: 14 }}
            >
              <Play size={14} />
              <span>Tiếp tục làm bài</span>
            </Link>
          </div>
        </div>
      )}

      {/* Mode Selection */}
      <div style={{ background: 'var(--surface)', border: '2px solid var(--outline)', borderRadius: 18, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: 'var(--ink)' }}>
          Chọn chế độ thi
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 20 }}>
          {/* Full Test Mode */}
          <button
            type="button"
            onClick={() => setSelectedMode('full')}
            style={{
              padding: 20,
              borderRadius: 14,
              border: `2px solid ${selectedMode === 'full' ? 'var(--accent)' : 'var(--outline)'}`,
              background: selectedMode === 'full' ? 'rgba(112, 65, 196, 0.06)' : 'var(--paper)',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>
                Thi thử Full Test (Chuẩn 120 phút)
              </span>
              <span className={`toeic-option-circle ${selectedMode === 'full' ? 'selected' : ''}`} style={{
                background: selectedMode === 'full' ? 'var(--accent)' : 'var(--surface)',
                color: selectedMode === 'full' ? '#fff' : 'var(--muted)'
              }}>
                ✓
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
              Mô phỏng 100% phòng thi thật: 200 câu hỏi, 120 phút. Chấm điểm chuẩn ETS (10 - 990) và lưu kỷ lục điểm cao nhất vào hồ sơ.
            </p>
          </button>

          {/* Part Practice Mode */}
          <button
            type="button"
            onClick={() => setSelectedMode('part')}
            style={{
              padding: 20,
              borderRadius: 14,
              border: `2px solid ${selectedMode === 'part' ? 'var(--accent)' : 'var(--outline)'}`,
              background: selectedMode === 'part' ? 'rgba(112, 65, 196, 0.06)' : 'var(--paper)',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>
                Luyện theo Part cụ thể
              </span>
              <span className={`toeic-option-circle ${selectedMode === 'part' ? 'selected' : ''}`} style={{
                background: selectedMode === 'part' ? 'var(--accent)' : 'var(--surface)',
                color: selectedMode === 'part' ? '#fff' : 'var(--muted)'
              }}>
                ✓
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
              Tập trung rèn luyện một kỹ năng (Part 1 - 7), thoải mái nghe lại. Không chấm điểm thang 990 và không ảnh hưởng đến điểm thi thử Full Test.
            </p>
          </button>
        </div>

        {/* Part dropdown if mode === 'part' */}
        {selectedMode === 'part' && (
          <div style={{ padding: '16px 20px', background: 'var(--paper)', borderRadius: 12, border: '1px solid var(--outline)', marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8, color: 'var(--ink)' }}>
              Chọn Part muốn luyện:
            </label>
            <select
              value={selectedPart}
              onChange={e => setSelectedPart(Number(e.target.value) as ToeicPart)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: '2px solid var(--outline)',
                background: 'var(--surface)',
                fontSize: 15,
                fontWeight: 600,
                color: 'var(--ink)'
              }}
            >
              <option value={1}>Part 1: Photographs (Mô tả tranh ảnh - 6 câu)</option>
              <option value={2}>Part 2: Question - Response (Hỏi đáp nhanh - 25 câu)</option>
              <option value={3}>Part 3: Conversations (Hội thoại ngắn - 39 câu)</option>
              <option value={4}>Part 4: Short Talks (Bài nói chuyện ngắn - 30 câu)</option>
              <option value={5}>Part 5: Incomplete Sentences (Ngữ pháp & từ vựng - 30 câu)</option>
              <option value={6}>Part 6: Text Completion (Điền đoạn văn bản - 16 câu)</option>
              <option value={7}>Part 7: Reading Comprehension (Đọc hiểu văn bản - 54 câu)</option>
            </select>
          </div>
        )}

        {/* Start button */}
        <button
          type="button"
          onClick={handleStartExam}
          className="club-btn"
          data-intent="primary"
          style={{ width: '100%', padding: '14px 20px', fontSize: 16, justifyContent: 'center' }}
        >
          <Play size={18} />
          <span>Bắt đầu làm bài ngay</span>
        </button>
      </div>

      {/* Test Structure Guidelines */}
      <div style={{ background: 'var(--surface)', border: '2px solid var(--outline)', borderRadius: 18, padding: 24 }}>
        <h4 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 14px', color: 'var(--ink)' }}>
          Quy chế & Hướng dẫn làm bài
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, fontSize: 14, color: 'var(--muted)' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <Clock size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--ink)' }}>Thời gian làm bài:</strong> 120 phút liên tục. Đồng hồ sẽ đếm ngược và tự động thu bài khi hết giờ.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <FileText size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--ink)' }}>Tự động lưu:</strong> Mỗi câu bạn chọn sẽ được lưu ngay lập tức vào trình duyệt/Cloud, lỡ F5 vẫn làm tiếp bình thường.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <CheckCircle2 size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--ink)' }}>Split-Screen Reading:</strong> Giao diện Part 6 & 7 chia đôi màn hình: đoạn văn cuộn bên trái, câu hỏi bên phải giống thi máy thật.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
