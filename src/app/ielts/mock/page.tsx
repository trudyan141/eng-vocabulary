'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import IeltsFormatGuide from '@/components/ielts/IeltsFormatGuide';
import { IELTS_MOCK_CATALOG } from '@/data/ielts/catalog';
import { getIeltsDraft, getIeltsHistory } from '@/lib/ielts/storage';
import type { IeltsAttempt } from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/toeic/toeic.css';

export default function IeltsMockLibraryPage() {
  const [filter, setFilter] = useState<'all' | 'cambridge' | 'actual_forecast'>('all');
  const [history, setHistory] = useState<IeltsAttempt[]>([]);
  const [draftIds, setDraftIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setHistory(getIeltsHistory());
    const map: Record<string, boolean> = {};
    for (const item of IELTS_MOCK_CATALOG) {
      if (getIeltsDraft(`mock:${item.id}`)) map[item.id] = true;
    }
    setDraftIds(map);
  }, []);

  const filtered = IELTS_MOCK_CATALOG.filter((item) => {
    if (filter === 'cambridge') return item.series === 'cambridge';
    if (filter === 'actual_forecast') return item.series === 'actual' || item.series === 'forecast';
    return true;
  });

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
          onClick={() => setFilter('all')}
        >
          Tất cả đề ({IELTS_MOCK_CATALOG.length})
        </button>
        <button
          type="button"
          className={`ielts-pill ${filter === 'cambridge' ? 'active' : ''}`}
          onClick={() => setFilter('cambridge')}
        >
          Cambridge IELTS (18–20)
        </button>
        <button
          type="button"
          className={`ielts-pill ${filter === 'actual_forecast' ? 'active' : ''}`}
          onClick={() => setFilter('actual_forecast')}
        >
          Đề Actual &amp; Dự đoán 2025–2026
        </button>
      </div>

      <div className="ielts-pillars-grid">
        {filtered.map((item) => {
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
    </div>
  );
}
