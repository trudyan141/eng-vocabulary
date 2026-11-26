'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Clock, HelpCircle, Sparkles, X } from 'lucide-react';
import { IELTS_FORMAT_GUIDES, type IeltsGuideKey } from '@/data/ielts/format-guides';

interface IeltsFormatGuideProps {
  guideKey: IeltsGuideKey;
  buttonLabel?: string;
}

function renderTagLine(line: string) {
  const idx = line.indexOf(':');
  if (idx > 0 && idx <= 34) {
    return (
      <li key={line} className="ielts-rule-item">
        <span className="ielts-rule-tag">{line.slice(0, idx).trim()}</span>
        <span>{line.slice(idx + 1).trim()}</span>
      </li>
    );
  }
  return (
    <li key={line} className="ielts-rule-item">
      <span>• {line}</span>
    </li>
  );
}

export default function IeltsFormatGuide({
  guideKey,
  buttonLabel = 'Format & Mẹo thi',
}: IeltsFormatGuideProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const spec = IELTS_FORMAT_GUIDES[guideKey];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-intent="secondary"
        className="club-btn"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <HelpCircle size={16} />
        <span>{buttonLabel}</span>
      </button>

      {open ? (
        <div
          className="ielts-guide-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            className="ielts-guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`ielts-guide-title-${guideKey}`}
          >
            <div className="ielts-guide-head">
              <div>
                <h3 id={`ielts-guide-title-${guideKey}`} style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>
                  {spec.title}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {spec.subtitle}
                </p>
              </div>
              <button
                type="button"
                className="ielts-pill"
                aria-label="Đóng hướng dẫn"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="ielts-pill-row">
              <span className="ielts-badge">
                <Clock size={12} /> {spec.duration}
              </span>
              <span className="ielts-badge">
                <BookOpen size={12} /> {spec.questionCount}
              </span>
            </div>

            <div className="ielts-guide-block">
              <h4>Cấu trúc các phần thi</h4>
              <ul className="ielts-rule-list">
                {spec.sections.map((sec) => (
                  <li key={sec.label} className="ielts-rule-item">
                    <span className="ielts-formula-chip">{sec.label}</span>
                    <span>{sec.detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ielts-highlight-warn">
              <strong style={{ fontSize: 14, color: 'var(--warning)' }}>
                ⚠ Quy tắc bắt buộc &amp; Bẫy mất điểm
              </strong>
              <ul className="ielts-rule-list">
                {spec.rulesAndPitfalls.map((item) => renderTagLine(item))}
              </ul>
            </div>

            {spec.tips && spec.tips.length > 0 ? (
              <div className="ielts-rule-card">
                <strong style={{ fontSize: 14, color: 'var(--accent)' }}>💡 Mẹo luyện tập hiệu quả</strong>
                <ul className="ielts-rule-list">
                  {spec.tips.map((t) => renderTagLine(t))}
                </ul>
              </div>
            ) : null}

            {spec.glossary.length > 0 ? (
              <div className="ielts-guide-block">
                <h4>Cách Luyện Cụ Thể Từng Kỹ Thuật + Công Cụ Trong App &amp; AI Drill</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {spec.glossary.map((g) => (
                    <div key={g.term} className="ielts-rule-card">
                      <div className="ielts-formula-row">
                        <span className="ielts-formula-chip">{g.term}</span>
                      </div>
                      <div style={{ fontSize: 13.5, color: 'var(--foreground)', lineHeight: 1.55 }}>
                        {g.meaningVi}
                      </div>

                      <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--accent)' }}>
                        Cách luyện 3 bước (Phương pháp chuẩn):
                      </div>
                      <ul className="ielts-rule-list">
                        {g.practiceStepsVi.map((step) => renderTagLine(step))}
                      </ul>

                      <div className="ielts-pill-row" style={{ marginTop: 8 }}>
                        {g.appLinks.map((lnk) => (
                          <Link
                            key={lnk.href}
                            href={lnk.href}
                            className="ielts-pill"
                            onClick={() => setOpen(false)}
                            style={{ textDecoration: 'none' }}
                          >
                            <span>{lnk.label}</span>{' '}
                            <ArrowRight size={11} style={{ display: 'inline', verticalAlign: 'middle' }} />
                          </Link>
                        ))}
                      </div>

                      <div style={{ marginTop: 10 }}>
                        <Link
                          href={`/ielts/ai-drills?skill=${g.aiDrillSkill}`}
                          data-intent="primary"
                          className="club-btn"
                          style={{ width: 'fit-content', minHeight: 34, padding: '6px 12px', fontSize: 12.5, textDecoration: 'none' }}
                          onClick={() => setOpen(false)}
                        >
                          <Sparkles size={14} />
                          <span>Mở Kho Luyện AI · {g.term.split('(')[0].trim()} →</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
