'use client';

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Clock, HelpCircle, X } from 'lucide-react';
import { IELTS_FORMAT_GUIDES, type IeltsGuideKey } from '@/data/ielts/format-guides';

interface IeltsFormatGuideProps {
  guideKey: IeltsGuideKey;
  buttonLabel?: string;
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
              <ul className="ielts-guide-list">
                {spec.sections.map((sec) => (
                  <li key={sec.label}>
                    <strong>{sec.label}:</strong> {sec.detail}
                  </li>
                ))}
              </ul>
            </div>

            <div className="ielts-guide-block">
              <h4>Quy tắc & Lỗi hay mất điểm</h4>
              <ul className="ielts-guide-list">
                {spec.rulesAndPitfalls.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="ielts-guide-block">
              <h4>Mẹo làm bài hiệu quả</h4>
              <ul className="ielts-guide-list">
                {spec.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
