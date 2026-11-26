'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Play,
} from 'lucide-react';
import { IELTS_MOCK_CATALOG } from '@/data/ielts/catalog';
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
    desc: 'Luyện Part 1–4, Map Labelling, Form Completion, kiểm soát giới hạn từ & giọng UK/AU/US.',
    meta: '4 Parts · Audio + Transcript song ngữ',
    icon: Headphones,
  },
  {
    href: '/ielts/speaking',
    title: 'IELTS Speaking',
    desc: 'Luyện Part 1–2–3, Cue Card 1 phút chuẩn bị + ghi chú, thu âm và chấm 4 tiêu chí.',
    meta: '3 Parts · Cue Cards 2024–2026',
    icon: Mic,
  },
  {
    href: '/ielts/reading',
    title: 'IELTS Reading',
    desc: 'Giao diện Split-Screen CD-IELTS, Highlight + Sticky Note, 9 dạng câu hỏi & Định vị dẫn chứng.',
    meta: 'Academic · 9 dạng câu hỏi chuẩn',
    icon: BookOpen,
  },
  {
    href: '/ielts/writing',
    title: 'IELTS Writing',
    desc: 'Task 1 (Biểu đồ/Map/Process SVG) & Task 2 (Essays), Live Word Count, chấm & sửa từng câu.',
    meta: 'Task 1 & Task 2 · Bài mẫu Band 8.0+',
    icon: PenTool,
  },
];

export default function IeltsDashboard() {
  const [targetBand, setTarget] = useState<number>(7.0);
  const [history, setHistory] = useState<IeltsAttempt[]>([]);
  const [drafts, setDrafts] = useState<IeltsDraft[]>([]);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'mock' | 'skill_drill'>('all');

  useEffect(() => {
    setTarget(getIeltsTargetBand());
    setHistory(getIeltsHistory());
    setDrafts(listIeltsDrafts());
    void ensureIeltsCloudSynced().then(() => {
      setHistory(getIeltsHistory());
    });
  }, []);

  const summary = getIeltsSkillSummary(history);
  const filteredHistory = history.filter((item) =>
    historyFilter === 'all' ? true : item.kind === historyFilter
  );
  const latestDraft = drafts[0] ?? null;

  const handleSelectTarget = (band: number) => {
    setTarget(band);
    setIeltsTargetBand(band);
  };

  return (
    <div className="ielts-shell">
      <section className="ielts-hero">
        <div className="ielts-hero-copy">
          <span className="ielts-hero-eyebrow">IELTS Academic · Computer-Delivered</span>
          <h1 className="ielts-hero-title">Học &amp; Luyện Thi IELTS Toàn Diện</h1>
          <p className="ielts-hero-desc">
            Luyện chuyên sâu từng kỹ năng Nghe – Nói – Đọc – Viết và thi thử đủ 4 kỹ năng chuẩn
            IDP / British Council trên máy tính.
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

      <section aria-label="Lịch sử hoạt động IELTS">
        <div className="ielts-section-head" style={{ marginBottom: 12 }}>
          <h2 className="ielts-section-title">Lịch Sử Hoạt Động Gần Đây</h2>
          <div className="ielts-pill-row">
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'all' ? 'active' : ''}`}
              onClick={() => setHistoryFilter('all')}
            >
              Tất cả ({history.length})
            </button>
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'mock' ? 'active' : ''}`}
              onClick={() => setHistoryFilter('mock')}
            >
              Thi thử Full Mock
            </button>
            <button
              type="button"
              className={`ielts-pill ${historyFilter === 'skill_drill' ? 'active' : ''}`}
              onClick={() => setHistoryFilter('skill_drill')}
            >
              Luyện 4 kỹ năng
            </button>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="ielts-band-card">
            <span style={{ fontSize: 14, color: 'var(--muted)' }}>
              Chưa có bài làm IELTS nào. Hãy chọn một kỹ năng hoặc đề thi thử ở trên để bắt đầu!
            </span>
          </div>
        ) : (
          <div className="ielts-history-list">
            {filteredHistory.slice(0, 10).map((item) => (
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
        )}
      </section>
    </div>
  );
}
