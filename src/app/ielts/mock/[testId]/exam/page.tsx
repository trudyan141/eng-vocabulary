'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Loader2, LogOut } from 'lucide-react';
import ListeningPlayer from '@/components/ielts/ListeningPlayer';
import QuestionRenderer from '@/components/ielts/QuestionRenderer';
import ReadingWorkspace from '@/components/ielts/ReadingWorkspace';
import SpeakingStudio from '@/components/ielts/SpeakingStudio';
import WritingWorkspace from '@/components/ielts/WritingWorkspace';
import { loadIeltsMockTest } from '@/data/ielts/loader';
import { recordMistakesFromSection } from '@/lib/ielts/mistakes';
import {
  calculateOverallBand,
  calculateWritingBand,
  getAcademicReadingBandScore,
  getListeningBandScore,
  gradeObjectiveSection,
} from '@/lib/ielts/scoring';
import { getIeltsDraft, saveIeltsAttempt, saveIeltsDraft } from '@/lib/ielts/storage';
import { useSettings } from '@/hooks/useSettings';
import type {
  IeltsAnswerValue,
  IeltsAttempt,
  IeltsDraft,
  IeltsMockTest,
  IeltsSkill,
  IeltsSpeakingAssessment,
  IeltsWritingAssessment,
} from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

const FULL_ORDER: IeltsSkill[] = ['listening', 'reading', 'writing', 'speaking'];

export default function IeltsMockExamPage() {
  const params = useParams<{ testId: string }>();
  const router = useRouter();
  const { settings } = useSettings();
  const testId = params?.testId || '';

  const [test, setTest] = useState<IeltsMockTest | null>(null);
  const [draft, setDraft] = useState<IeltsDraft | null>(null);
  const [listeningPartIdx, setListeningPartIdx] = useState(0);
  const [readingPassageIdx, setReadingPassageIdx] = useState(0);
  const [writingTaskTab, setWritingTaskTab] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const speakingAudioRef = useRef<{ mimeType: string; data: string } | null>(null);

  const startedAtRef = useRef<number>(0);
  const draftRef = useRef<IeltsDraft | null>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (!testId) return;
    void loadIeltsMockTest(testId).then((loaded) => {
      if (!loaded) return;
      setTest(loaded);
      const existing = getIeltsDraft(`mock:${testId}`);
      if (existing) {
        setDraft(existing);
      } else {
        const fresh: IeltsDraft = {
          draftId: `mock:${loaded.id}`,
          testId: loaded.id,
          testTitle: loaded.title,
          kind: 'mock',
          scope: 'full',
          mode: 'strict',
          currentSection: 'listening',
          remainingSecondsBySection: {
            listening: 32 * 60,
            reading: 60 * 60,
            writing: 60 * 60,
            speaking: 14 * 60,
          },
          listeningAnswers: {},
          readingAnswers: {},
          writingResponses: { task1: '', task2: '' },
          speakingNotes: '',
          speakingTranscripts: {},
          flags: {},
          highlights: [],
          lastSavedAt: Date.now(),
        };
        saveIeltsDraft(fresh);
        setDraft(fresh);
      }
    });
  }, [testId]);

  // Countdown timer for current section
  useEffect(() => {
    const id = window.setInterval(() => {
      setDraft((prev) => {
        if (!prev) return prev;
        const sec = prev.currentSection;
        const cur = prev.remainingSecondsBySection[sec] ?? 0;
        if (cur <= 0) return prev;
        return {
          ...prev,
          remainingSecondsBySection: {
            ...prev.remainingSecondsBySection,
            [sec]: cur - 1,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-save every 1.5s
  useEffect(() => {
    const id = window.setInterval(() => {
      if (draftRef.current) saveIeltsDraft(draftRef.current);
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  const sectionOrder = useMemo<IeltsSkill[]>(() => {
    if (!draft) return FULL_ORDER;
    return draft.scope === 'full' ? FULL_ORDER : [draft.scope];
  }, [draft]);

  const handleSubmitExam = useCallback(async () => {
    if (!test || !draft || submitting) return;
    setSubmitting(true);

    const includeListening = draft.scope === 'full' || draft.scope === 'listening';
    const includeReading = draft.scope === 'full' || draft.scope === 'reading';
    const includeWriting = draft.scope === 'full' || draft.scope === 'writing';
    const includeSpeaking = draft.scope === 'full' || draft.scope === 'speaking';

    const lQuestions = test.listening.flatMap((p) => p.groups.flatMap((g) => g.questions));
    const rQuestions = test.reading.flatMap((p) => p.groups.flatMap((g) => g.questions));

    const lGrade = includeListening ? gradeObjectiveSection(lQuestions, draft.listeningAnswers) : null;
    const rGrade = includeReading ? gradeObjectiveSection(rQuestions, draft.readingAnswers) : null;

    if (includeListening) {
      await recordMistakesFromSection({
        skill: 'listening',
        sourceId: test.id,
        sourceTitle: `${test.title} · Listening`,
        questions: lQuestions,
        answers: draft.listeningAnswers,
      });
    }
    if (includeReading) {
      await recordMistakesFromSection({
        skill: 'reading',
        sourceId: test.id,
        sourceTitle: `${test.title} · Reading`,
        questions: rQuestions,
        answers: draft.readingAnswers,
      });
    }

    const listeningBand = lGrade ? getListeningBandScore(lGrade.correct) : undefined;
    const readingBand = rGrade ? getAcademicReadingBandScore(rGrade.correct) : undefined;

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.geminiApiKey) headers['x-gemini-api-key'] = settings.geminiApiKey;
    if (settings.geminiSkillsModel) headers['x-gemini-model'] = settings.geminiSkillsModel;

    let wTask1: IeltsWritingAssessment | undefined;
    let wTask2: IeltsWritingAssessment | undefined;
    let writingBand: number | undefined;

    if (includeWriting && (draft.writingResponses.task1.trim() || draft.writingResponses.task2.trim())) {
      try {
        if (draft.writingResponses.task1.trim()) {
          const res1 = await fetch('/api/ielts/writing/assess', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              taskNumber: 1,
              prompt: test.writing.task1.prompt,
              visualSummary: test.writing.task1.visualSummary,
              essayText: draft.writingResponses.task1,
              modelEssayBand8: test.writing.task1.modelEssayBand8,
            }),
          });
          if (res1.ok) wTask1 = (await res1.json()) as IeltsWritingAssessment;
        }
        if (draft.writingResponses.task2.trim()) {
          const res2 = await fetch('/api/ielts/writing/assess', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              taskNumber: 2,
              prompt: test.writing.task2.prompt,
              essayText: draft.writingResponses.task2,
              modelEssayBand8: test.writing.task2.modelEssayBand8,
            }),
          });
          if (res2.ok) wTask2 = (await res2.json()) as IeltsWritingAssessment;
        }
        if (wTask1?.overallBand && wTask2?.overallBand) {
          writingBand = calculateWritingBand(wTask1.overallBand, wTask2.overallBand);
        } else if (wTask2?.overallBand) {
          writingBand = wTask2.overallBand;
        } else if (wTask1?.overallBand) {
          writingBand = wTask1.overallBand;
        }
      } catch {}
    }

    let speakingAssessment: IeltsSpeakingAssessment | undefined;
    let speakingBand: number | undefined;
    const combinedSpeakingText = [
      draft.speakingTranscripts.part1,
      draft.speakingTranscripts.part2,
      draft.speakingTranscripts.part3,
    ]
      .filter(Boolean)
      .join('\n');

    if (includeSpeaking && (combinedSpeakingText.trim() || speakingAudioRef.current)) {
      try {
        const resS = await fetch('/api/ielts/speaking/assess', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            part: 'full',
            prompt: test.speaking.part2.cueCardTitle,
            transcript: combinedSpeakingText,
            sampleBand8: test.speaking.part2.sampleBand8,
            audio: speakingAudioRef.current ?? undefined,
          }),
        });
        if (resS.ok) {
          speakingAssessment = (await resS.json()) as IeltsSpeakingAssessment;
          if (speakingAssessment.overallBand > 0) speakingBand = speakingAssessment.overallBand;
        }
      } catch {}
    }

    const skillBands = [listeningBand, readingBand, writingBand, speakingBand].filter(
      (b): b is number => typeof b === 'number' && b > 0
    );
    const overallBand = skillBands.length > 0 ? calculateOverallBand(skillBands) : undefined;

    const attemptId = `ielts-att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const attempt: IeltsAttempt = {
      id: attemptId,
      testId: test.id,
      testTitle: test.title,
      kind: 'mock',
      scope: draft.scope,
      mode: draft.mode,
      startedAt: startedAtRef.current,
      completedAt: Date.now(),
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)),
      listeningAnswers: includeListening ? draft.listeningAnswers : undefined,
      readingAnswers: includeReading ? draft.readingAnswers : undefined,
      writingResponses: includeWriting ? draft.writingResponses : undefined,
      speakingTranscripts: includeSpeaking ? draft.speakingTranscripts : undefined,
      flags: draft.flags,
      highlights: draft.highlights,
      scores: {
        listeningRaw: lGrade?.correct,
        listeningTotal: lGrade?.total,
        listeningBand,
        readingRaw: rGrade?.correct,
        readingTotal: rGrade?.total,
        readingBand,
        writingTask1Band: wTask1?.overallBand || undefined,
        writingTask2Band: wTask2?.overallBand || undefined,
        writingBand,
        speakingBand,
        overallBand,
      },
      listeningTypeStats: lGrade?.byType,
      readingTypeStats: rGrade?.byType,
      writingAssessments: wTask1 || wTask2 ? { task1: wTask1, task2: wTask2 } : undefined,
      speakingAssessment,
    };

    await saveIeltsAttempt(attempt);
    router.push(`/ielts/mock/${test.id}/result/${attemptId}`);
  }, [test, draft, submitting, settings.geminiApiKey, settings.geminiSkillsModel, router]);

  if (!test || !draft) {
    return (
      <div className="ielts-shell">
        <div className="ielts-band-card">Đang tải phòng thi IELTS...</div>
      </div>
    );
  }

  const sec = draft.currentSection;
  const secIndex = sectionOrder.indexOf(sec);
  const isLastSection = secIndex === sectionOrder.length - 1;
  const secsLeft = draft.remainingSecondsBySection[sec] ?? 0;
  const isLowTime = secsLeft < 300;

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const handleExitAndSave = () => {
    saveIeltsDraft(draft);
    router.push(`/ielts/mock/${test.id}`);
  };

  const handleNextOrSubmit = () => {
    if (!isLastSection) {
      const nextSec = sectionOrder[secIndex + 1];
      setDraft((prev) => (prev ? { ...prev, currentSection: nextSec } : prev));
    } else {
      void handleSubmitExam();
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'var(--surface)',
          borderBottom: '2px solid var(--line)',
          padding: '10px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" data-intent="secondary" className="club-btn" onClick={handleExitAndSave}>
            <LogOut size={15} />
            <span>Thoát (Lưu nháp)</span>
          </button>
          <div>
            <strong style={{ fontSize: 14 }}>{test.title}</strong>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {draft.mode === 'strict' ? 'Strict CD-IELTS Mode' : 'Practice Mode'}
            </div>
          </div>
        </div>

        <div className="ielts-pill-row" aria-label="Tiến trình 4 kỹ năng">
          {sectionOrder.map((s, idx) => (
            <button
              key={s}
              type="button"
              className={`ielts-pill ${sec === s ? 'active' : ''}`}
              onClick={() => setDraft((prev) => (prev ? { ...prev, currentSection: s } : prev))}
            >
              {idx + 1}. {s.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            className="ielts-badge"
            style={{
              fontSize: 14,
              color: isLowTime ? 'var(--danger)' : 'var(--foreground)',
            }}
          >
            <Clock size={14} /> {formatTimer(secsLeft)}
          </span>
          <button
            type="button"
            data-intent="primary"
            className="club-btn"
            disabled={submitting}
            onClick={handleNextOrSubmit}
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : isLastSection ? <CheckCircle2 size={16} /> : <ArrowRight size={16} />}
            <span>{submitting ? 'Đang chấm & lưu...' : isLastSection ? 'Nộp bài thi' : 'Sang kỹ năng tiếp'}</span>
          </button>
        </div>
      </header>

      <main className="ielts-shell" style={{ width: '100%', paddingTop: 16 }}>
        {sec === 'listening' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ielts-pill-row">
              {test.listening.map((p, idx) => (
                <button
                  key={p.partNumber}
                  type="button"
                  className={`ielts-pill ${listeningPartIdx === idx ? 'active' : ''}`}
                  onClick={() => setListeningPartIdx(idx)}
                >
                  Part {p.partNumber} ({p.partNumber * 10 - 9}–{p.partNumber * 10})
                </button>
              ))}
            </div>

            <ListeningPlayer
              part={test.listening[listeningPartIdx]}
              strictMode={draft.mode === 'strict'}
              reviewMode={false}
              autoPlay={true}
            />

            {test.listening[listeningPartIdx].groups.map((group) => (
              <QuestionRenderer
                key={group.id}
                group={group}
                answers={draft.listeningAnswers}
                flags={draft.flags}
                flagPrefix="listening"
                onChangeAnswer={(qNum: number, val: IeltsAnswerValue) =>
                  setDraft((prev) =>
                    prev ? { ...prev, listeningAnswers: { ...prev.listeningAnswers, [qNum]: val } } : prev
                  )
                }
                onToggleFlag={(flagKey: string) =>
                  setDraft((prev) =>
                    prev ? { ...prev, flags: { ...prev.flags, [flagKey]: !prev.flags[flagKey] } } : prev
                  )
                }
              />
            ))}
          </div>
        )}

        {sec === 'reading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ielts-pill-row">
              {test.reading.map((p, idx) => (
                <button
                  key={p.passageNumber}
                  type="button"
                  className={`ielts-pill ${readingPassageIdx === idx ? 'active' : ''}`}
                  onClick={() => setReadingPassageIdx(idx)}
                >
                  Passage {p.passageNumber}: {p.title}
                </button>
              ))}
            </div>

            <ReadingWorkspace
              passage={test.reading[readingPassageIdx]}
              answers={draft.readingAnswers}
              flags={draft.flags}
              highlights={draft.highlights}
              strictMode={draft.mode === 'strict'}
              onChangeAnswer={(qNum, val) =>
                setDraft((prev) =>
                  prev ? { ...prev, readingAnswers: { ...prev.readingAnswers, [qNum]: val } } : prev
                )
              }
              onToggleFlag={(flagKey) =>
                setDraft((prev) =>
                  prev ? { ...prev, flags: { ...prev.flags, [flagKey]: !prev.flags[flagKey] } } : prev
                )
              }
              onAddHighlight={(h) =>
                setDraft((prev) => (prev ? { ...prev, highlights: [...prev.highlights, h] } : prev))
              }
              onRemoveHighlight={(id) =>
                setDraft((prev) =>
                  prev ? { ...prev, highlights: prev.highlights.filter((x) => x.id !== id) } : prev
                )
              }
              onClearHighlights={() =>
                setDraft((prev) => (prev ? { ...prev, highlights: [] } : prev))
              }
            />
          </div>
        )}

        {sec === 'writing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ielts-pill-row">
              <button
                type="button"
                className={`ielts-pill ${writingTaskTab === 1 ? 'active' : ''}`}
                onClick={() => setWritingTaskTab(1)}
              >
                Task 1 (Khuyến nghị 20p · 150+ từ)
              </button>
              <button
                type="button"
                className={`ielts-pill ${writingTaskTab === 2 ? 'active' : ''}`}
                onClick={() => setWritingTaskTab(2)}
              >
                Task 2 (Khuyến nghị 40p · 250+ từ)
              </button>
            </div>

            <WritingWorkspace
              task={writingTaskTab === 1 ? test.writing.task1 : test.writing.task2}
              value={writingTaskTab === 1 ? draft.writingResponses.task1 : draft.writingResponses.task2}
              strictMode={draft.mode === 'strict'}
              hideAssessButton={true}
              onChange={(nextText) =>
                setDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        writingResponses: {
                          ...prev.writingResponses,
                          [writingTaskTab === 1 ? 'task1' : 'task2']: nextText,
                        },
                      }
                    : prev
                )
              }
            />
          </div>
        )}

        {sec === 'speaking' && (
          <SpeakingStudio
            part1={test.speaking.part1}
            part2={test.speaking.part2}
            part3={test.speaking.part3}
            strictMode={draft.mode === 'strict'}
            hideAssessButton={true}
            onAudioCaptured={(audio) => {
              speakingAudioRef.current = audio;
            }}
            onTranscriptUpdate={(partKey, text) =>
              setDraft((prev) =>
                prev
                  ? {
                      ...prev,
                      speakingTranscripts: { ...prev.speakingTranscripts, [partKey]: text },
                    }
                  : prev
              )
            }
          />
        )}
      </main>
    </div>
  );
}
