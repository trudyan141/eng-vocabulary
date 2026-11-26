'use client';

import { Flag, MapPin, Volume2 } from 'lucide-react';
import { gradeObjectiveQuestion, isWithinWordLimit } from '@/lib/ielts/scoring';
import type { IeltsAnswerValue, IeltsQuestion, IeltsQuestionGroup } from '@/types/ielts';

interface QuestionRendererProps {
  group: IeltsQuestionGroup;
  answers: Record<number, IeltsAnswerValue>;
  flags?: Record<string, boolean>;
  flagPrefix?: string;
  reviewMode?: boolean;
  onChangeAnswer: (questionNumber: number, value: IeltsAnswerValue) => void;
  onToggleFlag?: (flagKey: string) => void;
  onLocateEvidence?: (question: IeltsQuestion) => void;
  onSeekAudio?: (seconds: number) => void;
}

const TFNG_OPTIONS = [
  { key: 'TRUE', text: 'TRUE' },
  { key: 'FALSE', text: 'FALSE' },
  { key: 'NOT GIVEN', text: 'NOT GIVEN' },
];

const YNNG_OPTIONS = [
  { key: 'YES', text: 'YES' },
  { key: 'NO', text: 'NO' },
  { key: 'NOT GIVEN', text: 'NOT GIVEN' },
];

export default function QuestionRenderer({
  group,
  answers,
  flags = {},
  flagPrefix = 'q',
  reviewMode = false,
  onChangeAnswer,
  onToggleFlag,
  onLocateEvidence,
  onSeekAudio,
}: QuestionRendererProps) {
  return (
    <div className="ielts-q-group">
      <div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{group.title}</h3>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 }}>
          {group.instruction}
        </p>
      </div>

      {group.visualSvg ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 12,
            padding: 12,
            overflowX: 'auto',
          }}
          dangerouslySetInnerHTML={{ __html: group.visualSvg }}
        />
      ) : null}

      {group.sharedOptions && group.sharedOptions.length > 0 ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 12,
            padding: '10px 12px',
            fontSize: 13,
          }}
        >
          <strong style={{ display: 'block', marginBottom: 6 }}>Danh sách lựa chọn:</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 6 }}>
            {group.sharedOptions.map((opt) => (
              <div key={opt.key}>
                <strong>{opt.key}.</strong> {opt.text}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {group.questions.map((q) => {
        const val = answers[q.questionNumber];
        const flagKey = `${flagPrefix}:${q.questionNumber}`;
        const isFlagged = Boolean(flags[flagKey]);
        const isCorrect = reviewMode ? gradeObjectiveQuestion(q, val) : undefined;
        const cardState = reviewMode ? (isCorrect ? 'correct' : 'incorrect') : '';

        const textVal = typeof val === 'string' ? val : '';
        const wordCheck =
          (q.type === 'gap_fill' || q.type === 'short_answer' || q.type === 'map_diagram') && textVal.trim()
            ? isWithinWordLimit(textVal, q.maxWords, q.allowNumber ?? true)
            : null;

        return (
          <div key={q.id} id={`ielts-q-${q.questionNumber}`} className={`ielts-q-card ${cardState}`}>
            <div className="ielts-q-head">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span className="ielts-q-num">{q.questionNumber}</span>
                <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.45 }}>{q.prompt}</span>
              </div>
              {onToggleFlag && !reviewMode ? (
                <button
                  type="button"
                  className={`ielts-pill ${isFlagged ? 'active' : ''}`}
                  aria-label={`Đánh dấu câu ${q.questionNumber}`}
                  aria-pressed={isFlagged}
                  onClick={() => onToggleFlag(flagKey)}
                  style={{ padding: '4px 8px', flexShrink: 0 }}
                >
                  <Flag size={13} />
                </button>
              ) : null}
            </div>

            {(q.type === 'tfng' || q.type === 'ynng' || q.type === 'mcq_single') && (
              <div className="ielts-opt-list" role="radiogroup" aria-label={`Câu ${q.questionNumber}`}>
                {(q.type === 'tfng' ? TFNG_OPTIONS : q.type === 'ynng' ? YNNG_OPTIONS : q.options ?? []).map(
                  (opt) => {
                    const selected = typeof val === 'string' && val.toUpperCase() === opt.key.toUpperCase();
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={reviewMode}
                        className={`ielts-opt-item ${selected ? 'selected' : ''}`}
                        onClick={() => onChangeAnswer(q.questionNumber, opt.key)}
                      >
                        <strong style={{ minWidth: 22 }}>{opt.key}</strong>
                        <span>{opt.text !== opt.key ? opt.text : ''}</span>
                      </button>
                    );
                  }
                )}
              </div>
            )}

            {q.type === 'mcq_multi' && (
              <div className="ielts-opt-list" role="group" aria-label={`Câu ${q.questionNumber}`}>
                {(q.options ?? []).map((opt) => {
                  const arr = Array.isArray(val) ? val : [];
                  const selected = arr.includes(opt.key);
                  const maxSelect = q.selectCount ?? 2;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={reviewMode}
                      className={`ielts-opt-item ${selected ? 'selected' : ''}`}
                      onClick={() => {
                        if (selected) {
                          onChangeAnswer(
                            q.questionNumber,
                            arr.filter((k) => k !== opt.key)
                          );
                        } else if (arr.length < maxSelect) {
                          onChangeAnswer(q.questionNumber, [...arr, opt.key]);
                        }
                      }}
                    >
                      <strong style={{ minWidth: 22 }}>{opt.key}</strong>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Đã chọn {Array.isArray(val) ? val.length : 0}/{q.selectCount ?? 2} đáp án
                </span>
              </div>
            )}

            {(q.type === 'gap_fill' || q.type === 'short_answer' || q.type === 'map_diagram') && (
              <div>
                <input
                  type="text"
                  className="ielts-text-input"
                  disabled={reviewMode}
                  value={textVal}
                  placeholder={
                    q.maxWords
                      ? `Nhập tối đa ${q.maxWords} từ${q.allowNumber !== false ? ' / số' : ''}...`
                      : 'Nhập câu trả lời...'
                  }
                  onChange={(e) => onChangeAnswer(q.questionNumber, e.target.value)}
                />
                {wordCheck && !wordCheck.valid ? (
                  <div className="ielts-warn-text" style={{ marginTop: 4 }}>
                    ⚠ {wordCheck.reason}
                  </div>
                ) : null}
              </div>
            )}

            {(q.type === 'matching_headings' ||
              q.type === 'matching_features' ||
              q.type === 'matching_info') && (
              <select
                className="ielts-select"
                disabled={reviewMode}
                value={textVal}
                aria-label={`Chọn đáp án cho câu ${q.questionNumber}`}
                onChange={(e) => onChangeAnswer(q.questionNumber, e.target.value)}
              >
                <option value="">-- Chọn đáp án --</option>
                {(q.options ?? group.sharedOptions ?? []).map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.key}. {opt.text}
                  </option>
                ))}
              </select>
            )}

            {reviewMode ? (
              <div className="ielts-review-box">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <strong style={{ color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                    {isCorrect ? '✓ Chính xác' : '✗ Chưa đúng'}
                  </strong>
                  <span>
                    Đáp án chuẩn: <strong>{q.correctAnswers.join(' / ')}</strong>
                  </span>
                </div>
                {q.translationVi ? (
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                    <strong>Dịch nghĩa:</strong> {q.translationVi}
                  </p>
                ) : null}
                <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>{q.explanationVi}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {onLocateEvidence && q.evidenceQuote ? (
                    <button
                      type="button"
                      className="ielts-pill"
                      onClick={() => onLocateEvidence(q)}
                    >
                      <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                      Dẫn chứng (Đoạn {q.evidenceParagraph})
                    </button>
                  ) : null}
                  {onSeekAudio && typeof q.audioSeekSeconds === 'number' ? (
                    <button
                      type="button"
                      className="ielts-pill"
                      onClick={() => onSeekAudio(q.audioSeekSeconds!)}
                    >
                      <Volume2 size={13} style={{ display: 'inline', marginRight: 4 }} />
                      Nghe đoạn này
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
