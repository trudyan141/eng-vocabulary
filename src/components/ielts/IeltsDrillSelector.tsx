'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ListFilter, X } from 'lucide-react';

export interface IeltsPickerCategory {
  key: string;
  label: string;
}

export interface IeltsPickerItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  badge?: string;
}

interface IeltsDrillSelectorProps {
  items: IeltsPickerItem[];
  categories: IeltsPickerCategory[];
  selectedId: string;
  onSelect: (id: string) => void;
  label?: string;
}

export default function IeltsDrillSelector({
  items,
  categories,
  selectedId,
  onSelect,
  label = 'Bài đang luyện',
}: IeltsDrillSelectorProps) {
  const [activeCat, setActiveCat] = useState<string>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(
    () => (activeCat === 'all' ? items : items.filter((it) => it.category === activeCat)),
    [items, activeCat]
  );

  const currentIdx = Math.max(
    0,
    items.findIndex((it) => it.id === selectedId)
  );
  const currentItem = items[currentIdx] ?? items[0];

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const goPrev = () => {
    if (items.length <= 1) return;
    const prev = (currentIdx - 1 + items.length) % items.length;
    onSelect(items[prev].id);
  };

  const goNext = () => {
    if (items.length <= 1) return;
    const next = (currentIdx + 1) % items.length;
    onSelect(items[next].id);
  };

  return (
    <>
      <div className="ielts-picker-bar" aria-label="Bộ chọn bài luyện tập">
        <div className="ielts-picker-controls">
          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
            {label} ({currentIdx + 1}/{items.length}):
          </span>

          <select
            className="ielts-picker-select"
            value={currentItem?.id ?? ''}
            aria-label={label}
            onChange={(e) => onSelect(e.target.value)}
          >
            {categories
              .filter((c) => c.key !== 'all')
              .map((cat) => {
                const groupItems = items.filter((i) => i.category === cat.key);
                if (groupItems.length === 0) return null;
                return (
                  <optgroup key={cat.key} label={cat.label}>
                    {groupItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.badge ? `[${item.badge}] ` : ''}
                        {item.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            className="ielts-pill"
            onClick={goPrev}
            aria-label="Bài trước"
            disabled={items.length <= 1}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className="ielts-pill"
            onClick={goNext}
            aria-label="Bài tiếp theo"
            disabled={items.length <= 1}
          >
            <ChevronRight size={15} />
          </button>
          <button
            ref={triggerRef}
            type="button"
            data-intent="secondary"
            className="club-btn"
            style={{ minHeight: 36, padding: '6px 12px', fontSize: 13 }}
            onClick={() => setDrawerOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
          >
            <ListFilter size={15} />
            <span>Kho bài ({items.length})</span>
          </button>
        </div>
      </div>

      {drawerOpen ? (
        <div
          className="ielts-guide-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDrawerOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div className="ielts-guide-dialog" role="dialog" aria-modal="true" aria-label="Danh sách bài luyện">
            <div className="ielts-guide-head">
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                  Chọn bài luyện ({filtered.length} bài)
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                  Lọc theo nhóm/phần thi bên dưới để tìm nhanh bài muốn luyện.
                </p>
              </div>
              <button
                type="button"
                className="ielts-pill"
                aria-label="Đóng danh sách"
                onClick={() => {
                  setDrawerOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="ielts-pill-row">
              {categories.map((cat) => {
                const count =
                  cat.key === 'all'
                    ? items.length
                    : items.filter((it) => it.category === cat.key).length;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    className={`ielts-pill ${activeCat === cat.key ? 'active' : ''}`}
                    onClick={() => setActiveCat(cat.key)}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="ielts-picker-grid">
              {filtered.map((item) => {
                const isSelected = item.id === currentItem?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`ielts-picker-card ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      onSelect(item.id);
                      setDrawerOpen(false);
                      triggerRef.current?.focus();
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span className="ielts-badge">{item.badge || item.category}</span>
                      {isSelected ? (
                        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent)' }}>Đang chọn</span>
                      ) : null}
                    </div>
                    <strong style={{ fontSize: 14, lineHeight: 1.35 }}>{item.title}</strong>
                    {item.subtitle ? (
                      <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>
                        {item.subtitle}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
