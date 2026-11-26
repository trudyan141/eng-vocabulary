'use client';

import { useMemo, useState } from 'react';
import { BookmarkPlus, Check, RefreshCw, RotateCcw, Search } from 'lucide-react';
import { HistoryPagination } from '@/components/practice/HistoryControls';
import { IELTS_PARAPHRASE_BANK } from '@/data/ielts/paraphrases';
import { saveIeltsPhraseToFlashcards } from '@/lib/ielts/vocab-bridge';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import type { IeltsParaphrasePair } from '@/types/ielts';

const PARAPHRASE_PAGE_SIZE = 12;

const TOPICS: ('all' | IeltsParaphrasePair['topic'])[] = [
  'all',
  'Environment',
  'Education',
  'Technology',
  'Urbanisation',
  'Health & Society',
];

export default function ParaphraseGym() {
  const [topic, setTopic] = useState<'all' | IeltsParaphrasePair['topic']>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, 'added' | 'exists'>>({});

  const topicList = useMemo(
    () => (topic === 'all' ? IELTS_PARAPHRASE_BANK : IELTS_PARAPHRASE_BANK.filter((p) => p.topic === topic)),
    [topic]
  );

  const list = useMemo(() => {
    const qNorm = normalizeSearchText(query.trim());
    if (!qNorm) return topicList;
    return topicList.filter((p) =>
      normalizeSearchText(`${p.phraseA} ${p.phraseB} ${p.meaningVi} ${p.topic}`).includes(qNorm)
    );
  }, [topicList, query]);

  const { pageItems, currentPage, totalPages } = paginateItems(list, page, PARAPHRASE_PAGE_SIZE);

  const quizPool = topicList.length > 0 ? topicList : IELTS_PARAPHRASE_BANK;
  const currentQ = quizPool[quizIdx % quizPool.length] ?? quizPool[0];
  const quizOptions = useMemo(() => {
    if (!currentQ) return [];
    const distractors = IELTS_PARAPHRASE_BANK.filter((p) => p.id !== currentQ.id)
      .slice(quizIdx % 10, (quizIdx % 10) + 3)
      .map((d) => d.phraseB);
    return [currentQ.phraseB, ...distractors].sort((a, b) => a.localeCompare(b));
  }, [currentQ, quizIdx]);

  const handleSave = async (pair: IeltsParaphrasePair) => {
    const res = await saveIeltsPhraseToFlashcards({
      word: pair.phraseA,
      meaningVi: pair.meaningVi,
      synonym: pair.phraseB,
      example: `${pair.phraseA} = ${pair.phraseB}`,
    });
    setSavedIds((prev) => ({ ...prev, [pair.id]: res.status }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ielts-pill-row">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            className={`ielts-pill ${topic === t ? 'active' : ''}`}
            onClick={() => {
              setTopic(t);
              setPage(1);
              setQuizIdx(0);
              setPicked(null);
            }}
          >
            {t === 'all' ? `Tất cả (${IELTS_PARAPHRASE_BANK.length} cặp)` : t}
          </button>
        ))}
      </div>

      {currentQ ? (
        <div className="ielts-q-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <span className="ielts-badge">Quick Paraphrase Match · {currentQ.topic}</span>
              <h3 style={{ margin: '6px 0 0', fontSize: 16, fontWeight: 900 }}>
                Tìm cụm đồng nghĩa với: “{currentQ.phraseA}”
              </h3>
            </div>
            <button
              type="button"
              className="ielts-pill"
              onClick={() => {
                setQuizIdx((i) => (i + 1) % quizPool.length);
                setPicked(null);
              }}
            >
              <RefreshCw size={13} style={{ display: 'inline', marginRight: 4 }} />
              Câu khác
            </button>
          </div>

          <div className="ielts-opt-list">
            {quizOptions.map((opt) => {
              const isCorrect = opt === currentQ.phraseB;
              const isSelected = picked === opt;
              let border = 'var(--line)';
              if (picked) {
                if (isCorrect) border = 'var(--success)';
                else if (isSelected) border = 'var(--danger)';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  className={`ielts-opt-item ${isSelected ? 'selected' : ''}`}
                  style={{ borderColor: border }}
                  onClick={() => setPicked(opt)}
                >
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked ? (
            <div style={{ fontSize: 13, color: picked === currentQ.phraseB ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
              {picked === currentQ.phraseB ? '✓ Chính xác!' : `✗ Đáp án đúng: "${currentQ.phraseB}"`} — Nghĩa: {currentQ.meaningVi}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="ielts-picker-bar">
        <div className="ielts-picker-controls">
          <Search size={15} color="var(--muted)" aria-hidden="true" />
          <input
            type="search"
            className="ielts-text-input"
            placeholder="Tìm cụm đồng nghĩa tiếng Anh hoặc nghĩa tiếng Việt..."
            aria-label="Tìm cụm đồng nghĩa Paraphrase"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            style={{ fontSize: 13, padding: '7px 10px' }}
          />
        </div>
        <span className="ielts-list-meta">
          Hiển thị {pageItems.length}/{list.length} cặp · Trang {currentPage}/{totalPages}
        </span>
      </div>

      {list.length === 0 ? (
        <div className="ielts-empty-state">
          <strong style={{ fontSize: 14 }}>Không tìm thấy cặp đồng nghĩa phù hợp</strong>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            Thử đổi từ khóa hoặc chọn chủ đề Tất cả để xem {IELTS_PARAPHRASE_BANK.length} cặp.
          </span>
          <button
            type="button"
            className="ielts-pill"
            onClick={() => {
              setQuery('');
              setTopic('all');
              setPage(1);
            }}
          >
            <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <>
          <div className="ielts-card-grid">
            {pageItems.map((pair) => {
              const saved = savedIds[pair.id];
              return (
                <div key={pair.id} className="ielts-q-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="ielts-badge">{pair.topic}</span>
                    <button
                      type="button"
                      className={`ielts-pill ${saved ? 'active' : ''}`}
                      onClick={() => void handleSave(pair)}
                      style={{ fontSize: 11, padding: '4px 8px' }}
                    >
                      {saved ? (
                        <>
                          <Check size={12} style={{ display: 'inline', marginRight: 3 }} />
                          {saved === 'added' ? 'Đã lưu Flashcard' : 'Đã có trong Sổ'}
                        </>
                      ) : (
                        <>
                          <BookmarkPlus size={12} style={{ display: 'inline', marginRight: 3 }} />
                          + Lưu từ
                        </>
                      )}
                    </button>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>
                    {pair.phraseA} <span style={{ color: 'var(--accent)' }}>↔</span> {pair.phraseB}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {pair.meaningVi}
                    {pair.exampleSource ? ` · Nguồn: ${pair.exampleSource}` : ''}
                  </div>
                </div>
              );
            })}
          </div>
          <HistoryPagination current={currentPage} pages={totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
