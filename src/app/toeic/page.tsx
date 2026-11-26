'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  GraduationCap, 
  Clock, 
  HelpCircle, 
  History, 
  Play, 
  RotateCcw,
  ChevronRight, 
  Layers, 
  Headphones, 
  BookOpen 
} from 'lucide-react';
import '@/components/toeic/toeic.css';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
import { TOEIC_TEST_SUMMARIES } from '@/data/toeic/summaries';
import {
  getToeicHistory,
  getToeicDraft,
  adoptGuestToeicData,
  ensureToeicCloudSynced,
} from '@/lib/toeic/storage';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import type { ToeicAttempt, ToeicPart } from '@/types/toeic';

const TOEIC_TESTS_PAGE_SIZE = 9;
const TOEIC_HISTORY_PAGE_SIZE = 8;

const PART_DESCRIPTIONS: { part: ToeicPart; name: string; desc: string; count: number; type: 'listening' | 'reading' }[] = [
  { part: 1, name: 'Part 1: Photographs', desc: 'Mô tả tranh ảnh (nghe 4 lựa chọn A-D)', count: 6, type: 'listening' },
  { part: 2, name: 'Part 2: Question - Response', desc: 'Hỏi & Đáp phản xạ nhanh (3 lựa chọn A-C)', count: 25, type: 'listening' },
  { part: 3, name: 'Part 3: Conversations', desc: 'Hội thoại ngắn 2-3 người kèm biểu đồ', count: 39, type: 'listening' },
  { part: 4, name: 'Part 4: Short Talks', desc: 'Bài nói ngắn, thông báo, tin nhắn thoại', count: 30, type: 'listening' },
  { part: 5, name: 'Part 5: Incomplete Sentences', desc: 'Điền từ ngữ pháp & từ vựng câu đơn', count: 30, type: 'reading' },
  { part: 6, name: 'Part 6: Text Completion', desc: 'Điền từ & câu vào đoạn văn bản', count: 16, type: 'reading' },
  { part: 7, name: 'Part 7: Reading Comprehension', desc: 'Đọc hiểu đoạn đơn, đoạn kép, đoạn ba', count: 54, type: 'reading' },
];

export default function ToeicDashboardPage() {
  const [activeTab, setActiveTab] = useState<'tests' | 'parts' | 'history'>('tests');
  const [filterType, setFilterType] = useState<'all' | 'official' | 'mock'>('all');
  const [testQuery, setTestQuery] = useState('');
  const [testPage, setTestPage] = useState(1);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'full' | 'part'>('all');
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyPage, setHistoryPage] = useState(1);
  const [history, setHistory] = useState<ToeicAttempt[]>([]);
  const [activeDraftTestId, setActiveDraftTestId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const refreshLocalState = () => {
      if (cancelled) return;
      const loaded = getToeicHistory();
      setHistory(loaded);

      const available = TOEIC_TEST_SUMMARIES.filter(t => t.status === 'available');
      let draftFound: string | null = null;
      for (const t of available) {
        const draft = getToeicDraft(t.id);
        if (draft && Object.keys(draft.answers).length > 0) {
          draftFound = t.id;
          break;
        }
      }
      setActiveDraftTestId(draftFound);
    };

    const runSyncAndRefresh = async () => {
      await adoptGuestToeicData();
      await ensureToeicCloudSynced();
      refreshLocalState();
    };

    const timer = setTimeout(() => {
      refreshLocalState();
      void runSyncAndRefresh();
    }, 0);

    const onVisibility = () => {
      if (!document.hidden) {
        void runSyncAndRefresh();
      }
    };

    window.addEventListener('cloud-remote-change', refreshLocalState);
    window.addEventListener('cloud-local-change', refreshLocalState);
    window.addEventListener('storage', refreshLocalState);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener('cloud-remote-change', refreshLocalState);
      window.removeEventListener('cloud-local-change', refreshLocalState);
      window.removeEventListener('storage', refreshLocalState);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Separate Full Test (120 mins) from Part Practice (skill drills)
  const fullExamHistory = useMemo(() => history.filter(h => h.mode === 'full'), [history]);
  const partPracticeHistory = useMemo(() => history.filter(h => h.mode === 'part'), [history]);

  const filteredTests = useMemo(() => {
    const qNorm = normalizeSearchText(testQuery.trim());
    return TOEIC_TEST_SUMMARIES.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (qNorm) {
        const hay = normalizeSearchText(`${t.title} ${t.series} ${t.difficulty} ${t.badgeLabel ?? ''}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
  }, [filterType, testQuery]);

  const {
    pageItems: pagedTests,
    currentPage: currentTestPage,
    totalPages: totalTestPages,
  } = paginateItems(filteredTests, testPage, TOEIC_TESTS_PAGE_SIZE);

  const displayedHistory = useMemo(() => {
    const base =
      historyFilter === 'full'
        ? fullExamHistory
        : historyFilter === 'part'
        ? partPracticeHistory
        : history;
    const qNorm = normalizeSearchText(historyQuery.trim());
    if (!qNorm) return base;
    return base.filter((a) =>
      normalizeSearchText(`${a.testTitle} part ${a.selectedPart ?? ''} ${a.mode}`).includes(qNorm)
    );
  }, [historyFilter, historyQuery, fullExamHistory, partPracticeHistory, history]);

  const {
    pageItems: pagedHistory,
    currentPage: currentHistoryPage,
    totalPages: totalHistoryPages,
  } = paginateItems(displayedHistory, historyPage, TOEIC_HISTORY_PAGE_SIZE);

  const totalFullTests = fullExamHistory.length;
  const bestFullScore = totalFullTests > 0 ? Math.max(...fullExamHistory.map(h => h.score.totalScaled)) : 0;
  const avgFullScore = totalFullTests > 0 ? Math.round(fullExamHistory.reduce((acc, h) => acc + h.score.totalScaled, 0) / totalFullTests) : 0;

  return (
    <div className="toeic-page">
      {/* Hero Banner */}
      <section className="toeic-hero">
        <div className="toeic-hero-content">
          <h1>Luyện Thi TOEIC Thực Chiến</h1>
          <p>
            Mô phỏng 100% phòng thi máy tính IIG / ETS chuẩn quốc tế. Đầy đủ bộ đề ETS và đề thi thử 2025 - 2026,
            bảng điểm chuẩn 10 - 990, split-screen đọc hiểu và đồng bộ dữ liệu đa thiết bị.
          </p>
        </div>
        <div className="toeic-hero-mascot">
          <Image
            src="/brand/pami-avatar.webp"
            alt="Pami Chibi Mascot"
            width={72}
            height={72}
            priority
          />
        </div>
      </section>

      {/* Stats Grid - Focused on Full Exam Attempts */}
      <div className="toeic-stats-grid">
        <div className="toeic-stat-card">
          <span className="toeic-stat-label">Số lần thi thử Full Test</span>
          <span className="toeic-stat-val">{totalFullTests}</span>
          <span className="toeic-stat-sub">Lượt thi 120 phút chuẩn ETS</span>
        </div>
        <div className="toeic-stat-card">
          <span className="toeic-stat-label">Điểm thi cao nhất</span>
          <span className="toeic-stat-val">{bestFullScore > 0 ? `${bestFullScore}/990` : '—'}</span>
          <span className="toeic-stat-sub">Chỉ tính bài thi Full Test</span>
        </div>
        <div className="toeic-stat-card">
          <span className="toeic-stat-label">Điểm thi trung bình</span>
          <span className="toeic-stat-val">{avgFullScore > 0 ? `${avgFullScore}/990` : '—'}</span>
          <span className="toeic-stat-sub">Hiệu suất qua các bài thi Full</span>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="toeic-nav-tabs">
        <button
          type="button"
          className={`toeic-tab-btn ${activeTab === 'tests' ? 'active' : ''}`}
          onClick={() => setActiveTab('tests')}
        >
          <GraduationCap size={18} />
          <span>Kho Đề Thi Full (200 câu)</span>
        </button>
        <button
          type="button"
          className={`toeic-tab-btn ${activeTab === 'parts' ? 'active' : ''}`}
          onClick={() => setActiveTab('parts')}
        >
          <Layers size={18} />
          <span>Luyện Theo Part (1 - 7)</span>
        </button>
        <button
          type="button"
          className={`toeic-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={18} />
          <span>Lịch Sử & Tiến Bộ ({history.length})</span>
        </button>
      </div>

      {/* Tab 1: Full Test Bank */}
      {activeTab === 'tests' && (
        <div>
          {/* Tag Filter Pills */}
          <div className="toeic-filter-pills">
            <button
              type="button"
              className={`toeic-filter-pill ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => {
                setFilterType('all');
                setTestPage(1);
              }}
            >
              Tất cả đề ({TOEIC_TEST_SUMMARIES.length})
            </button>
            <button
              type="button"
              className={`toeic-filter-pill ${filterType === 'official' ? 'active' : ''}`}
              onClick={() => {
                setFilterType('official');
                setTestPage(1);
              }}
            >
              🏛️ Đề chính thức ETS ({TOEIC_TEST_SUMMARIES.filter(t => t.type === 'official').length})
            </button>
            <button
              type="button"
              className={`toeic-filter-pill ${filterType === 'mock' ? 'active' : ''}`}
              onClick={() => {
                setFilterType('mock');
                setTestPage(1);
              }}
            >
              🎯 Đề thi thử & Dự đoán 2025 - 2026 ({TOEIC_TEST_SUMMARIES.filter(t => t.type === 'mock').length})
            </button>
          </div>

          <HistoryFilters
            expanded={TOEIC_TEST_SUMMARIES.length > 9 || Boolean(testQuery.trim())}
            panel
            query={testQuery}
            onQuery={(val) => {
              setTestQuery(val);
              setTestPage(1);
            }}
            searchLabel="Tìm đề thi TOEIC"
            placeholder="Tìm mã đề ETS, năm hoặc bộ đề..."
            active={Boolean(testQuery.trim())}
          />

          {filteredTests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--muted)' }}>
              <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Không tìm thấy đề thi TOEIC phù hợp</p>
              <button
                type="button"
                className="club-btn"
                data-intent="secondary"
                onClick={() => {
                  setTestQuery('');
                  setFilterType('all');
                  setTestPage(1);
                }}
              >
                <RotateCcw size={14} />
                <span>Xem tất cả đề</span>
              </button>
            </div>
          ) : (
            <>
              <div className="toeic-test-grid">
                {pagedTests.map(test => {
                  const isAvailable = test.status === 'available';
                  const hasDraft = activeDraftTestId === test.id;
                  const pastFullAttempts = fullExamHistory.filter(h => h.testId === test.id);
                  const userBest = pastFullAttempts.length > 0 ? Math.max(...pastFullAttempts.map(a => a.score.totalScaled)) : null;

                  return (
                    <div key={test.id} className="toeic-card">
                      <div>
                        <div className="toeic-card-header">
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            <span className={`toeic-tag-badge ${test.type === 'official' ? 'official' : 'mock'}`}>
                              {test.badgeLabel || (test.type === 'official' ? '🏛️ Đề chính thức' : `🎯 Đề thi thử ${test.year}`)}
                            </span>
                            <span className={`toeic-card-badge ${!isAvailable ? 'coming-soon' : ''}`}>
                              {isAvailable ? 'Sẵn sàng thi' : 'Sắp ra mắt'}
                            </span>
                          </div>
                          {userBest && (
                            <span className="toeic-card-badge" style={{ background: 'var(--success)' }}>
                              Điểm cao: {userBest}
                            </span>
                          )}
                        </div>
                        <h3 className="toeic-card-title">{test.title}</h3>
                        <p className="toeic-card-series">{test.series} • {test.difficulty}</p>
                      </div>

                      <div className="toeic-card-meta">
                        <span><HelpCircle size={15} /> {test.totalQuestions} câu hỏi</span>
                        <span><Clock size={15} /> {test.timeLimitMinutes} phút</span>
                      </div>

                      <div className="toeic-card-actions">
                        {isAvailable ? (
                          <Link
                            href={`/toeic/${test.id}`}
                            className="club-btn"
                            data-intent="primary"
                            style={{ width: '100%', justifyContent: 'center' }}
                          >
                            <Play size={16} />
                            <span>{hasDraft ? 'Tiếp tục làm dở' : 'Vào phòng thi'}</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="club-btn"
                            data-intent="secondary"
                            style={{ width: '100%', justifyContent: 'center', opacity: 0.6 }}
                          >
                            Sắp ra mắt
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <HistoryPagination current={currentTestPage} pages={totalTestPages} onPage={setTestPage} />
            </>
          )}
        </div>
      )}

      {/* Tab 2: Part Practice */}
      {activeTab === 'parts' && (
        <div className="toeic-part-grid">
          {PART_DESCRIPTIONS.map(p => (
            <div key={p.part} className="toeic-part-card">
              <div>
                <div className="toeic-part-header">
                  <span className="toeic-part-number">Part {p.part}</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {p.type === 'listening' ? <Headphones size={14} /> : <BookOpen size={14} />}
                    {p.type === 'listening' ? 'Listening' : 'Reading'}
                  </span>
                </div>
                <h4 className="toeic-part-name">{p.name}</h4>
                <p className="toeic-part-desc">{p.desc}</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{p.count} câu hỏi</span>
                <Link
                  href={`/toeic/ets-2024-test-01/exam?mode=part&part=${p.part}`}
                  className="club-btn"
                  data-intent="secondary"
                  style={{ fontSize: 13, padding: '6px 14px' }}
                >
                  <span>Luyện Part này</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: History */}
      {activeTab === 'history' && (
        <div>
          {/* History Mode Filter Pills */}
          <div className="toeic-filter-pills" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className={`toeic-filter-pill ${historyFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('all');
                setHistoryPage(1);
              }}
            >
              Tất cả ({history.length})
            </button>
            <button
              type="button"
              className={`toeic-filter-pill ${historyFilter === 'full' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('full');
                setHistoryPage(1);
              }}
            >
              🎓 Thi thử Full Test ({fullExamHistory.length})
            </button>
            <button
              type="button"
              className={`toeic-filter-pill ${historyFilter === 'part' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('part');
                setHistoryPage(1);
              }}
            >
              🎯 Luyện tập theo Part ({partPracticeHistory.length})
            </button>
          </div>

          {history.length > 0 ? (
            <HistoryFilters
              expanded={history.length > 8 || Boolean(historyQuery.trim())}
              panel
              query={historyQuery}
              onQuery={(val) => {
                setHistoryQuery(val);
                setHistoryPage(1);
              }}
              searchLabel="Tìm lịch sử làm bài TOEIC"
              placeholder="Tìm tên đề thi hoặc Part (VD: Part 5, ETS)..."
              active={Boolean(historyQuery.trim())}
            />
          ) : null}

          {displayedHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--muted)' }}>
              <History size={48} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ fontSize: 16, fontWeight: 700 }}>
                {history.length === 0 ? 'Chưa có bản ghi nào trong mục này' : 'Không tìm thấy lịch sử khớp bộ lọc'}
              </p>
              <p style={{ fontSize: 14 }}>
                {history.length === 0
                  ? 'Hãy chọn một đề thi hoặc luyện một Part để bắt đầu nhé!'
                  : 'Thử đổi từ khóa hoặc đặt lại bộ lọc để xem toàn bộ lịch sử.'}
              </p>
              {history.length > 0 && (Boolean(historyQuery.trim()) || historyFilter !== 'all') ? (
                <button
                  type="button"
                  className="club-btn"
                  data-intent="secondary"
                  style={{ margin: '12px auto 0' }}
                  onClick={() => {
                    setHistoryQuery('');
                    setHistoryFilter('all');
                    setHistoryPage(1);
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Xem tất cả ({history.length} bản ghi)</span>
                </button>
              ) : null}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 13, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                Hiển thị {pagedHistory.length}/{displayedHistory.length} kết quả · Trang {currentHistoryPage}/
                {totalHistoryPages}
              </div>
              {pagedHistory.map(attempt => {
                const isPartMode = attempt.mode === 'part';
                const dateStr = new Date(attempt.completedAt).toLocaleDateString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                const partNum = attempt.selectedPart || 1;
                const pStat = attempt.partStats ? attempt.partStats[partNum] : null;

                return (
                  <div key={attempt.id} className="toeic-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className={`toeic-tag-badge ${isPartMode ? 'mock' : 'official'}`}>
                          {isPartMode ? `🎯 Luyện tập Part ${partNum}` : '🎓 Thi thử Full Test'}
                        </span>
                        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>{attempt.testTitle}</span>
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                        Hoàn thành: {dateStr} • Thời gian làm: {Math.round(attempt.timeSpentSeconds / 60)} phút
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ textAlign: 'right' }}>
                        {isPartMode ? (
                          <>
                            <span style={{ fontSize: 22, fontWeight: 900, color: 'var(--accent)' }}>
                              {pStat ? `${pStat.correct}/${pStat.total}` : `${attempt.score.listeningRaw + attempt.score.readingRaw} câu`}
                            </span>
                            <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>
                              Đúng {pStat ? `${pStat.percentage}%` : ''} • Luyện kỹ năng
                            </span>
                          </>
                        ) : (
                          <>
                            <span style={{ fontSize: 24, fontWeight: 900, color: 'var(--accent)' }}>
                              {attempt.score.totalScaled}
                              <span style={{ fontSize: 14, color: 'var(--muted)' }}>/990</span>
                            </span>
                            <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>
                              LC: {attempt.score.listeningScaled} | RC: {attempt.score.readingScaled}
                            </span>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/toeic/${attempt.testId}/result/${attempt.id}`}
                        className="club-btn"
                        data-intent="secondary"
                        style={{ padding: '8px 16px', fontSize: 14 }}
                      >
                        <span>Xem chi tiết</span>
                        <ChevronRight size={15} />
                      </Link>
                    </div>
                  </div>
                );
              })}
              <HistoryPagination
                current={currentHistoryPage}
                pages={totalHistoryPages}
                onPage={setHistoryPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
