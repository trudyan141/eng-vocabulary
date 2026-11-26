'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookX,
  Compass,
  Download,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
import { IELTS_MOCK_CATALOG } from '@/data/ielts/catalog';
import { IELTS_ROADMAP_STAGES } from '@/data/ielts/roadmap';
import {
  exportIeltsBackupJson,
  getCumulativeQuestionTypeRadar,
  getIeltsMistakes,
} from '@/lib/ielts/mistakes';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import { getIeltsRoadmapProgress } from '@/lib/ielts/roadmap-storage';
import {
  ensureIeltsCloudSynced,
  getIeltsHistory,
  getIeltsSkillSummary,
  getIeltsTargetBand,
  listIeltsDrafts,
  setIeltsTargetBand,
} from '@/lib/ielts/storage';
import type { IeltsAttempt, IeltsDraft } from '@/types/ielts';
import IeltsFormatGuide from './IeltsFormatGuide';

const TARGET_OPTIONS = [6.5, 7.0, 7.5, 8.0, 8.5];

const SKILL_CARDS = [
  {
    href: '/ielts/listening',
    title: 'IELTS Listening',
    desc: 'Luyện Part 1–4, Map Labelling, Form Completion với giọng đọc bản xứ UK/AU/US tự động đồng bộ transcript.',
    meta: '5 Parts · Audio ẩn tự phát + Transcript song ngữ',
    icon: Headphones,
  },
  {
    href: '/ielts/speaking',
    title: 'IELTS Speaking',
    desc: 'Luyện Part 1–2–3, Cue Card 1 phút chuẩn bị + Kho Câu Chuyện Cá Nhân, thu âm & chấm AI.',
    meta: '18 chủ đề & Cue Cards 2025–2026',
    icon: Mic,
  },
  {
    href: '/ielts/reading',
    title: 'IELTS Reading',
    desc: 'Giao diện Split-Screen CD-IELTS, Highlight + Note, Paraphrase Gym & Định vị dẫn chứng.',
    meta: '6 bài đọc (~67 câu) · 9 dạng bài',
    icon: BookOpen,
  },
  {
    href: '/ielts/writing',
    title: 'IELTS Writing',
    desc: 'Task 1 (SVG Charts/Map/Process) & Task 2 Actual, Công thức Thầy Simon, chấm & sửa từng câu.',
    meta: '8 đề chuẩn · Bài mẫu Band 8.0+',
    icon: PenTool,
  },
];

export default function IeltsDashboard() {
  const [targetBand, setTarget] = useState<number>(7.0);
  const [history, setHistory] = useState<IeltsAttempt[]>([]);
  const [drafts, setDrafts] = useState<IeltsDraft[]>([]);
  const [pendingMistakes, setPendingMistakes] = useState<number>(0);
  const [roadmapPct, setRoadmapPct] = useState<number>(0);
  const [roadmapStageLabel, setRoadmapStageLabel] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'mock' | 'skill_drill'>('all');
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyPage, setHistoryPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setTarget(getIeltsTargetBand());
      setHistory(getIeltsHistory());
      setDrafts(listIeltsDrafts());
      setPendingMistakes(getIeltsMistakes().filter((m) => !m.resolved).length);
      const rp = getIeltsRoadmapProgress();
      const totalTasks = IELTS_ROADMAP_STAGES.reduce((acc, s) => acc + s.tasks.length, 0);
      setRoadmapPct(totalTasks > 0 ? Math.round((rp.completedTaskIds.length / totalTasks) * 100) : 0);
      if (rp.startingStage) {
        setRoadmapStageLabel(
          IELTS_ROADMAP_STAGES.find((s) => s.id === rp.startingStage)?.badge ?? null
        );
      }

      void ensureIeltsCloudSynced().then(() => {
        if (!cancelled) setHistory(getIeltsHistory());
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const summary = getIeltsSkillSummary(history);
  const radar = getCumulativeQuestionTypeRadar(history);
  const hqNorm = normalizeSearchText(historyQuery.trim());
  const filteredHistory = history.filter((item) => {
    if (historyFilter !== 'all' && item.kind !== historyFilter) return false;
    if (hqNorm) {
      const hay = normalizeSearchText(`${item.testTitle} ${item.scope} ${item.kind}`);
      if (!hay.includes(hqNorm)) return false;
    }
    return true;
  });
  const {
    pageItems: pagedHistory,
    currentPage: historyCurrentPage,
    totalPages: historyTotalPages,
  } = paginateItems(filteredHistory, historyPage, 8);
  const latestDraft = drafts[0] ?? null;

  const handleSelectTarget = (band: number) => {
    setTarget(band);
    setIeltsTargetBand(band);
  };

  const handleDownloadBackup = () => {
    const json = exportIeltsBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ielts-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ielts-shell">
      <section className="ielts-hero">
        <div className="ielts-hero-copy">
          <span className="ielts-hero-eyebrow">IELTS Academic · Computer-Delivered</span>
          <h1 className="ielts-hero-title">Học &amp; Luyện Thi IELTS Toàn Diện</h1>
          <p className="ielts-hero-desc">
            Có lộ trình từ con số 0 cho người mới bắt đầu, Sổ Lỗi Sai tự động, luyện 4 kỹ năng
            Nghe – Nói – Đọc – Viết và thi thử chuẩn Computer-Delivered IELTS.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
          <IeltsFormatGuide guideKey="mock" buttonLabel="Format kỳ thi IELTS" />
          <div className="ielts-target-wrap">
            <span className="ielts-target-label">Mục tiêu Band Score của bạn</span>
            <div className="ielts-pill-row" role="group" aria-label="Chọn mục tiêu Band Score">
              {TARGET_OPTIONS.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`ielts-pill ${targetBand === b ? 'active' : ''}`}
                  onClick={() => handleSelectTarget(b)}
                  aria-pressed={targetBand === b}
                >
                  {b.toFixed(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ielts-band-strip" aria-label="Thống kê Band Score">
        <div className="ielts-band-card overall">
          <span className="ielts-band-card-label">Overall Band Ước Tính</span>
          <span className="ielts-band-card-value">
            {summary.overallBand !== null ? summary.overallBand.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">Mục tiêu: {targetBand.toFixed(1)}</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Listening</span>
          <span className="ielts-band-card-value">
            {summary.skills.listening !== null ? summary.skills.listening.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">40 câu / 32 phút</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Reading</span>
          <span className="ielts-band-card-value">
            {summary.skills.reading !== null ? summary.skills.reading.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">40 câu / 60 phút</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Writing</span>
          <span className="ielts-band-card-value">
            {summary.skills.writing !== null ? summary.skills.writing.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">Task 1 &amp; 2 / 60 phút</span>
        </div>
        <div className="ielts-band-card">
          <span className="ielts-band-card-label">Speaking</span>
          <span className="ielts-band-card-value">
            {summary.skills.speaking !== null ? summary.skills.speaking.toFixed(1) : '—'}
          </span>
          <span className="ielts-band-card-sub">Parts 1–3 / 14 phút</span>
        </div>
      </section>

      {/* Prominent Onboarding Cards: Zero-to-Band Roadmap & Mistake Book */}
      <section className="ielts-pillars-grid" aria-label="Lộ trình người mới và Sổ Lỗi Sai">
        <Link
          href="/ielts/roadmap"
          className="ielts-pillar-card"
          style={{ borderColor: 'var(--accent)' }}
        >
          <div className="ielts-pillar-top">
            <div className="ielts-pillar-icon">
              <Compass size={22} />
            </div>
            <div>
              <h2 className="ielts-pillar-title">
                Mới học IELTS từ con số 0? Lộ trình 4 Chặng
              </h2>
              <p className="ielts-pillar-desc">
                Có bài Test Xếp Lớp 5 phút (rút ngẫu nhiên từ 120 câu), học IPA + 6 Ngữ pháp gốc
                bằng tiếng Việt và từ vựng cốt lõi theo chuẩn British Council / IDP.
              </p>
            </div>
          </div>
          <div className="ielts-pillar-foot">
            <span style={{ color: 'var(--muted)', fontWeight: 700 }}>
              {roadmapStageLabel ? `${roadmapStageLabel} · Hoàn thành ${roadmapPct}%` : `Chưa xếp lớp · ${roadmapPct}% hoàn thành`}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Mở Lộ Trình <ArrowRight size={15} />
            </span>
          </div>
        </Link>

        <Link href="/ielts/mistakes" className="ielts-pillar-card">
          <div className="ielts-pillar-top">
            <div className="ielts-pillar-icon">
              <BookX size={22} />
            </div>
            <div>
              <h2 className="ielts-pillar-title">Sổ Tay Lỗi Sai Thông Minh (Mistake Book)</h2>
              <p className="ielts-pillar-desc">
                Tự động gom câu Reading &amp; Listening làm sai, phân loại bẫy (Distractor, TFNG/NG,
                Paraphrase) và làm lại tới khi nắm chắc.
              </p>
            </div>
          </div>
          <div className="ielts-pillar-foot">
            <span style={{ color: pendingMistakes > 0 ? 'var(--warning)' : 'var(--muted)', fontWeight: 700 }}>
              {pendingMistakes > 0 ? `${pendingMistakes} câu đang chờ ôn lại` : 'Chưa có câu sai cần ôn'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Mở Sổ Lỗi Sai <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      </section>

      <section className="ielts-resume-banner" aria-label="Kho bài luyện AI theo kỹ năng">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="ielts-pillar-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <strong style={{ fontSize: 15 }}>Kho Bài Luyện AI Theo Kỹ Năng (Lưu &amp; Làm Lại Trên Server)</strong>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              Tạo bài tập Skimming/Scanning, TFNG, Paraphrase, Listening Bẫy, Writing Overview, Speaking PEEL và lưu lại làm nhiều lần không cần gọi AI lại.
            </div>
          </div>
        </div>
        <Link href="/ielts/ai-drills" data-intent="primary" className="club-btn">
          <Sparkles size={15} />
          <span>Mở Kho Bài Luyện AI</span>
          <ArrowRight size={15} />
        </Link>
      </section>

      {latestDraft ? (
        <section className="ielts-resume-banner" aria-label="Bài làm dở">
          <div>
            <strong style={{ fontSize: 15 }}>Đang làm dở: {latestDraft.testTitle || latestDraft.testId}</strong>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              Phần hiện tại: {latestDraft.currentSection.toUpperCase()} · Đã tự động lưu nháp
            </div>
          </div>
          <Link
            href={
              latestDraft.kind === 'mock'
                ? `/ielts/mock/${latestDraft.testId}/exam`
                : `/ielts/${latestDraft.currentSection}`
            }
            data-intent="primary"
            className="club-btn"
          >
            <Play size={16} />
            <span>Tiếp tục làm bài</span>
          </Link>
        </section>
      ) : null}

      <section aria-label="4 Kỹ năng IELTS">
        <div className="ielts-section-head" style={{ marginBottom: 12 }}>
          <h2 className="ielts-section-title">Luyện 4 Kỹ Năng Chuyên Sâu</h2>
        </div>
        <div className="ielts-pillars-grid">
          {SKILL_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.href} href={card.href} className="ielts-pillar-card">
                <div className="ielts-pillar-top">
                  <div className="ielts-pillar-icon">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="ielts-pillar-title">{card.title}</h3>
                    <p className="ielts-pillar-desc">{card.desc}</p>
                  </div>
                </div>
                <div className="ielts-pillar-foot">
                  <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{card.meta}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Vào luyện tập <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="ielts-mock-hub-card" aria-label="Thi thử IELTS Online">
        <div className="ielts-section-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ielts-pillar-icon">
              <GraduationCap size={22} />
            </div>
            <div>
              <h2 className="ielts-section-title">Phòng Thi Thử IELTS Online (Đề 2023–2026)</h2>
              <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                Thi thử đủ 4 kỹ năng (Listening → Reading → Writing → Speaking) hoặc chọn trọn vẹn 1 kỹ năng.
              </p>
            </div>
          </div>
          <Link href="/ielts/mock" data-intent="primary" className="club-btn">
            <span>Mở Kho Đề Thi Thử</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="ielts-mock-quick-grid">
          {IELTS_MOCK_CATALOG.slice(0, 3).map((item) => (
            <Link key={item.id} href={`/ielts/mock/${item.id}`} className="ielts-mock-mini">
              <div>
                <span className="ielts-badge">{item.badgeLabel}</span>
                <h3 style={{ margin: '8px 0 4px', fontSize: 15, fontWeight: 800 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
                  {item.description}
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                Vào phòng chuẩn bị <ArrowRight size={14} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {radar.length > 0 ? (
        <section className="ielts-q-group" aria-label="Radar Điểm Yếu Theo Dạng Câu Hỏi">
          <h2 className="ielts-section-title">Phân Tích Điểm Yếu Theo Dạng Câu Hỏi</h2>
          <div className="ielts-picker-grid">
            {radar.map((item) => (
              <div key={item.type} className="ielts-q-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800 }}>
                  <span>{item.type.toUpperCase()}</span>
                  <span style={{ color: item.percentage >= 75 ? 'var(--success)' : 'var(--warning)' }}>
                    {item.correct}/{item.total} ({item.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section aria-label="Lịch sử hoạt động IELTS">
        <div className="ielts-section-head" style={{ marginBottom: 12 }}>
          <h2 className="ielts-section-title">Lịch sử làm bài IELTS</h2>
          <div className="ielts-pill-row">
            <button
              type="button"
              className="ielts-pill"
              onClick={handleDownloadBackup}
              title="Sao lưu lịch sử và lỗi sai dạng JSON (không chứa API key)"
            >
              <Download size={13} style={{ display: 'inline', marginRight: 4 }} />
              Sao lưu JSON
            </button>
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('all');
                setHistoryPage(1);
              }}
            >
              Tất cả ({history.length})
            </button>
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'mock' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('mock');
                setHistoryPage(1);
              }}
            >
              Thi thử Full Mock
            </button>
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'skill_drill' ? 'active' : ''}`}
              onClick={() => {
                setHistoryFilter('skill_drill');
                setHistoryPage(1);
              }}
            >
              Luyện 4 kỹ năng
            </button>
          </div>
        </div>

        {history.length > 0 ? (
          <HistoryFilters
            expanded={history.length > 8 || Boolean(hqNorm)}
            panel
            query={historyQuery}
            onQuery={(val) => {
              setHistoryQuery(val);
              setHistoryPage(1);
            }}
            searchLabel="Tìm bài đã làm"
            placeholder="Tìm theo tên đề thi thử hoặc kỹ năng (reading, speaking)..."
            active={Boolean(hqNorm)}
          />
        ) : null}

        {filteredHistory.length === 0 ? (
          <div className="ielts-empty-state">
            <strong style={{ fontSize: 15 }}>
              {history.length === 0
                ? 'Chưa có bài làm IELTS nào'
                : 'Không tìm thấy bài làm nào khớp bộ lọc'}
            </strong>
            <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>
              {history.length === 0
                ? 'Nếu bạn mới bắt đầu, hãy mở Lộ trình Từ Con Số 0 ở trên!'
                : 'Thử bỏ từ khóa hoặc chọn Tất cả để xem lại toàn bộ lịch sử.'}
            </span>
            {history.length > 0 && (Boolean(hqNorm) || historyFilter !== 'all') ? (
              <button
                type="button"
                className="ielts-pill"
                onClick={() => {
                  setHistoryQuery('');
                  setHistoryFilter('all');
                  setHistoryPage(1);
                }}
              >
                <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
                Xem tất cả ({history.length} bài)
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="ielts-list-meta" style={{ marginBottom: 8 }}>
              <span>
                Hiển thị {pagedHistory.length}/{filteredHistory.length} bài · Trang {historyCurrentPage}/
                {historyTotalPages}
              </span>
            </div>
            <div className="ielts-history-list">
              {pagedHistory.map((item) => (
                <div key={item.id} className="ielts-history-row">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{item.testTitle}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {new Date(item.completedAt).toLocaleString('vi-VN')} ·{' '}
                      {item.kind === 'mock' ? 'Thi thử' : `Luyện ${item.scope.toUpperCase()}`}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="ielts-badge">
                      Band {item.scores.overallBand ? item.scores.overallBand.toFixed(1) : '—'}
                    </span>
                    {item.kind === 'mock' ? (
                      <Link
                        href={`/ielts/mock/${item.testId}/result/${item.id}`}
                        data-intent="secondary"
                        className="club-btn"
                      >
                        Xem kết quả
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
            <HistoryPagination
              current={historyCurrentPage}
              pages={historyTotalPages}
              onPage={setHistoryPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
