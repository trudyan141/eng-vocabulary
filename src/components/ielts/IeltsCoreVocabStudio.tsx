'use client';

import Link from 'next/link';
import { Fragment, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  FlipHorizontal,
  HelpCircle,
  Layers,
  PenLine,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
} from 'lucide-react';
import { HistoryPagination } from '@/components/practice/HistoryControls';
import SpeakerIcon from '@/components/ui/SpeakerIcon';
import {
  CORE_VOCAB_300,
  CORE_VOCAB_TOPICS,
  type IeltsCoreVocabItem,
} from '@/data/ielts/core-vocab-300';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import { normalizeIeltsTextAnswer } from '@/lib/ielts/scoring';
import { saveIeltsPhraseToFlashcards } from '@/lib/ielts/vocab-bridge';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';

const VOCAB_BROWSE_PAGE_SIZE = 12;

type VocabStudioMode = 'browse' | 'flashcard' | 'quiz' | 'spelling';

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedExample(sentence: string, targetWord: string) {
  const regex = new RegExp(`(\\b${escapeRegExp(targetWord)}\\b)`, 'gi');
  const parts = sentence.split(regex);
  return parts.map((part, idx) =>
    part.toLowerCase() === targetWord.toLowerCase() ? (
      <mark
        key={idx}
        style={{
          background: 'var(--accent-soft)',
          color: 'var(--accent)',
          fontWeight: 800,
          borderRadius: 4,
          padding: '0 4px',
        }}
      >
        {part}
      </mark>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    )
  );
}

export default function IeltsCoreVocabStudio() {
  const [topic, setTopic] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [browsePage, setBrowsePage] = useState(1);
  const [mode, setMode] = useState<VocabStudioMode>('browse');
  const [accentVoice, setAccentVoice] = useState<'uk' | 'us'>('uk');
  const [savedMap, setSavedMap] = useState<Record<string, 'added' | 'exists'>>({});
  const [bulkSaving, setBulkSaving] = useState(false);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Focused 1-question Quiz state (10-question MC drill)
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizStep, setQuizStep] = useState(0);
  const [quizPicks, setQuizPicks] = useState<Record<number, string>>({});

  // Spelling / Context Cloze state
  const [spellIdx, setSpellIdx] = useState(0);
  const [spellInput, setSpellInput] = useState('');
  const [spellChecked, setSpellChecked] = useState<'correct' | 'wrong' | null>(null);

  const { settings } = useSettings();
  const { speak, isPlaying, isLoading } = useTTS();

  const naturalTtsConfig = useMemo(
    () => ({
      ...settings.tts,
      provider: 'edge' as const,
      selectedVoice: accentVoice === 'uk' ? 'en-GB-SoniaNeural' : 'en-US-AvaNeural',
    }),
    [settings.tts, accentVoice]
  );

  const playNatural = (e: React.MouseEvent | undefined, text: string, trackId: string) => {
    e?.stopPropagation();
    void speak(text, naturalTtsConfig, trackId);
  };

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query.trim());
    return CORE_VOCAB_300.filter((item) => {
      if (topic !== 'all' && item.topic !== topic) return false;
      if (
        q &&
        !normalizeSearchText(`${item.word} ${item.meaningVi} ${item.exampleVi}`).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [topic, query]);

  const {
    pageItems: pagedBrowseVocab,
    currentPage: browseCurrentPage,
    totalPages: browseTotalPages,
  } = paginateItems(filtered, browsePage, VOCAB_BROWSE_PAGE_SIZE);

  const activePool = filtered.length > 0 ? filtered : CORE_VOCAB_300;
  const activeCard = activePool[cardIdx % activePool.length];
  const activeSpell = activePool[spellIdx % activePool.length];

  // Deterministic 10-question quiz slice shifted by quizSeed
  const quizItems = useMemo(() => {
    const items: { item: IeltsCoreVocabItem; options: string[] }[] = [];
    const total = activePool.length;
    const step = Math.max(1, Math.floor(total / 10));
    for (let i = 0; i < Math.min(10, total); i++) {
      const idx = (i * step + quizSeed * 3) % total;
      const target = activePool[idx];
      const distractors: string[] = [];
      for (let d = 1; d <= CORE_VOCAB_300.length && distractors.length < 3; d++) {
        const cand = CORE_VOCAB_300[(idx + d * 7 + quizSeed) % CORE_VOCAB_300.length];
        if (cand.word !== target.word && cand.meaningVi !== target.meaningVi) {
          distractors.push(cand.meaningVi);
        }
      }
      const opts = [target.meaningVi, ...distractors].sort((a, b) => a.localeCompare(b));
      items.push({ item: target, options: opts });
    }
    return items;
  }, [activePool, quizSeed]);

  const handleSaveOne = async (item: IeltsCoreVocabItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const res = await saveIeltsPhraseToFlashcards({
      word: item.word,
      ipa: item.ipa,
      meaningVi: item.meaningVi,
      example: item.example,
      exampleVi: item.exampleVi,
    });
    setSavedMap((prev) => ({ ...prev, [item.word]: res.status }));
  };

  const handleBulkSaveTopic = async () => {
    setBulkSaving(true);
    try {
      const slice = activePool.slice(0, 30);
      const updates: Record<string, 'added' | 'exists'> = {};
      for (const item of slice) {
        const res = await saveIeltsPhraseToFlashcards({
          word: item.word,
          ipa: item.ipa,
          meaningVi: item.meaningVi,
          example: item.example,
          exampleVi: item.exampleVi,
        });
        updates[item.word] = res.status;
      }
      setSavedMap((prev) => ({ ...prev, ...updates }));
    } finally {
      setBulkSaving(false);
    }
  };

  const maskedExample = useMemo(() => {
    if (!activeSpell) return '';
    const regex = new RegExp(`\\b${escapeRegExp(activeSpell.word)}\\b`, 'gi');
    return activeSpell.example.replace(regex, '_____');
  }, [activeSpell]);

  const isQuizFinished = quizStep >= quizItems.length;
  const currentQuiz = !isQuizFinished ? quizItems[quizStep] : null;
  const currentQuizPick = quizPicks[quizStep];
  const quizCorrectCount = quizItems.filter((q, i) => quizPicks[i] === q.item.meaningVi).length;
  const quizProgressPct =
    quizItems.length > 0 ? Math.min(100, Math.round(((quizStep + (isQuizFinished ? 0 : 1)) / quizItems.length) * 100)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ielts-mock-hub-card">
        <div className="ielts-section-head">
          <div>
            <span className="ielts-badge">
              300 Từ Cốt Lõi · Ví dụ thực tế + IPA từng câu + Giọng đọc Natural
            </span>
            <h2 className="ielts-section-title" style={{ marginTop: 6 }}>
              Kho 300 Từ Vựng IELTS Gốc &amp; 3 Chế Độ Ôn Kiểm Tra
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Chia 10 chủ đề × 30 từ với ví dụ đời sống thật, phiên âm IPA từng ví dụ, loa đọc tự nhiên Anh/Mỹ và lưu vào{' '}
              <Link href="/vocabulary/flashcards" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                Flashcards SM-2
              </Link>
              .
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="ielts-pill-row" role="group" aria-label="Chọn giọng đọc tự nhiên">
              <button
                type="button"
                className={`ielts-pill ${accentVoice === 'uk' ? 'active' : ''}`}
                onClick={() => setAccentVoice('uk')}
                style={{ fontSize: 12, padding: '5px 10px' }}
              >
                🇬🇧 Giọng Anh
              </button>
              <button
                type="button"
                className={`ielts-pill ${accentVoice === 'us' ? 'active' : ''}`}
                onClick={() => setAccentVoice('us')}
                style={{ fontSize: 12, padding: '5px 10px' }}
              >
                🇺🇸 Giọng Mỹ
              </button>
            </div>
            <button
              type="button"
              data-intent="secondary"
              className="club-btn"
              disabled={bulkSaving}
              onClick={() => void handleBulkSaveTopic()}
            >
              <BookmarkPlus size={15} />
              <span>
                {bulkSaving
                  ? 'Đang lưu...'
                  : `Lưu nhóm đang lọc (${Math.min(30, activePool.length)} từ) vào Sổ`}
              </span>
            </button>
          </div>
        </div>

        <div className="ielts-pill-row" role="tablist" aria-label="Chọn chế độ học 300 từ vựng">
          <button
            type="button"
            className={`ielts-pill ${mode === 'browse' ? 'active' : ''}`}
            onClick={() => setMode('browse')}
          >
            <Layers size={13} style={{ display: 'inline', marginRight: 4 }} />
            Danh sách ({filtered.length}/300)
          </button>
          <button
            type="button"
            className={`ielts-pill ${mode === 'flashcard' ? 'active' : ''}`}
            onClick={() => {
              setMode('flashcard');
              setFlipped(false);
            }}
          >
            <FlipHorizontal size={13} style={{ display: 'inline', marginRight: 4 }} />
            Ôn 1: Flashcard Lật Thẻ 3D
          </button>
          <button
            type="button"
            className={`ielts-pill ${mode === 'quiz' ? 'active' : ''}`}
            onClick={() => setMode('quiz')}
          >
            <HelpCircle size={13} style={{ display: 'inline', marginRight: 4 }} />
            Ôn 2: Trắc nghiệm từng câu (10 câu)
          </button>
          <button
            type="button"
            className={`ielts-pill ${mode === 'spelling' ? 'active' : ''}`}
            onClick={() => {
              setMode('spelling');
              setSpellChecked(null);
              setSpellInput('');
            }}
          >
            <PenLine size={13} style={{ display: 'inline', marginRight: 4 }} />
            Ôn 3: Điền từ &amp; Chính tả
          </button>
        </div>

        <div className="ielts-picker-bar">
          <div className="ielts-picker-controls">
            <select
              className="ielts-picker-select"
              value={topic}
              aria-label="Lọc chủ đề từ vựng"
              onChange={(e) => {
                setTopic(e.target.value);
                setBrowsePage(1);
                setCardIdx(0);
                setFlipped(false);
                setSpellIdx(0);
                setSpellChecked(null);
                setSpellInput('');
                setQuizPicks({});
                setQuizStep(0);
              }}
            >
              <option value="all">Tất cả 10 chủ đề ({CORE_VOCAB_300.length} từ)</option>
              {CORE_VOCAB_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t} (30 từ)
                </option>
              ))}
            </select>
          </div>
          {mode === 'browse' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 220px' }}>
              <Search size={15} color="var(--muted)" />
              <input
                type="search"
                className="ielts-text-input"
                placeholder="Tìm từ tiếng Anh hoặc nghĩa Việt..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setBrowsePage(1);
                }}
                style={{ fontSize: 13, padding: '7px 10px' }}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Mode 0: Browse List with Real Examples + IPA + Natural Audio */}
      {mode === 'browse' ? (
        filtered.length === 0 ? (
          <div className="ielts-empty-state">
            <strong style={{ fontSize: 14 }}>Không tìm thấy từ vựng phù hợp</strong>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              Thử bỏ từ khóa hoặc chọn Tất cả 10 chủ đề ({CORE_VOCAB_300.length} từ).
            </span>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setQuery('');
                setTopic('all');
                setBrowsePage(1);
              }}
            >
              <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ielts-list-meta">
              <span>
                Hiển thị {pagedBrowseVocab.length}/{filtered.length} từ · Trang {browseCurrentPage}/
                {browseTotalPages}
              </span>
            </div>
            <div className="ielts-card-grid">
              {pagedBrowseVocab.map((item) => {
                const st = savedMap[item.word];
                const wordTrack = `list-w-${item.word}`;
                const exTrack = `list-ex-${item.word}`;
                return (
                  <div key={item.word} className="ielts-q-card ielts-vocab-card-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 17 }}>{item.word}</strong>{' '}
                        <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{item.ipa}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <SpeakerIcon
                          size="sm"
                          variant={accentVoice}
                          onClick={(e) => playNatural(e, item.word, wordTrack)}
                          isPlaying={isPlaying(wordTrack)}
                          isLoading={isLoading(wordTrack)}
                        />
                        <button
                          type="button"
                          className={`ielts-pill ${st ? 'active' : ''}`}
                          onClick={(e) => void handleSaveOne(item, e)}
                          style={{ fontSize: 11, padding: '4px 8px' }}
                        >
                          {st ? (
                            <>
                              <Check size={12} style={{ display: 'inline', marginRight: 2 }} />
                              {st === 'added' ? 'Đã lưu' : 'Đã có'}
                            </>
                          ) : (
                            <>
                              <BookmarkPlus size={12} style={{ display: 'inline', marginRight: 2 }} />
                              + Lưu
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--accent)' }}>{item.meaningVi}</div>

                    <div className="ielts-fc-example-box">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                        <div style={{ fontSize: 13, color: 'var(--foreground)', lineHeight: 1.5 }}>
                          {renderHighlightedExample(item.example, item.word)}
                        </div>
                        <SpeakerIcon
                          size="sm"
                          variant={accentVoice}
                          onClick={(e) => playNatural(e, item.example, exTrack)}
                          isPlaying={isPlaying(exTrack)}
                          isLoading={isLoading(exTrack)}
                        />
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>{item.exampleIpa}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
                        <strong>Dịch:</strong> {item.exampleVi}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <HistoryPagination
              current={browseCurrentPage}
              pages={browseTotalPages}
              onPage={setBrowsePage}
            />
          </div>
        )
      ) : null}

      {/* Mode 1: GPU-Composited 3D Flip Flashcard */}
      {mode === 'flashcard' && activeCard ? (
        <div className="ielts-mock-hub-card" style={{ alignItems: 'center', padding: 24 }}>
          <div className="ielts-fc-stage">
            <article
              key={activeCard.word}
              className={`ielts-fc-card ielts-fc-card-enter ${flipped ? 'is-flipped' : ''}`}
              onClick={() => setFlipped((v) => !v)}
            >
              {/* Front Face */}
              <div className="ielts-fc-face ielts-fc-face-front" inert={flipped}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="ielts-badge">
                    Thẻ {(cardIdx % activePool.length) + 1} / {activePool.length} · {activeCard.topic}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                    Mặt trước · Từ vựng
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 36, fontWeight: 900, lineHeight: 1.15, wordBreak: 'break-word' }}>
                    {activeCard.word}
                  </div>
                  <div style={{ fontSize: 16, color: 'var(--muted)', fontWeight: 600 }}>{activeCard.ipa}</div>
                  <div
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 4 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <SpeakerIcon
                      size="lg"
                      variant={accentVoice}
                      onClick={(e) => playNatural(e, activeCard.word, `fc-w-${activeCard.word}`)}
                      isPlaying={isPlaying(`fc-w-${activeCard.word}`)}
                      isLoading={isLoading(`fc-w-${activeCard.word}`)}
                    />
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
                      Nghe từ ({accentVoice === 'uk' ? 'Giọng Anh' : 'Giọng Mỹ'})
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Nhấn vào thẻ hoặc bấm nút bên dưới để lật xem nghĩa &amp; ví dụ thực tế
                </div>
              </div>

              {/* Back Face */}
              <div className="ielts-fc-face ielts-fc-face-back" inert={!flipped}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 22 }}>{activeCard.word}</strong>
                    <span style={{ fontSize: 13, color: 'var(--muted)' }}>{activeCard.ipa}</span>
                    <SpeakerIcon
                      size="sm"
                      variant={accentVoice}
                      onClick={(e) => playNatural(e, activeCard.word, `fc-bw-${activeCard.word}`)}
                      isPlaying={isPlaying(`fc-bw-${activeCard.word}`)}
                      isLoading={isLoading(`fc-bw-${activeCard.word}`)}
                    />
                  </div>
                  <span className="ielts-badge">Mặt sau · Nghĩa &amp; Ví dụ</span>
                </div>

                <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--accent)' }}>
                  {activeCard.meaningVi}
                </div>

                <div className="ielts-fc-example-box" onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.5, color: 'var(--foreground)' }}>
                      {renderHighlightedExample(activeCard.example, activeCard.word)}
                    </div>
                    <SpeakerIcon
                      size="md"
                      variant={accentVoice}
                      onClick={(e) => playNatural(e, activeCard.example, `fc-ex-${activeCard.word}`)}
                      isPlaying={isPlaying(`fc-ex-${activeCard.word}`)}
                      isLoading={isLoading(`fc-ex-${activeCard.word}`)}
                    />
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                    {activeCard.exampleIpa}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--foreground)', lineHeight: 1.5 }}>
                    <strong>Dịch câu:</strong> {activeCard.exampleVi}
                  </div>
                </div>

                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className={`ielts-pill ${savedMap[activeCard.word] ? 'active' : ''}`}
                    onClick={(e) => void handleSaveOne(activeCard, e)}
                  >
                    {savedMap[activeCard.word] ? '✓ Đã lưu vào SM-2' : '+ Lưu vào Flashcards SM-2'}
                  </button>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>Nhấn vào thẻ để úp lại</span>
                </div>
              </div>
            </article>
          </div>

          <div className="ielts-pill-row" style={{ justifyContent: 'center', marginTop: 8 }}>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setCardIdx((i) => (i - 1 + activePool.length) % activePool.length);
                setFlipped(false);
              }}
            >
              <ArrowLeft size={14} style={{ display: 'inline', marginRight: 4 }} />
              Thẻ trước
            </button>
            <button
              type="button"
              data-intent="primary"
              className="club-btn"
              aria-pressed={flipped}
              onClick={() => setFlipped((v) => !v)}
            >
              <FlipHorizontal size={16} />
              <span>{flipped ? 'Úp thẻ lại' : 'Lật xem nghĩa & Ví dụ'}</span>
            </button>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setCardIdx((i) => (i + 1) % activePool.length);
                setFlipped(false);
              }}
            >
              Thẻ tiếp theo
              <ArrowRight size={14} style={{ display: 'inline', marginLeft: 4 }} />
            </button>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setCardIdx(Math.floor(Math.random() * activePool.length));
                setFlipped(false);
              }}
            >
              <Shuffle size={13} style={{ display: 'inline', marginRight: 4 }} />
              Ngẫu nhiên
            </button>
          </div>
        </div>
      ) : null}

      {/* Mode 2: Focused Single-Word Quiz (1 question at a time) */}
      {mode === 'quiz' ? (
        <div className="ielts-mock-hub-card">
          <div className="ielts-section-head">
            <div>
              <strong style={{ fontSize: 16 }}>
                {isQuizFinished
                  ? `Hoàn thành 10 câu: ${quizCorrectCount}/${quizItems.length} câu đúng!`
                  : `Kiểm tra nhanh · Câu ${quizStep + 1} / ${quizItems.length}`}
              </strong>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Chọn đáp án tiếng Việt đúng từng từ một để tập trung tối đa và xem ví dụ thực tế ngay.
              </div>
            </div>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setQuizSeed((s) => s + 1);
                setQuizPicks({});
                setQuizStep(0);
              }}
            >
              <RefreshCw size={13} style={{ display: 'inline', marginRight: 4 }} />
              Đổi bộ 10 câu mới
            </button>
          </div>

          <div className="ielts-progress-track" aria-label="Tiến độ bài kiểm tra">
            <div className="ielts-progress-fill" style={{ width: `${quizProgressPct}%` }} />
          </div>

          {!isQuizFinished && currentQuiz ? (
            <div
              key={`${currentQuiz.item.word}-${quizStep}`}
              className={`ielts-q-card ielts-fc-card-enter ${
                currentQuizPick
                  ? currentQuizPick === currentQuiz.item.meaningVi
                    ? 'correct'
                    : 'incorrect'
                  : ''
              }`}
              style={{ maxWidth: 640, width: '100%', margin: '0 auto', padding: 18 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <span className="ielts-badge">{currentQuiz.item.topic}</span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 26 }}>{currentQuiz.item.word}</strong>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>{currentQuiz.item.ipa}</span>
                  </div>
                </div>
                <SpeakerIcon
                  size="lg"
                  variant={accentVoice}
                  onClick={(e) => playNatural(e, currentQuiz.item.word, `qz-w-${currentQuiz.item.word}`)}
                  isPlaying={isPlaying(`qz-w-${currentQuiz.item.word}`)}
                  isLoading={isLoading(`qz-w-${currentQuiz.item.word}`)}
                />
              </div>

              <div className="ielts-opt-list" style={{ marginTop: 6 }}>
                {currentQuiz.options.map((opt, oIdx) => {
                  const chosen = currentQuizPick === opt;
                  const isTarget = opt === currentQuiz.item.meaningVi;
                  const optLabel = String.fromCharCode(65 + oIdx);
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(currentQuizPick)}
                      className={`ielts-opt-item ${chosen ? 'selected' : ''}`}
                      style={{
                        minHeight: 48,
                        alignItems: 'center',
                        borderColor: currentQuizPick && isTarget ? 'var(--success)' : undefined,
                      }}
                      onClick={() => setQuizPicks((prev) => ({ ...prev, [quizStep]: opt }))}
                    >
                      <strong>{optLabel}.</strong>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {currentQuizPick ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 800,
                      color:
                        currentQuizPick === currentQuiz.item.meaningVi ? 'var(--success)' : 'var(--danger)',
                    }}
                  >
                    {currentQuizPick === currentQuiz.item.meaningVi
                      ? '✓ Chính xác!'
                      : `✗ Chưa đúng — Đáp án đúng là: ${currentQuiz.item.meaningVi}`}
                  </div>

                  <div className="ielts-fc-example-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.5 }}>
                        {renderHighlightedExample(currentQuiz.item.example, currentQuiz.item.word)}
                      </div>
                      <SpeakerIcon
                        size="sm"
                        variant={accentVoice}
                        onClick={(e) =>
                          playNatural(e, currentQuiz.item.example, `qz-ex-${currentQuiz.item.word}`)
                        }
                        isPlaying={isPlaying(`qz-ex-${currentQuiz.item.word}`)}
                        isLoading={isLoading(`qz-ex-${currentQuiz.item.word}`)}
                      />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{currentQuiz.item.exampleIpa}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      <strong>Dịch:</strong> {currentQuiz.item.exampleVi}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className={`ielts-pill ${savedMap[currentQuiz.item.word] ? 'active' : ''}`}
                      onClick={(e) => void handleSaveOne(currentQuiz.item, e)}
                    >
                      {savedMap[currentQuiz.item.word] ? '✓ Đã lưu' : '+ Lưu từ này'}
                    </button>
                    <button
                      type="button"
                      data-intent="primary"
                      className="club-btn"
                      onClick={() => setQuizStep((s) => s + 1)}
                    >
                      <span>
                        {quizStep + 1 < quizItems.length ? 'Câu tiếp theo →' : 'Xem tổng kết điểm →'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="ielts-resume-banner">
                <div>
                  <strong style={{ fontSize: 16 }}>
                    Kết quả tổng hợp: {quizCorrectCount}/{quizItems.length} từ chính xác
                  </strong>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                    Bạn có thể lưu các từ chưa nhớ vào Flashcards SM-2 hoặc làm ngay lượt 10 từ mới.
                  </div>
                </div>
                <button
                  type="button"
                  data-intent="primary"
                  className="club-btn"
                  onClick={() => {
                    setQuizSeed((s) => s + 1);
                    setQuizPicks({});
                    setQuizStep(0);
                  }}
                >
                  <RefreshCw size={15} />
                  <span>Làm lượt 10 câu mới</span>
                </button>
              </div>

              <div className="ielts-picker-grid">
                {quizItems.map((q, idx) => {
                  const ok = quizPicks[idx] === q.item.meaningVi;
                  return (
                    <div key={q.item.word} className={`ielts-q-card ${ok ? 'correct' : 'incorrect'}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div>
                          <strong style={{ fontSize: 15 }}>
                            {ok ? '✓' : '✗'} {q.item.word}
                          </strong>{' '}
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{q.item.ipa}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <SpeakerIcon
                            size="sm"
                            variant={accentVoice}
                            onClick={(e) => playNatural(e, q.item.word, `sum-w-${q.item.word}`)}
                            isPlaying={isPlaying(`sum-w-${q.item.word}`)}
                            isLoading={isLoading(`sum-w-${q.item.word}`)}
                          />
                          <button
                            type="button"
                            className={`ielts-pill ${savedMap[q.item.word] ? 'active' : ''}`}
                            onClick={(e) => void handleSaveOne(q.item, e)}
                            style={{ fontSize: 11, padding: '3px 8px' }}
                          >
                            {savedMap[q.item.word] ? 'Đã lưu' : '+ Lưu'}
                          </button>
                        </div>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{q.item.meaningVi}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{q.item.example}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* Mode 3: Spelling Gap-Fill using Real-Life Sentences + IPA + Natural Audio */}
      {mode === 'spelling' && activeSpell ? (
        <div className="ielts-mock-hub-card">
          <div className="ielts-section-head">
            <span className="ielts-badge">
              Luyện chính tả Gap-Fill · Câu {(spellIdx % activePool.length) + 1}/{activePool.length} ·{' '}
              {activeSpell.topic}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SpeakerIcon
                size="md"
                variant={accentVoice}
                onClick={(e) => playNatural(e, activeSpell.word, `sp-w-${activeSpell.word}`)}
                isPlaying={isPlaying(`sp-w-${activeSpell.word}`)}
                isLoading={isLoading(`sp-w-${activeSpell.word}`)}
              />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)' }}>Nghe từ cần điền</span>
            </div>
          </div>

          <div className="ielts-fc-example-box" style={{ padding: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.6, color: 'var(--foreground)' }}>
              {spellChecked ? renderHighlightedExample(activeSpell.example, activeSpell.word) : maskedExample}
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
              <strong>Dịch câu ngữ cảnh:</strong> {activeSpell.exampleVi}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              Gợi ý từ cần điền: <strong>{activeSpell.meaningVi}</strong> · Phiên âm:{' '}
              <strong>{activeSpell.ipa}</strong> · Bắt đầu bằng{' '}
              <strong>“{activeSpell.word[0].toUpperCase()}”</strong> ({activeSpell.word.length} chữ cái)
            </div>
          </div>

          <form
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
            onSubmit={(e) => {
              e.preventDefault();
              const ok =
                normalizeIeltsTextAnswer(spellInput) === normalizeIeltsTextAnswer(activeSpell.word);
              setSpellChecked(ok ? 'correct' : 'wrong');
            }}
          >
            <input
              type="text"
              className="ielts-text-input"
              style={{ flex: '1 1 240px' }}
              placeholder="Gõ chính xác từ tiếng Anh còn thiếu..."
              value={spellInput}
              onChange={(e) => setSpellInput(e.target.value)}
            />
            <button type="submit" data-intent="primary" className="club-btn">
              <CheckCircle2 size={15} />
              <span>Kiểm tra chính tả</span>
            </button>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setSpellIdx((i) => (i + 1) % activePool.length);
                setSpellInput('');
                setSpellChecked(null);
              }}
            >
              Từ tiếp theo →
            </button>
          </form>

          {spellChecked ? (
            <div className="ielts-q-card" style={{ borderColor: spellChecked === 'correct' ? 'var(--success)' : 'var(--danger)' }}>
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: spellChecked === 'correct' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {spellChecked === 'correct'
                  ? `✓ Chính xác hoàn toàn! "${activeSpell.word}"`
                  : `✗ Chưa đúng chính tả — Đáp án chuẩn là: "${activeSpell.word}"`}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                  <strong>IPA cả câu:</strong> {activeSpell.exampleIpa}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <SpeakerIcon
                    size="sm"
                    variant={accentVoice}
                    onClick={(e) => playNatural(e, activeSpell.example, `sp-ex-${activeSpell.word}`)}
                    isPlaying={isPlaying(`sp-ex-${activeSpell.word}`)}
                    isLoading={isLoading(`sp-ex-${activeSpell.word}`)}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>Nghe cả câu</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
