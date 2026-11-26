'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
import { IELTS_MOCK_CATALOG } from '@/data/ielts/catalog';
import { getIeltsDraft, getIeltsHistory } from '@/lib/ielts/storage';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import type { IeltsAttempt } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/toeic/toeic.css';

const MOCK_PAGE_SIZE = 8;

export default function IeltsMockLibraryPage() {
  const [filter, setFilter] = useState<'all' | 'cambridge' | 'actual_forecast'>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [history, setHistory] = useState<IeltsAttempt[]>([]);
  const [draftIds, setDraftIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setHistory(getIeltsHistory());
      const map: Record<string, boolean> = {};
      for (const item of IELTS_MOCK_CATALOG) {
        if (getIeltsDraft(`mock:${item.id}`)) map[item.id] = true;
      }
      setDraftIds(map);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const qNorm = normalizeSearchText(query.trim());
  const filtered = IELTS_MOCK_CATALOG.filter((item) => {
    if (filter === 'cambridge' && item.series !== 'cambridge') return false;
    if (filter === 'actual_forecast' && item.series !== 'actual' && item.series !== 'forecast') {
      return false;
    }
    if (qNorm) {
      const hay = normalizeSearchText(`${item.title} ${item.badgeLabel} ${item.description}`);
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  });

  const {
    pageItems: pagedMocks,
    currentPage,
    totalPages,
  } = paginateItems(filtered, page, MOCK_PAGE_SIZE);

  const filterActive = Boolean(qNorm) || filter !== 'all';

  const bestBandFor = (testId: string): number | null => {
    let best = 0;
    for (const a of history) {
      if (a.testId === testId && typeof a.scores?.overallBand === 'number' && a.scores.overallBand > best) {
        best = a.scores.overallBand;
      }
    }
    return best > 0 ? best : null;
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
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Kho Đề Thi Thử IELTS (2023–2026)</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Cambridge IELTS 18–20 · Đề Actual 2025 · Dự đoán 2026 (Chuẩn Academic 4 kỹ năng)
            </p>
          </div>
        </div>
        <IeltsFormatGuide guideKey="mock" />
      </div>

      <div className="ielts-pill-row" role="tablist" aria-label="Lọc bộ đề thi thử">
        <button
          type="button"
          className={`ielts-pill ${filter === 'all' ? 'active' : ''}`}
          onClick={() => {
            setFilter('all');
            setPage(1);
          }}
        >
          Tất cả đề ({IELTS_MOCK_CATALOG.length})
        </button>
        <button
          type="button"
          className={`ielts-pill ${filter === 'cambridge' ? 'active' : ''}`}
          onClick={() => {
            setFilter('cambridge');
            setPage(1);
          }}
        >
          Cambridge IELTS (18–20)
        </button>
        <button
          type="button"
          className={`ielts-pill ${filter === 'actual_forecast' ? 'active' : ''}`}
          onClick={() => {
            setFilter('actual_forecast');
            setPage(1);
          }}
        >
          Đề Actual &amp; Dự đoán 2025–2026
        </button>
      </div>

      <HistoryFilters
        expanded={IELTS_MOCK_CATALOG.length > 10 || Boolean(qNorm)}
        panel
        query={query}
        onQuery={(val) => {
          setQuery(val);
          setPage(1);
        }}
        searchLabel="Tìm đề thi thử"
        placeholder="Tìm theo mã Cambridge, năm hoặc tên đề..."
        active={Boolean(qNorm)}
      />

      {filtered.length === 0 ? (
        <div className="ielts-empty-state">
          <strong style={{ fontSize: 15 }}>Không tìm thấy đề thi thử phù hợp</strong>
          <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>
            Thử đổi từ khóa hoặc chọn Tất cả đề để xem {IELTS_MOCK_CATALOG.length} đề hiện có.
          </span>
          {filterActive ? (
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setQuery('');
                setFilter('all');
                setPage(1);
              }}
            >
              <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
              Xem tất cả đề
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="ielts-list-meta">
            <span>
              Hiển thị {pagedMocks.length}/{filtered.length} đề thi · Trang {currentPage}/{totalPages}
            </span>
          </div>
          <div className="ielts-pillars-grid">
            {pagedMocks.map((item) => {
              const best = bestBandFor(item.id);
              const hasDraft = draftIds[item.id];
              return (
                <Link key={item.id} href={`/ielts/mock/${item.id}`} className="ielts-pillar-card">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="ielts-badge">{item.badgeLabel}</span>
                      {hasDraft ? (
                        <span className="ielts-badge" style={{ color: 'var(--warning)' }}>
                          Đang làm dở
                        </span>
                      ) : best !== null ? (
                        <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                          Band cao nhất: {best.toFixed(1)}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="ielts-pillar-title">{item.title}</h2>
                    <p className="ielts-pillar-desc">{item.description}</p>
                  </div>

                  <div className="ielts-pillar-foot">
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>
                      4 kỹ năng · L {item.listeningCount} + R {item.readingCount} + W {item.writingCount} + S {item.speakingParts}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Chuẩn bị thi <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
          <HistoryPagination current={currentPage} pages={totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
