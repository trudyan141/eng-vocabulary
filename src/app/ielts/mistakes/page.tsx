'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
import {
  getIeltsMistakes,
  MISTAKE_REASON_LABELS,
  setMistakeResolved,
  updateMistakeReason,
} from '@/lib/ielts/mistakes';
import { normalizeIeltsTextAnswer } from '@/lib/ielts/scoring';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import type { IeltsMistakeEntry, IeltsMistakeReason } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

const MISTAKES_PAGE_SIZE = 8;

export default function IeltsMistakeBookPage() {
  const [mistakes, setMistakes] = useState<IeltsMistakeEntry[]>([]);
  const [statusFilter, setStatusFilter] = useState<'pending' | 'resolved' | 'all'>('pending');
  const [skillFilter, setSkillFilter] = useState<'all' | 'reading' | 'listening'>('all');
  const [reasonFilter, setReasonFilter] = useState<'all' | IeltsMistakeReason>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [retryInputs, setRetryInputs] = useState<Record<string, string>>({});
  const [retryFeedback, setRetryFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (!cancelled) setMistakes(getIeltsMistakes());
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const qNorm = normalizeSearchText(query.trim());
  const filtered = mistakes.filter((m) => {
    if (statusFilter === 'pending' && m.resolved) return false;
    if (statusFilter === 'resolved' && !m.resolved) return false;
    if (skillFilter !== 'all' && m.skill !== skillFilter) return false;
    if (reasonFilter !== 'all' && (m.reason || 'missed_paraphrase') !== reasonFilter) return false;
    if (qNorm) {
      const hay = normalizeSearchText(
        `${m.prompt} ${m.sourceTitle} ${m.explanationVi} ${m.translationVi ?? ''} ${m.correctAnswers.join(' ')}`
      );
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  });

  const filterActive =
    Boolean(qNorm) ||
    statusFilter !== 'pending' ||
    skillFilter !== 'all' ||
    reasonFilter !== 'all';

  const {
    pageItems: pagedMistakes,
    currentPage,
    totalPages,
  } = paginateItems(filtered, page, MISTAKES_PAGE_SIZE);

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setSkillFilter('all');
    setReasonFilter('all');
    setPage(1);
  };

  const handleRetryCheck = async (m: IeltsMistakeEntry) => {
    const val = retryInputs[m.id] ?? '';
    const clean = normalizeIeltsTextAnswer(val);
    const ok = Boolean(clean) && m.correctAnswers.some((ans) => normalizeIeltsTextAnswer(ans) === clean);
    setRetryFeedback((prev) => ({ ...prev, [m.id]: ok ? 'correct' : 'wrong' }));
    if (ok) {
      const next = await setMistakeResolved(m.id, true);
      setMistakes(next);
    }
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
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Sổ Tay Lỗi Sai IELTS (Mistake Book)</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Tự động gom câu sai từ Reading/Listening · Gắn nguyên nhân sai · Làm lại tới khi hiểu
            </p>
          </div>
        </div>
      </div>

      <div className="ielts-picker-bar">
        <div className="ielts-pill-row">
          <button
            type="button"
            className={`ielts-pill ${statusFilter === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter('pending');
              setPage(1);
            }}
          >
            Cần ôn lại ({mistakes.filter((m) => !m.resolved).length})
          </button>
          <button
            type="button"
            className={`ielts-pill ${statusFilter === 'resolved' ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter('resolved');
              setPage(1);
            }}
          >
            Đã khắc phục ({mistakes.filter((m) => m.resolved).length})
          </button>
          <button
            type="button"
            className={`ielts-pill ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter('all');
              setPage(1);
            }}
          >
            Tất cả ({mistakes.length})
          </button>
        </div>

        <div className="ielts-pill-row">
          <button
            type="button"
            className={`ielts-pill ${skillFilter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setSkillFilter('all');
              setPage(1);
            }}
          >
            Đọc &amp; Nghe
          </button>
          <button
            type="button"
            className={`ielts-pill ${skillFilter === 'reading' ? 'active' : ''}`}
            onClick={() => {
              setSkillFilter('reading');
              setPage(1);
            }}
          >
            Reading
          </button>
          <button
            type="button"
            className={`ielts-pill ${skillFilter === 'listening' ? 'active' : ''}`}
            onClick={() => {
              setSkillFilter('listening');
              setPage(1);
            }}
          >
            Listening
          </button>
        </div>
      </div>

      {mistakes.length > 0 ? (
        <HistoryFilters
          expanded={mistakes.length > 6 || filterActive}
          wide
          panel
          query={query}
          onQuery={(val) => {
            setQuery(val);
            setPage(1);
          }}
          searchLabel="Tìm câu sai"
          placeholder="Tìm nội dung câu hỏi, tên bài thi hoặc đáp án…"
          active={Boolean(qNorm) || reasonFilter !== 'all'}
        >
          <label>
            Nguyên nhân sai
            <select
              aria-label="Lọc theo nguyên nhân sai"
              value={reasonFilter}
              onChange={(e) => {
                setReasonFilter(e.target.value as 'all' | IeltsMistakeReason);
                setPage(1);
              }}
            >
              <option value="all">Tất cả nguyên nhân</option>
              {Object.entries(MISTAKE_REASON_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </HistoryFilters>
      ) : null}

      {filtered.length === 0 ? (
        <div className="ielts-empty-state">
          <strong style={{ fontSize: 15 }}>
            {mistakes.length === 0
              ? 'Chưa có câu sai nào được ghi nhận'
              : 'Không có câu sai nào khớp bộ lọc'}
          </strong>
          <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>
            {mistakes.length === 0
              ? 'Khi bạn nộp bài Reading, Listening hoặc Thi thử, các câu sai sẽ tự động vào Sổ Tay này!'
              : 'Thử bỏ từ khóa tìm kiếm hoặc chọn "Tất cả" để xem lại toàn bộ sổ lỗi sai.'}
          </span>
          {mistakes.length > 0 && filterActive ? (
            <button type="button" className="ielts-pill" onClick={resetFilters}>
              <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
              Xóa bộ lọc
            </button>
          ) : null}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="ielts-list-meta">
            <span>
              Hiển thị {pagedMistakes.length}/{filtered.length} câu · Trang {currentPage}/{totalPages}
            </span>
          </div>
          {pagedMistakes.map((m) => {
            const fb = retryFeedback[m.id];
            return (
              <div key={m.id} className={`ielts-q-card ${m.resolved ? 'correct' : ''}`}>
                <div className="ielts-section-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="ielts-badge">{m.skill.toUpperCase()}</span>
                    <span className="ielts-badge">{m.questionType.toUpperCase()}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                      {m.sourceTitle} · Câu {m.questionNumber} (Sai {m.failCount} lần)
                    </span>
                  </div>
                  <select
                    className="ielts-select"
                    value={m.reason || 'missed_paraphrase'}
                    aria-label="Phân loại nguyên nhân sai"
                    onChange={(e) =>
                      void updateMistakeReason(m.id, e.target.value as IeltsMistakeReason).then(setMistakes)
                    }
                  >
                    {Object.entries(MISTAKE_REASON_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        Nguyên nhân: {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ fontSize: 15, fontWeight: 700 }}>{m.prompt}</div>
                <div style={{ fontSize: 13, color: 'var(--danger)' }}>
                  Đáp án bạn chọn trước đây: <strong>{m.userAnswer}</strong>
                </div>

                {!m.resolved ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <input
                      type="text"
                      className="ielts-text-input"
                      style={{ flex: '1 1 240px' }}
                      placeholder="Gõ lại đáp án đúng để đánh dấu đã khắc phục..."
                      value={retryInputs[m.id] ?? ''}
                      onChange={(e) => setRetryInputs((prev) => ({ ...prev, [m.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      data-intent="primary"
                      className="club-btn"
                      onClick={() => void handleRetryCheck(m)}
                    >
                      <CheckCircle2 size={15} />
                      <span>Kiểm tra lại</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>
                      ✓ Đã khắc phục · Đáp án chuẩn: {m.correctAnswers.join(' / ')}
                    </span>
                    <button
                      type="button"
                      className="ielts-pill"
                      onClick={() => void setMistakeResolved(m.id, false).then(setMistakes)}
                    >
                      <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
                      Ôn lại lần nữa
                    </button>
                  </div>
                )}

                {fb === 'wrong' ? (
                  <div style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 700 }}>
                    ✗ Vẫn chưa khớp ({m.explanationVi}) — Gợi ý đáp án: {m.correctAnswers[0]}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
                    {m.translationVi ? (
                      <div>
                        <strong>Dịch nghĩa:</strong> {m.translationVi}
                      </div>
                    ) : null}
                    <div>
                      {m.explanationVi}
                      {m.evidenceQuote ? ` · Dẫn chứng [${m.evidenceParagraph}]: “${m.evidenceQuote}”` : ''}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <HistoryPagination current={currentPage} pages={totalPages} onPage={setPage} />
        </div>
      )}
    </div>
  );
}
