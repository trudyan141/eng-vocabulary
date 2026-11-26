'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, X } from 'lucide-react';
import SpeakerIcon from '@/components/ui/SpeakerIcon';
import { IELTS_CHEAT_SHEETS } from '@/data/ielts/cheat-sheets';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import { DEFAULT_EDGE_VOICE } from '@/lib/edge-voices';

interface IeltsCheatSheetModalProps {
  buttonLabel?: string;
  defaultTabId?: string;
}

export default function IeltsCheatSheetModal({
  buttonLabel = 'Bí kíp & Công thức',
  defaultTabId = 'cs-task1-charts',
}: IeltsCheatSheetModalProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(defaultTabId);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { settings } = useSettings();
  const { speak, isPlaying, isLoading } = useTTS();

  const naturalTts = useMemo(
    () => ({
      ...settings.tts,
      provider: 'edge' as const,
      selectedVoice: settings.tts.selectedVoice || DEFAULT_EDGE_VOICE,
    }),
    [settings.tts]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const active = IELTS_CHEAT_SHEETS.find((c) => c.id === activeId) ?? IELTS_CHEAT_SHEETS[0];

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
        <BookMarked size={16} />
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
          <div className="ielts-guide-dialog" role="dialog" aria-modal="true" aria-label="Bí kíp & Công thức IELTS">
            <div className="ielts-guide-head">
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                  Thư Viện Bí Kíp &amp; Công Thức IELTS (Simon / OpenIELTS)
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                  Tra cứu nhanh cấu trúc bài viết Task 1/2, bị động quy trình và 10 mẫu câu phức Band 7.0+.
                </p>
              </div>
              <button
                type="button"
                className="ielts-pill"
                aria-label="Đóng bí kíp"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="ielts-pill-row">
              {IELTS_CHEAT_SHEETS.map((sheet) => (
                <button
                  key={sheet.id}
                  type="button"
                  className={`ielts-pill ${active.id === sheet.id ? 'active' : ''}`}
                  onClick={() => setActiveId(sheet.id)}
                >
                  {sheet.title.split(':')[0]}
                </button>
              ))}
            </div>

            <div className="ielts-guide-block">
              <h4>{active.title}</h4>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{active.subtitle}</p>

              {active.formulas && active.formulas.length > 0 ? (
                <div className="ielts-formula-row" style={{ marginTop: 4 }}>
                  {active.formulas.map((f) => (
                    <span key={f} className="ielts-formula-chip">
                      {f}
                    </span>
                  ))}
                </div>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
                {active.items.map((item) => (
                  <div key={item.label} className="ielts-rule-card">
                    <strong style={{ fontSize: 14, color: 'var(--accent)' }}>{item.label}</strong>
                    <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{item.detail}</div>

                    {item.lines && item.lines.length > 0 ? (
                      <ul className="ielts-rule-list">
                        {item.lines.map((ln) => (
                          <li key={`${ln.tag}-${ln.text}`} className="ielts-rule-item">
                            <span className="ielts-rule-tag">{ln.tag}</span>
                            <span>{ln.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {item.exampleEn ? (
                      <div className="ielts-fc-example-box">
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                          <div style={{ fontSize: 13, color: 'var(--foreground)', fontWeight: 700, lineHeight: 1.5 }}>
                            “{item.exampleEn}”
                          </div>
                          <SpeakerIcon
                            size="sm"
                            onClick={() => void speak(item.exampleEn!, naturalTts, `cs-${item.label}`)}
                            isPlaying={isPlaying(`cs-${item.label}`)}
                            isLoading={isLoading(`cs-${item.label}`)}
                          />
                        </div>
                        {item.exampleVi ? (
                          <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
                            <strong>Dịch:</strong> {item.exampleVi}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
