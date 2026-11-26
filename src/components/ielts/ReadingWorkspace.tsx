'use client';

import { Fragment, useRef, useState } from 'react';
import { Highlighter, StickyNote, Trash2 } from 'lucide-react';
import type {
  IeltsAnswerValue,
  IeltsHighlight,
  IeltsHighlightColor,
  IeltsQuestion,
  IeltsReadingPassage,
} from '@/types/ielts';
import QuestionRenderer from './QuestionRenderer';

function createHighlightEntry(
  passageId: string,
  paragraphLabel: string,
  quote: string,
  color: IeltsHighlightColor,
  note: string
): IeltsHighlight {
  const uid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 8);
  const now = Date.now();
  return {
    id: `hl-${now}-${uid}`,
    passageId,
    paragraphLabel,
    quote: quote.slice(0, 180),
    color,
    note: note.trim() || undefined,
    createdAt: now,
  };
}

interface ReadingWorkspaceProps {
  passage: IeltsReadingPassage;
  passageScopeId?: string;
  answers: Record<number, IeltsAnswerValue>;
  flags?: Record<string, boolean>;
  highlights: IeltsHighlight[];
  strictMode?: boolean;
  reviewMode?: boolean;
  onChangeAnswer: (questionNumber: number, value: IeltsAnswerValue) => void;
  onToggleFlag?: (flagKey: string) => void;
  onAddHighlight: (h: IeltsHighlight) => void;
  onRemoveHighlight: (id: string) => void;
  onClearHighlights: () => void;
}

type FontScale = 'sm' | 'md' | 'lg';
const FONT_SIZE_PX: Record<FontScale, number> = { sm: 14, md: 16, lg: 18 };

function renderParagraphWithMarks(
  text: string,
  highlights: IeltsHighlight[],
  evidenceQuote?: string
) {
  const ranges: { start: number; end: number; kind: 'evidence' | IeltsHighlightColor }[] = [];

  for (const h of highlights) {
    const idx = text.indexOf(h.quote);
    if (idx !== -1) {
      ranges.push({ start: idx, end: idx + h.quote.length, kind: h.color });
    }
  }

  if (evidenceQuote) {
    const eIdx = text.indexOf(evidenceQuote);
    if (eIdx !== -1) {
      ranges.push({ start: eIdx, end: eIdx + evidenceQuote.length, kind: 'evidence' });
    }
  }

  if (ranges.length === 0) return text;

  ranges.sort((a, b) => a.start - b.start);
  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (r.start < cursor) continue;
    if (r.start > cursor) {
      nodes.push(<Fragment key={`t-${i}`}>{text.slice(cursor, r.start)}</Fragment>);
    }
    const cls =
      r.kind === 'evidence'
        ? 'ielts-evidence-mark'
        : r.kind === 'yellow'
        ? 'ielts-hl-yellow'
        : r.kind === 'blue'
        ? 'ielts-hl-blue'
        : 'ielts-hl-pink';
    nodes.push(
      <mark key={`m-${i}`} className={cls}>
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  }
  if (cursor < text.length) {
    nodes.push(<Fragment key="t-end">{text.slice(cursor)}</Fragment>);
  }
  return nodes;
}

export default function ReadingWorkspace({
  passage,
  passageScopeId,
  answers,
  flags,
  highlights,
  strictMode = false,
  reviewMode = false,
  onChangeAnswer,
  onToggleFlag,
  onAddHighlight,
  onRemoveHighlight,
  onClearHighlights,
}: ReadingWorkspaceProps) {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [activeColor, setActiveColor] = useState<IeltsHighlightColor>('yellow');
  const [highlighterOn, setHighlighterOn] = useState<boolean>(true);
  const [noteDraft, setNoteDraft] = useState('');
  const [activeEvidence, setActiveEvidence] = useState<{
    paragraph: string;
    quote: string;
  } | null>(null);
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage');
  const passagePaneRef = useRef<HTMLDivElement>(null);

  const passageId = passageScopeId || `passage-${passage.passageNumber}`;
  const passageHighlights = highlights.filter((h) => h.passageId === passageId);

  const handleMouseUpOnPara = (paragraphLabel: string) => {
    if (!highlighterOn) return;
    const sel = window.getSelection();
    const selectedText = sel?.toString().trim() ?? '';
    if (selectedText.length < 3) return;
    onAddHighlight(createHighlightEntry(passageId, paragraphLabel, selectedText, activeColor, noteDraft));
    if (noteDraft.trim()) setNoteDraft('');
    sel?.removeAllRanges();
  };

  const handleLocateEvidence = (q: IeltsQuestion) => {
    if (!q.evidenceParagraph || !q.evidenceQuote) return;
    setActiveEvidence({ paragraph: q.evidenceParagraph, quote: q.evidenceQuote });
    setMobileTab('passage');
    const target = document.getElementById(`ielts-para-${passage.passageNumber}-${q.evidenceParagraph}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="ielts-mobile-tabs" role="tablist">
        <button
          type="button"
          className={`ielts-pill ${mobileTab === 'passage' ? 'active' : ''}`}
          onClick={() => setMobileTab('passage')}
        >
          Bài đọc
        </button>
        <button
          type="button"
          className={`ielts-pill ${mobileTab === 'questions' ? 'active' : ''}`}
          onClick={() => setMobileTab('questions')}
        >
          Câu hỏi
        </button>
      </div>

      <div className="ielts-split-shell">
        <div
          ref={passagePaneRef}
          className={`ielts-pane ${mobileTab !== 'passage' ? 'mobile-hidden' : ''}`}
          data-word-lookup-ignore={strictMode && !reviewMode ? 'true' : undefined}
        >
          <div className="ielts-pane-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`ielts-pill ${highlighterOn ? 'active' : ''}`}
                onClick={() => setHighlighterOn((v) => !v)}
                title="Bật/tắt bôi màu khi quét chọn chữ"
              >
                <Highlighter size={14} style={{ display: 'inline', marginRight: 4 }} />
                Highlight
              </button>
              {(['yellow', 'blue', 'pink'] as IeltsHighlightColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Màu ${c}`}
                  className={`ielts-pill ${activeColor === c ? 'active' : ''}`}
                  onClick={() => {
                    setActiveColor(c);
                    setHighlighterOn(true);
                  }}
                >
                  {c === 'yellow' ? 'Vàng' : c === 'blue' ? 'Xanh' : 'Hồng'}
                </button>
              ))}
              {passageHighlights.length > 0 ? (
                <button type="button" className="ielts-pill" onClick={onClearHighlights}>
                  <Trash2 size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Xóa ({passageHighlights.length})
                </button>
              ) : null}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {(['sm', 'md', 'lg'] as FontScale[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`ielts-pill ${fontScale === sz ? 'active' : ''}`}
                  onClick={() => setFontScale(sz)}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                </button>
              ))}
            </div>
          </div>

          {highlighterOn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <StickyNote size={15} color="var(--muted)" />
              <input
                type="text"
                className="ielts-text-input"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Ghi chú kèm highlight (tuỳ chọn, nhập rồi quét chọn chữ)..."
                style={{ fontSize: 12, padding: '6px 10px' }}
              />
            </div>
          ) : null}

          <div>
            <span className="ielts-badge">{passage.topic}</span>
            <h2 style={{ margin: '8px 0 4px', fontSize: 20, fontWeight: 900 }}>{passage.title}</h2>
            {passage.subtitle ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', fontStyle: 'italic' }}>
                {passage.subtitle}
              </p>
            ) : null}
          </div>

          <div className="ielts-passage-body" style={{ fontSize: FONT_SIZE_PX[fontScale] }}>
            {passage.paragraphs.map((p) => {
              const paraHighlights = passageHighlights.filter((h) => h.paragraphLabel === p.label);
              const evidenceQuote =
                activeEvidence?.paragraph === p.label ? activeEvidence.quote : undefined;
              return (
                <p
                  key={p.label}
                  id={`ielts-para-${passage.passageNumber}-${p.label}`}
                  className="ielts-passage-para"
                  onMouseUp={() => handleMouseUpOnPara(p.label)}
                >
                  <span className="ielts-para-label">[{p.label}]</span>
                  {renderParagraphWithMarks(p.text, paraHighlights, evidenceQuote)}
                </p>
              );
            })}
          </div>

          {passageHighlights.some((h) => h.note) ? (
            <div className="ielts-notes-strip">
              <strong style={{ fontSize: 12 }}>Sticky Notes của bạn:</strong>
              {passageHighlights
                .filter((h) => h.note)
                .map((h) => (
                  <div key={h.id} className="ielts-note-chip">
                    <div>
                      <strong>[{h.paragraphLabel}] “{h.quote.slice(0, 40)}…”</strong>
                      <div style={{ color: 'var(--muted)' }}>{h.note}</div>
                    </div>
                    <button
                      type="button"
                      className="ielts-pill"
                      onClick={() => onRemoveHighlight(h.id)}
                      aria-label="Xóa ghi chú"
                    >
                      ×
                    </button>
                  </div>
                ))}
            </div>
          ) : null}
        </div>

        <div className={`ielts-pane ${mobileTab !== 'questions' ? 'mobile-hidden' : ''}`}>
          {passage.groups.map((group) => (
            <QuestionRenderer
              key={group.id}
              group={group}
              answers={answers}
              flags={flags}
              flagPrefix="reading"
              reviewMode={reviewMode}
              onChangeAnswer={onChangeAnswer}
              onToggleFlag={onToggleFlag}
              onLocateEvidence={handleLocateEvidence}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
