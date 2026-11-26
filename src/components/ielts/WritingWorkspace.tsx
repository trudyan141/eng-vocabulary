'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Loader2, Sparkles } from 'lucide-react';
import { countWords } from '@/lib/ielts/scoring';
import { useSettings } from '@/hooks/useSettings';
import type { IeltsWritingAssessment, IeltsWritingTask } from '@/types/ielts';

interface WritingWorkspaceProps {
  task: IeltsWritingTask;
  value: string;
  strictMode?: boolean;
  onChange: (nextText: string) => void;
  onAssessmentComplete?: (assessment: IeltsWritingAssessment) => void;
  hideAssessButton?: boolean;
}

export default function WritingWorkspace({
  task,
  value,
  strictMode = false,
  onChange,
  onAssessmentComplete,
  hideAssessButton = false,
}: WritingWorkspaceProps) {
  const { settings } = useSettings();
  const [showOutline, setShowOutline] = useState(false);
  const [spellCheck, setSpellCheck] = useState(!strictMode);
  const [secondsLeft, setSecondsLeft] = useState(task.recommendedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [assessment, setAssessment] = useState<IeltsWritingAssessment | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSecondsLeft(task.recommendedMinutes * 60);
    setTimerRunning(false);
    setAssessment(null);
    setErrorMsg(null);
    setShowOutline(false);
  }, [task.id, task.recommendedMinutes]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const words = countWords(value);
  const meetsMin = words >= task.minWords;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleAssess = async () => {
    if (!value.trim()) {
      setErrorMsg('Hãy viết bài trước khi gửi chấm.');
      return;
    }
    setAssessing(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (settings.geminiApiKey) headers['x-gemini-api-key'] = settings.geminiApiKey;
      if (settings.geminiSkillsModel) headers['x-gemini-model'] = settings.geminiSkillsModel;

      const res = await fetch('/api/ielts/writing/assess', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          taskNumber: task.taskNumber,
          prompt: task.prompt,
          visualSummary: task.visualSummary,
          essayText: value,
          modelEssayBand8: task.modelEssayBand8,
        }),
      });
      const data = (await res.json()) as IeltsWritingAssessment & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Chưa chấm được bài viết.');
      setAssessment(data);
      onAssessmentComplete?.(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi chấm bài.');
    } finally {
      setAssessing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ielts-split-shell">
        <div className="ielts-pane">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="ielts-badge">Task {task.taskNumber} · {task.category}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              Khuyến nghị {task.recommendedMinutes} phút · Tối thiểu {task.minWords} từ
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>{task.title}</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--foreground)' }}>
            {task.prompt}
          </p>

          {task.visualSvg ? (
            <div
              style={{
                background: 'var(--panel)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                padding: 12,
                overflowX: 'auto',
              }}
              dangerouslySetInnerHTML={{ __html: task.visualSvg }}
            />
          ) : null}

          {!strictMode && task.outlineHintsVi && task.outlineHintsVi.length > 0 ? (
            <div className="ielts-q-group">
              <button
                type="button"
                className="ielts-pill"
                onClick={() => setShowOutline((v) => !v)}
                style={{ width: 'fit-content' }}
              >
                {showOutline ? <ChevronUp size={14} style={{ display: 'inline', marginRight: 4 }} /> : <ChevronDown size={14} style={{ display: 'inline', marginRight: 4 }} />}
                Dàn ý &amp; Từ vựng gợi ý
              </button>
              {showOutline ? (
                <div className="ielts-rule-card" style={{ marginTop: 6 }}>
                  <ul className="ielts-rule-list">
                    {task.outlineHintsVi.map((h) => {
                      const idx = h.indexOf(':');
                      return idx > 0 && idx <= 24 ? (
                        <li key={h} className="ielts-rule-item">
                          <span className="ielts-formula-chip">{h.slice(0, idx).trim()}</span>
                          <span>{h.slice(idx + 1).trim()}</span>
                        </li>
                      ) : (
                        <li key={h} className="ielts-rule-item">{h}</li>
                      );
                    })}
                  </ul>
                  {task.keyVocabulary.length > 0 ? (
                    <div className="ielts-formula-row">
                      {task.keyVocabulary.map((kv) => (
                        <span key={kv.word} className="ielts-rule-tag">
                          {kv.word}: {kv.meaningVi}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="ielts-pane">
          <div className="ielts-pane-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                className="ielts-badge"
                style={{
                  color: meetsMin ? 'var(--success)' : 'var(--warning)',
                }}
              >
                Số từ: {words} / {task.minWords}
              </span>
              {!strictMode ? (
                <button
                  type="button"
                  className={`ielts-pill ${timerRunning ? 'active' : ''}`}
                  onClick={() => setTimerRunning((v) => !v)}
                >
                  <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </button>
              ) : null}
            </div>

            {!strictMode ? (
              <button
                type="button"
                className={`ielts-pill ${spellCheck ? 'active' : ''}`}
                onClick={() => setSpellCheck((v) => !v)}
              >
                Spellcheck: {spellCheck ? 'Bật' : 'Tắt'}
              </button>
            ) : (
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Spellcheck tắt (Chuẩn thi máy)</span>
            )}
          </div>

          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={strictMode ? false : spellCheck}
            rows={14}
            placeholder={`Viết bài Task ${task.taskNumber} của bạn tại đây (tối thiểu ${task.minWords} từ)...`}
            className="ielts-text-input"
            style={{
              minHeight: 300,
              resize: 'vertical',
              lineHeight: 1.65,
              fontWeight: 500,
            }}
          />

          {errorMsg ? <div className="ielts-warn-text">{errorMsg}</div> : null}

          {!hideAssessButton ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                data-intent="primary"
                className="club-btn"
                disabled={assessing}
                onClick={() => void handleAssess()}
              >
                {assessing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span>{assessing ? 'Đang chấm 4 tiêu chí...' : 'Chấm điểm & Sửa bài AI'}</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {assessment ? (
        <div className="ielts-mock-hub-card">
          <div className="ielts-section-head">
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                {assessment.isFallback
                  ? 'Chế độ Đối chiếu Bài mẫu Band 8.0+ (Không có AI Key)'
                  : `Kết quả Writing Task ${task.taskNumber}: Band ${assessment.overallBand.toFixed(1)}`}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>{assessment.summaryVi}</p>
            </div>
          </div>

          {assessment.wordCountPenalty ? (
            <div className="ielts-warn-text">⚠ {assessment.wordCountPenalty}</div>
          ) : null}
          {assessment.templateAlert ? (
            <div className="ielts-warn-text">⚠ {assessment.templateAlert}</div>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {Object.values(assessment.criteria).map((c) => (
              <div key={c.name} className="ielts-band-card">
                <span className="ielts-band-card-label">{c.name}</span>
                <span className="ielts-band-card-value">{c.band > 0 ? c.band.toFixed(1) : '—'}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{c.commentVi}</span>
              </div>
            ))}
          </div>

          {assessment.corrections.length > 0 ? (
            <div className="ielts-q-group">
              <strong style={{ fontSize: 14 }}>Sửa lỗi từng câu:</strong>
              {assessment.corrections.map((c, idx) => (
                <div key={idx} className="ielts-q-card">
                  <div style={{ fontSize: 13, color: 'var(--danger)' }}>Gốc: {c.original}</div>
                  <div style={{ fontSize: 13, color: 'var(--success)', fontWeight: 700 }}>
                    Sửa: {c.improved}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.reasonVi}</div>
                </div>
              ))}
            </div>
          ) : null}

          {assessment.lexicalUpgrades.length > 0 ? (
            <div className="ielts-q-group">
              <strong style={{ fontSize: 14 }}>Nâng cấp từ vựng Band 7.5–8.5+:</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {assessment.lexicalUpgrades.map((u, idx) => (
                  <span key={idx} className="ielts-badge">
                    {u.basic} → {u.upgraded} ({u.meaningVi})
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="ielts-q-group">
            <strong style={{ fontSize: 14 }}>Bài mẫu tham khảo Band 8.0+:</strong>
            <div style={{ whiteSpace: 'pre-line', fontSize: 14, lineHeight: 1.65 }}>
              {assessment.modelEssayBand8}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
